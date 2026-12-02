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
console.log(n + ' tests passed');
