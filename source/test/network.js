// Connection: lost updates are noticed and fixed, a silent dead link is noticed and rejoined,
// things done while disconnected are sent afterwards (only once), and dead players are dropped.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 850 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake); await ctx.addInitScript(() => localStorage.setItem('tf-net-test', 'true'));
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload();
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Net Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  const say = async (p, text) => { await p.click('#tabs button[data-tab=chat]'); await p.fill('#chatInput', text); await p.press('#chatInput', 'Enter'); };
  const chatOf = p => p.evaluate(() => window.__tfState().chat.map(c => c.text).filter(Boolean));
  await sleep(1200); const st = await pl.textContent('#netText'); if (!/Connected/.test(st)) throw new Error('not connected: ' + st);

  // the signal bars: player sees their delay, the DM sees the player's bars on their name
  const sig = await pl.evaluate(() => ({ cls: document.querySelector('#netSig .bars').className, ms: document.querySelector('#netSig .ms').textContent, hidden: document.querySelector('#netSig').classList.contains('hidden') }));
  if (sig.hidden || !/q[34]/.test(sig.cls) || !/\d+ ms/.test(sig.ms)) throw new Error('player signal bar wrong: ' + JSON.stringify(sig));
  await sleep(1800); if (!(await gm.$('#people .chip:has-text("Rowan") .bars.q4, #people .chip:has-text("Rowan") .bars.q3'))) throw new Error('no bars on the player chip for the DM');
  if (!(await pl.$('#people .chip:has-text("Rowan") .bars'))) throw new Error('no bars on my own chip');
  await pl.screenshot({ path: shots + '/signal.png', clip: { x: 0, y: 0, width: 1300, height: 60 } });
  // 1. an update gets lost, then another arrives: the gap is noticed and the player gets a fresh copy
  await pl.evaluate(() => window.__fpDropNext(1)); await say(gm, 'lost one'); await sleep(100); await say(gm, 'next one'); await sleep(800);
  let c = await chatOf(pl); if (!c.includes('lost one') || !c.includes('next one')) throw new Error('gap not repaired: ' + c);
  // 2. the LAST update gets lost and nothing follows: the heartbeat notices
  await pl.evaluate(() => window.__fpDropNext(1)); await say(gm, 'quiet loss'); await sleep(1500);
  c = await chatOf(pl); if (!c.includes('quiet loss')) throw new Error('trailing loss not repaired: ' + c);

  // 3. the link goes silent (no close event): noticed, rejoined, and the message typed meanwhile arrives once
  await pl.evaluate(() => window.__fpCut(4000)); await sleep(300);
  await say(pl, 'typed while cut off'); await sleep(1600);
  const mid = await pl.textContent('#netText'); if (!/slow|Lost|Reconnect|Connecting/i.test(mid)) throw new Error('silent link not noticed: ' + mid);
  const lowSig = await pl.evaluate(() => document.querySelector('#netSig .bars').className); if (!/q[01]/.test(lowSig)) throw new Error('bar did not drop when the link died: ' + lowSig);
  await pl.waitForFunction(() => /Connected/.test(document.querySelector('#netText').textContent), null, { timeout: 15000 }); await sleep(800);
  let dm = await chatOf(gm); if (dm.filter(x => x === 'typed while cut off').length !== 1) throw new Error('message during outage: ' + JSON.stringify(dm));
  // 4. the DM's confirmation gets lost: the player sends it again after reconnecting, but the DM only does it once
  await pl.evaluate(() => window.__fpDropNext(2)); await say(pl, 'ack lost'); await sleep(400);
  await pl.click('#netText'); await pl.click('.modal button:has-text("Reconnect now")'); await sleep(200); await pl.keyboard.press('Escape');
  await pl.waitForFunction(() => /Connected/.test(document.querySelector('#netText').textContent), null, { timeout: 15000 }); await sleep(800);
  dm = await chatOf(gm); if (dm.filter(x => x === 'ack lost').length !== 1) throw new Error('repeat not ignored: ' + JSON.stringify(dm.slice(-4)));
  c = await chatOf(pl); if (c.filter(x => x === 'ack lost').length !== 1) throw new Error('player view wrong: ' + c.slice(-4));
  // 5. the DM's connection window lists the player with their delay
  await gm.click('#netText'); await sleep(300); const win = await gm.textContent('.modal'); if (!/Rowan/.test(win) || !/\d+ ms/.test(win)) throw new Error('connection window: ' + win.slice(0, 200));
  await gm.screenshot({ path: shots + '/connection.png' }); await gm.keyboard.press('Escape');
  // 6. a player who vanishes without saying goodbye is dropped by the DM
  await pl.evaluate(() => window.__fpCut(60000)); await sleep(4500);
  const hs = await gm.textContent('#netText'); if (!/0 players/.test(hs)) throw new Error('vanished player not dropped: ' + hs);
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('network test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
