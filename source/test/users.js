// Users like Foundry: the DM makes users and gives them characters; players pick their user (with a password if set).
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
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM'); gm.on('dialog', async dlg => { await dlg.accept(gm.__answer || ''); });
  await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload();
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Users Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  // the DM makes a character, then users
  await gm.click('#tabs button[data-tab=sheets]'); await gm.click('#sheetsPane button:has-text("New")'); await gm.waitForSelector('.sheet'); await sleep(300);
  await gm.fill('.dname', 'Thorin'); await gm.press('.dname', 'Tab'); await sleep(300); await gm.click('.sheet button:has-text("close")'); await sleep(200);
  await gm.click('#gameBtn'); await gm.click('#usersBtn'); await gm.waitForSelector('.users-body');
  await gm.fill('.users-body input[placeholder^="User name"]', 'Sam'); await gm.fill('.users-body input[placeholder^="Password"]', 'dragon'); await gm.click('.users-body button:has-text("Add user")'); await sleep(900);
  await gm.fill('.users-body input[placeholder^="User name"]', 'Kim'); await gm.click('.users-body button:has-text("Add user")'); await sleep(300);
  const v = await gm.$eval('.usercard-dm:has-text("Sam") select', s => [...s.options].find(o => /^Thorin/.test(o.text)).value); await gm.selectOption('.usercard-dm:has-text("Sam") select', v); await sleep(400);
  await gm.screenshot({ path: shots + '/users-dm.png' });
  if (!/Thorin/.test(await gm.textContent('.usercard-dm:has-text("Sam")'))) throw new Error('Thorin not given to Sam');
  await gm.keyboard.press('Escape');
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const join = async (id, name) => { const p = await ctx.newPage(); watch(p, name); await p.addInitScript(([id, name]) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.removeItem('tf-logins'); localStorage.removeItem('tf-gid'); localStorage.setItem('tf-id', JSON.stringify(id)); localStorage.setItem('tf-name', JSON.stringify(name)); } }, [id, name]); await p.goto(APP + '#join=' + code); return p; };
  // 1. a player joins: sees the users, wrong password fails, right one gets Thorin
  await gm.evaluate(() => localStorage.removeItem('tf-logins'));
  const p1 = await join('uLAPTOP01', 'Sammy'); await p1.waitForSelector('.usercard'); await sleep(200);
  await p1.screenshot({ path: shots + '/users-pick.png' });
  const cards = await p1.$$eval('.usercard', cs => cs.map(c => c.textContent)); if (cards.length !== 2 || !/Thorin/.test(cards.find(c => /Sam/.test(c)))) throw new Error('picker wrong: ' + cards);
  await p1.click('.usercard:has-text("Sam")'); await p1.fill('.modal input[type=password]', 'wrong'); await p1.click('.modal button:text-is("Join")'); await sleep(900);
  if (!/Wrong password/.test(await p1.textContent('.modal'))) throw new Error('wrong password accepted?');
  await p1.fill('.modal input[type=password]', 'dragon'); await p1.click('.modal button:text-is("Join")'); await p1.waitForFunction(() => /Sam/.test(document.querySelector('#accountBtn').textContent), null, { timeout: 8000 });
  const st1 = await p1.evaluate(() => { const S = window.__tfState(); const t = Object.values(S.sheets).find(s => s.name === 'Thorin'); return { mine: t && t.ownerId === Object.values(S.players).find(p => p.name === 'Sam').id, acc: JSON.stringify(S.accounts) }; });
  if (!st1.mine) throw new Error('Thorin not mine after login'); if (st1.acc !== '{}') throw new Error('accounts leaked to player: ' + st1.acc);
  // 2. someone copies Sam's id without the password: they don't get in as Sam
  const samId = await gm.evaluate(() => Object.values(window.__tfState().accounts).find(a => a.user === 'Sam').pid);
  const spy = await join(samId, 'Spy'); await spy.waitForSelector('.usercard', { timeout: 8000 }); await sleep(300);
  if (/Sam/.test(await spy.textContent('#accountBtn'))) throw new Error('spoofed id got in as Sam');
  await spy.click('.modal button:has-text("guest")'); await sleep(500);
  const spyId = await spy.evaluate(() => { const S = window.__tfState(); return S && Object.keys(S.players).find(k => S.players[k].name === 'Spy'); });
  if (!spyId || spyId === samId) throw new Error('spy seated as Sam: ' + spyId);
  // 3. Sam logs in from a second computer: the first window is signed out; reloading logs in by itself
  await spy.evaluate(() => localStorage.removeItem('tf-logins'));
  const p2 = await join('uDESKTOP2', 'Sam at home'); await p2.waitForSelector('.usercard'); await p2.click('.usercard:has-text("Sam")'); await p2.fill('.modal input[type=password]', 'dragon'); await p2.click('.modal button:text-is("Join")');
  await p2.waitForFunction(() => /Sam/.test(document.querySelector('#accountBtn').textContent), null, { timeout: 8000 }); await sleep(600);
  if (!(await p1.evaluate(() => !document.querySelector('#home').classList.contains('hidden')))) throw new Error('first window not signed out');
  await p2.reload(); await p2.waitForFunction(() => /Sam/.test((document.querySelector('#accountBtn') || {}).textContent || ''), null, { timeout: 10000 });
  // 4. Kim has no password: one click
  await p2.evaluate(() => localStorage.removeItem('tf-logins'));
  const p3 = await join('uTABLET03', 'K'); await p3.waitForSelector('.usercard'); await p3.click('.usercard:has-text("Kim")'); await p3.waitForFunction(() => /Kim/.test(document.querySelector('#accountBtn').textContent), null, { timeout: 8000 });
  // 5. the DM turns guests off: the picker has no guest button
  await gm.click('#gameBtn'); await gm.click('#usersBtn'); await gm.uncheck('.users-body input[type=checkbox]'); await gm.keyboard.press('Escape');
  const p4 = await join('uPHONE004', 'New'); await p4.waitForSelector('.usercard'); await sleep(200); if (await p4.$('.modal button:has-text("guest")')) throw new Error('guest button shown when guests are off');
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('users test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
