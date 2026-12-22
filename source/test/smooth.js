// Roll20-style handling: box select, move several at once, arrow nudges, delete, waypoints (Space), Space-drag to pan.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 880 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const gm = await ctx.newPage(); gm.on('pageerror', e => errors.push(e.message));
  gm.on('console', m => { if (/DBG/.test(m.text())) console.log(m.text()); });
  await gm.goto(APP + '#'); await gm.fill('#myName', 'DM'); await gm.fill('#newName', 'Smooth'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)');
  await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.click('.ms-step button:has-text("Tavern")'); await gm.click('.modal button:has-text("Create map")'); await sleep(300);
  await gm.evaluate(() => { const s = window.__tfState(); const mid = Object.keys(s.maps)[0]; for (const [n, x, y] of [['A', 280, 280], ['B', 350, 280], ['C', 840, 700]]) { window.__tfRequest({ type: 'sheet.upsert', sheet: { name: n, kind: 'monster', hp: { max: 5, cur: 5, temp: 0 }, speed: 30 } }); const id = Object.values(window.__tfState().sheets).find(q => q.name === n).id; window.__tfRequest({ type: 'token.add', mapId: mid, token: { name: n, sheetId: id, x, y } }); } });
  await sleep(300);
  const toks = () => gm.evaluate(() => Object.fromEntries(Object.values(Object.values(window.__tfState().maps)[0].tokens).map(t => [t.name, [t.x, t.y]])));
  const scr = (x, y) => gm.evaluate(([x, y]) => window.__tfScreen(x, y), [x, y]);
  // box-select A and B (not C)
  let a = await scr(250, 250), b = await scr(440, 370); await gm.mouse.move(a.x, a.y); await gm.mouse.down(); await gm.mouse.move(b.x, b.y, { steps: 6 }); await gm.mouse.up(); await sleep(200);
  if (!/2 tokens selected/.test(await gm.textContent('#toast'))) throw new Error('box select did not pick 2 tokens');
  // drag A: B comes along
  const t0 = await toks(); a = await scr(315, 315); b = await scr(315 + 140, 315 + 70); await gm.mouse.move(a.x, a.y); await gm.mouse.down(); await gm.mouse.move(b.x, b.y, { steps: 8 }); await gm.mouse.up(); await sleep(400);
  let t1 = await toks(); if (t1.A[0] - t0.A[0] !== 140 || t1.B[0] - t0.B[0] !== 140 || t1.C[0] !== t0.C[0]) throw new Error('group move: ' + JSON.stringify([t0, t1]));
  // arrow nudges both one square right
  await gm.keyboard.press('ArrowRight'); await sleep(300); let t2 = await toks(); if (t2.A[0] - t1.A[0] !== 70 || t2.B[0] - t1.B[0] !== 70) throw new Error('arrow nudge: ' + JSON.stringify(t2));
  await gm.screenshot({ path: shots + '/smooth-select.png' });
  // waypoints: C moves right 2 squares, then down 2 (Space in the middle): costs 4 squares, not 2
  await gm.evaluate(() => { const s = window.__tfState(); const c = Object.values(Object.values(s.maps)[0].tokens).find(t => t.name === 'C'); window.__tfRequest({ type: 'init.set', init: { list: [{ name: 'C', value: 10, sheetId: c.sheetId }], turn: 0 } }); });
  await gm.keyboard.press('Escape'); // deselect
  a = await scr(875, 735); await gm.mouse.move(a.x, a.y); await gm.mouse.down(); b = await scr(875 + 140, 735); await gm.mouse.move(b.x, b.y, { steps: 5 }); await gm.keyboard.press(' '); b = await scr(875 + 140, 735 + 140); await gm.mouse.move(b.x, b.y, { steps: 5 });
  await sleep(100); await gm.screenshot({ path: shots + '/smooth-waypoint.png' }); await gm.mouse.up(); await sleep(400);
  const moved = await gm.evaluate(() => { const s = window.__tfState(); const c = Object.values(Object.values(s.maps)[0].tokens).find(t => t.name === 'C'); return s.init.moved[c.id]; });
  if (moved !== 20) throw new Error('waypoint path not counted: ' + moved + ' ft');
  // Space + drag pans the map
  const v0 = await scr(0, 0); await gm.keyboard.down(' '); a = await scr(600, 100); await gm.mouse.move(a.x, a.y); await gm.mouse.down(); await gm.mouse.move(a.x - 200, a.y + 50, { steps: 5 }); await gm.mouse.up(); await gm.keyboard.up(' '); await sleep(100);
  const v1 = await scr(0, 0); if (Math.round(v1.x - v0.x) !== -200) throw new Error('space pan: ' + (v1.x - v0.x));
  // Delete removes the selection (A and B)
  a = await scr(440, 300); b = await scr(650, 420); await gm.mouse.move(a.x, a.y); await gm.mouse.down(); await gm.mouse.move(b.x, b.y, { steps: 5 }); await gm.mouse.up(); await sleep(150); await gm.keyboard.press('Delete'); await sleep(300);
  const left = Object.keys(await toks()); if (left.join() !== 'C') throw new Error('delete selection: ' + left);
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('smooth test passed'); await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
