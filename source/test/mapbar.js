// The map bar (Roll20-style): Players ribbon moves everyone, a name moves one player, reorder/duplicate/archive,
// layers, hover card, DM undo, controls list, zoom %, map settings (units, diagonals, hexes) and Roll20-style line-up.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots'; fs.mkdirSync(shots, { recursive: true });
const must = (ok, msg) => { if (!ok) throw new Error(msg); };
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  try {
    const gm = await ctx.newPage(); watch(gm, 'DM');
    await gm.goto(APP); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDM00001"'); }); await gm.reload();
    await gm.fill('#myName', 'Dana'); await gm.fill('#newName', 'The Lost Mine'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(300);
    // empty game: the "no map yet" message has buttons
    must(await gm.isVisible('#maphint button:has-text("Blank map")'), 'no-map buttons missing');
    await gm.screenshot({ path: shots + '/ui-nomap.png' });
    const code = await gm.evaluate(() => location.hash.split('=')[1]);
    for (const n of ['Goblin Cave', 'Cragmaw Woods', 'Phandalin']) await gm.evaluate(n => window.__tfRequest({ type: 'map.add', name: n, w: 1400, h: 980, grid: 70, activate: n === 'Goblin Cave' }), n);
    await sleep(400);
    const ids = await gm.evaluate(() => Object.fromEntries(Object.values(window.__tfState().maps).map(m => [m.name, m.id])));
    must(await gm.locator('#mapbar .mb-card:not(.mb-new)').count() === 3, 'map bar should list 3 maps');
    // two players
    const join = async (id, name) => { const p = await ctx.newPage(); watch(p, name); await p.addInitScript(([id, name]) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', JSON.stringify(id)); localStorage.setItem('tf-name', JSON.stringify(name)); } }, [id, name]);
      await p.goto(APP + '#join=' + code); await p.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected')); return p; };
    const p1 = await join('uPLAYER1', 'Rowan'); const p2 = await join('uPLAYER2', 'Sam'); await sleep(400);
    must(!(await p1.isVisible('#mapbar')), 'players must not see the map bar');
    // tokens on the cave
    await gm.evaluate(mid => { for (const [n, x, y, c] of [['Goblin 1', 280, 350, '#e0b050'], ['Goblin 2', 350, 420, '#e0b050'], ['Rowan', 560, 490, '#7aa7e0']]) window.__tfRequest({ type: 'sheet.upsert', sheet: { name: n, kind: 'monster', hp: { cur: 7, max: 7, temp: 0 }, ac: 15 } }); }, ids['Goblin Cave']);
    await sleep(200);
    await gm.evaluate(mid => { const s = window.__tfState(); for (const sh of Object.values(s.sheets)) { const pos = { 'Goblin 1': [280, 350], 'Goblin 2': [350, 420], 'Rowan': [560, 490] }[sh.name]; window.__tfRequest({ type: 'token.add', mapId: mid, token: { name: sh.name, sheetId: sh.id, x: pos[0], y: pos[1], color: sh.name === 'Rowan' ? '#2d4d8f' : '#c9a227', conds: sh.name === 'Goblin 2' ? ['prone'] : [], effects: sh.name === 'Goblin 2' ? [{ name: 'Bane', rounds: 6 }] : [] } }); } }, ids['Goblin Cave']);
    await sleep(400);
    // drag the Players ribbon onto Cragmaw Woods: everyone moves
    await gm.dragAndDrop('#mapbar .mb-ribbon', '#mapbar .mb-card:has-text("Cragmaw Woods") .mb-thumb'); await sleep(500);
    must(await gm.evaluate(() => window.__tfState().activeMapId) === ids['Cragmaw Woods'], 'ribbon drag did not move everyone');
    must(await p1.evaluate(() => !document.querySelector('#mapfade').classList.contains('hidden')), 'player did not get the moved message');
    await sleep(300); await p1.screenshot({ path: shots + '/ui-player-moved.png' });
    // drag Sam's name: first put Sam on Phandalin through the menu-less request, then drag him back to the cave
    await gm.evaluate(([pid, mid]) => window.__tfRequest({ type: 'player.map', pid, mapId: mid }), ['uPLAYER2', ids['Phandalin']]); await sleep(400);
    await gm.waitForSelector('#mapbar .mb-card:has-text("Phandalin") .mb-chip:has-text("Sam")', { timeout: 3000 }).catch(() => { throw new Error('split player chip missing'); });
    await gm.dragAndDrop('#mapbar .mb-chip:has-text("Sam")', '#mapbar .mb-card:has-text("Goblin Cave") .mb-thumb'); await sleep(400);
    must(await gm.evaluate(() => window.__tfState().playerMaps.uPLAYER2) === ids['Goblin Cave'], 'name drag did not move one player');
    // reorder: Phandalin before Goblin Cave
    await gm.dragAndDrop('#mapbar .mb-card:has-text("Phandalin")', '#mapbar .mb-card:has-text("Goblin Cave")'); await sleep(400);
    const order = await gm.$$eval('#mapbar .mb-card:not(.mb-new) .mb-name', e => e.map(x => x.textContent)); must(order[0] === 'Phandalin', 'reorder failed: ' + order);
    // look at the cave (players stay), duplicate and archive via right-click
    await gm.click('#mapbar .mb-card:has-text("Goblin Cave")'); await sleep(300);
    must(await gm.evaluate(() => window.__tfState().activeMapId) === ids['Cragmaw Woods'], 'clicking a thumbnail moved players');
    await gm.click('#mapbar .mb-card:has-text("Phandalin")', { button: 'right' }); await gm.click('.mb-pop button:has-text("Duplicate")'); await sleep(300);
    await gm.waitForSelector('#mapbar .mb-card:has-text("Phandalin (copy)")', { timeout: 3000 }).catch(() => { throw new Error('duplicate failed'); });
    await gm.click('#mapbar .mb-card:has-text("Phandalin (copy)")', { button: 'right' }); await gm.click('.mb-pop button:has-text("Archive")'); await sleep(300);
    await gm.waitForSelector('#mapbar button:has-text("1 archived")', { timeout: 3000 }).catch(() => { throw new Error('archive drawer missing'); });
    await gm.click('#mapbar .mb-card:has-text("Goblin Cave")'); await sleep(300);
    // hover card
    const scr = (x, y) => gm.evaluate(([x, y]) => window.__tfScreen(x, y), [x, y]);
    let p = await scr(385, 455); await gm.mouse.move(p.x - 5, p.y); await gm.mouse.move(p.x, p.y); await sleep(700);
    must(await gm.isVisible('#hovercard'), 'hover card did not show'); const hc = await gm.textContent('#hovercard'); must(/Goblin 2/.test(hc) && /Bane/.test(hc) && /HP 7/.test(hc), 'hover card text: ' + hc); await gm.screenshot({ path: shots + '/ui-hover.png' });
    await gm.click('#gameBtn'); await sleep(200); await gm.screenshot({ path: shots + '/ui-table.png' });
    await gm.keyboard.press('Escape'); await gm.mouse.click(700, 500); await sleep(200);
    // undo a move (Ctrl+Z) and a delete
    const tok = name => gm.evaluate(n => Object.values(window.__tfState().maps).flatMap(m => Object.values(m.tokens)).find(t => t.name === n), name);
    const g1 = await tok('Goblin 1'); p = await scr(g1.x + 35, g1.y + 35); const q = await scr(g1.x + 35 + 210, g1.y + 35);
    await gm.mouse.move(p.x, p.y); await gm.mouse.down(); await gm.mouse.move(q.x, q.y, { steps: 8 }); await gm.mouse.up(); await sleep(300);
    must((await tok('Goblin 1')).x === g1.x + 210, 'drag did not move');
    await gm.keyboard.press('Control+z'); await sleep(300); must((await tok('Goblin 1')).x === g1.x, 'undo did not put it back');
    await gm.keyboard.press('Control+y'); await sleep(300); must((await tok('Goblin 1')).x === g1.x + 210, 'redo failed');
    await gm.keyboard.press('Delete'); await sleep(300); must(!(await tok('Goblin 1')), 'delete failed');
    await gm.keyboard.press('Control+z'); await sleep(300); must(!!(await tok('Goblin 1')), 'undo delete failed');
    // layers: a DM note token stays off the players' screens
    await gm.keyboard.press('l'); await sleep(200);
    await gm.click('#layerbar button:has-text("Note token")'); await sleep(300);
    const note = await tok('DM note'); must(note && note.layer === 'gm', 'DM layer token missing');
    await gm.click('#layerbar button:has-text("Tokens")');
    // zoom %
    await gm.click('#zoomIn'); await sleep(300); must(/\d+%/.test(await gm.textContent('#zoomPct')), 'zoom % missing');
    await gm.click('#zoomPct'); await sleep(200);
    // controls list
    await gm.keyboard.press('?'); await sleep(200); must(/Undo/.test(await gm.textContent('.modal')), 'controls list'); await gm.screenshot({ path: shots + '/ui-keys.png' }); await gm.keyboard.press('Escape');
    // map settings: units, diagonals, hex; then line up with corner + 3x3
    await gm.click('#mapbar .mb-card:has-text("Goblin Cave")', { button: 'right' }); await gm.click('.mb-pop button:has-text("Settings")'); await sleep(400);
    await gm.selectOption('.ms-rules select', 'm'); await gm.click('.ms-rules .seg button:has-text("5-10-5")'); await sleep(200);
    await gm.screenshot({ path: shots + '/ui-mapsettings.png' });
    await gm.click('.ms-rules .seg button:has-text("Hexes")'); await gm.click('.modal button:has-text("Save map")'); await sleep(500);
    const cave = await gm.evaluate(id => window.__tfState().maps[id].grid, ids['Goblin Cave']); must(cave.unit === 'm' && cave.diag === 'alt' && cave.type === 'hex', 'map rules not saved: ' + JSON.stringify(cave));
    await sleep(300); await gm.screenshot({ path: shots + '/ui-hex.png' });
    // Roll20-style line-up on a picture map
    const img = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'fixtures', 'gridmap.jpg')).toString('base64');
    await gm.evaluate(src => window.__tfRequest({ type: 'map.add', name: 'Picture map', img: src, w: 1000, h: 700, grid: 50 }), img); await sleep(400);
    await gm.click('#mapbar .mb-card:has-text("Picture map") .mb-gear', { force: true }); await sleep(600);
    await gm.click('.ms-step button:has-text("Line up: corner")').catch(async () => { await gm.click('.ms-step button:has-text("Yes, it has squares")'); await gm.click('.ms-step button:has-text("Line up: corner")'); });
    const cb = await gm.locator('.ms-canvas').boundingBox();
    await gm.mouse.move(cb.x + 200, cb.y + 150); await gm.mouse.down(); await gm.mouse.move(cb.x + 290, cb.y + 240, { steps: 6 }); await gm.mouse.up(); await sleep(300);
    must(/px per square/.test(await gm.textContent('.modal')), 'line-up result missing');
    await gm.screenshot({ path: shots + '/ui-align.png' }); await gm.click('.modal button:has-text("Cancel")');
    // sheet header row
    await gm.click('#mapbar .mb-card:has-text("Goblin Cave")'); await sleep(300); const rw = await tok('Rowan'); const rp = await scr(rw.x + 35, rw.y + 35); await gm.mouse.dblclick(rp.x, rp.y); await sleep(600);
    { must(await gm.isVisible('.statrow'), 'sheet header row missing'); must(/Initiative/.test(await gm.textContent('.statrow')), 'initiative missing in header'); await gm.screenshot({ path: shots + '/ui-sheet.png' }); }
    console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'mapbar test passed');
  } catch (e) { console.log('FAIL', e.message.split('\n').slice(0, 12).join('\n')); console.log(errors.join(' | ')); }
  await browser.close();
})();
