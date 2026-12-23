// Spell areas + saves, effects that count down, drawing (with DM-only), encounter builder, loot & XP, whispers, auras, height, backups window.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const fake = fs.readFileSync(path.join(__dirname, 'fakepeer.js'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 880 } });
  await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
  await ctx.addInitScript(fake);
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  const gm = await ctx.newPage(); watch(gm, 'DM');
  await gm.goto(APP + '#'); await gm.evaluate(() => { localStorage.setItem('tf-id', '"uDMDANA1"'); localStorage.setItem('tf-name', '"DM Dana"'); }); await gm.reload();
  await gm.fill('#myName', 'DM Dana'); await gm.fill('#newName', 'Extras Test'); await gm.click('#createBtn');
  await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(() => window.__tfAllowWeb()); await sleep(200);
  await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank map'); await gm.click('.ms-step button:has-text("Small room")'); await gm.click('.modal button:has-text("Create map")'); await sleep(300);
  const code = await gm.evaluate(() => location.hash.split('=')[1]);
  const pl = await ctx.newPage(); watch(pl, 'PL');
  await pl.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('tf-id', '"uPLAYER1"'); localStorage.setItem('tf-name', '"Rowan"'); } });
  await pl.goto(APP + '#join=' + code); await pl.waitForFunction(() => document.querySelector('#netText').textContent.includes('Connected'));
  const st = p => p.evaluate(() => window.__tfState());
  const mapOf = async p => { const S = await st(p); return Object.values(S.maps)[0]; };
  // set up: a player character and two goblins
  await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await pl.waitForSelector('.sheet'); await sleep(300);
  await pl.fill('.dname', 'Rowan'); await pl.press('.dname', 'Tab'); await sleep(500); await pl.click('.sheet button:has-text("Put on map")'); await sleep(400);
  await gm.evaluate(() => { for (const [n, x] of [['Gob A', 420], ['Gob B', 490]]) { window.__tfRequest({ type: 'sheet.upsert', sheet: { name: n, kind: 'monster', cr: '1/4', ac: 15, hp: { max: 7, cur: 7, temp: 0 } } }); const s = window.__tfState(); const id = Object.values(s.sheets).find(x => x.name === n).id; const mid = Object.keys(s.maps)[0]; window.__tfRequest({ type: 'token.add', mapId: mid, token: { name: n, sheetId: id, x, y: 350 } }); } });
  await sleep(400);
  // 1. spell area: the player drops a Fireball on the goblins
  await pl.click('#tools button[data-tool=aoe]'); await pl.click('#toolopts button:has-text("Fireball")');
  const at = await pl.evaluate(() => window.__tfScreen(490, 385)); await pl.mouse.click(at.x, at.y); await sleep(400);
  let panel = await pl.textContent('#toolopts'); if (!/Inside: .*Gob A.*Gob B|Inside: .*Gob B.*Gob A/.test(panel)) throw new Error('fireball did not catch both goblins: ' + panel);
  await pl.screenshot({ path: shots + '/aoe.png' });
  await pl.click('#toolopts button:has-text("Roll saves")'); await pl.waitForSelector('#overlay2'); await pl.fill('#overlay2 input[type=number]', '12'); await pl.click('#overlay2 button:has-text("Roll")'); await sleep(500);
  const chat = (await st(gm)).chat.map(c => c.text || '').join('\n'); if (!/Fireball: DEX save, DC 12/.test(chat) || !/Gob A: \d+/.test(chat)) throw new Error('save results missing: ' + chat.slice(-300));
  // a cone, aimed by dragging
  await pl.click('#toolopts button:has-text("Burning Hands")'); const o = await pl.evaluate(() => window.__tfScreen(630, 100)); await pl.mouse.move(o.x, o.y); await pl.mouse.down(); await pl.mouse.move(o.x - 120, o.y + 30, { steps: 4 }); await pl.mouse.up(); await sleep(300);
  const tm = Object.values((await mapOf(gm)).tmpls); if (tm.length !== 2 || !tm.some(t => t.shape === 'cone')) throw new Error('templates: ' + JSON.stringify(tm.map(t => t.shape)));
  // 2. effects: the player puts Bless on their own token (concentrating)
  await pl.click('#tools button[data-tool=move]'); const me = Object.values((await mapOf(pl)).tokens).find(t => t.name === 'Rowan'); const mp = await pl.evaluate(t => window.__tfScreen(t.x + 35, t.y + 35), me);
  await pl.mouse.click(mp.x, mp.y, { button: 'right' }); await pl.click('text=Add effect'); await pl.waitForSelector('#overlay2'); await pl.click('#overlay2 button:has-text("Bless")'); await pl.click('#overlay2 button:has-text("✨ Add")'); await sleep(700);
  let tk = Object.values((await mapOf(gm)).tokens).find(t => t.name === 'Rowan'); if (!tk.effects.length || tk.effects[0].left !== 10 || !tk.effects[0].conc) throw new Error('Bless not added: ' + JSON.stringify(tk.effects));
  const conc = Object.values((await st(gm)).sheets).find(s => s.name === 'Rowan').concentration; if (conc !== 'Bless') throw new Error('concentration not set: ' + conc);
  // a new round counts it down
  await gm.evaluate(() => window.__tfRequest({ type: 'init.set', init: { list: [{ name: 'Rowan', value: 12 }], turn: 0 }, newRound: true })); await sleep(300);
  tk = Object.values((await mapOf(gm)).tokens).find(t => t.name === 'Rowan'); if (tk.effects[0].left !== 9) throw new Error('no countdown: ' + tk.effects[0].left);
  await gm.click('#tabs button[data-tab=init]'); await sleep(200); const ip = await gm.textContent('#initPane'); if (!/Bless · 9/.test(ip)) throw new Error('initiative does not show the effect: ' + ip.slice(0, 300));
  // 3. drawing: the player draws a line; the DM draws a secret box
  await pl.click('#tools button[data-tool=draw]'); await pl.click('#toolopts button:has-text("Line")'); const a = await pl.evaluate(() => window.__tfScreen(100, 600)); await pl.mouse.move(a.x, a.y); await pl.mouse.down(); await pl.mouse.move(a.x + 150, a.y + 40, { steps: 5 }); await pl.mouse.up(); await sleep(300);
  await gm.click('#tools button[data-tool=draw]'); await gm.click('#toolopts button:has-text("Box")'); await gm.check('#toolopts input[type=checkbox] >> nth=-1'); const b = await gm.evaluate(() => window.__tfScreen(500, 550)); await gm.mouse.move(b.x, b.y); await gm.mouse.down(); await gm.mouse.move(b.x + 100, b.y + 80, { steps: 4 }); await gm.mouse.up(); await sleep(400);
  const dmD = (await mapOf(gm)).drawings.length, plD = (await mapOf(pl)).drawings.length; if (dmD !== 2 || plD !== 1) throw new Error('drawings DM ' + dmD + ' / player ' + plD);
  await gm.screenshot({ path: shots + '/draw-dm.png' });
  // 4. aura and height on the goblin
  await gm.click('#tools button[data-tool=move]'); const g = Object.values((await mapOf(gm)).tokens).find(t => t.name === 'Gob A'); const gp = await gm.evaluate(t => window.__tfScreen(t.x + 35, t.y + 35), g);
  await gm.mouse.click(gp.x, gp.y, { button: 'right' }); await gm.click('text=Aura…'); await gm.click('#overlay2 button:has-text("10 ft")'); await gm.click('#overlay2 button:has-text("Save")'); await sleep(300);
  await gm.mouse.click(gp.x, gp.y, { button: 'right' }); await gm.click('text=Height'); await gm.click('#overlay2 button:has-text("30 ft")'); await gm.click('#overlay2 button:has-text("Save")'); await sleep(300);
  const g2 = Object.values((await mapOf(pl)).tokens).find(t => t.name === 'Gob A'); if (!g2.aura || g2.aura.r !== 10 || g2.elev !== 30) throw new Error('aura/height: ' + JSON.stringify([g2.aura, g2.elev]));
  // 5. encounter builder
  await gm.click('#tabs button[data-tab=init]'); await gm.click('#initPane button:has-text("Encounter builder")'); await gm.waitForSelector('.enc');
  await gm.fill('.enc input[placeholder^="Find"]', 'Gob A'); await gm.click('.enc .item button:has-text("+")'); await gm.click('.enc .item button:has-text("+")'); await sleep(200);
  const encT = await gm.textContent('.enc'); if (!/×2/.test(encT) || !/Low|Moderate|High|Under low|Over high/.test(encT)) throw new Error('encounter builder: ' + encT.slice(0, 300));
  await gm.screenshot({ path: shots + '/encounter.png' });
  const before = Object.keys((await mapOf(gm)).tokens).length; await gm.click('.enc button:has-text("Add & place them all")'); await sleep(900);
  if (Object.keys((await mapOf(gm)).tokens).length !== before + 2) throw new Error('encounter not placed');
  // 6. loot & XP
  await gm.click('#initPane button:has-text("Loot & XP")'); await gm.waitForSelector('.loot-item'); await gm.fill('.modal input[type=number] >> nth=0', '300'); await gm.fill('.loot-item input >> nth=0', 'Potion of Healing'); await gm.click('.modal button:has-text("Give")'); await sleep(500);
  const ro = Object.values((await st(pl)).sheets).find(s => s.name === 'Rowan'); if (ro.xp !== 300 || !ro.inventory.some(i => i.name === 'Potion of Healing')) throw new Error('rewards: ' + ro.xp);
  // 7. whisper to the DM
  await pl.click('#tabs button[data-tab=chat]'); await pl.selectOption('#chatTo', { label: '🤫 DM' }); await pl.fill('#chatInput', 'I pocket the gem'); await pl.press('#chatInput', 'Enter'); await sleep(400);
  const w = (await st(gm)).chat.find(c => c.text === 'I pocket the gem'); if (!w || !w.whisper) throw new Error('whisper missing');
  await gm.click('#tabs button[data-tab=chat]'); await sleep(200); if (!(await gm.$('.msg.whisper'))) throw new Error('whisper not styled');
  // 8. backups window opens
  await gm.click('#gameBtn'); await gm.click('#backupBtn'); await gm.waitForSelector('.bk-body'); await sleep(300); await gm.screenshot({ path: shots + '/backups.png' });
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('extras test passed');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
