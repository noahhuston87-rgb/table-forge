// Notes: several note windows open at once, and they save every 20 words while you type.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
const words = (n, w) => Array.from({ length: n }, (_, i) => (w || 'word') + i).join(' ') + ' ';
(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload();
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Notes Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  const dmEntries = () => gm.evaluate(() => Object.values(window.__tfState().journal.entries).map(e => ({ title: e.title, n: e.body.trim().split(/\s+/).filter(Boolean).length, owner: e.ownerId })));

  // player: two new entries and the notepad, all open together
  await pl.click('#tabs button[data-tab=journal]'); await sleep(200);
  await pl.click('#journalPane button:has-text("New entry")'); await pl.fill('.notewin >> nth=0 >> input[placeholder="Title"]', 'Clues');
  await pl.click('.notewin >> nth=0 >> textarea'); await pl.keyboard.type(words(25, 'clue'));
  await sleep(500);
  let d = await dmEntries(); if (!d.find(e => e.title === 'Clues' && e.n >= 20)) throw new Error('entry not saved after 20 words: ' + JSON.stringify(d));
  await pl.click('#journalPane button:has-text("New entry")'); await pl.fill('.notewin >> nth=1 >> input[placeholder="Title"]', 'Suspects');
  await pl.click('.notewin >> nth=1 >> textarea'); await pl.keyboard.type(words(12, 'sus'));
  await pl.click('#journalPane button:has-text("My notepad")'); await pl.click('.notewin >> nth=2 >> textarea'); await pl.keyboard.type(words(42, 'pad'));
  const open = await pl.$$eval('.notewin', ws => ws.length); if (open !== 3) throw new Error('expected 3 note windows, got ' + open);
  const pad = await pl.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('tf-notepad-')); return k ? JSON.parse(localStorage.getItem(k)).trim().split(/\s+/).length : 0; });
  if (pad < 40) throw new Error('notepad not saved every 20 words: ' + pad);
  // the first window keeps typing while others are open
  await pl.click('.notewin >> nth=0 >> .nw-head', { position: { x: 12, y: 10 } }); await pl.click('.notewin >> nth=0 >> textarea'); await pl.keyboard.type(words(20, 'more')); await sleep(400);
  d = await dmEntries(); if (!d.find(e => e.title === 'Clues' && e.n >= 40)) throw new Error('second save of Clues missing: ' + JSON.stringify(d));
  // drag a window
  const box0 = await pl.locator('.notewin >> nth=1 >> .nw-head').boundingBox(); await pl.mouse.move(box0.x + 40, box0.y + 10); await pl.mouse.down(); await pl.mouse.move(box0.x + 400, box0.y + 250, { steps: 5 }); await pl.mouse.up();
  await pl.screenshot({ path: shots + '/notes-windows.png' });
  // closing saves the last few words (Suspects has only 12)
  await pl.locator('.notewin >> nth=1').dispatchEvent('pointerdown'); await pl.click('.notewin >> nth=1 >> textarea'); await pl.keyboard.type('one two three ');
  // ✕ with unsaved words: the window stays and asks you to save first
  await pl.click('.notewin >> nth=1 >> button[title^="Close"]'); await sleep(300);
  if ((await pl.$$eval('.notewin', ws => ws.length)) !== 3 || !(await pl.isVisible('.nw-warn:not(.hidden)'))) throw new Error('unsaved note closed without saving');
  await pl.screenshot({ path: shots + '/notes-save-first.png' });
  await pl.click('.nw-warn:not(.hidden) button:has-text("Save & close")'); await sleep(400);
  if ((await pl.$$eval('.notewin', ws => ws.length)) !== 2) throw new Error('Save & close did not close');
  d = await dmEntries(); if (!d.find(e => e.title === 'Suspects' && e.n === 15)) throw new Error('save & close did not save: ' + JSON.stringify(d));
  // a saved note closes straight away
  await pl.locator('.notewin >> nth=1').dispatchEvent('pointerdown'); await pl.click('.notewin >> nth=1 >> button:text-is("💾 Save")'); await pl.click('.notewin >> nth=1 >> button[title^="Close"]'); await sleep(200);
  if ((await pl.$$eval('.notewin', ws => ws.length)) !== 1) throw new Error('saved notepad did not close');

  // DM shares a handout; the player's open window updates as the DM types
  await gm.click('#tabs button[data-tab=journal]'); await gm.click('#journalPane button:has-text("New entry")');
  await gm.fill('.notewin input[placeholder="Title"]', 'Handout'); await gm.selectOption('.notewin select >> nth=0', 'all'); await gm.click('.notewin textarea'); await gm.keyboard.type(words(21, 'h')); await sleep(400);
  await pl.click('#tabs button[data-tab=chat]'); await pl.click('#tabs button[data-tab=journal]'); await sleep(300);
  await pl.click('#journalPane .entry:has-text("Handout")'); await sleep(200);
  await gm.click('.notewin textarea'); await gm.keyboard.type(words(20, 'late')); await sleep(500);
  const ro = await pl.textContent('.notewin.readonly'); if (!/late18/.test(ro)) throw new Error('read-only window did not update: ' + ro.slice(0, 200));

  // sheet notes save every 20 words too
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(400);
  await pl.click('.sheettabs button:has-text("Notes")'); await pl.click('.sheet textarea'); await pl.keyboard.type(words(22, 'story')); await sleep(900);
  await pl.mouse.click(8, 450); await sleep(200); if (!(await pl.$('#overlay .sheet'))) throw new Error('clicking beside a sheet being edited closed it');
  const sn = await gm.evaluate(() => { const s = Object.values(window.__tfState().sheets).find(x => x.ownerId === 'uPLAYER1'); return s ? s.notes.trim().split(/\s+/).filter(Boolean).length : 0; });
  if (sn < 20) throw new Error('sheet notes not saved while typing: ' + sn);
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('notes test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
