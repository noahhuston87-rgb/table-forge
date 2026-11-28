// Announcements: DM sends a picture + text, the player gets a pop-up; chosen-player messages stay private; forwarding.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PNG = path.join(__dirname, '..', 'src', 'icons', 'icon-192.png');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => { p.on('pageerror', e => errors.push(n + ': ' + e.message)); };
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP); await gm.fill('#myName', 'DM Dana'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  await gm.waitForFunction(() => document.querySelector('#netText').textContent.includes('Hosting'));
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const join = async (id, name) => { const p = await ctx.newPage(); watch(p, name); await p.addInitScript(([id, name]) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', JSON.stringify(id)); localStorage.setItem('tf-name', JSON.stringify(name)); } }, [id, name]); await p.goto(APP + '#join=' + code); await p.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected')); return p; };
  const a = await join('uA', 'Ari'), b = await join('uB', 'Bo');
  if (await a.isVisible('#announceBtn')) throw new Error('player should not see the announce button yet');
  // DM: everyone, with a picture
  await gm.click('#announceBtn');
  await gm.fill('.announce-compose input.grow', 'A letter arrives');
  await gm.fill('.announce-compose textarea', 'Sealed with a red dragon crest.');
  const [fc] = await Promise.all([gm.waitForEvent('filechooser'), gm.click('text=Add pictures')]); await fc.setFiles(PNG); await sleep(600);
  await gm.click('.announce-compose button:has-text("📣 Send")'); await sleep(700);
  for (const [p, n] of [[a, 'Ari'], [b, 'Bo']]) { await p.waitForSelector('#announcePop', { timeout: 5000 }); const t = await p.textContent('#announcePop'); if (!/A letter arrives/.test(t) || !(await p.$('#announcePop .ann-gallery img'))) throw new Error(n + ' pop-up wrong'); }
  await a.screenshot({ path: '/tmp/ann-player.png' });
  await a.click('#announcePop button:has-text("Got it")'); await b.click('#announcePop button:has-text("Got it")');
  // DM: only Ari
  await gm.click('#announceBtn'); await gm.fill('.announce-compose textarea', 'Ari, you notice a hidden door.');
  await gm.selectOption('.announce-compose select', 'some'); await gm.click('.announce-compose label:has-text("Ari") input'); await gm.click('.announce-compose button:has-text("📣 Send")'); await sleep(700);
  if (!(await a.$('#announcePop'))) throw new Error('Ari did not get the private one');
  if (await b.$('#announcePop') || /hidden door/.test(await b.textContent('#chatlog'))) throw new Error('Bo saw the private announcement');
  await a.click('#announcePop button:has-text("Got it")');
  // DM lets players announce, Ari forwards from chat
  await gm.click('#announceBtn'); await gm.click('.announce-compose label:has-text("Let players") input'); await gm.click('.announce-compose button:has-text("Cancel")'); await sleep(500);
  await a.waitForSelector('#announceBtn:not(.hidden)');
  await a.click('#tabs button[data-tab=chat]'); await a.click('.msg.announce >> nth=0 >> button:has-text("Forward")'); await sleep(200);
  await a.click('.announce-compose button:has-text("📣 Send")'); await sleep(700);
  if (!(await b.$('#announcePop')) || !/Forwarded|from/i.test(await b.textContent('#announcePop'))) throw new Error('Bo did not get the forward');
  await b.screenshot({ path: '/tmp/ann-forward.png' });
  console.log(errors.length ? 'ERRORS ' + errors.join('\n') : 'announcements ok');
  await browser.close(); if (errors.length) process.exit(1);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
