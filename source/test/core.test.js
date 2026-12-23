// Rules tests: node test/core.test.js (from the source folder)
const assert = require('assert');
require('../src/core.js');
const T = globalThis.TF;
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };

t('dice: advantage keeps the higher d20 and reports the natural roll', () => {
  for (let i = 0; i < 200; i++) { const r = T.roll('2d20kh1+5'); const [a, b] = r.parts[0].rolls.map(x => x[0]); assert.strictEqual(r.nat, Math.max(a, b)); assert.strictEqual(r.total, Math.max(a, b) + 5); }
  for (let i = 0; i < 200; i++) { const r = T.roll('2d20kl1'); const [a, b] = r.parts[0].rolls.map(x => x[0]); assert.strictEqual(r.nat, Math.min(a, b)); }
  const s = T.roll('4d6dl1'); assert.strictEqual(s.parts[0].dropped.filter(Boolean).length, 1);
  assert.strictEqual(T.critDice('1d8+2d6+3'), '2d8+4d6+3');
});
t('proficiency, modifiers, skills and saves', () => {
  const s = T.blankSheet('p'); s.level = 9; s.abil.DEX.score = 18; s.abil.WIS.score = 13; s.abil.DEX.save = true; s.skills.stealth = 2; s.skills.perception = 1;
  assert.strictEqual(T.profBonus(s), 4); assert.strictEqual(T.abilMod(s, 'DEX'), 4);
  assert.strictEqual(T.skillBonus(s, 'stealth', '2024'), 12); assert.strictEqual(T.passive(s, 'perception', '2024'), 15);
  assert.strictEqual(T.saveBonus(s, 'DEX', '2024'), 8);
  s.jack = true; assert.strictEqual(T.skillBonus(s, 'arcana', '2024'), 2);
  const m = T.blankSheet(null, 'monster'); m.cr = '1/4'; assert.strictEqual(T.profBonus(m), 2); m.cr = '17'; assert.strictEqual(T.profBonus(m), 6);
});
t('exhaustion differs between the 2014 and 2024 rules', () => {
  const s = T.blankSheet('p'); s.exhaustion = 2; s.speed = 30; s.hp = { max: 20, cur: 20, temp: 0 };
  assert.strictEqual(T.speedOf(s, '2014'), 15); assert.strictEqual(T.speedOf(s, '2024'), 20);
  assert.strictEqual(T.saveBonus(s, 'STR', '2024'), -4); assert.strictEqual(T.saveBonus(s, 'STR', '2014'), 0);
  s.exhaustion = 4; assert.strictEqual(T.hpMax(s, '2014'), 10); assert.strictEqual(T.hpMax(s, '2024'), 20);
});
t('attack bonus and damage for finesse and spell attacks', () => {
  const s = T.sanitizeSheet(Object.assign(T.blankSheet('p'), { level: 5, abil: { STR: { score: 10 }, DEX: { score: 16 }, CON: { score: 10 }, INT: { score: 18 }, WIS: { score: 10 }, CHA: { score: 10 } }, spellcasting: { ability: 'INT' } }));
  assert.deepStrictEqual([T.attackInfo(s, { ability: 'finesse', damage: '1d6' }, '2024').hit, T.attackInfo(s, { ability: 'finesse', damage: '1d6' }, '2024').dmg], [6, '1d6+3']);
  assert.strictEqual(T.attackInfo(s, { ability: 'spell', damage: '1d10', addMod: false }, '2024').hit, 7);
  assert.strictEqual(T.spellDC(s), 15);
});
t('damage: temp HP, resistance, 0 HP and massive damage', () => {
  const s = T.blankSheet('p'); s.hp = { max: 12, cur: 12, temp: 5 };
  T.takeDamage(s, 8, '2024'); assert.strictEqual(s.hp.temp, 0); assert.strictEqual(s.hp.cur, 9);
  assert.strictEqual(T.damageScale({ resist: 'fire, cold' }, 'fire').k, 0.5);
  assert.strictEqual(T.damageScale({ resist: 'bludgeoning, piercing, and slashing from nonmagical attacks' }, 'slashing', true).k, 1);
  assert.strictEqual(T.damageScale({ immune: 'poison' }, 'poison').k, 0);
  T.takeDamage(s, 9, '2024'); assert.strictEqual(s.hp.cur, 0); assert.ok(!s.dead);
  T.takeDamage(s, 3, '2024', true); assert.strictEqual(s.deathSaves.f, 2);
  const k = T.blankSheet('p'); k.hp = { max: 10, cur: 5, temp: 0 }; T.takeDamage(k, 16, '2014'); assert.ok(k.dead);
});
t('host: an attack on the map hits AC, applies damage and moves are limited by speed', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM', '2014')); g.players.p = { id: 'p', name: 'P' };
  const run = (req, who) => { const r = T.handleRequest(g, req, who); if (r.error) throw new Error(r.error); r.ops.forEach(o => T.apply(g, o)); return r; };
  const gm = { id: 'dm', isGM: true };
  run({ type: 'map.add', name: 'm', w: 1000, h: 1000, grid: 50 }, gm); const mid = g.activeMapId;
  const hero = T.blankSheet('p'); hero.abil.STR.score = 30; hero.level = 20; hero.attacks.push({ name: 'Club', ability: 'STR', damage: '1d4', type: 'bludgeoning', range: '5' });
  run({ type: 'sheet.upsert', sheet: hero }, { id: 'p' }); const hid = Object.keys(g.sheets)[0];
  const ogre = T.blankSheet(null, 'monster'); ogre.ac = 1; ogre.hp = { max: 500, cur: 500, temp: 0 }; run({ type: 'sheet.upsert', sheet: ogre }, gm); const oid = Object.keys(g.sheets).find(k => k !== hid);
  run({ type: 'token.add', mapId: mid, token: { x: 0, y: 0, sheetId: hid } }, gm); run({ type: 'token.add', mapId: mid, token: { x: 50, y: 0, sheetId: oid } }, gm);
  const [a, b] = Object.values(g.maps[mid].tokens);
  assert.strictEqual(T.tokenDistance(g.maps[mid], a, b), 5);
  let hits = 0; for (let i = 0; i < 20; i++) { const r = run({ type: 'attack', mapId: mid, attackerToken: a.id, targetToken: b.id, attack: 0 }, { id: 'p' }); if (r.ops.at(-1).msg.combat.hit) hits++; }
  assert.ok(hits >= 14, 'almost every attack against AC 1 with +16 hits (only natural 1s miss)'); assert.ok(g.sheets[oid].hp.cur < 500);
  run({ type: 'init.set', init: { list: [{ name: 'P', value: 10, sheetId: hid }] } }, gm);
  assert.throws(() => run({ type: 'token.update', mapId: mid, id: a.id, patch: { x: 50 * 7 } }, { id: 'p' }), /Not enough movement/);
  run({ type: 'token.update', mapId: mid, id: a.id, patch: { x: 0, y: 50 * 6 } }, { id: 'p' });
  assert.strictEqual(g.init.moved[a.id], 30);
  run({ type: 'dash', mapId: mid, id: a.id }, { id: 'p' }); run({ type: 'token.update', mapId: mid, id: a.id, patch: { x: 0, y: 0 } }, { id: 'p' });
});
t('homebrew: monster stat blocks, spells, items and sections', () => {
  const text = '# My World\nIntro\n\\page\n{{monster,frame\n## Bog Goblin\n*Small humanoid*\n**Armor Class** :: 13\n**Hit Points** :: 9 (2d6+2)\n**Speed** :: 30 ft.\n|8 (-1)|14 (+2)|12 (+1)|10 (+0)|8 (-1)|8 (-1)|\n**Skills** :: Stealth +6\n**Challenge** :: 1/4\n### Actions\n***Spear.*** *Melee Weapon Attack:* +4 to hit, reach 5 ft., one target. *Hit:* 5 (1d6 + 2) piercing damage.\n}}\n\n___\n> ## Old Wolf\n> *Medium beast*\n> - **Armor Class** 13\n> - **Hit Points** 11 (2d8 + 2)\n> |12 (+1)|15 (+2)|12 (+1)|3 (-4)|12 (+1)|6 (-2)|\n> ### Actions\n> ***Bite.*** *Melee Weapon Attack:* +4 to hit, reach 5 ft., one target. *Hit:* 7 (2d4 + 2) piercing damage.\n\n#### Tide Bolt\n*1st-level evocation*\nA wave.\n\n### Ring of Tides\n*Ring, rare (requires attunement)*\nWet.';
  const p = T.parseBrew(text);
  assert.deepStrictEqual(p.monsters.map(m => m.name), ['Bog Goblin', 'Old Wolf']);
  const g = p.monsters[0]; assert.strictEqual(g.ac, 13); assert.strictEqual(g.hp.max, 9); assert.strictEqual(g.attacks[0].fixedHit, 4); assert.strictEqual(g.attacks[0].damage, '1d6+2'); assert.strictEqual(T.skillBonus(g, 'stealth', '2024'), 6);
  assert.strictEqual(p.monsters[1].attacks[0].damage, '2d4+2');
  assert.deepStrictEqual(p.spells.map(s => [s.name, s.level]), [['Tide Bolt', 1]]); assert.deepStrictEqual(p.items.map(s => s.name), ['Ring of Tides']);
  assert.strictEqual(T.brewId('https://homebrewery.naturalcrit.com/share/KZgNqT3BgisW'), 'KZgNqT3BgisW');
});
t('markdown is made safe', () => {
  const h = T.mdToHtml('<script>alert(1)</script><img src=x onerror=alert(1)>\n# T\n[x](javascript:alert(1)) <b onclick="x">hi</b>\n![](http://insecure/a.png)');
  assert.ok(!/<script|onerror=|onclick=|href="javascript/i.test(h), h); assert.ok(!/<img[^>]*http:/.test(h), h);
});
t('players never see DM-only homebrew or monster sheets', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); g.players.p = { id: 'p', name: 'P' };
  let r = T.handleRequest(g, { type: 'homebrew.add', doc: { title: 'Secret', text: '# Boss\nHidden' } }, { id: 'dm', isGM: true }); r.ops.forEach(o => T.apply(g, o));
  assert.strictEqual(Object.keys(T.viewFor(g, 'p').homebrew).length, 0);
  assert.strictEqual(T.opsFor(r.ops, 'p')[0].type, 'homebrew.delete');
  assert.ok(T.handleRequest(g, { type: 'homebrew.add', doc: { title: 'x', text: 'y' } }, { id: 'p' }).error);
  const id = Object.keys(g.homebrew)[0]; r = T.handleRequest(g, { type: 'homebrew.vis', id, vis: 'all' }, { id: 'dm', isGM: true }); r.ops.forEach(o => T.apply(g, o));
  assert.strictEqual(Object.keys(T.viewFor(g, 'p').homebrew).length, 1);
});
t('SRD monster data becomes a sheet', () => {
  const sh = T.fromSRDMonster({ name: 'Goblin', size: 'Small', type: 'humanoid', armor_class: [{ type: 'armor', value: 15 }], hit_points: 7, hit_points_roll: '2d6', speed: { walk: '30 ft.' }, strength: 8, dexterity: 14, constitution: 10, intelligence: 10, wisdom: 8, charisma: 8, challenge_rating: 0.25,
    proficiencies: [{ value: 6, proficiency: { index: 'skill-stealth', name: 'Skill: Stealth' } }], special_abilities: [{ name: 'Nimble Escape', desc: 'Disengage or Hide as a bonus action.' }],
    actions: [{ name: 'Scimitar', desc: 'Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) slashing damage.', attack_bonus: 4, damage: [{ damage_type: { name: 'Slashing' }, damage_dice: '1d6+2' }] }] });
  assert.strictEqual(sh.ac, 15); assert.strictEqual(sh.cr, '1/4'); assert.strictEqual(T.skillBonus(sh, 'stealth', '2014'), 6); assert.strictEqual(sh.attacks[0].type, 'slashing'); assert.strictEqual(sh.features[0].name, 'Nimble Escape');
});
t('maps: cell width, scale and token rescaling', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); const gm = { id: 'dm', isGM: true };
  const run = req => { const r = T.handleRequest(g, req, gm); if (r.error) throw new Error(r.error); r.ops.forEach(o => T.apply(g, o)); };
  run({ type: 'map.add', name: 'm', w: 25 * 70, h: 20 * 70, grid: 70, ft: 10 }); const m = g.maps[g.activeMapId];
  run({ type: 'token.add', mapId: m.id, token: { x: 140, y: 70 } }); run({ type: 'token.add', mapId: m.id, token: { x: 420, y: 70 } });
  const [a, b] = Object.values(m.tokens); assert.strictEqual(T.tokenDistance(m, a, b), 40); assert.strictEqual(T.moveFeet(m, 0, 0, 210, 0), 30);
  run({ type: 'map.update', id: m.id, patch: { w: 25 * 140, h: 20 * 140, grid: { size: 140 }, scaleTokens: 2 } });
  assert.deepStrictEqual([a.x, a.y, b.x], [280, 140, 840]); assert.strictEqual(T.tokenDistance(m, a, b), 40); assert.strictEqual(m.w, 3500);
});
t('skills: choose the ability, rename, hide and add custom skills', () => {
  const s = T.sanitizeSheet(Object.assign(T.blankSheet('p'), { skillAbil: { athletics: 'DEX', bogus: 'STR' }, skillNames: { arcana: 'Magic Lore' }, skillHidden: ['animal', 'nope'], customSkills: [{ name: 'Piloting', abil: 'DEX' }], skills: { athletics: 1 } }));
  s.abil.DEX.score = 16; const ck = s.customSkills[0].key; s.skills[ck] = 2; const k = T.sanitizeSheet(s);
  assert.strictEqual(T.skillsOf(k).length, 18); assert.ok(!T.findSkill(k, 'animal')); assert.strictEqual(T.findSkill(k, 'arcana')[1], 'Magic Lore');
  assert.strictEqual(T.skillBonus(k, 'athletics', '2024'), 5); assert.strictEqual(T.skillBonus(k, ck, '2024'), 7); assert.deepStrictEqual(Object.keys(k.skillAbil), ['athletics']);
});
t('initiative: higher total first, then higher Dexterity score', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); const gm = { id: 'dm', isGM: true };
  for (const [id, dex] of [['a', 12], ['b', 18], ['c', 8]]) { const sh = T.blankSheet('dm'); sh.id = id; sh.name = id; sh.abil.DEX.score = dex; g.sheets[id] = sh; }
  for (const [id, f] of [['a', '10'], ['b', '10'], ['c', '15']]) T.handleRequest(g, { type: 'roll', formula: f, init: { name: id, sheetId: id } }, gm).ops.forEach(o => T.apply(g, o));
  assert.deepStrictEqual(g.init.list.map(e => e.name), ['c', 'b', 'a']);
});
t('Roll20 import: a 5E by Roll20 character and an NPC', () => {
  const [pc] = T.importSheets(require('./fixtures/roll20-pc.json'));
  assert.strictEqual(pc.name, 'Lyra Ashvale'); assert.strictEqual(pc.kind, 'pc'); assert.strictEqual(pc.cls, 'Wizard'); assert.strictEqual(pc.level, 5);
  assert.deepStrictEqual(pc.hp, { max: 32, cur: 27, temp: 3 }); assert.strictEqual(pc.abil.INT.score, 17); assert.ok(pc.abil.INT.save && pc.abil.WIS.save && !pc.abil.STR.save);
  assert.strictEqual(pc.skills.arcana, 2); assert.strictEqual(pc.skills.history, 1); assert.ok(!pc.skills.stealth);
  assert.strictEqual(T.skillBonus(pc, 'arcana', '2014'), 3 + 6);
  assert.deepStrictEqual(pc.spellcasting.slots[1], { max: 4, used: 3 }); assert.strictEqual(pc.spellcasting.ability, 'INT');
  assert.deepStrictEqual(pc.spells.map(x => [x.name, x.level]), [['Fire Bolt', 0], ['Shield', 1], ['Fireball', 3]]);
  assert.strictEqual(T.attackInfo(pc, pc.attacks[0], '2014').hit, 6); assert.strictEqual(pc.coins.gp, 112); assert.strictEqual(pc.languages, 'Elvish');
  const [npc] = T.importSheets(require('./fixtures/roll20-npc.json'));
  assert.strictEqual(npc.kind, 'monster'); assert.strictEqual(npc.ac, 17); assert.strictEqual(npc.size, 'Small'); assert.strictEqual(npc.cr, '1');
  assert.strictEqual(T.attackInfo(npc, npc.attacks[0], '2014').hit, 4); assert.strictEqual(T.skillBonus(npc, 'stealth', '2014'), 6);
  assert.deepStrictEqual(npc.features.map(f => f.kind).sort(), ['action', 'reaction', 'trait']);
  assert.throws(() => T.importSheets({ attribs: [{ name: 'foo', current: '1' }] }), /Roll20/);
  // a list of characters (API script export)
  assert.strictEqual(T.importSheets({ characters: [require('./fixtures/roll20-pc.json'), require('./fixtures/roll20-npc.json').character] }).length, 2);
});
t('a player character gets one token per map; saving nothing is refused', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); g.players.p = { id: 'p', name: 'P' }; const gm = { id: 'dm', isGM: true }, pl = { id: 'p' };
  const run = (r, who) => { const o = T.handleRequest(g, r, who || gm); o.ops.forEach(x => T.apply(g, x)); return o; };
  run({ type: 'map.add', name: 'm', w: 700, h: 700, grid: 70, ox: 10, oy: 20, activate: true }); const mid = g.activeMapId; assert.ok(mid); assert.strictEqual(g.maps[mid].grid.ox, 10);
  const sh = T.blankSheet('p', 'pc'); sh.name = 'Hero'; run({ type: 'sheet.upsert', sheet: sh }, pl); const sid = Object.keys(g.sheets)[0];
  run({ type: 'token.add', mapId: mid, token: { name: 'Hero', sheetId: sid, x: 0, y: 0 } }, pl);
  const again = run({ type: 'token.add', mapId: mid, token: { name: 'Hero', sheetId: sid, x: 70, y: 0 } }, pl);
  assert.ok(again.error || (again.reply && again.reply.error) || again.ops.length === 0); assert.strictEqual(Object.keys(g.maps[mid].tokens).length, 1);
  const n0 = Object.keys(g.sheets).length; run({ type: 'sheet.upsert', sheet: null }, pl); assert.strictEqual(Object.keys(g.sheets).length, n0);
});
t('speed: fly/swim/climb, Haste and Slow, bonuses, conditions and the token\'s movement mode', () => {
  const s = T.sanitizeSheet({ name: 'x', speed: 30, speedText: 'fly 60 ft., swim 40 ft.' });
  assert.deepStrictEqual([s.speeds.fly, s.speeds.swim, s.speeds.climb], [60, 40, 0]);
  assert.strictEqual(T.speedOf(s, '2024', 'climb'), 15); assert.strictEqual(T.speedOf(s, '2024', 'burrow'), 0);
  s.speedFx = ['haste']; assert.strictEqual(T.speedOf(s, '2024'), 60); assert.strictEqual(T.speedOf(s, '2024', 'fly'), 120);
  s.speedFx = ['longstrider', 'slow']; assert.strictEqual(T.speedOf(s, '2024'), 20);
  s.speedFx = []; s.speedBonus = -10; assert.strictEqual(T.speedOf(s, '2024'), 20); s.speedBonus = 0;
  assert.strictEqual(T.speedOf(s, '2024', 'walk', ['restrained']), 0); assert.strictEqual(T.speedOf(s, '2024', 'walk', ['prone']), 15); assert.strictEqual(T.speedOf(s, '2024', 'walk', ['hasted']), 60);
  s.speedFx = ['nonsense', 'haste']; assert.deepStrictEqual(T.sanitizeSheet(s).speedFx, ['haste']);
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); g.players.p = { id: 'p', name: 'P' }; const gm = { id: 'dm', isGM: true }, pl = { id: 'p' };
  const run = (r, who) => { const o = T.handleRequest(g, r, who || gm); o.ops.forEach(x => T.apply(g, x)); return o; };
  run({ type: 'map.add', name: 'm', w: 700, h: 700, grid: 70 }); const mid = g.activeMapId;
  const sh = T.blankSheet('p', 'pc'); sh.name = 'Bird'; sh.speeds = { fly: 50 }; run({ type: 'sheet.upsert', sheet: sh }, pl); const sid = Object.keys(g.sheets)[0];
  run({ type: 'token.add', mapId: mid, token: { name: 'Bird', sheetId: sid } }, pl); const tid = Object.keys(g.maps[mid].tokens)[0]; const tok = g.maps[mid].tokens[tid];
  assert.strictEqual(T.tokenSpeed(g, tok), 30); run({ type: 'token.update', mapId: mid, id: tid, patch: { move: 'fly' } }, pl); assert.strictEqual(T.tokenSpeed(g, tok), 50);
  run({ type: 'token.update', mapId: mid, id: tid, patch: { move: 'teleport' } }, pl); assert.strictEqual(tok.move, 'walk');
});
t('spell areas, saves, effects that count down, concentration, awards, whispers, drawings, encounter maths, elevation', () => {
  const g = T.upgrade(T.newCampaign('t', 'dm', 'DM')); g.edition = '2014'; g.players.p = { id: 'p', name: 'Pia' }; g.players.q = { id: 'q', name: 'Quinn' }; const gm = { id: 'dm', isGM: true }, pl = { id: 'p' };
  const run = (r, who) => { const o = T.handleRequest(g, r, who || gm); if (!o.error) o.ops.forEach(x => T.apply(g, x)); return o; };
  run({ type: 'map.add', name: 'm', w: 1400, h: 1400, grid: 70 }); const mid = g.activeMapId; const M = () => g.maps[mid];
  const mk = (name, kind, owner, x, y, dex) => { const s = T.blankSheet(owner, kind); s.name = name; s.hp = { max: 30, cur: 30, temp: 0 }; s.abil.DEX.score = dex || 10; run({ type: 'sheet.upsert', sheet: s }, owner === 'p' ? pl : gm); const sid = Object.values(g.sheets).find(x => x.name === name).id; run({ type: 'token.add', mapId: mid, token: { name, sheetId: sid, x, y } }, owner === 'p' ? pl : gm); return sid; };
  const cleric = mk('Cleric', 'pc', 'p', 0, 0); mk('Gob A', 'monster', null, 700, 700); mk('Gob B', 'monster', null, 770, 700); mk('Far Gob', 'monster', null, 1300, 0);
  // a 20 ft radius fireball centred between the goblins hits both, not the far one
  run({ type: 'tmpl.set', mapId: mid, t: { shape: 'circle', x: 770, y: 735, size: 20, label: 'Fireball' } }); const tid = Object.keys(M().tmpls)[0];
  const hits = T.templateHits(M(), M().tmpls[tid]).map(id => M().tokens[id].name).sort(); assert.deepStrictEqual(hits, ['Gob A', 'Gob B']);
  // cone pointing right from the cleric reaches 15 ft (3 squares)
  const cone = T.handleRequest(g, { type: 'tmpl.set', mapId: mid, t: { shape: 'cone', x: 70, y: 35, size: 15, angle: 0 } }, pl).ops[0].t; assert.strictEqual(cone.ownerId, 'p');
  const sv = run({ type: 'tmpl.saves', mapId: mid, id: tid, ability: 'DEX', dc: 30, damage: '8d6', dtype: 'fire', apply: true });
  const msg = sv.ops.find(o => o.type === 'chat').msg.text; assert.ok(/Gob A/.test(msg) && /fails/.test(msg)); assert.ok(Object.values(g.sheets).filter(s => /Gob [AB]/.test(s.name)).every(s => s.hp.cur < 30));
  assert.ok(T.handleRequest(g, { type: 'tmpl.delete', mapId: mid, id: tid }, pl).ops.length === 0); // not the player's
  // Bless from the cleric, concentrating, 2 rounds
  const ctok = Object.values(M().tokens).find(t => t.name === 'Cleric').id;
  run({ type: 'effect.add', mapId: mid, ids: [ctok], effect: { name: 'Bless', rounds: 2, conc: true, src: cleric } }, pl);
  assert.strictEqual(M().tokens[ctok].effects[0].left, 2);
  run({ type: 'init.set', init: { list: [{ name: 'Cleric', value: 10 }], turn: 0 }, newRound: true }); assert.strictEqual(M().tokens[ctok].effects[0].left, 1);
  // the cleric stops concentrating: Bless ends
  const c = JSON.parse(JSON.stringify(g.sheets[cleric])); c.concentration = 'Bless'; run({ type: 'sheet.upsert', sheet: c }, pl);
  c.concentration = ''; const end = run({ type: 'sheet.upsert', sheet: c }, pl); assert.strictEqual(M().tokens[ctok].effects.length, 0); assert.ok(end.ops.some(o => o.type === 'chat' && /stopped concentrating/.test(o.msg.text)));
  // an effect running out by itself
  run({ type: 'effect.add', mapId: mid, ids: [ctok], effect: { name: 'Shield', rounds: 1 } }); const r2 = run({ type: 'init.set', init: { list: [{ name: 'Cleric', value: 10 }], turn: 0 }, newRound: true });
  assert.strictEqual(M().tokens[ctok].effects.length, 0); assert.ok(r2.ops.some(o => o.type === 'chat' && /Ended: Shield/.test(o.msg.text)));
  // awards
  run({ type: 'award', to: [cleric], xp: 300, coins: { gp: 50 }, items: [{ name: 'Potion of Healing', qty: 2 }], reason: 'Goblin cave' });
  assert.strictEqual(g.sheets[cleric].xp, 300); assert.strictEqual(g.sheets[cleric].coins.gp, 50); assert.ok(g.sheets[cleric].inventory.some(i => i.name === 'Potion of Healing' && i.qty === 2));
  // whispers reach only the sender, the target and the DM
  const w = T.handleRequest(g, { type: 'chat', text: '/w quinn meet me by the well' }, pl).ops[0].msg; assert.deepStrictEqual(w.to.sort(), ['dm', 'p', 'q']); assert.strictEqual(w.text, 'meet me by the well');
  assert.ok(T.handleRequest(g, { type: 'chat', text: '/w nobody hi' }, pl).error);
  // drawings: DM-only ones never reach players
  run({ type: 'draw.add', mapId: mid, d: { kind: 'line', pts: [[0, 0], [100, 100]], gmOnly: true } }); run({ type: 'draw.add', mapId: mid, d: { kind: 'pen', pts: [[5, 5], [6, 6]] } }, pl);
  assert.strictEqual(T.viewFor(g, 'p').maps[mid].drawings.length, 1); assert.strictEqual(M().drawings.length, 2);
  assert.strictEqual(T.handleRequest(g, { type: 'draw.delete', mapId: mid, all: true }, pl).ops[0].ids.length, 1);
  // encounter maths (2014: 4 level-3 PCs vs 4 goblins at CR 1/4 = 200 XP x2 = 400: Easy is 300, Medium 600)
  const e14 = T.encounterDifficulty([3, 3, 3, 3], ['1/4', '1/4', '1/4', '1/4'], '2014'); assert.strictEqual(e14.adjusted, 400); assert.strictEqual(e14.rating, 'Easy');
  const e24 = T.encounterDifficulty([5, 5, 5, 5], ['8'], '2024'); assert.strictEqual(e24.xp, 3900); assert.strictEqual(e24.rating, 'High'); assert.strictEqual(T.encounterDifficulty([5, 5, 5, 5], ['5', '2'], '2024').rating, 'Moderate');
  // flying: 30 ft up counts as 30 ft away
  const a = { x: 0, y: 0, size: 1, elev: 30 }, b = { x: 70, y: 0, size: 1, elev: 0 }; assert.strictEqual(T.tokenDistance(M(), a, b), 30);
});
t('grid rules: diagonals, hexes, units, map copies, layers', () => {
  const st = T.newCampaign('G', 'gm', 'Dana'); const gm = { id: 'gm', isGM: true };
  let r = T.handleRequest(st, { type: 'map.add', name: 'A', w: 700, h: 700, grid: 70 }, gm); r.ops.forEach(o => T.apply(st, o)); const m = Object.values(st.maps)[0];
  assert.strictEqual(T.moveFeet(m, 0, 0, 210, 210), 15);           // 5e: every diagonal 5 ft
  m.grid.diag = 'alt'; assert.strictEqual(T.moveFeet(m, 0, 0, 210, 210), 20); // 5-10-5
  m.grid.diag = 'true'; assert.strictEqual(T.moveFeet(m, 0, 0, 210, 210), 20); // 4.24 squares → 4
  m.grid.diag = '5e'; m.grid.type = 'hex';
  const a = T.hexCentre(m, 35, 35), b = T.hexCentre(m, 35 + 70 * 3, 35);
  assert.strictEqual(T.gridSteps(m, a.x, a.y, b.x, b.y), 3);
  r = T.handleRequest(st, { type: 'map.update', id: m.id, patch: { grid: { unit: 'm', diag: 'alt', type: 'square' }, archived: true, order: 4 } }, gm); r.ops.forEach(o => T.apply(st, o));
  assert.strictEqual(T.gridUnit(m), 'm'); assert.strictEqual(m.grid.diag, 'alt'); assert.strictEqual(m.archived, true); assert.strictEqual(m.order, 4);
  r = T.handleRequest(st, { type: 'token.add', mapId: m.id, token: { name: 'Table', x: 0, y: 0, layer: 'map' } }, gm); r.ops.forEach(o => T.apply(st, o));
  const tk = Object.values(m.tokens)[0]; assert.strictEqual(tk.layer, 'map');
  r = T.handleRequest(st, { type: 'token.update', mapId: m.id, id: tk.id, patch: { layer: 'gm' } }, gm); r.ops.forEach(o => T.apply(st, o)); assert.strictEqual(tk.layer, 'gm');
  r = T.handleRequest(st, { type: 'map.duplicate', id: m.id }, gm); r.ops.forEach(o => T.apply(st, o));
  const copy = Object.values(st.maps).find(x => x.id !== m.id); assert.ok(/copy/.test(copy.name)); assert.strictEqual(Object.keys(copy.tokens).length, 1); assert.notStrictEqual(Object.keys(copy.tokens)[0], tk.id);
  assert.ok(T.handleRequest(st, { type: 'map.duplicate', id: m.id }, { id: 'p1', isGM: false }).error);
});
console.log(n + ' tests passed');
