// Two-person test: DM hosts, player joins (fake connection), homebrew sharing, character, attack.
// Needs Playwright + Chrome. Serve dist/table-forge on port 8123 first.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', route => route.request().url().startsWith('http://localhost') ? route.continue() : route.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => { p.on('pageerror', e => errors.push(n + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(n + ' console: ' + m.text()); }); };
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP);
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Shadow Isles'); await gm.selectOption('#newEdition', '2014');
  await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  await gm.waitForFunction(() => document.querySelector('#netText').textContent.includes('Hosting'));
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.click('.modal button:has-text("Create map")'); await sleep(200);
  // two homebrews: one shared, one secret
  await gm.click('#tabs button[data-tab=books]');
  for (const [title, text] of [['Player Guide', '# Player Guide\n## Sea Elves\nThey swim.'], ['DM Secrets', '# Villain\nThe duke is a dragon.\n{{monster\n## Bog Goblin\n*Small humanoid*\n**Armor Class** :: 1\n**Hit Points** :: 300 (40d6)\n|8 (-1)|14 (+2)|12 (+1)|10 (+0)|8 (-1)|8 (-1)|\n**Challenge** :: 1/4\n}}']]) {
    await gm.click('text=Import homebrew'); await gm.fill('.modal input[placeholder^="Title"]', title); await gm.fill('.modal textarea', text); await gm.click('text=Add to this game'); await sleep(300);
  }
  await gm.click('.entry:has-text("Player Guide") button:has-text("DM only")'); await sleep(200);
  // monster from the secret homebrew, placed on the map
  await gm.click('#tabs button[data-tab=sheets]'); await gm.click('text=Monster library'); await gm.click('text=+ Add & place'); await sleep(300);
  // player joins
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); localStorage.setItem('tf-color', '"#3dfc9a"'); } });
  await pl.goto(APP + '#join=' + code);
  await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'), null, { timeout: 15000 });
  await pl.click('#tabs button[data-tab=books]'); await sleep(200);
  const books = await pl.textContent('#booksPane');
  if (!books.includes('Player Guide') || books.includes('DM Secrets')) throw new Error('homebrew visibility wrong: ' + books.slice(0, 300));
  if (!books.includes('2014')) throw new Error('player does not see the 2014 rules');
  const sheetsSeen = await pl.evaluate(() => document.querySelectorAll('#sheetsPane .item').length);
  // player makes a strong character and places it next to the goblin
  await pl.click('#tabs button[data-tab=sheets]');
  if (await pl.$('#sheetsPane .item:has-text("Bog Goblin")')) throw new Error('player can see the DM monster sheet');
  await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(300);
  await pl.fill('.abil .as >> nth=0', '20'); await pl.press('.abil .as >> nth=0', 'Tab'); await sleep(500);
  await pl.click('.sheettabs button:has-text("Attacks")'); await pl.click('text=+ Melee weapon'); await sleep(500);
  await pl.click('.sheet button:has-text("Close")'); await sleep(300);
  await pl.click('#sheetsPane .item >> text=Place'); await sleep(500);
  // the player's own character is copied into their library automatically; the game itself is not stored by the player
  await sleep(3000);
  const kept = await pl.evaluate(() => new Promise(res => { const r = indexedDB.open('table-forge'); r.onsuccess = () => { const db = r.result; const out = {}; const t = db.transaction(['vault', 'games', 'audiocache'], 'readonly'); t.objectStore('vault').getAll().onsuccess = e => { out.vault = e.target.result.filter(x => x.auto).map(x => x.name); }; t.objectStore('games').getAll().onsuccess = e => { out.games = e.target.result.map(g => g.name); }; t.oncomplete = () => res(out); }; }));
  console.log('auto-kept in library:', kept.vault.join(', '), '| games saved in this browser (the DM\'s):', kept.games.join(', '));
  if (!kept.vault.length) throw new Error('player character was not kept in the library');
  // DM moves the goblin next to the player's token via the map data, then the player targets & attacks it
  const ok = await gm.evaluate(() => true);
  // DM: drag is fiddly, so the player targets by right-clicking near the goblin instead → we use the target tool scan
  await pl.click('#tools button[data-tool=target]');
  let found = false;
  const cv = await pl.locator('#canvas').boundingBox();
  for (let y = cv.y + 40; y < cv.y + cv.height - 40 && !found; y += 14) for (let x = cv.x + 40; x < cv.x + cv.width - 40 && !found; x += 14) {
    await pl.mouse.click(x, y); const t = await pl.textContent('#toast'); if (/Target: Bog/.test(t)) found = true;
  }
  if (!found) throw new Error('player could not target the goblin');
  await pl.click('#tools button[data-tool=move]'); await pl.click('#tabs button[data-tab=chat]');
  await pl.click('#macrobar button:has-text("Attack")'); await sleep(200);
  const pv = await pl.textContent('.modal .mono');
  console.log('attack preview:\n' + pv);
  await pl.click('.modal button:has-text("⚔ ATTACK")'); await sleep(600);
  const chat = await gm.textContent('#chatlog');
  console.log('DM chat has attack:', /Rowan|Bog Goblin/.test(chat), '| status:', await pl.textContent('#netText'));
  await pl.screenshot({ path: '/tmp/mp-player.png' }); await gm.screenshot({ path: '/tmp/mp-dm.png' });
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no errors');
  await browser.close();
  if (errors.length) process.exit(1);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
