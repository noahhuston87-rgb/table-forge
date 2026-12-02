// Token maker over a character sheet (no duplicate characters), one token per player character, map setup with grid finding, Roll20 import.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const FX = f => path.join(__dirname, 'fixtures', f);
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
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Token Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);

  // ---- map setup: upload a picture with a grid on it and let the app find the squares ----
  await gm.click('#tabs button[data-tab=maps]');
  const [fc] = await Promise.all([gm.waitForEvent('filechooser'), gm.click('#mapsPane button:has-text("Upload map image")')]); await fc.setFiles(FX('gridmap.jpg'));
  await gm.waitForSelector('.ms-canvas'); await sleep(500);
  await gm.click('.modal button:has-text("Yes, it has squares")'); await sleep(800);
  const found = await gm.textContent('.modal'); const cellTxt = (found.match(/Found squares of ([\d.]+) px/) || [])[1];
  if (!cellTxt || Math.abs(Number(cellTxt) - 61.5) > 0.6) throw new Error('grid not found right: ' + (cellTxt || found.slice(0, 300)));
  await gm.screenshot({ path: shots + '/map-setup.png' });
  await gm.click('.modal button:has-text("Create map")'); await sleep(400);
  const map = await gm.evaluate(() => { const m = Object.values(window.__tfState ? window.__tfState().maps : {})[0]; return m ? { size: m.grid.size, ox: m.grid.ox, oy: m.grid.oy, show: m.grid.show, w: m.w } : null; }).catch(() => null);
  const pane = await gm.textContent('#mapsPane');
  if (!/24\.\d+ × 17\.\d+ squares|24\.39 × 17\.07/.test(pane)) throw new Error('map pane summary wrong: ' + pane.slice(0, 400));
  // edit it again from the Maps tab
  await gm.click('#mapsPane button:has-text("Set up size & grid")'); await gm.waitForSelector('.ms-canvas'); await sleep(300);
  await gm.click('.modal button:has-text("No, add squares for me")'); await gm.click('.modal .ms-step button:text-is("20")'); await gm.click('.modal button:has-text("Save map")'); await sleep(300);
  await gm.screenshot({ path: shots + '/maps-pane.png' });
  if (!/20 × 14 squares/.test(await gm.textContent('#mapsPane'))) throw new Error('editing the map size failed: ' + (await gm.textContent('#mapsPane')).slice(0, 300));

  // ---- a player makes a character, adds a token picture while editing: no duplicates ----
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(400);
  await pl.fill('.dname', 'Rowan Thistle'); await pl.press('.dname', 'Tab'); await sleep(700);
  await pl.click('.sheet button:has-text("Put on map")'); await sleep(500);
  const count = async () => gm.evaluate(() => [...document.querySelectorAll('#sheetsPane .item')].length);
  await gm.click('#tabs button[data-tab=sheets]'); await sleep(200); const before = await count();
  for (let round = 0; round < 3; round++) {
    await pl.click('#sheetsPane .item:has-text("Rowan Thistle") button:has-text("Open")'); await pl.waitForSelector('.sheet');
    if (!(await pl.$('.sheet button:has-text("Make token")'))) await pl.click('.editbtn');
    const [fc2] = await Promise.all([pl.waitForEvent('filechooser'), pl.click('.sheet button:has-text("Make token")').then(() => pl.click('#overlay2 button:has-text("Pick a picture")'))]); await fc2.setFiles(FX('portrait.png')); await sleep(400);
    if (round === 0) { await pl.click('#overlay2 .tm-ring[title="Vine & leaves"]'); await pl.click('#overlay2 button:has-text("Face")'); await pl.fill('#overlay2 input[placeholder="Name on the banner"]', 'Rowan'); await sleep(200); await pl.screenshot({ path: shots + '/token-maker.png' }); }
    await pl.click('#overlay2 button:has-text("Use for")'); await sleep(900);
    if (!(await pl.$('#overlay .sheet'))) throw new Error('the character sheet closed when the token maker finished');
    await pl.click('.sheet button:has-text("Close")'); await sleep(300);
  }
  const after = await count(); if (after !== before) throw new Error('token maker made duplicate characters: ' + before + ' -> ' + after);
  const tok = await gm.evaluate(() => { const m = Object.values(window.__tfState().maps)[0]; return Object.values(m.tokens).filter(t => /Rowan/.test(t.name)).map(t => (t.img || '').slice(0, 15)); });
  if (tok.length !== 1 || !tok[0].startsWith('data:image')) throw new Error('character token wrong: ' + JSON.stringify(tok));
  // Place / Put on map twice does not make a second token
  await pl.click('#sheetsPane .item:has-text("Rowan Thistle") button:has-text("Find")'); await sleep(400);
  const tok2 = await gm.evaluate(() => Object.values(Object.values(window.__tfState().maps)[0].tokens).filter(t => /Rowan/.test(t.name)).length);
  if (tok2 !== 1) throw new Error('placing again made a second token: ' + tok2);
  // the DM places 3 numbered goblins
  await gm.click('#tabs button[data-tab=maps]'); await gm.fill('#mapsPane input[placeholder^="Name"]', 'Goblin'); await gm.fill('#mapsPane input[title^="How many"]', '3'); await gm.click('#mapsPane button:text-is("Place")'); await sleep(300);
  const gob = await gm.evaluate(() => Object.values(Object.values(window.__tfState().maps)[0].tokens).filter(t => /Goblin/.test(t.name)).map(t => t.name).sort());
  if (gob.join() !== 'Goblin 1,Goblin 2,Goblin 3') throw new Error('numbered tokens wrong: ' + gob);

  // ---- Roll20 import (player) ----
  await pl.click('#sheetsPane button:has-text("Import")'); await pl.waitForSelector('.modal');
  const [fc3] = await Promise.all([pl.waitForEvent('filechooser'), pl.click('.modal button:has-text("Pick a file")')]); await fc3.setFiles(FX('roll20-pc.json')); await sleep(400);
  const prev = await pl.textContent('.modal'); if (!/Lyra Ashvale/.test(prev) || !/from Roll20/.test(prev)) throw new Error('import preview wrong: ' + prev.slice(0, 200));
  await pl.screenshot({ path: shots + '/roll20-import.png' });
  await pl.click('.modal button:has-text("Add to game")'); await sleep(600);
  const lyra = await gm.evaluate(() => { const s = Object.values(window.__tfState().sheets).find(x => x.name === 'Lyra Ashvale'); return s && { owner: s.ownerId, spells: s.spells.length, lvl: s.level }; });
  if (!lyra || lyra.owner !== 'uPLAYER1' || lyra.spells !== 3) throw new Error('Roll20 character not added right: ' + JSON.stringify(lyra));
  // the DM imports the Roll20 NPC by pasting
  await gm.click('#tabs button[data-tab=sheets]'); await gm.click('#sheetsPane button:has-text("Import")'); await gm.fill('.modal textarea', fs.readFileSync(FX('roll20-npc.json'), 'utf8')); await gm.click('.modal button:has-text("Import pasted text")'); await sleep(300);
  await gm.click('.modal button:has-text("Add to game")'); await sleep(300);
  if (!/Goblin Boss/.test(await gm.textContent('#sheetsPane'))) throw new Error('pasted Roll20 NPC not added');
  await gm.click('#sheetsPane .item:has-text("Goblin Boss") button:has-text("Open")'); await sleep(300); await gm.screenshot({ path: shots + '/goblin-boss.png' }); await gm.click('.sheet button:has-text("Close")');

  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('tokens test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
