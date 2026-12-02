// Speed: change a character's speeds and effects from the sheet, and pick how the token is moving.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload();
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Speed Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.click('.modal button:has-text("Create map")'); await sleep(300);
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(400);
  await pl.fill('.dname', 'Aarakocra Ana'); await pl.press('.dname', 'Tab'); await sleep(600);
  await pl.click('.sheet button:has-text("Put on map")'); await sleep(500);
  await pl.click('#sheetsPane .item:has-text("Aarakocra") button:has-text("Open")'); await pl.waitForSelector('.sheet');
  // open the speed window from the Speed box
  await pl.click('.wallet:has-text("Speed")'); await pl.waitForSelector('#overlay2');
  await pl.fill('#overlay2 .sp-row:has-text("Fly") input', '50');
  await pl.click('#overlay2 button:has-text("Haste")'); await pl.click('#overlay2 button:has-text("Fly 100 ft")');
  await sleep(300); await pl.screenshot({ path: shots + '/speed.png' });
  await pl.click('#overlay2 button:has-text("Save speed")'); await sleep(500);
  const w = await pl.textContent('.wallet:has-text("Speed")'); if (!/60 ft/.test(w) || !/fly 100/.test(w) || !/Haste/.test(w)) throw new Error('speed box wrong: ' + w);
  const st = await gm.evaluate(() => { const S = window.__tfState(); const m = Object.values(S.maps)[0]; const t = Object.values(m.tokens)[0]; const s = S.sheets[t.sheetId]; return { move: t.move, fly: s.speeds.fly, fx: s.speedFx }; });
  if (st.move !== 'fly' || st.fly !== 50 || st.fx.join() !== 'haste') throw new Error('saved speed wrong: ' + JSON.stringify(st));
  await pl.click('.sheet button:has-text("Close")'); await sleep(200);
  // the token bar shows the speeds; switch back to walking there
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('#sheetsPane .item:has-text("Aarakocra") button:has-text("Find")'); await sleep(300);
  const hud = await pl.textContent('#tokenhud'); if (!/🪽 100/.test(hud) || !/🚶 60/.test(hud)) throw new Error('token bar speeds wrong: ' + hud);
  await pl.click('#tokenhud button:has-text("🚶")'); await sleep(300);
  const mv = await gm.evaluate(() => Object.values(Object.values(window.__tfState().maps)[0].tokens)[0].move); if (mv !== 'walk') throw new Error('switching to walk failed: ' + mv);
  await pl.screenshot({ path: shots + '/speed-hud.png' });
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('speed test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
