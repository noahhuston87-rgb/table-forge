// Fog of war + players on different maps. Measures how bright the player's map is.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bright = p => p.evaluate(() => { const c = document.querySelector('#canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 16) s += d[i] + d[i + 1] + d[i + 2]; return Math.round(s / (d.length / 16) / 3); });
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 850 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDM00001"'); }); await gm.reload();
  await gm.fill('#myName', 'DM'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.fill('.modal input[type=number] >> nth=0', '10'); await gm.fill('.modal input[type=number] >> nth=1', '10'); await gm.click('.modal button:has-text("Create map")'); await sleep(300);
  await gm.$eval('#mapsPane label:has-text("Background colour") input', i => { i.value = '#ffffff'; i.dispatchEvent(new Event('change')); }); await sleep(200);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Ari"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(400);
  await pl.click('.sheet button:has-text("Close")'); await pl.click('#sheetsPane .item >> text=Place'); await sleep(500);
  const open = await bright(pl); console.log('no fog:', open);
  // manual fog
  await gm.click('.fogmode:has-text("Draw it")'); await sleep(400);
  const dark = await bright(pl); console.log('manual fog covered:', dark);
  await gm.click('#tools button[data-tool=fog]'); await sleep(200);
  const box = await gm.locator('#canvas').boundingBox();
  await gm.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.45); await gm.mouse.down(); await gm.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.9, { steps: 5 }); await gm.mouse.up(); await sleep(400);
  const part = await bright(pl); console.log('after reveal:', part); await gm.screenshot({ path: '/tmp/fog-dm-manual.png' }); console.log('shapes:', await gm.evaluate(() => document.querySelector('#toolopts') ? document.querySelector('#toolopts').innerText.slice(0,80) : 'no panel'));
  if (!(dark < open - 50 && part > dark + 20)) throw new Error('manual fog did not hide/reveal');
  await gm.screenshot({ path: '/tmp/fog-dm-manual.png' }); await pl.screenshot({ path: '/tmp/fog-pl-manual.png' });
  // vision, dark, no light: the player sees nothing; with a torch, some
  await gm.click('#tools button[data-tool=move]'); await gm.click('.fogmode:has-text("Vision")'); await sleep(300);
  await gm.selectOption('.pagebox select:near(:text("Light on this map"))', 'dark'); await sleep(400);
  const vdark = await bright(pl); console.log('vision dark, no light:', vdark);
  // give the player's token a torch via the DM's token menu: find the token through the player's own right-click
  await pl.click('#tabs button[data-tab=chat]');
  const pbox = await pl.locator('#canvas').boundingBox(); let opened = false;
  for (let y = pbox.y + 30; y < pbox.y + pbox.height - 30 && !opened; y += 16) for (let x = pbox.x + 30; x < pbox.x + pbox.width - 30 && !opened; x += 16) { await pl.mouse.click(x, y, { button: 'right' }); if (await pl.$('#ctx button:has-text("Light")')) opened = true; }
  if (!opened) throw new Error('could not open own token menu');
  await pl.click('#ctx button:has-text("Light")'); await pl.click('.modal button:has-text("Torch")'); await pl.click('.modal button:has-text("Save")'); await sleep(600);
  const torch = await bright(pl); console.log('vision dark with a torch:', torch);
  if (!(vdark < 30 && torch > vdark + 10)) throw new Error('vision light did not work');
  await pl.screenshot({ path: '/tmp/fog-pl-torch.png' });
  // walls: draw one across the middle and the lit area shrinks
  await gm.click('#tools button[data-tool=walls]'); await sleep(200);
  const gb = await gm.locator('#canvas').boundingBox();
  await gm.mouse.click(gb.x + gb.width * 0.2, gb.y + gb.height * 0.45); await gm.mouse.dblclick(gb.x + gb.width * 0.8, gb.y + gb.height * 0.45); await sleep(500);
  console.log('walls on map:', await gm.evaluate(() => document.querySelector('#mapsPane').textContent.match(/(\d+) walls/)[1]));
  await pl.screenshot({ path: '/tmp/fog-pl-wall.png' }); await gm.click('#tools button[data-tool=move]'); await gm.screenshot({ path: '/tmp/fog-dm-vision.png' });
  // split the party
  await gm.click('#mapsPane button:has-text("Blank map")'); await gm.click('.modal button:has-text("Create map")'); await sleep(300);
  await gm.selectOption('#mapsPane .pagebox select:near(:text("Ari"))', { index: 2 }); await sleep(500);
  const t = await pl.textContent('#toast'); console.log('player toast:', t);
  if (!/moved you/.test(t)) throw new Error('player was not moved');
  console.log(errors.length ? 'ERRORS ' + errors.join('\n') : 'fog ok');
  await browser.close(); if (errors.length) process.exit(1);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
