// My Library: save a character, NPC and token in one game and bring them into another game (DM and player).
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  const host = async name => {
    await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload(); await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', name); await gm.click('#createBtn');
    await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
    await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.click('.modal button:has-text("Create map")'); await sleep(200);
    return gm.evaluate(() => location.hash.split('=')[1]);
  };
  // the player page shares this test browser's storage, so the DM and player use one library here (in real use each computer has its own)
  const codeA = await host('Game A');
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + codeA); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  // player makes a character and saves it
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(300);
  await pl.fill('.dname', 'Rowan Thistle'); await pl.press('.dname', 'Tab'); await sleep(600);
  await pl.click('.sheet button:has-text("Save to library")'); await sleep(400); await pl.click('.sheet button:has-text("Close")');
  // DM saves a token and an NPC
  await gm.click('#tabs button[data-tab=sheets]'); await gm.click('text=+ New NPC'); await gm.waitForSelector('.sheet'); await sleep(300);
  await gm.fill('.dname', 'Innkeeper Bram'); await gm.press('.dname', 'Tab'); await sleep(600);
  await gm.click('.sheet button:has-text("Save to library")'); await sleep(300); await gm.click('.sheet button:has-text("Close")');
  await gm.click('#tabs button[data-tab=vault]'); await sleep(300);
  let v = await gm.textContent('#vaultPane'); if (!/Innkeeper Bram/.test(v) || !/Rowan Thistle/.test(v)) throw new Error('library missing saves: ' + v.slice(0, 300));
  // export and re-import round trip
  const [dl] = await Promise.all([gm.waitForEvent('download'), gm.click('#vaultPane button:has-text("Export")')]); const file = await dl.path();
  const items = JSON.parse(fs.readFileSync(file, 'utf8')); if (items.type !== 'tf-vault' || items.items.length < 2) throw new Error('export wrong');
  // new game B: DM adds & places the NPC from the library
  await pl.close(); const codeB = await host('Game B');
  await gm.click('#tabs button[data-tab=vault]'); await sleep(300);
  await gm.click('.vault-item:has-text("Innkeeper Bram") button:has-text("Add & place")'); await sleep(500);
  await gm.click('#tabs button[data-tab=sheets]'); if (!/Innkeeper Bram/.test(await gm.textContent('#sheetsPane'))) throw new Error('NPC not added to game B');
  // player joins game B and brings their character
  const pl2 = await ctx.newPage(); watch(pl2, 'PL2');
  await pl2.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl2.goto(APP + '#join=' + codeB); await pl2.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  await pl2.click('#tabs button[data-tab=vault]'); await sleep(300);
  await pl2.click('.vault-item:has-text("Rowan Thistle") button:has-text("Add & place")'); await sleep(1500);
  const dmSees = await gm.evaluate(() => document.querySelector('#sheetsPane').textContent);
  if (!/Rowan Thistle/.test(dmSees) || !/Rowan/.test(dmSees)) throw new Error('player character did not arrive in game B: ' + dmSees.slice(0, 200));
  await gm.screenshot({ path: '/tmp/vault-dm.png' }); await pl2.screenshot({ path: '/tmp/vault-pl.png' });
  console.log(errors.length ? 'ERRORS ' + errors.join('\n') : 'library ok');
  await browser.close(); if (errors.length) process.exit(1);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
