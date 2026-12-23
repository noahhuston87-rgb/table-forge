/* ===== Table Forge — core game logic for D&D 5e (no DOM) ===== */
(function (root) {
  'use strict';

  // ---------- utils ----------
  function rnd(n) { // uniform 1..n
    const g = (root.crypto && root.crypto.getRandomValues) ? root.crypto : null;
    if (g) { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; let v; do { g.getRandomValues(a); v = a[0]; } while (v >= lim); return (v % n) + 1; }
    return Math.floor(Math.random() * n) + 1;
  }
  function uid(len) { const c = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < (len || 10); i++) s += c[rnd(c.length) - 1]; return s; }
  function code(len) { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < (len || 6); i++) s += c[rnd(c.length) - 1]; return s; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { v = Number(v); if (!isFinite(v)) v = (a <= 0 && b >= 0) ? 0 : a; return Math.max(a, Math.min(b, v)); }
  function str(v, max) { return String(v == null ? '' : v).slice(0, max || 200); }
  function isImg(u) { return typeof u === 'string' && (u.startsWith('data:image/') || u.startsWith('https://')); }
  const sgn = n => (n >= 0 ? '+' + n : String(n));

  // ---------- D&D 5e rules data ----------
  // Two rule sets: '2014' (the original 5th edition books) and '2024' (the revised books). Each game picks one and the DM can switch.
  const EDITIONS = { '2014': '5e (2014 rules)', '2024': '5e (2024 rules)' };
  const ABILS = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const ABIL_NAMES = { STR: 'Strength', DEX: 'Dexterity', CON: 'Constitution', INT: 'Intelligence', WIS: 'Wisdom', CHA: 'Charisma' };
  const SKILLS = [['acrobatics', 'Acrobatics', 'DEX'], ['animal', 'Animal Handling', 'WIS'], ['arcana', 'Arcana', 'INT'], ['athletics', 'Athletics', 'STR'], ['deception', 'Deception', 'CHA'],
    ['history', 'History', 'INT'], ['insight', 'Insight', 'WIS'], ['intimidation', 'Intimidation', 'CHA'], ['investigation', 'Investigation', 'INT'], ['medicine', 'Medicine', 'WIS'],
    ['nature', 'Nature', 'INT'], ['perception', 'Perception', 'WIS'], ['performance', 'Performance', 'CHA'], ['persuasion', 'Persuasion', 'CHA'], ['religion', 'Religion', 'INT'],
    ['sleight', 'Sleight of Hand', 'DEX'], ['stealth', 'Stealth', 'DEX'], ['survival', 'Survival', 'WIS']];
  const CLASSES = ['Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'];
  const HIT_DIE = { Barbarian: 12, Fighter: 10, Paladin: 10, Ranger: 10, Bard: 8, Cleric: 8, Druid: 8, Monk: 8, Rogue: 8, Warlock: 8, Sorcerer: 6, Wizard: 6 };
  const CASTER = { Bard: 'CHA', Cleric: 'WIS', Druid: 'WIS', Paladin: 'CHA', Ranger: 'WIS', Sorcerer: 'CHA', Warlock: 'CHA', Wizard: 'INT' };
  const DAMAGE_TYPES = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
  const MASTERY = ['', 'Cleave', 'Graze', 'Nick', 'Push', 'Sap', 'Slow', 'Topple', 'Vex'];
  // full-caster spell slots by caster level (index 0 = level 1)
  const SLOTS = [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  const XP_LEVELS = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

  function mod(score) { return Math.floor(((Number(score) || 0) - 10) / 2); }
  function crNum(cr) { const s = String(cr == null ? '' : cr).trim(); if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return b ? a / b : 0; } const n = parseFloat(s); return isFinite(n) ? n : 0; }
  function profFromLevel(lvl) { return Math.ceil(clamp(lvl || 1, 1, 30) / 4) + 1; }
  function profFromCR(cr) { const c = crNum(cr); return c < 5 ? 2 : c < 9 ? 3 : c < 13 ? 4 : c < 17 ? 5 : c < 21 ? 6 : c < 25 ? 7 : c < 29 ? 8 : 9; }
  function profBonus(sh) {
    if (sh.profOverride !== null && sh.profOverride !== undefined && sh.profOverride !== '') return clamp(sh.profOverride, 0, 20);
    return sh.kind === 'monster' ? profFromCR(sh.cr) : profFromLevel(sh.level);
  }
  function abilScore(sh, a) { const v = sh.abil && sh.abil[a]; return v ? clamp(v.score, 0, 40) : 10; }
  function abilMod(sh, a) { return a && ABILS.includes(a) ? mod(abilScore(sh, a)) : 0; }
  // exhaustion: what it does differs between the rule sets
  function exhaustion(sh, ed) {
    const lv = clamp(sh.exhaustion || 0, 0, ed === '2024' ? 6 : 6);
    if (ed === '2024') return { lv, d20: -2 * lv, speed: -5 * lv, dead: lv >= 6, text: lv ? 'd20 tests −' + (2 * lv) + ', speed −' + (5 * lv) + ' ft' + (lv >= 6 ? ', DEAD' : '') : '' };
    const fx = ['', 'disadvantage on ability checks', 'speed halved', 'disadvantage on attacks and saves', 'hit point maximum halved', 'speed 0', 'DEAD'];
    return { lv, d20: 0, checkDis: lv >= 1, speedHalf: lv >= 2, attackDis: lv >= 3, saveDis: lv >= 3, hpHalf: lv >= 4, speedZero: lv >= 5, dead: lv >= 6, text: fx.slice(1, lv + 1).join(', ') };
  }
  function saveBonus(sh, a, ed) { const v = sh.abil && sh.abil[a]; return abilMod(sh, a) + (v && v.save ? profBonus(sh) : 0) + (Number(v && v.saveBonus) || 0) + exhaustion(sh, ed).d20; }
  // the character's own skill list: the 18 standard skills (renamed, re-assigned to another ability, or hidden as the sheet says) plus custom skills
  function skillsOf(sh) {
    const names = sh.skillNames || {}, ab = sh.skillAbil || {}, hidden = sh.skillHidden || [];
    const out = SKILLS.filter(([k]) => !hidden.includes(k)).map(([k, n, a]) => [k, names[k] || n, ABILS.includes(ab[k]) ? ab[k] : a, false]);
    for (const c of (sh.customSkills || [])) out.push([c.key, c.name, ABILS.includes(c.abil) ? c.abil : 'INT', true]);
    return out;
  }
  function findSkill(sh, key) { return skillsOf(sh).find(s => s[0] === key) || null; }
  function skillRank(sh, key) { return clamp((sh.skills && sh.skills[key]) || 0, 0, 2); } // 0 none, 1 proficient, 2 expertise
  function skillBonus(sh, key, ed) {
    const sk = findSkill(sh, key); if (!sk) return 0;
    const r = skillRank(sh, key), pb = profBonus(sh);
    const extra = (sh.skillBonus && Number(sh.skillBonus[key])) || 0;
    return abilMod(sh, sk[2]) + (r === 2 ? pb * 2 : r === 1 ? pb : (sh.jack ? Math.floor(pb / 2) : 0)) + extra + exhaustion(sh, ed).d20;
  }
  function checkBonus(sh, a, ed) { return abilMod(sh, a) + (sh.jack ? Math.floor(profBonus(sh) / 2) : 0) + exhaustion(sh, ed).d20; }
  function initBonus(sh, ed) { return abilMod(sh, 'DEX') + (Number(sh.initExtra) || 0) + exhaustion(sh, ed).d20; }
  function passive(sh, key, ed) { return 10 + skillBonus(sh, key, ed); }
  // ---- speed: walk plus fly / swim / climb / burrow, quick effects (Haste, Slow, Longstrider…), and a bonus in feet
  const MOVE_MODES = [['walk', 'Walk', '🚶'], ['fly', 'Fly', '🪽'], ['swim', 'Swim', '🏊'], ['climb', 'Climb', '🧗'], ['burrow', 'Burrow', '⛏']];
  const SPEED_FX = [
    { k: 'haste', name: 'Haste', mult: 2, tag: '×2' }, { k: 'boots', name: 'Boots of Speed', mult: 2, tag: '×2' }, { k: 'slow', name: 'Slow', mult: 0.5, tag: '½' },
    { k: 'longstrider', name: 'Longstrider', add: 10, tag: '+10' }, { k: 'mobile', name: 'Mobile / Speedy feat', add: 10, tag: '+10' }, { k: 'fast', name: 'Fast Movement / Unarmored Movement', add: 10, tag: '+10' },
    { k: 'encumbered', name: 'Encumbered', add: -10, tag: '−10' }, { k: 'heavyenc', name: 'Heavily encumbered', add: -20, tag: '−20' }, { k: 'armor', name: 'Heavy armour, not strong enough', add: -10, tag: '−10' },
    { k: 'ray', name: 'Ray of Frost / slowed 10 ft', add: -10, tag: '−10' }, { k: 'stuck', name: 'Can\'t move', zero: true, tag: '0' }];
  const FX_KEYS = SPEED_FX.map(f => f.k);
  const STOP_CONDS = ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
  function baseSpeed(sh, mode) {
    const walk = clamp(sh.speed === undefined ? 30 : sh.speed, 0, 500); if (!mode || mode === 'walk') return walk;
    const v = clamp(sh.speeds && sh.speeds[mode], 0, 500); if (v) return v;
    return mode === 'swim' || mode === 'climb' ? Math.floor(walk / 2) : 0; // no swim/climb speed: each foot costs double
  }
  function speedOf(sh, ed, mode, conds) {
    let s = baseSpeed(sh, mode);
    if (s > 0) {
      const fx = SPEED_FX.filter(f => (sh.speedFx || []).includes(f.k));
      s = Math.max(0, s + clamp(sh.speedBonus, -500, 500) + fx.reduce((a, f) => a + (f.add || 0), 0));
      for (const f of fx) if (f.mult) s = Math.floor(s * f.mult);
      if (conds && conds.includes('hasted') && !(sh.speedFx || []).includes('haste')) s *= 2; // the Hasted marker on the token counts too
      if (fx.some(f => f.zero)) s = 0;
    }
    const ex = exhaustion(sh, ed);
    if (ed === '2024') s = Math.max(0, s + ex.speed); else { if (ex.speedZero) s = 0; else if (ex.speedHalf) s = Math.floor(s / 2); }
    if (conds && conds.some(c => STOP_CONDS.includes(c))) s = 0;
    else if (conds && conds.includes('prone') && (!mode || mode === 'walk')) s = Math.floor(s / 2); // crawling
    return s;
  }
  // every speed the sheet has, e.g. [['walk', 30], ['fly', 60]]
  function speedList(sh, ed, conds) { return MOVE_MODES.map(([k]) => [k, speedOf(sh, ed, k, conds)]).filter(([k, v], i) => i === 0 || (sh.speeds && sh.speeds[k] > 0)); }
  function parseSpeeds(text) { const o = {}; for (const [k] of MOVE_MODES.slice(1)) { const m = String(text || '').match(new RegExp(k + '\\s*(\\d+)', 'i')); if (m) o[k] = clamp(m[1], 0, 500); } if (/hover/i.test(text || '')) o.hover = true; return o; }
  function hpMax(sh, ed) { const m = clamp(sh.hp && sh.hp.max, 0, 99999); return ed !== '2024' && exhaustion(sh, ed).hpHalf ? Math.floor(m / 2) : m; }
  function spellDC(sh) { const a = (sh.spellcasting && sh.spellcasting.ability) || ''; return a ? 8 + profBonus(sh) + abilMod(sh, a) : null; }
  function spellAttack(sh) { const a = (sh.spellcasting && sh.spellcasting.ability) || ''; return a ? profBonus(sh) + abilMod(sh, a) : null; }
  function slotsFor(lvl) { const row = SLOTS[clamp(lvl, 1, 20) - 1] || []; const o = {}; for (let i = 1; i <= 9; i++) o[i] = { max: row[i - 1] || 0, used: 0 }; return o; }
  // health status from hit points
  function hpStatus(sh, ed) {
    const max = hpMax(sh, ed) || 1, cur = clamp(sh.hp && sh.hp.cur, -99999, 99999);
    if (exhaustion(sh, ed).dead || sh.dead) return { label: 'Dead', level: 99 };
    if (cur <= 0) return sh.kind === 'pc' ? { label: 'Dying (0 HP)', level: 3 } : { label: 'Down', level: 3 };
    if (cur <= max / 4) return { label: 'Badly hurt', level: 2 };
    if (cur <= max / 2) return { label: 'Bloodied', level: 1 };
    if (cur < max) return { label: 'Hurt', level: 0 };
    return { label: 'Healthy', level: -1 };
  }
  // an attack's to-hit bonus and damage text
  function attackInfo(sh, a, ed) {
    if (!a) return { hit: 0, dmg: '', type: '' };
    const ab = a.ability === 'spell' ? ((sh.spellcasting && sh.spellcasting.ability) || 'INT') : (a.ability === 'finesse' ? (abilMod(sh, 'DEX') >= abilMod(sh, 'STR') ? 'DEX' : 'STR') : a.ability);
    const am = ABILS.includes(ab) ? abilMod(sh, ab) : 0;
    const hit = (a.fixedHit !== undefined && a.fixedHit !== null && a.fixedHit !== '') ? Number(a.fixedHit) + exhaustion(sh, ed).d20
      : am + (a.prof !== false ? profBonus(sh) : 0) + (Number(a.bonus) || 0) + exhaustion(sh, ed).d20;
    let dmg = String(a.damage || '').replace(/\s+/g, '').replace(/D/g, 'd');
    if (a.addMod !== false && am && dmg && a.fixedHit === undefined) dmg += sgn(am);
    return { hit, dmg, type: a.type || '', ab, am };
  }
  function parseRange(r) { // "5", "10 ft", "80/320", "range 150/600 ft." → { normal, long, melee }
    const s = String(r || '').toLowerCase();
    const m = s.match(/(\d+)\s*\/\s*(\d+)/); if (m) return { normal: Number(m[1]), long: Number(m[2]), melee: false };
    const n = s.match(/(\d+)/); const v = n ? Number(n[1]) : 5;
    return { normal: v, long: v, melee: v <= 15 && !/range|ranged/.test(s) };
  }

  function blankSheet(ownerId, kind) {
    const abil = {}; for (const a of ABILS) abil[a] = { score: 10, save: false };
    return {
      id: uid(), ownerId: ownerId || null, kind: kind || (ownerId ? 'pc' : 'npc'), name: 'New Character', portrait: '',
      species: '', cls: '', subclass: '', level: 1, background: '', alignment: '', xp: 0, cr: '', size: 'Medium', ctype: '',
      abil, skills: {}, skillBonus: {}, customSkills: [], skillNames: {}, skillAbil: {}, skillHidden: [], jack: false, profOverride: null, initExtra: 0,
      ac: 10, speed: 30, speedText: '', speeds: { fly: 0, swim: 0, climb: 0, burrow: 0, hover: false }, speedFx: [], speedBonus: 0, hp: { max: 10, cur: 10, temp: 0 }, hitDice: '1d8', hitDiceLeft: 1, deathSaves: { s: 0, f: 0 }, exhaustion: 0, inspiration: false, dead: false,
      resist: '', immune: '', vuln: '', condImmune: '', senses: '', languages: '', profsText: '',
      attacks: [], spellcasting: { ability: '', slots: blankSlots(), pact: { max: 0, used: 0, level: 1 } }, spells: [],
      resources: [], features: [], inventory: [], coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
      notes: '', source: null, updatedAt: Date.now(), concentration: '',
      macros: [], mods: DEFAULT_MODS.map(m => Object.assign({ id: uid() }, m, { on: false }))
    };
  }
  function blankSlots() { const o = {}; for (let i = 1; i <= 9; i++) o[i] = { max: 0, used: 0 }; return o; }

  // ready-made roll modifiers, switched on/off per character
  const DEFAULT_MODS = [
    { name: 'Bless', value: '+1d4', applies: 'both' }, { name: 'Bane', value: '-1d4', applies: 'both' }, { name: 'Guidance', value: '+1d4', applies: 'check' },
    { name: 'Bardic Inspiration', value: '+1d6', applies: 'both' }, { name: 'Archery style', value: '+2', applies: 'hit' }, { name: 'Sharpshooter / GWM', value: '-5', applies: 'hit' },
    { name: 'Power attack damage', value: '+10', applies: 'dmg' }, { name: 'Rage', value: '+2', applies: 'dmg' }, { name: 'Hunter\'s Mark / Hex', value: '+1d6', applies: 'dmg' },
    { name: 'Sneak Attack', value: '+1d6', applies: 'dmg' }, { name: 'Divine Smite', value: '+2d8', applies: 'dmg' }, { name: 'Dueling style', value: '+2', applies: 'dmg' },
    { name: 'Magic weapon +1', value: '+1', applies: 'both' }, { name: 'Half cover (target)', value: '-2', applies: 'hit' }
  ];
  function cleanModValue(v) {
    v = String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase(); if (!v) return '+0';
    if (!/^[+-]/.test(v)) v = '+' + v;
    try { roll('0' + v); } catch (e) { return null; }
    return v.slice(0, 20);
  }

  // ---------- dice ----------
  // supports: NdM, NdM!, kh/kl (2d20kh1 = advantage), + - integers. nat = the kept d20 of the first d20 in the roll.
  function roll(expr) {
    const src = String(expr || '').replace(/\s+/g, '').toLowerCase().replace(/^d/, '1d');
    if (!src) throw new Error('empty roll');
    if (src.length > 120) throw new Error('roll too long');
    const re = /([+-]?)(?:(\d*)d(\d+)(!|kh\d+|kl\d+|dh\d+|dl\d+)?|(\d+))/gy;
    const parts = []; let total = 0; let m; let pos = 0; let nat = null; let fumble = false; let crit = false;
    while (pos < src.length) {
      re.lastIndex = pos; m = re.exec(src);
      if (!m || m.index !== pos || m[0] === '') throw new Error('bad roll: ' + expr);
      pos = re.lastIndex;
      const sign = m[1] === '-' ? -1 : 1;
      if (m[5] !== undefined) { const n = Number(m[5]); total += sign * n; parts.push({ kind: 'num', sign, value: n }); continue; }
      const count = m[2] === '' ? 1 : Number(m[2]); const sides = Number(m[3]); let flag = m[4] || '';
      if (count < 1 || count > 100 || sides < 2 || sides > 1000) throw new Error('dice out of range');
      if (flag.startsWith('dl')) flag = 'kh' + Math.max(1, count - Number(flag.slice(2))); // drop lowest = keep highest
      if (flag.startsWith('dh')) flag = 'kl' + Math.max(1, count - Number(flag.slice(2)));
      const rolls = [];
      if (flag === '!') {
        for (let i = 0; i < count; i++) { let r = rnd(sides); const chain = [r]; let guard = 0; while (r === sides && guard++ < 20) { r = rnd(sides); chain.push(r); } rolls.push(chain); }
      } else { for (let i = 0; i < count; i++) rolls.push([rnd(sides)]); }
      let kept = rolls.map(c => c.reduce((a, b) => a + b, 0));
      let dropped = rolls.map(() => false);
      if (flag.startsWith('kh') || flag.startsWith('kl')) {
        const k = Math.max(1, Math.min(count, Number(flag.slice(2))));
        const idx = kept.map((v, i) => [v, i]).sort((a, b) => flag.startsWith('kh') ? b[0] - a[0] : a[0] - b[0]);
        const keep = new Set(idx.slice(0, k).map(x => x[1]));
        dropped = kept.map((v, i) => !keep.has(i));
        kept = kept.filter((v, i) => keep.has(i));
      }
      const sum = kept.reduce((a, b) => a + b, 0);
      if (sides === 20 && nat === null && sign > 0 && kept.length === 1) { nat = kept[0]; crit = nat === 20; fumble = nat === 1; }
      total += sign * sum;
      parts.push({ kind: 'dice', sign, label: count + 'd' + sides + flag, rolls, dropped, sum, sides });
    }
    return { expr: src, total, parts, nat, fumble, crit };
  }
  function rollToText(r) {
    return r.parts.map((p, i) => {
      const s = (i === 0 && p.sign > 0) ? '' : (p.sign < 0 ? ' - ' : ' + ');
      if (p.kind === 'num') return s + p.value;
      return s + p.label + '[' + p.rolls.map((c, j) => (p.dropped && p.dropped[j] ? '~' : '') + c.join('+')).join(', ') + ']';
    }).join('') + ' = ' + r.total;
  }
  // double the dice of a damage formula (critical hit): 1d8+3 → 2d8+3
  function critDice(f) { return String(f || '').replace(/(\d*)d(\d+)/gi, (m, n, s) => (2 * (Number(n) || 1)) + 'd' + s); }
  // d20 formula with advantage / disadvantage
  function d20(adv) { return adv > 0 ? '2d20kh1' : adv < 0 ? '2d20kl1' : '1d20'; }

  // initiative order: the higher total goes first; on a tie the higher Dexterity score goes first
  function initOrder(a, b) { return (b.value - a.value) || ((b.dex ?? 10) - (a.dex ?? 10)); }
  // ---------- state ----------
  function newCampaign(name, gmId, gmName, edition) {
    return {
      v: 1, id: code(6), name: str(name || 'New Campaign', 80), createdAt: Date.now(), gmId, edition: edition === '2014' ? '2014' : '2024',
      players: { [gmId]: { id: gmId, name: str(gmName || 'DM', 40), color: '#d4a017', isGM: true } },
      maps: {}, activeMapId: null, chat: [], sheets: {}, init: { list: [], turn: 0, round: 1, moved: {}, rules: { limit: true, turnOnly: false } },
      journal: { folders: {}, entries: {} }, homebrew: {}, settings: { coreBooks: true },
      audio: { tracks: {}, music: { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 } }
    };
  }
  // older saves don't have the newer sections
  function upgrade(state) {
    if (!state.init) state.init = { list: [], turn: 0 };
    if (state.edition !== '2014' && state.edition !== '2024') state.edition = '2024';
    if (!state.accounts || typeof state.accounts !== 'object') state.accounts = {}; // player logins (kept only in the DM's game)
    if (typeof state.allowWeb !== 'boolean') state.allowWeb = false; // the DM must switch on web-browser joining
    if (!state.init.moved) state.init.moved = {};
    if (!state.init.rules) state.init.rules = { limit: true, turnOnly: false };
    if (!state.init.round) state.init.round = 1;
    if (!state.journal) state.journal = { folders: {}, entries: {} };
    if (!state.journal.folders) state.journal.folders = {};
    if (!state.journal.entries) state.journal.entries = {};
    if (!state.homebrew) state.homebrew = {};
    if (!state.playerMaps) state.playerMaps = {};
    for (const id in state.maps) { const m = state.maps[id]; if (!m.fog) m.fog = blankFog(); if (!m.walls) m.walls = []; if (!m.drawings) m.drawings = []; if (!m.tmpls) m.tmpls = {}; }
    if (!state.settings) state.settings = { coreBooks: true };
    if (!state.audio) state.audio = { tracks: {}, music: { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 } };
    if (!state.audio.tracks) state.audio.tracks = {};
    if (!state.audio.music) state.audio.music = { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 };
    return state;
  }
  function newMap(name, img, w, h) {
    return { id: uid(), name: str(name || 'Map', 80), img: img || '', w: w || 2000, h: h || 1400, grid: { size: 70, show: true, ox: 0, oy: 0, color: '', alpha: 0.25, ft: 5 }, tokens: {}, bg: '#1b1610', fog: blankFog(), walls: [] };
  }

  // fog of war: mode 'off' | 'manual' (the DM paints darkness and reveals it) | 'vision' (walls, light and darkvision)
  function blankFog() { return { mode: 'off', startDark: true, shapes: [], light: 'dark', shared: false, explored: true, doors: true }; }
  const MAX_CHAT = 400;
  // apply a committed op (host and clients run the same thing)
  function apply(state, op) {
    switch (op.type) {
      case 'chat': state.chat.push(op.msg); if (state.chat.length > MAX_CHAT) state.chat.splice(0, state.chat.length - MAX_CHAT); break;
      case 'player.upsert': state.players[op.player.id] = Object.assign(state.players[op.player.id] || {}, op.player); break;
      case 'meta': if (op.name) state.name = op.name; if (op.theme !== undefined) state.theme = op.theme; if (op.edition) state.edition = op.edition; if (op.settings) state.settings = Object.assign({}, state.settings, op.settings); break;
      case 'map.add': if (!op.map.fog) op.map.fog = blankFog(); if (!op.map.walls) op.map.walls = []; state.maps[op.map.id] = op.map; if (!state.activeMapId) state.activeMapId = op.map.id; break;
      case 'map.update': if (state.maps[op.id]) { const m = state.maps[op.id]; const k0 = op.patch.scaleTokens; if (k0) { for (const t of Object.values(m.tokens)) { t.x = Math.round(t.x * k0); t.y = Math.round(t.y * k0); } m.grid = Object.assign({}, m.grid, { ox: Math.round((m.grid.ox || 0) * k0), oy: Math.round((m.grid.oy || 0) * k0) }); } if (op.patch.grid) m.grid = Object.assign({}, m.grid, op.patch.grid); for (const k of ['name', 'bg', 'img', 'w', 'h', 'order', 'archived']) if (op.patch[k] !== undefined) m[k] = op.patch[k]; } break;
      case 'map.delete': delete state.maps[op.id]; if (state.activeMapId === op.id) state.activeMapId = Object.keys(state.maps)[0] || null; if (state.playerMaps) for (const pid in state.playerMaps) if (state.playerMaps[pid] === op.id) delete state.playerMaps[pid]; break;
      case 'map.activate': if (state.maps[op.id]) { state.activeMapId = op.id; if (op.everyone) state.playerMaps = {}; } break;
      case 'player.map': upgrade(state); if (op.mapId && state.maps[op.mapId]) state.playerMaps[op.pid] = op.mapId; else delete state.playerMaps[op.pid]; break;
      case 'fog.set': { const m = state.maps[op.mapId]; if (m) { upgrade(state); Object.assign(m.fog, op.patch); } break; }
      case 'fog.shape': { const m = state.maps[op.mapId]; if (m) { upgrade(state); m.fog.shapes.push(op.shape); if (m.fog.shapes.length > 3000) m.fog.shapes.splice(0, m.fog.shapes.length - 3000); } break; }
      case 'fog.undo': { const m = state.maps[op.mapId]; if (m && m.fog) m.fog.shapes.pop(); break; }
      case 'wall.add': { const m = state.maps[op.mapId]; if (m) { upgrade(state); m.walls.push(...op.walls); } break; }
      case 'wall.update': { const m = state.maps[op.mapId]; const w = m && m.walls && m.walls.find(x => x.id === op.id); if (w) Object.assign(w, op.patch); break; }
      case 'wall.delete': { const m = state.maps[op.mapId]; if (m && m.walls) { const del = new Set(op.ids); m.walls = m.walls.filter(w => !del.has(w.id)); } break; }
      case 'token.add': if (state.maps[op.mapId]) state.maps[op.mapId].tokens[op.token.id] = op.token; break;
      case 'token.update': { const m = state.maps[op.mapId]; if (m && m.tokens[op.id]) Object.assign(m.tokens[op.id], op.patch); break; }
      case 'token.delete': { const m = state.maps[op.mapId]; if (m) delete m.tokens[op.id]; break; }
      case 'draw.add': { const m = state.maps[op.mapId]; if (m) { if (!m.drawings) m.drawings = []; m.drawings.push(op.d); if (m.drawings.length > 1500) m.drawings.splice(0, m.drawings.length - 1500); } break; }
      case 'draw.delete': { const m = state.maps[op.mapId]; if (m && m.drawings) m.drawings = m.drawings.filter(d => !op.ids.includes(d.id)); break; }
      case 'tmpl.set': { const m = state.maps[op.mapId]; if (m) { if (!m.tmpls) m.tmpls = {}; m.tmpls[op.t.id] = op.t; } break; }
      case 'tmpl.delete': { const m = state.maps[op.mapId]; if (m && m.tmpls) delete m.tmpls[op.id]; break; }
      case 'sheet.upsert': state.sheets[op.sheet.id] = op.sheet; break;
      case 'sheet.delete': delete state.sheets[op.id]; for (const mid in state.maps) for (const tid in state.maps[mid].tokens) if (state.maps[mid].tokens[tid].sheetId === op.id) state.maps[mid].tokens[tid].sheetId = null; break;
      case 'init.set': state.init = op.init; break;
      case 'web.allow': state.allowWeb = !!op.on; break;
      case 'rules.set': state.houseRules = state.houseRules || {}; if (op.sections) state.houseRules[op.line] = op.sections; else delete state.houseRules[op.line]; break;
      case 'homebrew.upsert': upgrade(state); state.homebrew[op.doc.id] = op.doc; break;
      case 'homebrew.delete': upgrade(state); delete state.homebrew[op.id]; break;
      case 'journal.folder.upsert': upgrade(state); state.journal.folders[op.folder.id] = op.folder; break;
      case 'journal.folder.delete': upgrade(state); delete state.journal.folders[op.id]; for (const id in state.journal.entries) if (state.journal.entries[id].folderId === op.id) state.journal.entries[id].folderId = null; break;
      case 'journal.entry.upsert': upgrade(state); state.journal.entries[op.entry.id] = op.entry; break;
      case 'journal.entry.delete': upgrade(state); delete state.journal.entries[op.id]; break;
      case 'audio.track.upsert': upgrade(state); state.audio.tracks[op.track.id] = op.track; break;
      case 'audio.track.delete': upgrade(state); delete state.audio.tracks[op.id]; break;
      case 'music.set': upgrade(state); state.audio.music = op.music; break;
    }
    return state;
  }

  // ================= MAP EXTRAS: drawings, spell areas, effects, awards, encounters =================
  const DRAW_KINDS = ['pen', 'line', 'arrow', 'rect', 'circle', 'text'];
  function cleanDrawing(d, sender, isGM) {
    const pts = (Array.isArray(d.pts) ? d.pts : []).slice(0, 4000).map(p => [Math.round(clamp(p[0], -100000, 100000) * 10) / 10, Math.round(clamp(p[1], -100000, 100000) * 10) / 10]);
    if (!pts.length) return null;
    return { id: str(d.id || uid(), 20), kind: DRAW_KINDS.includes(d.kind) ? d.kind : 'pen', pts, color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : '#ff3344', w: clamp(d.w || 4, 1, 60),
      fill: !!d.fill, text: str(d.text, 200), size: clamp(d.size || 28, 8, 200), gmOnly: isGM ? !!d.gmOnly : false, ownerId: sender.id };
  }
  const TMPL_SHAPES = ['circle', 'cone', 'line', 'cube'];
  function cleanTemplate(t, sender) {
    return { id: str(t.id || uid(), 20), shape: TMPL_SHAPES.includes(t.shape) ? t.shape : 'circle', x: clamp(t.x, -100000, 100000), y: clamp(t.y, -100000, 100000),
      size: clamp(t.size || 20, 5, 1000), width: clamp(t.width || 5, 5, 200), angle: Number(t.angle) || 0, color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#ff7a1a',
      label: str(t.label, 60), ownerId: t.ownerId || sender.id };
  }
  // is a map point inside a spell area?
  function pointInTemplate(m, t, x, y) {
    const R = t.size * m.grid.size / sqFt(m), dx = x - t.x, dy = y - t.y;
    if (t.shape === 'circle') return dx * dx + dy * dy <= R * R;
    if (t.shape === 'cube') return x >= t.x && x <= t.x + R && y >= t.y && y <= t.y + R;
    const ux = Math.cos(t.angle), uy = Math.sin(t.angle); const along = dx * ux + dy * uy, across = -dx * uy + dy * ux;
    if (t.shape === 'line') return along >= 0 && along <= R && Math.abs(across) <= t.width * m.grid.size / sqFt(m) / 2;
    if (t.shape === 'cone') return along >= 0 && along <= R && Math.abs(across) <= along / 2 + 0.01; // 5e cone: as wide as it is long
    return false;
  }
  // which tokens a spell area touches (a token counts if its centre, or most of its square, is inside)
  function templateHits(m, t) {
    const out = [];
    for (const tk of Object.values(m.tokens)) {
      const s = tk.size * m.grid.size, cx = tk.x + s / 2, cy = tk.y + s / 2, rad = s / 2 * 0.7;
      if ([[cx, cy], [cx - rad, cy - rad], [cx + rad, cy - rad], [cx - rad, cy + rad], [cx + rad, cy + rad]].some(([x, y]) => pointInTemplate(m, t, x, y))) out.push(tk.id);
    }
    return out;
  }
  function cleanEffect(e) { return { id: str(e.id || uid(), 20), name: str(e.name || 'Effect', 40), left: clamp(e.left === undefined ? e.rounds : e.left, 0, 9999), rounds: clamp(e.rounds, 0, 9999), conc: !!e.conc, src: e.src ? str(e.src, 20) : null, icon: str(e.icon || '✨', 4) }; }
  const CR_XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000 };
  const crXP = cr => CR_XP[String(cr || '').trim().replace(/^0\.125$/, '1/8').replace(/^0\.25$/, '1/4').replace(/^0\.5$/, '1/2')] || 0;
  // XP thresholds per character: 2014 (easy, medium, hard, deadly), 2024 budget (low, moderate, high)
  const XP_2014 = [[25, 50, 75, 100], [50, 100, 150, 200], [75, 150, 225, 400], [125, 250, 375, 500], [250, 500, 750, 1100], [300, 600, 900, 1400], [350, 750, 1100, 1700], [450, 900, 1400, 2100], [550, 1100, 1600, 2400], [600, 1200, 1900, 2800],
    [800, 1600, 2400, 3600], [1000, 2000, 3000, 4500], [1100, 2200, 3400, 5100], [1250, 2500, 3800, 5700], [1400, 2800, 4300, 6400], [1600, 3200, 4800, 7200], [2000, 3900, 5900, 8800], [2100, 4200, 6300, 9500], [2400, 4900, 7300, 10900], [2800, 5700, 8500, 12700]];
  const XP_2024 = [[50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100], [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100],
    [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800], [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000]];
  // how hard a fight is: levels = the party's levels, crs = one CR per monster
  function encounterDifficulty(levels, crs, ed) {
    const lv = levels.map(l => clamp(l, 1, 20) - 1); const raw = crs.reduce((a, c) => a + crXP(c), 0);
    if (ed === '2014') {
      const steps = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]; const n = crs.length;
      let i = n <= 1 ? 1 : n === 2 ? 2 : n <= 6 ? 3 : n <= 10 ? 4 : n <= 14 ? 5 : 6;
      if (levels.length && levels.length < 3) i++; else if (levels.length >= 6) i--; const mult = steps[clamp(i, 0, 7)];
      const th = [0, 1, 2, 3].map(k => lv.reduce((a, l) => a + XP_2014[l][k], 0)); const adj = Math.round(raw * mult);
      const names = ['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly']; let r = 0; for (let k = 0; k < 4; k++) if (adj >= th[k]) r = k + 1;
      return { xp: raw, adjusted: adj, mult, rating: names[r], thresholds: { Easy: th[0], Medium: th[1], Hard: th[2], Deadly: th[3] } };
    }
    const th = [0, 1, 2].map(k => lv.reduce((a, l) => a + XP_2024[l][k], 0));
    const names = ['Under low', 'Low', 'Moderate', 'High', 'Over high']; let r = 0; for (let k = 0; k < 3; k++) if (raw > (k ? th[k - 1] : 0)) r = k + 1;
    if (raw > th[2]) r = 4; if (raw === 0) r = 0;
    return { xp: raw, adjusted: raw, mult: 1, rating: names[r], thresholds: { Low: th[0], Moderate: th[1], High: th[2] } };
  }
  // conditions a token can show (key, label, badge): the 5e conditions plus common markers
  const CONDITIONS = [['blinded', 'Blinded', '🕶'], ['charmed', 'Charmed', '💞'], ['deafened', 'Deafened', '🔇'], ['frightened', 'Frightened', '😱'], ['grappled', 'Grappled', '✊'],
    ['incapacitated', 'Incapacitated', '💫'], ['invisible', 'Invisible', '👻'], ['paralyzed', 'Paralyzed', '⚡'], ['petrified', 'Petrified', '🗿'], ['poisoned', 'Poisoned', '☣'],
    ['prone', 'Prone', '⬇'], ['restrained', 'Restrained', '⛓'], ['stunned', 'Stunned', '🌀'], ['unconscious', 'Unconscious', '💤'], ['exhaustion', 'Exhaustion', '😩'],
    ['concentrating', 'Concentrating', '🔮'], ['blessed', 'Blessed', '✨'], ['hasted', 'Hasted', '⏩'], ['raging', 'Raging', '😡'], ['hidden', 'Hidden', '🙈'],
    ['bloodied', 'Bloodied', '🩸'], ['burning', 'Burning', '🔥'], ['flying', 'Flying', '🪽'], ['marked', 'Marked', '❗'], ['dead', 'Dead', '☠']];
  const COND_KEYS = CONDITIONS.map(c => c[0]);
  function cleanFaces(f) { return (Array.isArray(f) ? f : []).filter(x => x && isImg(x.img) && String(x.img).length <= 600000).slice(0, 8).map(x => ({ name: str(x.name || 'Face', 40), img: x.img })); }
  function cleanConds(c) { return [...new Set((Array.isArray(c) ? c : []).filter(k => COND_KEYS.includes(k)))]; }
  function cleanLight(l) { if (!l || typeof l !== 'object') return null; const b = clamp(l.bright, 0, 1000), d = clamp(l.dim, 0, 1000); return b || d ? { bright: b, dim: Math.max(b, d) } : null; }
  function cleanVision(v) { if (!v || typeof v !== 'object') return null; return { dark: (v.dark === null || v.dark === undefined || v.dark === '') ? null : clamp(v.dark, 0, 1000), blind: !!v.blind }; }
  function cleanAura(a) { if (!a || !(Number(a.r) > 0)) return null; return { r: clamp(a.r, 1, 300), color: /^#[0-9a-f]{6}$/i.test(a.color) ? a.color : '#ffd166', name: str(a.name, 40) }; }
  function tokenLook(t) { return { aura: cleanAura(t.aura), elev: clamp(t.elev || 0, -10000, 10000), effects: (Array.isArray(t.effects) ? t.effects : []).slice(0, 20).map(cleanEffect), light: cleanLight(t.light), vision: cleanVision(t.vision), rot: ((Math.round(Number(t.rot) || 0) % 360) + 360) % 360, flip: !!t.flip, faces: cleanFaces(t.faces), face: clamp(t.face || 0, 0, 8), conds: cleanConds(t.conds) }; }
  const LAYERS = ['map', 'tokens', 'gm'];
  function sanitizeToken(t, ownerId) {
    return Object.assign(tokenLook(t), {
      id: str(t.id || uid(), 20), x: clamp(t.x, -100000, 100000), y: clamp(t.y, -100000, 100000), size: clamp(t.size || 1, 0.25, 10),
      name: str(t.name, 60), color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#d4a017', img: isImg(t.img) ? t.img : '',
      sheetId: t.sheetId ? str(t.sheetId, 20) : null, hidden: !!t.hidden, layer: LAYERS.includes(t.layer) ? t.layer : 'tokens', move: MOVE_MODES.some(x => x[0] === t.move) ? t.move : 'walk', ownerId: ownerId === undefined ? (t.ownerId || null) : ownerId
    });
  }
  const KINDS = ['pc', 'npc', 'monster'];
  function sanitizeSheet(s) {
    const b = blankSheet(s.ownerId, s.kind);
    const t = (v, n) => str(v, n);
    const out = Object.assign(b, {
      id: str(s.id || uid(), 20), ownerId: s.ownerId || null, kind: KINDS.includes(s.kind) ? s.kind : (s.ownerId ? 'pc' : 'npc'), name: t(s.name, 80) || 'Unnamed',
      portrait: isImg(s.portrait) && String(s.portrait).length <= 1048576 ? s.portrait : '',
      species: t(s.species, 60), cls: t(s.cls, 80), subclass: t(s.subclass, 60), level: clamp(s.level || 1, 1, 30), background: t(s.background, 60), alignment: t(s.alignment, 40),
      xp: clamp(s.xp, 0, 1e9), cr: t(s.cr, 8), size: t(s.size || 'Medium', 20), ctype: t(s.ctype, 60),
      jack: !!s.jack, profOverride: (s.profOverride === null || s.profOverride === undefined || s.profOverride === '') ? null : clamp(s.profOverride, 0, 20), initExtra: clamp(s.initExtra, -20, 20),
      ac: clamp(s.ac === undefined ? 10 : s.ac, 0, 50), speed: clamp(s.speed === undefined ? 30 : s.speed, 0, 500), speedText: t(s.speedText, 80),
      hitDice: t(s.hitDice || '1d8', 40), hitDiceLeft: clamp(s.hitDiceLeft, 0, 40), exhaustion: clamp(s.exhaustion, 0, 10), inspiration: !!s.inspiration, dead: !!s.dead,
      resist: t(s.resist, 200), immune: t(s.immune, 200), vuln: t(s.vuln, 200), condImmune: t(s.condImmune, 200), senses: t(s.senses, 200), languages: t(s.languages, 200), profsText: t(s.profsText, 1000),
      notes: t(s.notes, 30000), source: s.source ? clone(s.source) : null, updatedAt: Date.now(), concentration: t(s.concentration, 80)
    });
    { const sp = s.speeds && typeof s.speeds === 'object' && Object.values(s.speeds).some(Boolean) ? s.speeds : parseSpeeds(s.speedText);
      out.speeds = { fly: clamp(sp.fly, 0, 500), swim: clamp(sp.swim, 0, 500), climb: clamp(sp.climb, 0, 500), burrow: clamp(sp.burrow, 0, 500), hover: !!sp.hover }; }
    out.speedFx = (Array.isArray(s.speedFx) ? s.speedFx : []).filter(k => FX_KEYS.includes(k)); out.speedBonus = clamp(s.speedBonus, -500, 500);
    const h = s.hp || {}; out.hp = { max: clamp(h.max === undefined ? 10 : h.max, 0, 99999), cur: clamp(h.cur === undefined ? 10 : h.cur, -99999, 99999), temp: clamp(h.temp, 0, 99999) };
    const ds = s.deathSaves || {}; out.deathSaves = { s: clamp(ds.s, 0, 3), f: clamp(ds.f, 0, 3) };
    for (const a of ABILS) { const v = (s.abil && s.abil[a]) || {}; out.abil[a] = { score: clamp(v.score === undefined ? 10 : v.score, 0, 40), save: !!v.save, saveBonus: clamp(v.saveBonus, -20, 20) }; }
    out.skills = {}; out.skillBonus = {};
    out.customSkills = (Array.isArray(s.customSkills) ? s.customSkills : []).slice(0, 40).map(c => ({ key: /^c_[\w]{2,20}$/.test(String(c.key || '')) ? String(c.key) : 'c_' + uid(8), name: t(c.name, 40) || 'New skill', abil: ABILS.includes(c.abil) ? c.abil : 'INT' }));
    out.skillNames = {}; out.skillAbil = {};
    for (const [k] of SKILLS) { const n = s.skillNames && t(s.skillNames[k], 40).trim(); if (n) out.skillNames[k] = n; const a = s.skillAbil && s.skillAbil[k]; if (ABILS.includes(a)) out.skillAbil[k] = a; }
    out.skillHidden = (Array.isArray(s.skillHidden) ? s.skillHidden : []).filter(k => SKILLS.some(x => x[0] === k));
    for (const [k] of out.customSkills.map(c => [c.key]).concat(SKILLS)) { const r = s.skills && s.skills[k]; if (r) out.skills[k] = clamp(r, 0, 2); const xb = s.skillBonus && s.skillBonus[k]; if (xb) out.skillBonus[k] = clamp(xb, -20, 20); }
    out.attacks = (Array.isArray(s.attacks) ? s.attacks : []).slice(0, 80).map(a => {
      const o = { name: t(a.name, 80) || 'Attack', ability: ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA', 'finesse', 'spell', 'none'].includes(a.ability) ? a.ability : 'STR', prof: a.prof !== false,
        bonus: clamp(a.bonus, -20, 30), damage: t(a.damage, 60), type: t(a.type, 30), range: t(a.range, 30), mastery: t(a.mastery, 20), notes: t(a.notes, 500), addMod: a.addMod !== false,
        critOn: clamp(a.critOn || 20, 2, 20), ammo: (a.ammo === '' || a.ammo === undefined || a.ammo === null) ? '' : clamp(a.ammo, 0, 9999), save: t(a.save, 40) };
      if (a.fixedHit !== undefined && a.fixedHit !== null && a.fixedHit !== '') o.fixedHit = clamp(a.fixedHit, -20, 40);
      return o;
    });
    const sc = s.spellcasting || {}; out.spellcasting = { ability: ABILS.includes(sc.ability) ? sc.ability : '', slots: blankSlots(), pact: { max: clamp(sc.pact && sc.pact.max, 0, 9), used: clamp(sc.pact && sc.pact.used, 0, 9), level: clamp((sc.pact && sc.pact.level) || 1, 1, 9) } };
    for (let i = 1; i <= 9; i++) { const v = (sc.slots && sc.slots[i]) || {}; out.spellcasting.slots[i] = { max: clamp(v.max, 0, 20), used: clamp(v.used, 0, 20) }; }
    out.spells = (Array.isArray(s.spells) ? s.spells : []).slice(0, 400).map(x => ({ name: t(x.name, 80), level: clamp(x.level, 0, 9), prepared: !!x.prepared, notes: t(x.notes, 2000), ritual: !!x.ritual, conc: !!x.conc }));
    out.resources = (Array.isArray(s.resources) ? s.resources : []).slice(0, 40).map(r => ({ name: t(r.name, 60) || 'Resource', max: clamp(r.max, 0, 999), cur: clamp(r.cur, 0, 999), reset: ['short', 'long', 'none'].includes(r.reset) ? r.reset : 'long' }));
    out.features = (Array.isArray(s.features) ? s.features : []).slice(0, 200).map(f => ({ name: t(f.name, 100), text: t(f.text, 4000), kind: t(f.kind, 20) }));
    out.inventory = (Array.isArray(s.inventory) ? s.inventory : []).slice(0, 300).map(g => ({ name: t(g.name, 100), qty: clamp(g.qty === undefined ? 1 : g.qty, 0, 99999), notes: t(g.notes, 500), equipped: !!g.equipped }));
    const c = s.coins || {}; out.coins = {}; for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) out.coins[k] = clamp(c[k], 0, 1e12);
    if (Array.isArray(s.macros)) out.macros = s.macros.slice(0, 60).map(m => ({ id: str(m.id || uid(), 20), name: str(m.name || 'Macro', 40), formula: str(m.formula, 200), kind: ['hit', 'dmg', 'check'].includes(m.kind) ? m.kind : '' }));
    if (Array.isArray(s.mods)) out.mods = s.mods.slice(0, 60).map(m => ({ id: str(m.id || uid(), 20), name: str(m.name || 'Modifier', 40), value: cleanModValue(m.value) || '+0', applies: ['hit', 'dmg', 'both', 'check', 'save', 'all'].includes(m.applies) ? m.applies : 'hit', on: !!m.on }));
    return out;
  }

  // ---------- movement in combat ----------
  // While anyone is on the initiative tracker, a token linked to a character can move up to its speed per round.
  // One grid square = 5 feet by default (the DM can change the map's scale). Diagonals count as one square (the standard grid rule in both rule sets).
  function sqFt(m) { return clamp((m && m.grid && m.grid.ft) || 5, 1, 1000); }
  function combatOn(state) { return !!(state.init && state.init.list && state.init.list.length); }
  function tokenSpeed(state, t) { const sh = t && t.sheetId && state.sheets[t.sheetId]; return sh ? speedOf(sh, state.edition, t.move || 'walk', t.conds || []) : null; }
  // ---- grid rules: squares (three ways to count diagonals) or hexes ----
  const HEX_K = Math.sqrt(3) / 2; // hex rows sit this many squares apart
  function gridKind(m) { return m && m.grid && m.grid.type === 'hex' ? 'hex' : 'square'; }
  function diagRule(m) { const d = m && m.grid && m.grid.diag; return d === 'alt' || d === 'true' ? d : '5e'; }
  function gridUnit(m) { const u = m && m.grid && m.grid.unit; return u ? String(u).slice(0, 8) : 'ft'; }
  function hexCube(m, x, y) { // pointy-top hexes, rows offset; hex width = grid size
    const g = m.grid.size, rh = g * HEX_K; const r = (y - (m.grid.oy || 0) - g / 2) / rh, q = (x - (m.grid.ox || 0) - g / 2) / g - r / 2;
    let cx = q, cz = r, cy = -cx - cz; let rx = Math.round(cx), ry = Math.round(cy), rz = Math.round(cz);
    const dx = Math.abs(rx - cx), dy = Math.abs(ry - cy), dz = Math.abs(rz - cz);
    if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry; return [rx, ry, rz];
  }
  function hexCentre(m, x, y) { const [q, , r] = hexCube(m, x, y); const g = m.grid.size; return { x: (m.grid.ox || 0) + g / 2 + (q + r / 2) * g, y: (m.grid.oy || 0) + g / 2 + r * g * HEX_K }; }
  // squares (or hexes) walked on a straight line between two points
  function gridSteps(m, x1, y1, x2, y2) {
    const g = m.grid.size;
    if (gridKind(m) === 'hex') { const a = hexCube(m, x1, y1), b = hexCube(m, x2, y2); return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); }
    const ax = Math.abs(x2 - x1) / g, ay = Math.abs(y2 - y1) / g, rule = diagRule(m);
    if (rule === 'true') return Math.round(Math.hypot(ax, ay));
    const hi = Math.round(Math.max(ax, ay)), lo = Math.round(Math.min(ax, ay));
    return rule === 'alt' ? hi + Math.floor(lo / 2) : hi;
  }
  function moveFeet(m, x1, y1, x2, y2) { return gridSteps(m, x1, y1, x2, y2) * sqFt(m); }
  function movedThisRound(state, t) { upgrade(state); return Number(state.init.moved[t.id]) || 0; }
  function isTokensTurn(state, t) { const cur = state.init.list[state.init.turn]; return !!(cur && t.sheetId && cur.sheetId === t.sheetId); }

  // ---------- attacks against a target ----------
  function tokenCentre(t, m) { const p = t.size * m.grid.size; return [t.x + p / 2, t.y + p / 2]; }
  // feet between two tokens, edge to edge (next to each other = 5 ft)
  function tokenDistance(m, a, b) {
    const [x1, y1] = tokenCentre(a, m), [x2, y2] = tokenCentre(b, m);
    const cd = gridSteps(m, x1, y1, x2, y2);
    const gap = Math.max(0, Math.round(cd - (a.size + b.size) / 2));
    const flat = (gap + 1) * sqFt(m), dz = Math.abs((a.elev || 0) - (b.elev || 0));
    return dz ? Math.max(flat, Math.round(dz / sqFt(m)) * sqFt(m)) : flat; // flying: up counts like any other direction
  }
  function safeFormula(f) { f = String(f || '').replace(/\s+/g, ''); if (!f) return ''; if (!/^[+-]/.test(f)) f = '+' + f; try { roll('0' + f); return f; } catch (e) { return null; } }
  const UNARMED = { name: 'Unarmed strike', ability: 'STR', prof: true, damage: '1', type: 'bludgeoning', range: '5', addMod: true };
  function typeList(s) { return String(s || '').toLowerCase(); }
  // resistance / immunity / vulnerability to a damage type (from the target's sheet text)
  function damageScale(target, type, magical) {
    const ty = String(type || '').toLowerCase().trim(); if (!ty) return { k: 1, why: '' };
    const has = list => { const l = typeList(list); if (!l.includes(ty)) return false; if (/nonmagical|non-magical|not magical/.test(l) && ['bludgeoning', 'piercing', 'slashing'].includes(ty) && magical) return false; return true; };
    if (has(target.immune)) return { k: 0, why: 'immune to ' + ty };
    let k = 1, why = [];
    if (has(target.resist)) { k /= 2; why.push('resists ' + ty); }
    if (has(target.vuln)) { k *= 2; why.push('vulnerable to ' + ty); }
    return { k, why: why.join(', ') };
  }
  // takes damage onto a sheet: temp HP first, then HP. Returns notes.
  function takeDamage(sh, amount, ed, crit) {
    const notes = []; let dmg = Math.max(0, Math.floor(amount));
    const wasDown = sh.hp.cur <= 0;
    if (sh.hp.temp > 0 && dmg > 0) { const t = Math.min(sh.hp.temp, dmg); sh.hp.temp -= t; dmg -= t; if (t) notes.push(t + ' absorbed by temporary HP'); }
    const max = hpMax(sh, ed);
    if (dmg > 0) {
      if (sh.kind === 'pc') {
        if (wasDown) { sh.deathSaves.f = Math.min(3, sh.deathSaves.f + (crit ? 2 : 1)); notes.push('Hit while at 0 HP: ' + (crit ? 2 : 1) + ' failed death save' + (crit ? 's' : '')); if (sh.deathSaves.f >= 3) { sh.dead = true; notes.push('☠ Three failed death saves: dead'); } if (dmg >= max) { sh.dead = true; notes.push('☠ Massive damage: dead'); } }
        else {
          const over = dmg - sh.hp.cur; sh.hp.cur = Math.max(0, sh.hp.cur - dmg);
          if (sh.hp.cur === 0) { if (over >= max) { sh.dead = true; notes.push('☠ Massive damage (the rest of the damage is at least their HP maximum): killed outright'); } else notes.push('Drops to 0 HP: unconscious and making death saves'); }
        }
      } else { sh.hp.cur = Math.max(0, sh.hp.cur - dmg); if (sh.hp.cur === 0) notes.push('Drops to 0 HP'); }
      if (sh.concentration && !sh.dead) { const dc = ed === '2024' ? Math.min(30, Math.max(10, Math.floor(amount / 2))) : Math.max(10, Math.floor(amount / 2)); notes.push('Concentration (' + sh.concentration + '): Constitution save DC ' + dc); }
    }
    return notes;
  }

  // the whole attack, rolled by the DM's app: d20 + bonus against the target's AC, then damage
  function resolveAttack(state, req, sender) {
    upgrade(state); const ed = state.edition;
    const m = state.maps[req.mapId]; if (!m) return { error: 'No map' };
    const at = m.tokens[req.attackerToken], tt = m.tokens[req.targetToken];
    if (!at || !tt) return { error: 'Pick a target on the map first' };
    if (at.id === tt.id) return { error: "You can't target yourself" };
    const ash = at.sheetId && state.sheets[at.sheetId]; if (!ash) return { error: 'Your token needs to be linked to your character' };
    if (!sender.isGM && ash.ownerId !== sender.id) return { error: "That's not your character" };
    const tsh = tt.sheetId && state.sheets[tt.sheetId];
    const attacker = clone(ash), target = tsh ? clone(tsh) : null;
    const tName = (target && target.name) || tt.name || 'the target';
    const lines = []; const dist = tokenDistance(m, at, tt);
    let a, ai = -1;
    if (req.attack === 'unarmed') a = Object.assign({}, UNARMED);
    else { ai = Number(req.attack); a = attacker.attacks[ai]; if (!a) return { error: 'Pick an attack' }; }
    const info = attackInfo(attacker, a, ed);
    const rg = parseRange(a.range);
    let adv = clamp(req.adv || 0, -1, 1); const advWhy = [];
    if (adv > 0) advWhy.push('advantage'); if (adv < 0) advWhy.push('disadvantage');
    if (rg.melee) { if (dist > rg.normal) return { error: tName + ' is ' + dist + ' ft away. ' + a.name + ' reaches ' + rg.normal + ' ft: move closer first.' }; }
    else {
      if (dist > rg.long) return { error: tName + ' is out of range: ' + dist + ' ft, ' + a.name + ' reaches ' + rg.long + ' ft at most' };
      if (dist > rg.normal) { advWhy.push('long range (disadvantage)'); adv = adv > 0 ? 0 : -1; }
    }
    const ex = exhaustion(attacker, ed); if (ed !== '2024' && ex.attackDis) { advWhy.push('exhaustion (disadvantage)'); adv = adv > 0 ? 0 : -1; }
    // ammunition
    if (a.ammo !== '' && a.ammo !== undefined && ai >= 0) { if (Number(a.ammo) <= 0) return { error: a.name + ' is out of ammunition' }; attacker.attacks[ai].ammo = Number(a.ammo) - 1; }
    const hitMod = safeFormula(req.hitMod); if (hitMod === null) return { error: 'Bad to-hit modifier' };
    const dmgMod = safeFormula(req.dmgMod); if (dmgMod === null) return { error: 'Bad damage modifier' };
    const cover = clamp(req.cover || 0, 0, 5);
    const atk = roll(d20(adv) + sgn(info.hit) + (hitMod || ''));
    const ac = target ? clamp(target.ac, 0, 50) : null;
    lines.push('Attack: ' + rollToText(atk) + '  (' + (info.ab && ABILS.includes(info.ab) ? info.ab + ' ' + sgn(info.am) + ', ' : '') + 'bonus ' + sgn(info.hit) + (hitMod ? ', modifiers ' + hitMod : '') + (advWhy.length ? ', ' + advWhy.join(', ') : '') + ')' + (req.hitNote ? '  [' + str(req.hitNote, 200) + ']' : ''));
    lines.push('Distance ' + dist + ' ft' + (rg.melee ? ' (reach ' + rg.normal + ' ft)' : ' (range ' + rg.normal + '/' + rg.long + ' ft)'));
    const crit = atk.nat !== null && atk.nat >= (a.critOn || 20);
    const nat1 = atk.nat === 1;
    let hit;
    if (ac !== null) { const need = ac + cover; hit = crit || (!nat1 && atk.total >= need); lines.push('vs AC ' + ac + (cover ? ' + ' + cover + ' cover' : '') + ' → ' + (crit ? 'CRITICAL HIT' : hit ? 'hit' : nat1 ? 'natural 1, miss' : 'miss')); }
    else { hit = crit || !nat1; lines.push(tName + ' has no character sheet: the DM decides if ' + atk.total + ' hits' + (crit ? ' (natural 20: critical)' : '')); }
    let dealt = 0; const ops = [];
    if (hit && info.dmg) {
      let f = (crit ? critDice(info.dmg) : info.dmg) + (dmgMod ? (crit ? critDice(dmgMod) : dmgMod) : '');
      let dr; try { dr = roll(f); } catch (e) { return { error: 'The damage "' + a.damage + '" isn\'t a dice roll like 1d8+3' }; }
      let dmg = Math.max(0, dr.total); const sc = target ? damageScale(target, info.type, /magic|\+\d/i.test(a.name + ' ' + a.notes)) : { k: 1, why: '' };
      const final = Math.floor(dmg * sc.k);
      lines.push('Damage: ' + rollToText(dr) + (info.type ? ' ' + info.type : '') + (crit ? ' (critical: dice doubled)' : '') + (sc.why ? ' → ' + sc.why + ' = ' + final : ''));
      if (target) {
        const notes = takeDamage(target, final, ed, crit && dist <= 5); dealt = final;
        lines.push(tName + ': ' + (target.hp.cur) + ' / ' + hpMax(target, ed) + ' HP' + (target.hp.temp ? ' (+' + target.hp.temp + ' temp)' : '') + ' · ' + hpStatus(target, ed).label);
        notes.forEach(n => lines.push('• ' + n));
        ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(target) });
      } else dealt = final;
      if (a.mastery && ed === '2024') lines.push('Weapon mastery: ' + a.mastery);
    } else if (!hit && a.mastery === 'Graze' && ed === '2024' && target) {
      const gz = Math.max(0, info.am || 0); if (gz) { const notes = takeDamage(target, gz, ed, false); dealt = gz; lines.push('Graze: ' + gz + ' damage on a miss'); notes.forEach(n => lines.push('• ' + n)); ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(target) }); }
    }
    if (ai >= 0 && a.ammo !== '' && a.ammo !== undefined) ops.unshift({ type: 'sheet.upsert', sheet: sanitizeSheet(attacker) });
    const title = attacker.name + ' → ' + tName + ' · ' + a.name;
    return { ops, combat: { title, hit, crit, nat1, dmg: dealt, lines, attack: atk.total, ac } };
  }

  // ---------- journal visibility ----------
  // vis.mode: 'gm' (DM only), 'all' (everyone), 'some' (DM + the players in vis.ids). Owners always see their own.
  function canSeeEntry(state, e, pid) {
    if (!e) return false;
    if (pid === state.gmId || e.ownerId === pid) return true;
    const v = e.vis || {};
    return v.mode === 'all' || (v.mode === 'some' && Array.isArray(v.ids) && v.ids.includes(pid));
  }
  function journalView(state, pid) {
    upgrade(state);
    const entries = new Set(), folders = new Set();
    for (const id in state.journal.entries) { const e = state.journal.entries[id]; if (canSeeEntry(state, e, pid)) { entries.add(id); if (e.folderId && state.journal.folders[e.folderId]) folders.add(e.folderId); } }
    if (pid === state.gmId) for (const id in state.journal.folders) folders.add(id);
    return { entries, folders };
  }
  // what to send one player after journal changes: only what they're allowed to see, and removals for what they lost
  function journalDiff(state, before, pid, changed) {
    const after = journalView(state, pid); const out = [];
    for (const id of after.folders) if (!before.folders.has(id) || changed.has('f:' + id)) out.push({ type: 'journal.folder.upsert', folder: state.journal.folders[id] });
    for (const id of after.entries) if (!before.entries.has(id) || changed.has('e:' + id)) out.push({ type: 'journal.entry.upsert', entry: state.journal.entries[id] });
    for (const id of before.entries) if (!after.entries.has(id)) out.push({ type: 'journal.entry.delete', id });
    for (const id of before.folders) if (!after.folders.has(id)) out.push({ type: 'journal.folder.delete', id });
    return out;
  }
  function cleanVis(v, state) {
    v = v || {}; const mode = ['gm', 'all', 'some'].includes(v.mode) ? v.mode : 'gm';
    return { mode, ids: mode === 'some' ? (Array.isArray(v.ids) ? v.ids : []).filter(id => state.players[id]).slice(0, 50) : [] };
  }
  function cleanTrack(t) {
    const out = { id: str(t.id || uid(), 20), name: str(t.name || 'Track', 80), kind: t.kind === 'sound' ? 'sound' : 'music', url: /^https:\/\//.test(String(t.url || '')) ? str(t.url, 2000) : '', file: !!t.file, size: clamp(t.size || 0, 0, 1e9) };
    if (Array.isArray(t.queue)) { const q = t.queue.filter(x => x && /^[\w-]{11}$/.test(String(x.v))).slice(0, 100).map(x => ({ v: String(x.v), d: clamp(Number(x.d) || 0, 0, 36000), n: str(x.n || '', 120) })); if (q.length) out.queue = q; }
    if (/^https:\/\/open\.spotify\.com\//.test(String(t.src || ''))) out.src = str(t.src, 300);
    return out;
  }
  // an announcement: title, text and up to 8 pictures (uploaded pictures are shrunk by the app; links must be https)
  function cleanAnnounce(a) {
    let budget = 6000000;
    const imgs = (Array.isArray(a.imgs) ? a.imgs : []).filter(u => isImg(u)).slice(0, 8).filter(u => { const n = String(u).length; if (n > 2500000 || n > budget) return false; budget -= n; return true; });
    return { title: str(a.title, 120).trim(), text: str(a.text, 8000), imgs, from: a.from ? str(a.from, 120) : '' };
  }
  // a homebrew document (imported from The Homebrewery or pasted). Kept per game. vis: 'gm' or 'all'.
  const MAX_BREW = 4000000;
  function cleanBrew(d) {
    return { id: /^[\w-]{4,24}$/.test(String(d.id || '')) ? String(d.id) : uid(), title: str(d.title || 'Homebrew', 120), url: /^https:\/\//.test(String(d.url || '')) ? str(d.url, 300) : '',
      text: str(d.text, MAX_BREW), vis: d.vis === 'all' ? 'all' : 'gm', addedAt: clamp(d.addedAt || Date.now(), 0, 1e15), updatedAt: Date.now() };
  }

  // ---------- host: turn a request into committed ops ----------
  // sender = { id, isGM, name }
  // after any action: a character who stopped concentrating (or dropped to 0 HP) ends the effects of that spell
  function handleRequest(state, req, sender) {
    const out = handleRequest0(state, req, sender);
    if (!out || out.error || !out.ops.length) return out;
    const lost = [];
    for (const op of out.ops) if (op.type === 'sheet.upsert') {
      const was = state.sheets[op.sheet.id]; if (!was || !was.concentration) continue;
      if (op.sheet.concentration && op.sheet.hp && op.sheet.hp.cur <= 0) { op.sheet.concentration = ''; out.ops.push({ type: 'chat', msg: { id: uid(), ts: Date.now(), from: sender.id, name: 'Rules', text: '💫 ' + op.sheet.name + ' drops to 0 HP and loses concentration on ' + was.concentration } }); }
      if (op.sheet.concentration !== was.concentration) lost.push({ id: op.sheet.id, spell: was.concentration, name: op.sheet.name });
    }
    for (const l of lost) {
      const ended = [];
      for (const m of Object.values(state.maps)) for (const tk of Object.values(m.tokens)) if ((tk.effects || []).some(e => e.conc && e.src === l.id)) {
        const pend = out.ops.filter(o => o.type === 'token.update' && o.mapId === m.id && o.id === tk.id && o.patch.effects).pop();
        const cur = pend ? pend.patch.effects : tk.effects; const keep = cur.filter(e => !(e.conc && e.src === l.id));
        if (keep.length !== cur.length) { ended.push(tk.name || 'a token'); out.ops.push({ type: 'token.update', mapId: m.id, id: tk.id, patch: { effects: keep } }); }
      }
      if (ended.length) out.ops.push({ type: 'chat', msg: { id: uid(), ts: Date.now(), from: sender.id, name: 'Rules', text: '🔮 ' + l.name + ' stopped concentrating: ' + (l.spell || 'their spell') + ' ends on ' + ended.join(', ') } });
    }
    return out;
  }
  function handleRequest0(state, req, sender) {
    const out = { ops: [], transient: [], error: null };
    const isGM = !!sender.isGM;
    const deny = (why) => { out.error = why || 'Not allowed'; return out; };
    const chatMsg = (extra) => Object.assign({ id: uid(), ts: Date.now(), from: sender.id, name: (state.players[sender.id] && state.players[sender.id].name) || sender.name || '?' }, extra);
    switch (req.type) {
      case 'chat': {
        const text = str(req.text, 2000).trim(); if (!text) return out;
        const m = text.match(/^\/(r|roll|gr|gmroll)\s+(\S+)\s*(.*)$/i);
        if (m) return handleRequest(state, { type: 'roll', formula: m[2], label: m[3], private: /^g/i.test(m[1]) }, sender);
        // private messages: /w Name message (or the "To" picker next to the chat box)
        let to = Array.isArray(req.to) ? req.to.filter(id => state.players[id]).slice(0, 20) : null, body = text;
        const w = !to && text.match(/^\/(w|whisper|dm)\s+("[^"]+"|\S+)\s+([\s\S]+)$/i);
        if (w) { const who = w[2].replace(/"/g, '').toLowerCase(); const hit = /^(dm|gm)$/.test(who) ? state.players[state.gmId] : Object.values(state.players).find(p => p.name.toLowerCase() === who) || Object.values(state.players).find(p => p.name.toLowerCase().startsWith(who));
          if (!hit) return deny('No player called "' + w[2].replace(/"/g, '') + '"'); to = [hit.id]; body = w[3]; }
        if (to && to.length) { const all = [...new Set([sender.id, state.gmId, ...to])]; out.ops.push({ type: 'chat', msg: chatMsg({ text: str(body, 2000), to: all, whisper: to.map(id => state.players[id].name) }) }); return out; }
        out.ops.push({ type: 'chat', msg: chatMsg({ text }) }); return out;
      }
      case 'roll': {
        let r; try { r = roll(req.formula); } catch (e) { return deny(e.message); }
        const priv = !!req.private;
        const msg = chatMsg({ label: str(req.label, 200), roll: r, private: priv, to: priv ? [sender.id, state.gmId] : null, kind: ['hit', 'dmg', 'check', 'save'].includes(req.kind) ? req.kind : '', dtype: str(req.dtype, 30),
          dc: (req.dc !== undefined && req.dc !== null && isFinite(Number(req.dc))) ? clamp(req.dc, 0, 99) : null, crit: !!req.crit });
        out.ops.push({ type: 'chat', msg });
        if (req.init && req.init.name) {
          upgrade(state); const init = clone(state.init);
          const key = req.init.sheetId || req.init.name;
          init.list = init.list.filter(e => (e.sheetId || e.name) !== key);
          const ish = req.init.sheetId && state.sheets[req.init.sheetId];
          const dexScore = ish ? abilScore(ish, 'DEX') : clamp(req.init.dexScore || 10, 0, 40);
          init.list.push({ id: uid(), name: str(req.init.name, 60), value: r.total, sheetId: req.init.sheetId || null, dex: dexScore });
          init.list.sort(initOrder);
          out.ops.push({ type: 'init.set', init });
        }
        return out;
      }
      case 'player.upsert': {
        const p = state.players[sender.id] || {};
        out.ops.push({ type: 'player.upsert', player: { id: sender.id, name: str(req.name || p.name || 'Player', 40), color: /^#[0-9a-f]{6}$/i.test(req.color) ? req.color : (p.color || '#d4a017'), isGM: sender.id === state.gmId } });
        return out;
      }
      case 'meta': {
        if (!isGM) return deny(); const op = { type: 'meta' };
        if (req.name) op.name = str(req.name, 80);
        if (req.edition === '2014' || req.edition === '2024') op.edition = req.edition;
        if (req.settings && typeof req.settings === 'object') { op.settings = {}; if (req.settings.coreBooks !== undefined) op.settings.coreBooks = req.settings.coreBooks !== false; if (req.settings.playerAnnounce !== undefined) op.settings.playerAnnounce = !!req.settings.playerAnnounce; }
        if (req.theme === null) op.theme = null;
        else if (req.theme && typeof req.theme === 'object') { const t = {}; for (const k of ['p', 's', 't', 'd', 'bg']) if (/^#[0-9a-f]{6}$/i.test(req.theme[k])) t[k] = req.theme[k]; if (t.p && t.bg) { if (req.theme.look && typeof req.theme.look === 'object') t.look = clone(req.theme.look); op.theme = t; } }
        out.ops.push(op); return out;
      }
      case 'map.add': {
        if (!isGM) return deny();
        const m = newMap(req.name, isImg(req.img) ? req.img : '', clamp(req.w, 50, 20000), clamp(req.h, 50, 20000));
        if (req.grid) m.grid.size = clamp(req.grid, 8, 1000);
        if (req.ft) m.grid.ft = clamp(req.ft, 1, 1000);
        if (req.ox !== undefined) m.grid.ox = clamp(req.ox, -1000, 1000); if (req.oy !== undefined) m.grid.oy = clamp(req.oy, -1000, 1000);
        if (req.show !== undefined) m.grid.show = !!req.show;
        if (req.bg && /^#[0-9a-f]{6}$/i.test(req.bg)) m.bg = req.bg;
        if (req.unit) m.grid.unit = str(req.unit, 8); if (['5e', 'alt', 'true'].includes(req.diag)) m.grid.diag = req.diag; if (req.gridType === 'hex') m.grid.type = 'hex';
        if (req.alpha !== undefined) m.grid.alpha = clamp(req.alpha, 0, 1); if (req.color && /^#[0-9a-f]{6}$/i.test(req.color)) m.grid.color = req.color;
        m.order = Math.max(0, ...Object.values(state.maps).map(x => Number(x.order) || 0)) + 1;
        out.ops.push({ type: 'map.add', map: m });
        if (req.activate) out.ops.push({ type: 'map.activate', id: m.id, everyone: !!req.everyone });
        return out;
      }
      case 'map.update': {
        if (!isGM || !state.maps[req.id]) return deny();
        const p = {}; const q = req.patch || {};
        if (q.name !== undefined) p.name = str(q.name, 80);
        if (q.bg !== undefined && /^#[0-9a-f]{6}$/i.test(q.bg)) p.bg = q.bg;
        if (q.grid) { p.grid = {}; if (q.grid.size !== undefined) p.grid.size = clamp(q.grid.size, 8, 1000); if (q.grid.ft !== undefined) p.grid.ft = clamp(q.grid.ft, 1, 1000); if (q.grid.show !== undefined) p.grid.show = !!q.grid.show; if (q.grid.ox !== undefined) p.grid.ox = clamp(q.grid.ox, -1000, 1000); if (q.grid.oy !== undefined) p.grid.oy = clamp(q.grid.oy, -1000, 1000); if (q.grid.alpha !== undefined) p.grid.alpha = clamp(q.grid.alpha, 0, 1); if (q.grid.unit !== undefined) p.grid.unit = str(q.grid.unit, 8) || 'ft'; if (q.grid.diag !== undefined) p.grid.diag = ['5e', 'alt', 'true'].includes(q.grid.diag) ? q.grid.diag : '5e'; if (q.grid.type !== undefined) p.grid.type = q.grid.type === 'hex' ? 'hex' : 'square'; if (q.grid.color !== undefined && /^#[0-9a-f]{6}$/i.test(q.grid.color)) p.grid.color = q.grid.color; }
        if (q.w !== undefined) p.w = clamp(q.w, 50, 20000); if (q.h !== undefined) p.h = clamp(q.h, 50, 20000);
        if (q.order !== undefined) p.order = clamp(q.order, -100000, 100000); if (q.archived !== undefined) p.archived = !!q.archived;
        if (q.scaleTokens !== undefined && Number(q.scaleTokens) !== 1) p.scaleTokens = clamp(q.scaleTokens, 0.02, 50);
        out.ops.push({ type: 'map.update', id: req.id, patch: p }); return out;
      }
      case 'map.duplicate': {
        if (!isGM) return deny(); const src = state.maps[req.id]; if (!src) return deny('No such map');
        const m = clone(src); m.id = uid(); m.name = str((req.name || src.name + ' (copy)'), 80); m.archived = false;
        m.order = Math.max(0, ...Object.values(state.maps).map(x => Number(x.order) || 0)) + 1;
        const toks = {}; for (const t of Object.values(m.tokens)) { if (t.sheetId && state.sheets[t.sheetId] && state.sheets[t.sheetId].kind === 'pc') continue; t.id = uid(); toks[t.id] = t; } m.tokens = toks; m.tmpls = {};
        out.ops.push({ type: 'map.add', map: m }); return out;
      }
      case 'map.delete': if (!isGM) return deny(); out.ops.push({ type: 'map.delete', id: str(req.id, 20) }); return out;
      case 'map.activate': if (!isGM) return deny(); out.ops.push({ type: 'map.activate', id: str(req.id, 20), everyone: !!req.everyone }); return out;
      case 'player.map': { // send one player to their own map (or back to the main map with mapId null)
        if (!isGM) return deny('Only the DM can move players between maps'); if (!state.players[req.pid]) return deny('No such player');
        if (req.mapId && !state.maps[req.mapId]) return deny('No such map');
        out.ops.push({ type: 'player.map', pid: str(req.pid, 40), mapId: req.mapId ? str(req.mapId, 20) : null }); return out;
      }
      case 'fog.set': {
        if (!isGM) return deny(); const m = state.maps[req.mapId]; if (!m) return deny('No such map'); const q = req.patch || {}; const p = {};
        if (['off', 'manual', 'vision'].includes(q.mode)) p.mode = q.mode;
        if (['day', 'dim', 'dark'].includes(q.light)) p.light = q.light;
        for (const k of ['startDark', 'shared', 'explored', 'doors']) if (q[k] !== undefined) p[k] = !!q[k];
        if (Array.isArray(q.shapes) && !q.shapes.length) p.shapes = [];
        out.ops.push({ type: 'fog.set', mapId: m.id, patch: p }); return out;
      }
      case 'fog.shape': {
        if (!isGM) return deny(); const m = state.maps[req.mapId]; if (!m) return deny(); const sh = req.shape || {};
        if (!['rect', 'poly', 'circle'].includes(sh.k)) return deny('Bad shape');
        const pts = (Array.isArray(sh.pts) ? sh.pts : []).slice(0, 4000).map(v => Math.round(clamp(v, -50000, 50000)));
        if ((sh.k === 'rect' && pts.length !== 4) || (sh.k === 'circle' && pts.length !== 3) || (sh.k === 'poly' && pts.length < 6)) return deny('Bad shape');
        out.ops.push({ type: 'fog.shape', mapId: m.id, shape: { k: sh.k, hide: !!sh.hide, pts } }); return out;
      }
      case 'fog.undo': if (!isGM) return deny(); out.ops.push({ type: 'fog.undo', mapId: str(req.mapId, 20) }); return out;
      case 'wall.add': {
        if (!isGM) return deny(); const m = state.maps[req.mapId]; if (!m) return deny();
        const walls = (Array.isArray(req.walls) ? req.walls : []).slice(0, 300).map(w => ({ id: uid(8), x1: Math.round(clamp(w.x1, -50000, 50000)), y1: Math.round(clamp(w.y1, -50000, 50000)), x2: Math.round(clamp(w.x2, -50000, 50000)), y2: Math.round(clamp(w.y2, -50000, 50000)), door: !!w.door, open: false })).filter(w => w.x1 !== w.x2 || w.y1 !== w.y2);
        if (!walls.length) return out; out.ops.push({ type: 'wall.add', mapId: m.id, walls }); return out;
      }
      case 'wall.update': { // open or close a door: the DM, or players when the DM allows it
        const m = state.maps[req.mapId]; upgrade(state); const w = m && m.walls.find(x => x.id === req.id); if (!w) return deny();
        if (!isGM && (!w.door || m.fog.doors === false)) return deny('Only the DM can do that');
        const patch = { open: !!req.open }; if (isGM && req.door !== undefined) patch.door = !!req.door;
        out.ops.push({ type: 'wall.update', mapId: m.id, id: w.id, patch }); return out;
      }
      case 'wall.delete': { if (!isGM) return deny(); const ids = (Array.isArray(req.ids) ? req.ids : []).slice(0, 5000).map(x => str(x, 12)); out.ops.push({ type: 'wall.delete', mapId: str(req.mapId, 20), ids }); return out; }
      case 'token.add': {
        const m = state.maps[req.mapId]; if (!m) return deny('No such map');
        const t = req.token || {};
        let ownerId = null;
        if (t.sheetId && state.sheets[t.sheetId]) ownerId = state.sheets[t.sheetId].ownerId || null;
        if (!isGM) { if (!t.sheetId || !state.sheets[t.sheetId] || state.sheets[t.sheetId].ownerId !== sender.id) return deny('You can only place your own character'); if (req.mapId !== mapFor(state, sender.id)) return deny(); }
        if (t.sheetId && state.sheets[t.sheetId] && state.sheets[t.sheetId].kind === 'pc' && Object.values(m.tokens).some(x => x.sheetId === t.sheetId)) return deny(str(state.sheets[t.sheetId].name, 80) + ' is already on this map');
        const tok = sanitizeToken(Object.assign({}, t, { id: uid() }), ownerId);
        if (!isGM) tok.hidden = false;
        out.ops.push({ type: 'token.add', mapId: req.mapId, token: tok }); return out;
      }
      case 'token.update': {
        const m = state.maps[req.mapId]; const t = m && m.tokens[req.id]; if (!t) return deny();
        const owner = t.ownerId === sender.id;
        if (!isGM && !owner) return deny();
        const q = req.patch || {}; const p = {};
        if (q.x !== undefined) p.x = clamp(q.x, -100000, 100000); if (q.y !== undefined) p.y = clamp(q.y, -100000, 100000);
        if (q.size !== undefined) p.size = clamp(q.size, 0.25, 10);
        if (q.name !== undefined) p.name = str(q.name, 60);
        if (q.color !== undefined && /^#[0-9a-f]{6}$/i.test(q.color)) p.color = q.color;
        if (q.img !== undefined) p.img = isImg(q.img) ? q.img : '';
        if (q.rot !== undefined) p.rot = ((Math.round(Number(q.rot) || 0) % 360) + 360) % 360;
        if (q.flip !== undefined) p.flip = !!q.flip;
        if (q.faces !== undefined) p.faces = cleanFaces(q.faces);
        if (q.face !== undefined) p.face = clamp(q.face, 0, 8);
        if (q.conds !== undefined) p.conds = cleanConds(q.conds);
        if (q.move !== undefined) p.move = MOVE_MODES.some(x => x[0] === q.move) ? q.move : 'walk';
        if (q.aura !== undefined) p.aura = cleanAura(q.aura); if (q.elev !== undefined) p.elev = clamp(q.elev, -10000, 10000);
        if (q.effects !== undefined) p.effects = (Array.isArray(q.effects) ? q.effects : []).slice(0, 20).map(cleanEffect);
        if (q.light !== undefined) p.light = cleanLight(q.light);
        if (q.vision !== undefined) p.vision = cleanVision(q.vision);
        if (isGM) { if (q.layer !== undefined && LAYERS.includes(q.layer)) p.layer = q.layer; if (q.hidden !== undefined) p.hidden = !!q.hidden; if (q.sheetId !== undefined) { p.sheetId = q.sheetId && state.sheets[q.sheetId] ? q.sheetId : null; p.ownerId = p.sheetId ? (state.sheets[p.sheetId].ownerId || null) : null; } }
        const moving = (p.x !== undefined && p.x !== t.x) || (p.y !== undefined && p.y !== t.y);
        if (moving && !isGM && m.fog && m.fog.mode === 'vision') { const half = t.size * m.grid.size / 2; if (crossesWall(m, t.x + half, t.y + half, (p.x ?? t.x) + half, (p.y ?? t.y) + half)) return deny('A wall is in the way'); }
        if (moving && combatOn(state) && t.sheetId && state.sheets[t.sheetId]) {
          upgrade(state);
          // a move with waypoints costs the whole path, not the straight line
          const via = (Array.isArray(q.via) ? q.via : []).slice(0, 20).map(v => [clamp(v[0], -100000, 100000), clamp(v[1], -100000, 100000)]);
          let dist = 0, px0 = t.x, py0 = t.y; for (const [vx, vy] of via.concat([[p.x ?? t.x, p.y ?? t.y]])) { dist += moveFeet(m, px0, py0, vx, vy); px0 = vx; py0 = vy; }
          const spd = tokenSpeed(state, t); const used = movedThisRound(state, t);
          if (!isGM) {
            if (state.init.rules.turnOnly && !isTokensTurn(state, t)) return deny("It's not your turn. Wait for your turn in initiative to move.");
            if (state.init.rules.limit && spd !== null && used + dist > spd) return deny('Not enough movement left this round: ' + Math.max(0, spd - used) + ' ft of ' + spd + ' ft');
          }
          const init = clone(state.init); init.moved[t.id] = isGM && req.undo ? Math.max(0, used - dist) : used + dist; // the DM's undo gives the movement back
          out.ops.push({ type: 'token.update', mapId: req.mapId, id: req.id, patch: p }, { type: 'init.set', init });
          return out;
        }
        out.ops.push({ type: 'token.update', mapId: req.mapId, id: req.id, patch: p }); return out;
      }
      case 'token.delete': {
        const m = state.maps[req.mapId]; const t = m && m.tokens[req.id]; if (!t) return out;
        if (!isGM && t.ownerId !== sender.id) return deny();
        out.ops.push({ type: 'token.delete', mapId: req.mapId, id: req.id }); return out;
      }
      case 'sheet.upsert': {
        if (!req.sheet || typeof req.sheet !== 'object') return deny('Nothing to save');
        const s = req.sheet || {}; const existing = s.id && state.sheets[s.id];
        if (existing && !isGM && existing.ownerId !== sender.id) return deny('Not your character');
        const clean = sanitizeSheet(s);
        if (!existing) clean.id = isGM && /^[\w-]{6,20}$/.test(String(s.id || '')) ? String(s.id) : uid();
        if (!isGM) { clean.ownerId = sender.id; if (clean.kind !== 'pc') clean.kind = 'pc'; }
        else if (s.ownerId !== undefined) clean.ownerId = s.ownerId && state.players[s.ownerId] ? s.ownerId : null;
        else if (existing) clean.ownerId = existing.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean });
        if (existing && existing.ownerId !== clean.ownerId) for (const mid in state.maps) for (const tid in state.maps[mid].tokens) if (state.maps[mid].tokens[tid].sheetId === clean.id) out.ops.push({ type: 'token.update', mapId: mid, id: tid, patch: { ownerId: clean.ownerId } });
        return out;
      }
      case 'sheet.delete': {
        const s = state.sheets[req.id]; if (!s) return out;
        if (!isGM && s.ownerId !== sender.id) return deny();
        out.ops.push({ type: 'sheet.delete', id: req.id }); return out;
      }
      case 'hp': { // quick heal / damage / temp HP from the token menu or chat
        const s = state.sheets[req.id]; if (!s) return deny('No such character');
        if (!isGM && s.ownerId !== sender.id) return deny('Not your character');
        const sh = clone(s); const ed = upgrade(state).edition; const n = clamp(req.amount, 0, 99999); let notes = [];
        if (req.mode === 'heal') { const max = hpMax(sh, ed); sh.hp.cur = Math.min(max, Math.max(0, sh.hp.cur) + n); if (sh.hp.cur > 0) { sh.deathSaves = { s: 0, f: 0 }; } }
        else if (req.mode === 'temp') sh.hp.temp = Math.max(sh.hp.temp, n);
        else { const sc = damageScale(sh, req.dtype, !!req.magical); notes = takeDamage(sh, Math.floor(n * sc.k), ed, !!req.crit); if (sc.why) notes.unshift(sc.why); }
        out.ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(sh) });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: (req.mode === 'heal' ? '💚 ' + sh.name + ' heals ' + n : req.mode === 'temp' ? '🛡 ' + sh.name + ' gains ' + n + ' temporary HP' : '💥 ' + sh.name + ' takes ' + n + (req.dtype ? ' ' + str(req.dtype, 20) : '') + ' damage') + ' → ' + sh.hp.cur + '/' + hpMax(sh, ed) + ' HP' + (notes.length ? ' · ' + notes.join(' · ') : '') }) });
        return out;
      }
      case 'rules.set': { // DM's own version of the quick rules (house rules); null = back to the original
        if (!isGM) return deny('Only the DM can change the rules');
        const line = req.line === '2014' ? '2014' : '2024';
        const sections = Array.isArray(req.sections) ? req.sections.slice(0, 80).map(x => [str(x && x[0], 80) || 'Rules', (Array.isArray(x && x[1]) ? x[1] : []).slice(0, 60).map(l => str(l, 1500)).filter(l => l.trim())]).filter(x => x[1].length) : null;
        out.ops.push({ type: 'rules.set', line, sections }); return out;
      }
      case 'homebrew.add': {
        if (!isGM) return deny('Only the DM can add homebrew'); upgrade(state);
        const d = cleanBrew(req.doc || {}); if (!d.text.trim()) return deny('That homebrew is empty');
        if (state.homebrew[d.id]) d.addedAt = state.homebrew[d.id].addedAt;
        out.ops.push({ type: 'homebrew.upsert', doc: d }); return out;
      }
      case 'homebrew.vis': { if (!isGM) return deny(); upgrade(state); const d = state.homebrew[req.id]; if (!d) return deny(); out.ops.push({ type: 'homebrew.upsert', doc: Object.assign({}, d, { vis: req.vis === 'all' ? 'all' : 'gm' }) }); return out; }
      case 'homebrew.rename': { if (!isGM) return deny(); upgrade(state); const d = state.homebrew[req.id]; if (!d) return deny(); out.ops.push({ type: 'homebrew.upsert', doc: Object.assign({}, d, { title: str(req.title || d.title, 120) }) }); return out; }
      case 'homebrew.delete': if (!isGM) return deny(); out.ops.push({ type: 'homebrew.delete', id: str(req.id, 24) }); return out;
      case 'web.allow': { if (!isGM) return deny('Only the DM can change this'); out.ops.push({ type: 'web.allow', on: !!req.on }); return out; }
      case 'init.set': {
        if (!isGM) return deny();
        upgrade(state);
        const i = req.init || {}; const list = (Array.isArray(i.list) ? i.list : []).slice(0, 60).map(e => ({ id: str(e.id || uid(), 20), name: str(e.name, 60), value: clamp(e.value, -99, 999), sheetId: e.sheetId || null, dex: clamp(e.dex === undefined ? 10 : e.dex, 0, 40) }));
        if (i.sort) list.sort(initOrder);
        const rules = i.rules ? { limit: i.rules.limit !== false, turnOnly: !!i.rules.turnOnly } : state.init.rules;
        let round = clamp(state.init.round || 1, 1, 9999), moved = clone(state.init.moved) || {};
        if (req.newRound) { round += 1; moved = {};
          const ended = [];
          for (const mm of Object.values(state.maps)) for (const tk of Object.values(mm.tokens)) if (tk.effects && tk.effects.some(e => e.rounds > 0)) {
            const keep = []; for (const e of tk.effects) { if (!(e.rounds > 0)) { keep.push(e); continue; } const left = e.left - 1; if (left > 0) keep.push(Object.assign({}, e, { left })); else ended.push(e.name + ' on ' + (tk.name || 'a token')); }
            out.ops.push({ type: 'token.update', mapId: mm.id, id: tk.id, patch: { effects: keep } }); }
          if (ended.length) out.ops.push({ type: 'chat', msg: chatMsg({ text: '⌛ Ended: ' + ended.join(', ') }) }); }
        if (!list.length) { round = 1; moved = {}; }
        if (i.resetToken) delete moved[i.resetToken];
        if (i.dashToken) moved[i.dashToken] = (moved[i.dashToken] || 0) - clamp(i.dashFeet || 30, 0, 500); // Dash: more movement this round
        out.ops.push({ type: 'init.set', init: { list, turn: clamp(i.turn || 0, 0, Math.max(0, list.length - 1)), round, moved, rules } }); return out;
      }
      case 'dash': { // a player takes the Dash action: extra movement equal to their speed this round
        upgrade(state); const m = state.maps[req.mapId]; const t = m && m.tokens[req.id]; if (!t) return deny();
        if (!isGM && t.ownerId !== sender.id) return deny();
        const spd = tokenSpeed(state, t) || 30; const init = clone(state.init); init.moved[t.id] = (init.moved[t.id] || 0) - spd;
        out.ops.push({ type: 'init.set', init }, { type: 'chat', msg: chatMsg({ text: '🏃 ' + (t.name || 'Someone') + ' takes the Dash action (+' + spd + ' ft this round)' }) }); return out;
      }
      // ---- drawings ----
      case 'draw.add': {
        upgrade(state); const m = state.maps[req.mapId]; if (!m) return deny();
        if (!isGM && req.mapId !== mapFor(state, sender.id)) return deny('You can only draw on the map you are on');
        const d = cleanDrawing(req.d || {}, sender, isGM); if (!d) return out;
        if (!isGM && m.drawings.filter(x => x.ownerId === sender.id).length >= 300) return deny('You have a lot of drawings here. Rub some out first.');
        out.ops.push({ type: 'draw.add', mapId: m.id, d }); return out;
      }
      case 'draw.delete': {
        upgrade(state); const m = state.maps[req.mapId]; if (!m) return deny();
        const want = new Set((req.ids || []).map(String));
        const ids = m.drawings.filter(d => (req.all ? (isGM ? (req.all === 'mine' ? d.ownerId === sender.id : true) : d.ownerId === sender.id) : want.has(d.id)) && (isGM || d.ownerId === sender.id)).map(d => d.id);
        if (ids.length) out.ops.push({ type: 'draw.delete', mapId: m.id, ids }); return out;
      }
      // ---- spell areas ----
      case 'tmpl.set': {
        upgrade(state); const m = state.maps[req.mapId]; if (!m) return deny();
        if (!isGM && req.mapId !== mapFor(state, sender.id)) return deny();
        const t0 = req.t || {}; const ex = t0.id && m.tmpls[t0.id];
        if (ex && !isGM && ex.ownerId !== sender.id) return deny('That spell area is someone else\'s');
        if (!ex && Object.keys(m.tmpls).length >= 100) return deny('Too many spell areas on this map');
        const t = cleanTemplate(Object.assign({}, t0, { ownerId: ex ? ex.ownerId : sender.id }), sender);
        out.ops.push({ type: 'tmpl.set', mapId: m.id, t }); return out;
      }
      case 'tmpl.delete': {
        upgrade(state); const m = state.maps[req.mapId]; if (!m) return deny();
        const ids = req.all ? Object.values(m.tmpls).filter(t => isGM || t.ownerId === sender.id).map(t => t.id) : [String(req.id)].filter(id => m.tmpls[id] && (isGM || m.tmpls[id].ownerId === sender.id));
        for (const id of ids) out.ops.push({ type: 'tmpl.delete', mapId: m.id, id }); return out;
      }
      // roll saves for everything inside a spell area, and optionally deal the damage
      case 'tmpl.saves': {
        upgrade(state); const m = state.maps[req.mapId]; const t = m && m.tmpls[req.id]; if (!t) return deny();
        if (!isGM && t.ownerId !== sender.id) return deny();
        const ab = ABILS.includes(req.ability) ? req.ability : 'DEX', dc = clamp(req.dc || 13, 1, 40), ed = state.edition;
        let dmgRoll = null; if (req.damage) { try { dmgRoll = roll(req.damage); } catch (e) { return deny(e.message); } }
        const ids = (Array.isArray(req.ids) && req.ids.length ? req.ids.map(String) : templateHits(m, t)).filter(id => m.tokens[id]);
        if (!ids.length) return deny('Nobody is inside that area');
        const lines = []; const apply = !!req.apply && !!dmgRoll && isGM;
        for (const id of ids) {
          const tk = m.tokens[id]; const sh = tk.sheetId && state.sheets[tk.sheetId];
          const bonus = sh ? saveBonus(sh, ab, ed) : 0; const r = roll('1d20' + (bonus >= 0 ? '+' : '') + bonus); const ok = r.total >= dc;
          let line = (tk.hidden && !isGM ? 'Someone' : tk.name || 'Token') + ': ' + r.total + (ok ? ' ✓ saves' : ' ✗ fails') + (sh ? '' : ' (no sheet, +0)');
          if (dmgRoll) {
            const full = Math.max(0, dmgRoll.total); let n = ok ? (req.half !== false ? Math.floor(full / 2) : 0) : full;
            if (sh) { const sc = damageScale(sh, req.dtype, !!req.magical); n = Math.floor(n * sc.k); if (sc.why) line += ' · ' + sc.why; }
            line += ' · ' + n + ' damage';
            if (apply && sh && n > 0) { const c = clone(sh); const notes = takeDamage(c, n, ed, false); out.ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(c) }); if (notes.length) line += ' (' + notes.join('; ') + ')'; }
          }
          lines.push(line);
        }
        const head = '🎯 ' + (t.label || t.shape) + ': ' + ab + ' save, DC ' + dc + (dmgRoll ? ' · ' + dmgRoll.total + ' ' + (req.dtype || '') + ' damage (' + str(req.damage, 30) + ')' : '') + (apply ? ' · applied' : '');
        out.ops.push({ type: 'chat', msg: chatMsg({ text: head + '\n' + lines.join('\n'), private: !!req.private, to: req.private ? [sender.id, state.gmId] : null }) }); return out;
      }
      // ---- effects with a duration ----
      case 'effect.add': {
        upgrade(state); const m = state.maps[req.mapId]; if (!m) return deny();
        const e = cleanEffect(Object.assign({}, req.effect, { id: uid() }));
        const src = e.src && state.sheets[e.src]; if (!isGM && !(src && src.ownerId === sender.id) && !(req.ids || []).every(id => m.tokens[id] && m.tokens[id].ownerId === sender.id)) return deny('You can put effects on your own token, or from your own character');
        const names = [];
        for (const id of (req.ids || []).slice(0, 40)) { const tk = m.tokens[id]; if (!tk) continue; const list = (tk.effects || []).filter(x => !(x.name === e.name && x.src === e.src)).concat([Object.assign({}, e, { id: uid() })]).slice(-20); out.ops.push({ type: 'token.update', mapId: m.id, id, patch: { effects: list } }); names.push(tk.name || 'a token'); }
        if (names.length) out.ops.push({ type: 'chat', msg: chatMsg({ text: (e.icon || '✨') + ' ' + e.name + ' on ' + names.join(', ') + (e.rounds ? ' for ' + e.rounds + ' round' + (e.rounds === 1 ? '' : 's') : '') + (e.conc && src ? ' (' + src.name + ' is concentrating)' : '') }) });
        return out;
      }
      case 'effect.remove': {
        upgrade(state); const m = state.maps[req.mapId]; const tk = m && m.tokens[req.id]; if (!tk) return deny();
        const e = (tk.effects || []).find(x => x.id === req.effectId); if (!e) return out;
        const src = e.src && state.sheets[e.src]; if (!isGM && tk.ownerId !== sender.id && !(src && src.ownerId === sender.id)) return deny();
        out.ops.push({ type: 'token.update', mapId: m.id, id: tk.id, patch: { effects: tk.effects.filter(x => x.id !== e.id) } }); return out;
      }
      // ---- the DM hands out XP, money and items ----
      case 'award': {
        if (!isGM) return deny(); const ids = (req.to || []).filter(id => state.sheets[id]); if (!ids.length) return deny('Pick who gets it');
        const xp = clamp(req.xp || 0, 0, 1e7), each = req.split ? Math.floor(xp / ids.length) : xp; const coins = {}; for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) coins[k] = clamp((req.coins || {})[k] || 0, 0, 1e9);
        const lines = [];
        for (const id of ids) {
          const s = clone(state.sheets[id]); const bits = [];
          if (each) { s.xp = clamp((s.xp || 0) + each, 0, 1e9); bits.push(each + ' XP'); }
          for (const k in coins) { const n = (req.coinSplit === undefined ? req.split : req.coinSplit) ? Math.floor(coins[k] / ids.length) : coins[k]; if (n) { s.coins[k] = (s.coins[k] || 0) + n; bits.push(n + ' ' + k); } }
          for (const it of (req.items || []).slice(0, 50)) if (it && it.name && (it.to === id || (!it.to && ids.length === 1))) { s.inventory.push({ name: str(it.name, 100), qty: clamp(it.qty || 1, 1, 99999), equipped: false, notes: str(it.notes, 500) }); bits.push((it.qty > 1 ? it.qty + '× ' : '') + str(it.name, 100)); }
          if (bits.length) { out.ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(s) }); lines.push(s.name + ': ' + bits.join(', ')); }
        }
        if (lines.length) out.ops.push({ type: 'chat', msg: chatMsg({ text: '🎁 ' + (str(req.reason, 80) || 'Rewards') + '\n' + lines.join('\n') }) });
        return out;
      }
      case 'journal.folder.upsert': {
        if (!isGM) return deny(); upgrade(state);
        const f = req.folder || {}; const ex = f.id && state.journal.folders[f.id];
        out.ops.push({ type: 'journal.folder.upsert', folder: { id: ex ? ex.id : uid(), name: str(f.name || 'Folder', 80), order: clamp(f.order ?? (ex ? ex.order : Date.now()), 0, 1e15) } }); return out;
      }
      case 'journal.folder.delete': if (!isGM) return deny(); out.ops.push({ type: 'journal.folder.delete', id: str(req.id, 20) }); return out;
      case 'journal.folder.vis': { // show/hide everything in a folder at once
        if (!isGM) return deny(); upgrade(state);
        const vis = cleanVis(req.vis, state);
        for (const id in state.journal.entries) { const e = state.journal.entries[id]; if (e.folderId === req.id && e.ownerId === state.gmId) out.ops.push({ type: 'journal.entry.upsert', entry: Object.assign({}, e, { vis, updatedAt: Date.now() }) }); }
        return out;
      }
      case 'journal.entry.upsert': {
        upgrade(state);
        const e = req.entry || {}; const ex = e.id && state.journal.entries[e.id];
        if (ex && !isGM && ex.ownerId !== sender.id) return deny('Only the person who wrote this (or the DM) can change it');
        if (!ex && e.id && !isGM) { /* new entry: id is assigned below */ }
        const folderId = e.folderId && state.journal.folders[e.folderId] ? e.folderId : null;
        const entry = {
          id: ex ? ex.id : (/^[\w-]{6,20}$/.test(String(e.id || '')) ? String(e.id) : uid()), title: str(e.title || 'Untitled', 120), body: str(e.body, 50000),
          img: isImg(e.img) && String(e.img).length < 2000000 ? e.img : '', folderId: isGM ? folderId : (ex ? ex.folderId : null),
          ownerId: ex ? ex.ownerId : sender.id, vis: cleanVis(e.vis, state), updatedAt: Date.now(), createdAt: ex ? ex.createdAt : Date.now()
        };
        out.ops.push({ type: 'journal.entry.upsert', entry }); return out;
      }
      case 'journal.entry.delete': {
        upgrade(state); const ex = state.journal.entries[req.id]; if (!ex) return out;
        if (!isGM && ex.ownerId !== sender.id) return deny();
        out.ops.push({ type: 'journal.entry.delete', id: ex.id }); return out;
      }
      case 'audio.track.add': if (!isGM) return deny(); { const t = cleanTrack(req.track || {}); if (!t.url && !t.file) return deny('Paste a link that starts with https://'); out.ops.push({ type: 'audio.track.upsert', track: t }); } return out;
      case 'audio.track.rename': if (!isGM || !state.audio || !state.audio.tracks[req.id]) return deny(); out.ops.push({ type: 'audio.track.upsert', track: Object.assign({}, state.audio.tracks[req.id], { name: str(req.name, 80) }) }); return out;
      case 'audio.track.delete': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'audio.track.delete', id: str(req.id, 20) });
        if (state.audio.music.track && state.audio.music.track.id === req.id) out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { playing: false, track: null }) });
        return out;
      case 'music.play': {
        if (!isGM) return deny(); upgrade(state); const t = state.audio.tracks[req.id]; if (!t) return deny('No such track');
        out.ops.push({ type: 'music.set', music: { playing: true, track: Object.assign({ id: t.id, name: t.name, url: t.url, file: t.file }, t.queue ? { queue: t.queue } : {}), startedAt: Date.now(), offset: clamp(req.offset || 0, 0, 1e6), loop: req.loop !== false, volume: clamp(req.volume ?? state.audio.music.volume ?? 0.6, 0, 1) } }); return out;
      }
      case 'music.stop': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { playing: false, paused: false }) }); return out;
      case 'music.pause': { // DM only: remember where the song is so Resume carries on from there
        if (!isGM) return deny('Only the DM can pause the music'); upgrade(state); const m = state.audio.music; if (!m.playing || !m.track) return out;
        const pos = (m.offset || 0) + Math.max(0, (Date.now() - (m.startedAt || Date.now())) / 1000);
        out.ops.push({ type: 'music.set', music: Object.assign({}, m, { playing: false, paused: true, offset: pos }) }); return out;
      }
      case 'music.resume': {
        if (!isGM) return deny('Only the DM can play the music'); upgrade(state); const m = state.audio.music; if (!m.paused || !m.track) return out;
        out.ops.push({ type: 'music.set', music: Object.assign({}, m, { playing: true, paused: false, startedAt: Date.now() }) }); return out;
      }
      case 'music.volume': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { volume: clamp(req.volume, 0, 1) }) }); return out;
      case 'sound.play': {
        if (!isGM) return deny(); upgrade(state); const t = state.audio.tracks[req.id]; if (!t) return deny('No such sound');
        out.transient.push({ type: 'sound', track: { id: t.id, name: t.name, url: t.url, file: t.file }, volume: clamp(req.volume ?? 1, 0, 1) }); return out;
      }
      case 'announce': { // pictures and text pushed to everyone (or chosen players): pops up on their screens and stays in the chat
        upgrade(state);
        if (!isGM && !state.settings.playerAnnounce) return deny('Only the DM can send announcements in this game');
        const a = cleanAnnounce(req.announce || {}); if (!a.title && !a.text && !a.imgs.length) return deny('Add some text or a picture first');
        let to = null;
        if (Array.isArray(req.to) && req.to.length) { to = [...new Set(req.to.filter(id => state.players[id]).concat([sender.id, state.gmId]))].slice(0, 60); }
        out.ops.push({ type: 'chat', msg: chatMsg({ announce: a, to }) }); return out;
      }
      case 'attack': {
        const r = resolveAttack(state, req, sender); if (r.error) return deny(r.error);
        out.ops.push(...r.ops, { type: 'chat', msg: chatMsg({ combat: r.combat }) }); return out;
      }
      case 'ping': out.transient.push({ type: 'ping', x: clamp(req.x, -1e5, 1e5), y: clamp(req.y, -1e5, 1e5), mapId: str(req.mapId, 20), by: sender.id }); return out;
      default: return deny('Unknown action');
    }
  }

  // what a given player may see in a snapshot
  // players never receive secret rolls meant for others, the DM's NPC/monster sheets, or homebrew the DM hasn't shared
  function viewFor(state, playerId) {
    const acc = state.accounts; state.accounts = undefined; const s = clone(state); state.accounts = acc; s.accounts = {}; // never sent to anyone
    s.chat = s.chat.filter(m => !m.to || m.to.includes(playerId));
    for (const id in s.sheets) if (!s.sheets[id].ownerId) delete s.sheets[id];
    upgrade(s);
    if (playerId !== s.gmId) {
      for (const id in s.maps) s.maps[id].drawings = (s.maps[id].drawings || []).filter(d => !d.gmOnly);
      const v = journalView(state, playerId);
      for (const id in s.journal.entries) if (!v.entries.has(id)) delete s.journal.entries[id];
      for (const id in s.journal.folders) if (!v.folders.has(id)) delete s.journal.folders[id];
      for (const id in s.homebrew) if (s.homebrew[id].vis !== 'all') delete s.homebrew[id];
      s.audio.tracks = {};
    }
    return s;
  }
  function canSeeMsg(msg, playerId) { return !msg.to || msg.to.includes(playerId); }
  function opsFor(ops, playerId) {
    const out = [];
    for (const o of ops) {
      if (o.type === 'chat' && !canSeeMsg(o.msg, playerId)) continue;
      if (o.type === 'draw.add' && o.d.gmOnly) continue;
      if (o.type === 'sheet.upsert' && !o.sheet.ownerId) { out.push({ type: 'sheet.delete', id: o.sheet.id }); continue; }
      if (o.type === 'homebrew.upsert' && o.doc.vis !== 'all') { out.push({ type: 'homebrew.delete', id: o.doc.id }); continue; }
      if (o.type.startsWith('journal.') || o.type.startsWith('audio.track.')) continue;
      out.push(o);
    }
    return out;
  }

  // ---------- markdown (Homebrewery flavour) to safe HTML ----------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  // Homebrewery text mixes markdown with HTML and CSS. Keep the words, drop the layout code.
  function cleanBrewText(src) {
    let t = String(src || '').replace(/\r\n?/g, '\n');
    t = t.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
    t = t.replace(/<img\b[^>]*?src\s*=\s*['"](https:\/\/[^'"]+)['"][^>]*>/gi, (m, u) => '\n![](' + u + ')\n');
    t = t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li|tr)>/gi, '\n').replace(/<[^>\n]{0,800}>/g, '');
    t = t.replace(/^\s*\{\{[^\n]*$/gm, '').replace(/^\s*\}\}\s*$/gm, '').replace(/\{\{[^}\n]*?,?\s*/g, '').replace(/\}\}/g, '');
    t = t.replace(/^\s*\\(column|columnbreak)\s*$/gim, '').replace(/^\s*:{1,}\s*$/gm, '').replace(/&nbsp;/g, ' ');
    return t;
  }
  function inline(s) {
    let h = esc(s);
    h = h.replace(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g, (m, a, u) => '<img src="' + u + '" alt="' + a + '" loading="lazy">');
    h = h.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1');
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\*\*\*([^*]+?)\*\*\*/g, '<b><i>$1</i></b>').replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>').replace(/(^|[^\w*])\*([^*\n]+?)\*(?!\w)/g, '$1<i>$2</i>').replace(/(^|\W)_([^_\n]+?)_(?!\w)/g, '$1<i>$2</i>');
    h = h.replace(/\s::\s?/g, ' ');
    return h;
  }
  function mdToHtml(src, already) {
    const lines = (already ? String(src) : cleanBrewText(src)).split('\n'); const out = []; let i = 0;
    const isTableSep = l => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(l);
    const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    while (i < lines.length) {
      const l = lines[i];
      if (/^\s*$/.test(l)) { i++; continue; }
      if (/^\s*\\page\s*$/i.test(l)) { out.push('<hr class="pagebreak">'); i++; continue; }
      if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; if (buf.join('').trim()) out.push('<pre>' + esc(buf.join('\n')) + '</pre>'); continue; }
      let m = l.match(/^\s*(#{1,6})\s+(.*)$/); if (m) { out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); i++; continue; }
      if (/^\s*(___+|---+|\*\*\*+)\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(l); i += 2; const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push('<table><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</table>'); continue;
      }
      if (/^\s*>/.test(l)) { const buf = []; while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, '')); out.push('<blockquote>' + mdToHtml(buf.join('\n'), true) + '</blockquote>'); continue; }
      if (/^\s*([-*+]|\d+\.)\s+/.test(l)) {
        const ordered = /^\s*\d+\./.test(l); const items = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*+]|\d+\.)\s+/, ''));
        out.push((ordered ? '<ol>' : '<ul>') + items.map(x => '<li>' + inline(x) + '</li>').join('') + (ordered ? '</ol>' : '</ul>')); continue;
      }
      const buf = []; while (i < lines.length && lines[i].trim() && !/^\s*(#{1,6}\s|>|\||```|___|---|\\page|([-*+]|\d+\.)\s)/.test(lines[i])) buf.push(lines[i++]);
      if (!buf.length) { buf.push(lines[i++]); }
      out.push('<p>' + buf.map(inline).join('<br>') + '</p>');
    }
    return out.join('\n');
  }
  function plain(md) { return cleanBrewText(md).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#>|]/g, '').replace(/\s::\s?/g, ' ').replace(/[ \t]+/g, ' '); }

  // ---------- monster stat blocks → character sheets ----------
  const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : (d || 0); };
  function hpFromText(t) { const m = String(t || '').match(/(\d+)\s*(?:\(([^)]+)\))?/); return m ? { hp: Number(m[1]), dice: (m[2] || '').replace(/\s+/g, '') } : { hp: 10, dice: '' }; }
  // pulls the to-hit, reach/range and damage out of an action's text ("+4 to hit, reach 5 ft... Hit: 5 (1d6 + 2) slashing damage")
  function attackFromText(name, text) {
    const t = plain(text);
    const hm = t.match(/([+-−]\s?\d+)\s*to hit/i) || t.match(/Attack Roll:\s*([+-−]\s?\d+)/i) || t.match(/Attack:\s*([+-−]\s?\d+)/i);
    if (!hm) return null;
    const hit = Number(hm[1].replace(/\s|−/g, m => m === '−' ? '-' : ''));
    const dm = t.match(/Hit:\s*\d+\s*\(([^)]+)\)\s*([A-Za-z]+)\s+damage/i) || t.match(/\(([\dd\s+−-]+)\)\s*([A-Za-z]+)\s+damage/i);
    const rr = t.match(/range\s+(\d+)\s*\/\s*(\d+)\s*ft/i), re = t.match(/reach\s+(\d+)\s*ft/i);
    return { name: str(name, 80), ability: 'none', fixedHit: hit, prof: false, addMod: false, damage: dm ? dm[1].replace(/\s+/g, '').replace(/−/g, '-') : '', type: dm ? dm[2].toLowerCase() : '',
      range: rr ? rr[1] + '/' + rr[2] : re ? re[1] : '5', notes: str(t, 500) };
  }
  // a Homebrewery (or copy-pasted) monster stat block
  function fromBrewMonster(block) {
    const raw = String(block || '').replace(/^\s*>\s?/gm, '').replace(/^\s*[-*]\s+(?=\*\*)/gm, '');
    const lines = raw.split('\n');
    const s = blankSheet(null, 'monster');
    const nameLine = lines.find(l => /^\s*#{1,4}\s+\S/.test(l)); s.name = str(nameLine ? plain(nameLine).trim() : 'Monster', 80) || 'Monster';
    const field = (label) => { const re = new RegExp('\\*\\*\\s*' + label + '\\s*\\.?\\*\\*\\s*(?:::)?\\s*(.+)', 'i'); for (const l of lines) { const m = l.match(re); if (m) return plain(m[1]).trim(); } return ''; };
    const typeLine = lines.find(l => /^\s*\*[^*].*(tiny|small|medium|large|huge|gargantuan)/i.test(l));
    if (typeLine) { const tl = plain(typeLine).trim(); s.ctype = str(tl, 60); const sz = tl.match(/tiny|small|medium|large|huge|gargantuan/i); if (sz) s.size = sz[0][0].toUpperCase() + sz[0].slice(1).toLowerCase(); }
    const acT = field('Armor Class') || field('AC'); if (acT) s.ac = num((acT.match(/\d+/) || [10])[0], 10);
    const hpT = field('Hit Points') || field('HP'); if (hpT) { const h = hpFromText(hpT); s.hp = { max: h.hp, cur: h.hp, temp: 0 }; if (h.dice) s.hitDice = h.dice; }
    const spT = field('Speed'); if (spT) { s.speed = num((spT.match(/\d+/) || [30])[0], 30); s.speedText = str(spT, 80); }
    // ability scores: the first line (or table row) holding six "N (+M)" values
    for (const l of lines) { const ms = [...l.matchAll(/(\d{1,2})\s*\(\s*[+-−]?\s*\d+\s*\)/g)]; if (ms.length >= 6) { ABILS.forEach((a, i) => { s.abil[a].score = Number(ms[i][1]); }); break; } }
    const crT = field('Challenge') || field('CR'); if (crT) s.cr = str((crT.match(/[\d/]+/) || [''])[0], 8);
    const pb = profBonus(s);
    const saves = field('Saving Throws') || field('Saves');
    for (const m of saves.matchAll(/(Str|Dex|Con|Int|Wis|Cha)[a-z]*\s*([+-−]\s?\d+)/gi)) { const a = m[1].slice(0, 3).toUpperCase(); s.abil[a].save = true; s.abil[a].saveBonus = clamp(Number(m[2].replace(/\s/g, '').replace('−', '-')) - abilMod(s, a) - pb, -20, 20); }
    const skills = field('Skills');
    for (const m of skills.matchAll(/([A-Za-z][A-Za-z ]+?)\s*([+-−]\s?\d+)/g)) { const sk = SKILLS.find(x => x[1].toLowerCase() === m[1].trim().toLowerCase()); if (!sk) continue; const v = Number(m[2].replace(/\s/g, '').replace('−', '-')); const base = abilMod(s, sk[2]); const r = v - base >= pb * 2 ? 2 : 1; s.skills[sk[0]] = r; const diff = v - base - (r === 2 ? pb * 2 : pb); if (diff) s.skillBonus[sk[0]] = diff; }
    s.resist = str(field('Damage Resistances') || field('Resistances'), 200); s.immune = str(field('Damage Immunities') || field('Immunities'), 200); s.vuln = str(field('Damage Vulnerabilities') || field('Vulnerabilities'), 200);
    s.condImmune = str(field('Condition Immunities'), 200); s.senses = str(field('Senses'), 200); s.languages = str(field('Languages'), 200);
    // traits and actions: "***Name.*** text"
    let section = 'trait';
    for (const l of lines) {
      const h = l.match(/^\s*#{2,5}\s+(.*)$/); if (h && l !== nameLine) { const k = plain(h[1]).toLowerCase(); section = /legendary/.test(k) ? 'legendary' : /bonus/.test(k) ? 'bonus' : /reaction/.test(k) ? 'reaction' : /action/.test(k) ? 'action' : section; continue; }
      const m = l.match(/^\s*\*\*\*?\s*(.+?)\.?\s*\*\*\*?\s*(.*)$/); if (!m || /^(Armor Class|Hit Points|Speed|Challenge|Senses|Languages|Skills|Saving Throws|Damage|Condition|Proficiency|AC|HP|CR|Initiative)/i.test(m[1])) continue;
      const nm = plain(m[1]).replace(/\.$/, '').trim(), tx = m[2];
      const atk = (section === 'action' || section === 'bonus') ? attackFromText(nm, tx) : null;
      if (atk) s.attacks.push(atk); else s.features.push({ name: str(nm, 100), text: str(plain(tx).trim(), 4000), kind: section });
    }
    s.source = { site: 'homebrew', importedAt: Date.now() };
    return sanitizeSheet(s);
  }
  // a monster from the free SRD data (dnd5eapi.co, 2014 or 2024 rules)
  function fromSRDMonster(m) {
    const s = blankSheet(null, 'monster');
    s.name = str(m.name, 80) || 'Monster'; s.size = str(m.size || 'Medium', 20); s.ctype = str([m.size, m.type, m.subtype ? '(' + m.subtype + ')' : '', m.alignment ? ', ' + m.alignment : ''].filter(Boolean).join(' '), 60);
    const ac = Array.isArray(m.armor_class) ? m.armor_class[0] : m.armor_class; s.ac = num(ac && typeof ac === 'object' ? ac.value : ac, 10);
    s.hp = { max: num(m.hit_points, 10), cur: num(m.hit_points, 10), temp: 0 }; s.hitDice = str(m.hit_points_roll || m.hit_dice || '', 40);
    const sp = m.speed || {}; s.speed = num(String(sp.walk || '30').match(/\d+/) ? String(sp.walk || '30').match(/\d+/)[0] : 30, 30); s.speedText = str(Object.entries(sp).map(([k, v]) => (k === 'walk' ? '' : k + ' ') + v).join(', '), 80);
    const names = { STR: 'strength', DEX: 'dexterity', CON: 'constitution', INT: 'intelligence', WIS: 'wisdom', CHA: 'charisma' };
    for (const a of ABILS) s.abil[a].score = num(m[names[a]], 10);
    s.cr = str(m.challenge_rating === 0.125 ? '1/8' : m.challenge_rating === 0.25 ? '1/4' : m.challenge_rating === 0.5 ? '1/2' : m.challenge_rating, 8);
    const pb = num(m.proficiency_bonus, 0) || profBonus(s); if (m.proficiency_bonus) s.profOverride = pb;
    for (const p of (m.proficiencies || [])) {
      const idx = String((p.proficiency && (p.proficiency.index || p.proficiency.name)) || '').toLowerCase(); const v = num(p.value, 0);
      let mm = idx.match(/saving-throw-(\w+)|saving throw: (\w+)/); if (mm) { const a = (mm[1] || mm[2]).slice(0, 3).toUpperCase(); if (s.abil[a]) { s.abil[a].save = true; s.abil[a].saveBonus = clamp(v - abilMod(s, a) - pb, -20, 20); } continue; }
      mm = idx.match(/skill-([\w-]+)|skill: (.+)/); if (mm) { const key = (mm[1] || mm[2]).replace(/-/g, ' ').trim(); const sk = SKILLS.find(x => x[1].toLowerCase() === key); if (sk) { const base = abilMod(s, sk[2]); const r = v - base >= pb * 2 ? 2 : 1; s.skills[sk[0]] = r; const diff = v - base - (r === 2 ? pb * 2 : pb); if (diff) s.skillBonus[sk[0]] = diff; } }
    }
    const list = x => (Array.isArray(x) ? x : []).map(v => typeof v === 'string' ? v : (v && (v.name || v.index)) || '').filter(Boolean).join(', ');
    s.resist = str(list(m.damage_resistances), 200); s.immune = str(list(m.damage_immunities), 200); s.vuln = str(list(m.damage_vulnerabilities), 200); s.condImmune = str(list(m.condition_immunities), 200);
    s.senses = str(Object.entries(m.senses || {}).map(([k, v]) => k.replace(/_/g, ' ') + ' ' + v).join(', '), 200); s.languages = str(m.languages, 200);
    const desc = d => Array.isArray(d) ? d.join('\n') : String(d || '');
    for (const t of (m.special_abilities || [])) s.features.push({ name: str(t.name, 100), text: str(desc(t.desc), 4000), kind: 'trait' });
    for (const t of (m.actions || [])) {
      const dmg = (t.damage || []).find(d => d && d.damage_dice);
      if (t.attack_bonus !== undefined && dmg) {
        const a = attackFromText(t.name, desc(t.desc)) || {};
        s.attacks.push({ name: str(t.name, 80), ability: 'none', fixedHit: num(t.attack_bonus, 0), prof: false, addMod: false, damage: str(dmg.damage_dice, 40), type: str(dmg.damage_type && (dmg.damage_type.name || dmg.damage_type.index), 30).toLowerCase(), range: a.range || '5', notes: str(desc(t.desc), 500) });
      } else s.features.push({ name: str(t.name, 100), text: str(desc(t.desc), 4000), kind: 'action' });
    }
    for (const t of (m.bonus_actions || [])) s.features.push({ name: str(t.name, 100), text: str(desc(t.desc), 4000), kind: 'bonus' });
    for (const t of (m.reactions || [])) s.features.push({ name: str(t.name, 100), text: str(desc(t.desc), 4000), kind: 'reaction' });
    for (const t of (m.legendary_actions || [])) s.features.push({ name: str(t.name, 100), text: str(desc(t.desc), 4000), kind: 'legendary' });
    if (m.image && /^\/api\/images\//.test(m.image)) s.portrait = 'https://www.dnd5eapi.co' + m.image;
    s.source = { site: 'SRD', importedAt: Date.now() };
    return sanitizeSheet(s);
  }
  // any SRD entry (spell, item, class, condition…) as readable markdown
  function srdToMarkdown(o) {
    if (!o || typeof o !== 'object') return '';
    const L = []; const d = x => Array.isArray(x) ? x.map(v => typeof v === 'string' ? v : (v && (v.name || v.desc)) || '').join('\n\n') : (typeof x === 'string' ? x : '');
    const nm = v => (v && typeof v === 'object') ? (v.name || v.index || '') : (v ?? '');
    if (o.level !== undefined && o.school) {
      L.push('*' + (Number(o.level) === 0 ? nm(o.school) + ' cantrip' : 'Level ' + o.level + ' ' + nm(o.school).toLowerCase()) + (o.ritual ? ' (ritual)' : '') + (o.classes ? ' · ' + o.classes.map(nm).join(', ') : '') + '*');
      L.push('**Casting Time:** ' + (o.casting_time || '') + '  ', '**Range:** ' + (o.range || '') + '  ', '**Components:** ' + (o.components || []).join(', ') + (o.material ? ' (' + o.material + ')' : '') + '  ', '**Duration:** ' + (o.concentration ? 'Concentration, ' : '') + (o.duration || ''));
    }
    if (o.equipment_category) L.push('*' + [nm(o.equipment_category), nm(o.weapon_category), nm(o.armor_category), o.rarity ? nm(o.rarity) : ''].filter(Boolean).join(' · ') + '*');
    if (o.cost) L.push('**Cost:** ' + o.cost.quantity + ' ' + o.cost.unit);
    if (o.damage && o.damage.damage_dice) L.push('**Damage:** ' + o.damage.damage_dice + ' ' + nm(o.damage.damage_type));
    if (o.armor_class && typeof o.armor_class === 'object' && !Array.isArray(o.armor_class) && o.armor_class.base !== undefined) L.push('**Armor Class:** ' + o.armor_class.base + (o.armor_class.dex_bonus ? ' + Dex' + (o.armor_class.max_bonus ? ' (max ' + o.armor_class.max_bonus + ')' : '') : ''));
    if (o.properties && o.properties.length) L.push('**Properties:** ' + o.properties.map(nm).join(', '));
    if (o.mastery) L.push('**Mastery:** ' + nm(o.mastery));
    if (o.range && o.range.normal && o.weapon_range) L.push('**Range:** ' + o.range.normal + (o.range.long ? '/' + o.range.long : '') + ' ft');
    if (o.weight) L.push('**Weight:** ' + o.weight + ' lb');
    if (o.hit_die) L.push('**Hit Die:** d' + o.hit_die);
    if (o.speed && typeof o.speed === 'number') L.push('**Speed:** ' + o.speed + ' ft');
    if (o.ability_bonuses && o.ability_bonuses.length) L.push('**Ability scores:** ' + o.ability_bonuses.map(b => nm(b.ability_score) + ' ' + sgn(b.bonus)).join(', '));
    if (o.desc) L.push(d(o.desc)); if (o.description) L.push(d(o.description));
    if (o.higher_level && o.higher_level.length) L.push('***At Higher Levels.*** ' + d(o.higher_level));
    if (o.alignment && typeof o.alignment === 'string' && !o.hit_points) L.push(o.alignment);
    if (o.traits && o.traits.length) L.push('**Traits:** ' + o.traits.map(nm).join(', '));
    if (o.prerequisites && o.prerequisites.length) L.push('**Prerequisites:** ' + o.prerequisites.map(p => nm(p.ability_score || p) + (p.minimum_score ? ' ' + p.minimum_score : '')).join(', '));
    if (o.feature && o.feature.desc) L.push('***' + (o.feature.name || 'Feature') + '.*** ' + d(o.feature.desc));
    return L.filter(Boolean).join('\n\n');
  }

  // ---------- reading a whole homebrew document ----------
  // Splits it into sections (for reading and search) and finds monster stat blocks, spells and magic items in it.
  function parseBrew(text) {
    const src = String(text || '').replace(/\r\n?/g, '\n');
    const monsters = [];
    // V3 blocks: {{monster ... }}
    for (const m of src.matchAll(/\{\{\s*monster[^\n]*\n([\s\S]*?)\n\s*\}\}/gi)) { try { const sh = fromBrewMonster(m[1]); if (sh.name && sh.name !== 'Monster') monsters.push(sh); } catch (e) { } }
    // legacy blocks: quoted lines that contain an Armor Class line
    const lines = src.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (!/^\s*>/.test(lines[i])) continue; const buf = []; while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++]);
      const b = buf.join('\n'); if (/Armor Class/i.test(b) && /Hit Points/i.test(b)) { try { const sh = fromBrewMonster(b); if (!monsters.some(x => x.name === sh.name)) monsters.push(sh); } catch (e) { } }
    }
    // sections and pages
    const clean = cleanBrewText(src); const cl = clean.split('\n');
    const sections = []; let cur = { title: 'Start', level: 1, page: 1, md: [] }; let page = 1;
    for (const l of cl) {
      if (/^\s*\\page\s*$/i.test(l)) { page++; cur.md.push(l); continue; }
      const h = l.match(/^\s*(#{1,3})\s+(.*)$/);
      if (h && plain(h[2]).trim()) { if (cur.md.join('').trim()) sections.push(cur); cur = { title: str(plain(h[2]).trim(), 120), level: h[1].length, page, md: [l] }; continue; }
      cur.md.push(l);
    }
    if (cur.md.join('').trim()) sections.push(cur);
    sections.forEach(s => { s.md = s.md.join('\n'); });
    // spells and magic items: a heading followed by an italic line naming the spell level or the item rarity
    const spells = [], items = [];
    for (let i = 0; i < cl.length; i++) {
      const h = cl[i].match(/^\s*#{2,5}\s+(.*)$/); if (!h) continue;
      let j = i + 1; while (j < cl.length && !cl[j].trim()) j++; const sub = plain(cl[j] || '').trim();
      const body = []; let k = j; while (k < cl.length && !/^\s*#{1,5}\s/.test(cl[k])) body.push(cl[k++]);
      const name = str(plain(h[1]).trim(), 100); if (!name) continue;
      const lv = sub.match(/^(\d)(?:st|nd|rd|th)[- ]level|^level (\d)|cantrip/i);
      if (lv && /abjuration|conjuration|divination|enchantment|evocation|illusion|necromancy|transmutation|cantrip/i.test(sub)) spells.push({ name, level: /cantrip/i.test(sub) ? 0 : Number(lv[1] || lv[2]), md: body.join('\n') });
      else if (/(wondrous item|weapon|armor|ring|rod|staff|wand|potion|scroll|shield|ammunition)[^\n]*(common|uncommon|rare|very rare|legendary|artifact)/i.test(sub)) items.push({ name, rarity: (sub.match(/very rare|uncommon|common|rare|legendary|artifact/i) || [''])[0], md: body.join('\n') });
    }
    return { sections, monsters, spells, items, pages: page };
  }
  // the share id in a Homebrewery link (or the id itself)
  function brewId(link) {
    const s = String(link || '').trim();
    const m = s.match(/homebrewery\.naturalcrit\.com\/(?:share|edit|print|source|download)\/([\w-]{8,})/i) || s.match(/^([\w-]{10,})$/);
    return m ? m[1] : null;
  }

  // ---------- maps per player, walls and vision ----------
  function mapFor(state, pid) { const id = state.playerMaps && state.playerMaps[pid]; return id && state.maps[id] ? id : state.activeMapId; }
  function blockingWalls(m) { return (m.walls || []).filter(w => !(w.door && w.open)); }
  function segHit(ax, ay, bx, by, cx, cy, dx, dy) { // do segments AB and CD cross?
    const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (!d) return false;
    const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
    return t > 0.0001 && t < 0.9999 && u >= 0 && u <= 1;
  }
  function crossesWall(m, x1, y1, x2, y2) { for (const w of blockingWalls(m)) if (segHit(x1, y1, x2, y2, w.x1, w.y1, w.x2, w.y2)) return true; return false; }
  // the area visible from a point: a polygon [x, y, x, y, ...] cast against the walls and the map's edges, up to maxR away
  function visibilityPolygon(m, ox, oy, maxR) {
    const segs = blockingWalls(m).map(w => [w.x1, w.y1, w.x2, w.y2]);
    const R = Math.max(1, maxR || Math.hypot(m.w, m.h) * 2);
    const L = Math.min(0, ox - R), T = Math.min(0, oy - R), Rr = Math.max(m.w, ox + R), B = Math.max(m.h, oy + R);
    segs.push([L, T, Rr, T], [Rr, T, Rr, B], [Rr, B, L, B], [L, B, L, T]);
    const angles = [];
    for (const [a, b, c, d] of segs) for (const [px, py] of [[a, b], [c, d]]) { const an = Math.atan2(py - oy, px - ox); angles.push(an - 0.00015, an, an + 0.00015); }
    for (let i = 0; i < 48; i++) angles.push(-Math.PI + i * Math.PI / 24);
    angles.sort((p, q) => p - q);
    const out = [];
    for (const an of angles) {
      const dx = Math.cos(an), dy = Math.sin(an); let best = R;
      for (const [a, b, c, d] of segs) {
        const sx = c - a, sy = d - b; const den = dx * sy - dy * sx; if (Math.abs(den) < 1e-12) continue;
        const t = ((a - ox) * sy - (b - oy) * sx) / den, u = ((a - ox) * dy - (b - oy) * dx) / den;
        if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
      }
      out.push(ox + dx * best, oy + dy * best);
    }
    return out;
  }
  // darkvision (or blindsight / truesight) range in feet: the token's own setting, else from the sheet's senses
  function darkvisionOf(t, sh) {
    if (t && t.vision && t.vision.dark !== null && t.vision.dark !== undefined) return t.vision.dark;
    const m = String((sh && sh.senses) || '').match(/(?:darkvision|blindsight|truesight)\s*(\d+)/i); return m ? Number(m[1]) : 0;
  }
  // a character saved from this app, or a plain JSON sheet
  // ---- Roll20 characters (the "D&D 5E by Roll20" sheet), as exported by the VTT Enhancement Suite
  // browser extension or the character-export API scripts: a list of { name, current, max } attributes.
  function roll20Chars(obj) {
    if (!obj || typeof obj !== 'object') return [];
    if (Array.isArray(obj)) return obj.flatMap(roll20Chars);
    if (Array.isArray(obj.characters)) return obj.characters.flatMap(roll20Chars);
    if (obj.character && typeof obj.character === 'object') return roll20Chars(Object.assign({}, obj.character, { avatar: obj.character.avatar || obj.avatar }));
    if (Array.isArray(obj.attribs) || Array.isArray(obj.attributes)) return [obj];
    return [];
  }
  const R20_SKILLS = { acrobatics: 'acrobatics', animal_handling: 'animal', arcana: 'arcana', athletics: 'athletics', deception: 'deception', history: 'history', insight: 'insight', intimidation: 'intimidation', investigation: 'investigation',
    medicine: 'medicine', nature: 'nature', perception: 'perception', performance: 'performance', persuasion: 'persuasion', religion: 'religion', sleight_of_hand: 'sleight', stealth: 'stealth', survival: 'survival' };
  const R20_ABIL = { strength: 'STR', dexterity: 'DEX', constitution: 'CON', intelligence: 'INT', wisdom: 'WIS', charisma: 'CHA' };
  function fromRoll20(c) {
    const list = c.attribs || c.attributes || [];
    const A = {}; const rows = {};
    for (const a of list) {
      if (!a || a.name == null) continue; const name = String(a.name); const v = { cur: a.current == null ? '' : String(a.current), max: a.max == null ? '' : String(a.max) };
      const m = name.match(/^repeating_([^_]+)_(-[A-Za-z0-9_-]{19})_(.+)$/) || name.match(/^repeating_([^_]+)_([^_]+)_(.+)$/);
      if (m) { const sec = m[1].toLowerCase(); (rows[sec] = rows[sec] || {}); const r = (rows[sec][m[2]] = rows[sec][m[2]] || { _id: m[2] }); r[m[3].toLowerCase()] = v.cur; r[m[3].toLowerCase() + '#max'] = v.max; }
      else A[name.toLowerCase()] = v;
    }
    const g = k => (A[k] ? A[k].cur : ''), gm = k => (A[k] ? A[k].max : '');
    const n = (k, d) => { const x = parseFloat(String(g(k)).replace(/[^\d.+-]/g, '')); return isFinite(x) ? x : (d === undefined ? 0 : d); };
    const on = v => /^(1|on|true)$/i.test(String(v || '').trim()) || /\{\{\w+=1\}\}/.test(String(v || ''));
    const hasPb = v => /pb|^\(?\s*[1-9]/i.test(String(v || '').trim()) && !/^0$/.test(String(v || '').trim());
    const abilOf = v => { v = String(v || '').toLowerCase(); for (const k in R20_ABIL) if (v.includes(k)) return R20_ABIL[k]; if (v.includes('spell')) return 'spell'; return ''; };
    const plainText = h => String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n{3,}/g, '\n\n').trim();
    const rowsOf = sec => Object.values(rows[sec] || {});
    const isNpc = on(g('npc'));
    const s = blankSheet(null, isNpc ? 'monster' : 'pc');
    s.name = str(c.name || g('character_name') || g('npc_name') || 'Roll20 character', 80);
    if (isImg(c.avatar) && /^https:/.test(c.avatar)) s.portrait = String(c.avatar).replace(/\?\d+$/, '');
    for (const k in R20_ABIL) { const sc = n(k, n(k + '_base', 10)); s.abil[R20_ABIL[k]].score = clamp(sc, 0, 40); }
    const scoreMod = a => Math.floor((s.abil[a].score - 10) / 2);
    // level, class, species
    let lvl = n('level', n('base_level', 1));
    const classes = []; if (g('class')) classes.push(g('class') + (g('base_level') ? ' ' + g('base_level') : ''));
    for (let i = 1; i <= 3; i++) if (on(g('multiclass' + i + '_flag')) && g('multiclass' + i)) classes.push(g('multiclass' + i) + ' ' + (g('multiclass' + i + '_lvl') || 1));
    if (isNpc) {
      s.cr = str(g('npc_challenge'), 8); s.ctype = str(g('npc_type'), 60);
      const sz = (String(g('npc_type')).match(/\b(Tiny|Small|Medium|Large|Huge|Gargantuan)\b/i) || [])[1]; if (sz) s.size = sz[0].toUpperCase() + sz.slice(1).toLowerCase();
      if (n('npc_pb', 0)) s.profOverride = n('npc_pb');
      else if (s.cr) s.profOverride = profFromCR(s.cr);
    } else {
      s.cls = str(classes.length > 1 ? classes.join(' / ') : (g('class') || (g('class_display').replace(/\s*\d+\s*$/, ''))), 80);
      s.subclass = str(g('subclass'), 60); s.species = str(g('race_display') || g('race') || g('subrace'), 60);
      s.background = str(g('background'), 60); s.alignment = str(g('alignment'), 40); s.xp = clamp(n('experience', 0), 0, 1e9);
    }
    s.level = clamp(lvl || 1, 1, 30);
    // hit points, AC, speed
    const hpMax = Number(gm('hp')) || n('hp_max', 0) || n('hp', 10);
    s.hp = { max: clamp(hpMax, 0, 99999), cur: clamp(g('hp') === '' ? hpMax : n('hp'), -99999, 99999), temp: clamp(n('hp_temp', 0), 0, 99999) };
    s.ac = clamp(isNpc ? n('npc_ac', n('ac', 10)) : n('ac', 10), 0, 50);
    const sp = isNpc ? g('npc_speed') : g('speed');
    s.speed = clamp(parseInt(String(sp).match(/\d+/) || 30, 10), 0, 500); if (/,|fly|swim|climb|burrow/i.test(sp)) s.speedText = str(sp, 80);
    if (isNpc) s.hitDice = str(g('npc_hpformula'), 40);
    else { const hd = n('hitdietype', HIT_DIE[s.cls] || 8); s.hitDice = s.level + 'd' + hd; s.hitDiceLeft = clamp(g('hit_dice') === '' ? s.level : n('hit_dice'), 0, 40); }
    const pb = s.profOverride != null ? s.profOverride : profBonus(s);
    // saving throws
    for (const k in R20_ABIL) {
      const a = R20_ABIL[k], short = k.slice(0, 3);
      if (isNpc) { const raw = g('npc_' + short + '_save_base') || g('npc_' + short + '_save'); if (raw !== '' && isFinite(parseFloat(raw))) { s.abil[a].save = true; s.abil[a].saveBonus = clamp(parseFloat(raw) - scoreMod(a) - pb, -20, 20); } }
      else if (hasPb(g(k + '_save_prof'))) s.abil[a].save = true;
    }
    // skills
    for (const k in R20_SKILLS) {
      const key = R20_SKILLS[k]; const sk = SKILLS.find(x => x[0] === key);
      if (isNpc) { const raw = g('npc_' + k + '_base') || g('npc_' + k); if (raw !== '' && isFinite(parseFloat(raw))) { const v = parseFloat(raw); const base = scoreMod(sk[2]); s.skills[key] = v - base >= pb * 2 ? 2 : 1; const diff = v - base - pb * s.skills[key]; if (diff) s.skillBonus[key] = clamp(diff, -20, 20); } }
      else if (hasPb(g(k + '_prof'))) s.skills[key] = n(k + '_type', 1) >= 2 ? 2 : 1;
    }
    if (!isNpc && /jack/i.test(g('jack_of_all_trades'))) s.jack = true;
    // senses, languages, defences
    if (isNpc) {
      s.senses = str(g('npc_senses'), 200); s.languages = str(g('npc_languages'), 200);
      s.resist = str(g('npc_resistances'), 200); s.immune = str(g('npc_immunities'), 200); s.vuln = str(g('npc_vulnerabilities'), 200); s.condImmune = str(g('npc_condition_immunities'), 200);
    } else {
      const profs = rowsOf('proficiencies'); const langs = profs.filter(p => /lang/i.test(p.prof_type)).map(p => p.name).filter(Boolean);
      const other = profs.filter(p => !/lang/i.test(p.prof_type)).map(p => p.name).filter(Boolean).concat(rowsOf('tool').map(t => t.toolname).filter(Boolean));
      s.languages = str(langs.join(', '), 200); s.profsText = str(other.join(', '), 1000);
      if (on(g('inspiration'))) s.inspiration = true;
      s.deathSaves = { s: [1, 2, 3].filter(i => on(g('deathsave_succ' + i))).length, f: [1, 2, 3].filter(i => on(g('deathsave_fail' + i))).length };
    }
    // attacks
    for (const r of rowsOf('attack')) {
      if (!r.atkname) continue;
      const ab = abilOf(r.atkattr_base); const dmgAb = abilOf(r.dmgattr);
      let dmg = String(r.dmgbase || '').trim(); const dm = parseInt(r.dmgmod, 10); if (dm) dmg += (dm > 0 ? '+' : '') + dm;
      const notes = [r.dmg2base && on(r.dmg2flag !== undefined ? r.dmg2flag : '1') ? '+' + r.dmg2base + ' ' + (r.dmg2type || '') : '', plainText(r.atk_desc)].filter(Boolean).join(' · ');
      const a = { name: str(r.atkname, 80), ability: ab || 'none', prof: hasPb(r.atkprofflag), bonus: clamp(parseInt(r.atkmagic, 10) || 0, -20, 30), damage: str(dmg, 60), type: str(String(r.dmgtype || '').toLowerCase(), 30),
        range: str(r.atkrange, 30), notes: str(notes, 500), addMod: !!dmgAb, mastery: '', critOn: clamp(parseInt(r.atkcritrange, 10) || 20, 2, 20), ammo: '', save: on(r.saveflag) ? str((abilOf(r.saveattr) || 'DEX') + ' save', 40) : '' };
      if (!ab) { const fixed = parseInt(String(r.atkbonus || '').replace(/[^\d+-]/g, ''), 10); if (isFinite(fixed)) { a.fixedHit = clamp(fixed, -20, 40); a.prof = false; } }
      s.attacks.push(a);
    }
    // NPC actions and traits
    const npcSecs = [['npcaction', 'action'], ['npcbonusaction', 'bonus'], ['npcreaction', 'reaction'], ['npcaction-l', 'legendary']];
    for (const [sec, kind] of npcSecs) for (const r of rowsOf(sec)) {
      if (!r.name) continue;
      const desc = plainText(r.description || r.desc || '');
      if (on(r.attack_flag) && r.attack_damage) {
        const extra = r.attack_damage2 ? ' +' + r.attack_damage2 + ' ' + (r.attack_damagetype2 || '') : '';
        s.attacks.push({ name: str(r.name, 80), ability: 'none', prof: false, addMod: false, fixedHit: clamp(parseInt(r.attack_tohit, 10) || 0, -20, 40), bonus: 0, damage: str(r.attack_damage, 60), type: str(String(r.attack_damagetype || '').toLowerCase(), 30),
          range: str(String(r.attack_range || '5').replace(/\s*ft\.?/i, ''), 30), notes: str((extra + ' ' + desc).trim(), 500), mastery: '', critOn: 20, ammo: '', save: '' });
      } else s.features.push({ name: str(r.name, 100), text: str(desc, 4000), kind });
    }
    for (const r of rowsOf('npctrait')) if (r.name) s.features.push({ name: str(r.name, 100), text: str(plainText(r.description || r.desc), 4000), kind: 'trait' });
    for (const r of rowsOf('traits')) if (r.name) s.features.push({ name: str(r.name, 100), text: str(plainText(r.description), 4000), kind: /racial|species/i.test(r.source) ? 'trait' : /feat/i.test(r.source) ? 'feat' : '' });
    // spells
    const sa = abilOf(g('spellcasting_ability')); if (sa && sa !== 'spell') s.spellcasting.ability = sa;
    for (let i = 1; i <= 9; i++) { const tot = n('lvl' + i + '_slots_total', 0); if (tot > 0) { const left = g('lvl' + i + '_slots_expended') === '' ? tot : n('lvl' + i + '_slots_expended'); s.spellcasting.slots[i] = { max: clamp(tot, 0, 20), used: clamp(tot - left, 0, 20) }; } }
    for (const sec of Object.keys(rows).filter(k => /^spell-/.test(k))) for (const r of rowsOf(sec)) {
      if (!r.spellname) continue;
      const lv = /cantrip/i.test(sec) || /cantrip/i.test(r.spelllevel) ? 0 : clamp(parseInt(r.spelllevel, 10) || parseInt(sec.slice(6), 10) || 0, 0, 9);
      const bits = [r.spellschool && (r.spellschool[0].toUpperCase() + r.spellschool.slice(1)), r.spellcastingtime && 'Casting time: ' + r.spellcastingtime, r.spellrange && 'Range: ' + r.spellrange, r.spelltarget && 'Target: ' + r.spelltarget,
        r.spellcomp && 'Components: ' + [on(r.spellcomp_v) || /v/i.test(r.spellcomp) ? 'V' : '', on(r.spellcomp_s) || /s/i.test(r.spellcomp) ? 'S' : '', r.spellcomp_materials ? 'M (' + r.spellcomp_materials + ')' : ''].filter(Boolean).join(', '),
        r.spellduration && 'Duration: ' + r.spellduration].filter(Boolean).join(' · ');
      s.spells.push({ name: str(r.spellname, 80), level: lv, prepared: lv === 0 || on(r.spellprepared), ritual: on(r.spellritual), conc: on(r.spellconcentration),
        notes: str([bits, plainText(r.spelldescription), r.spellathigherlevels ? 'At higher levels: ' + plainText(r.spellathigherlevels) : ''].filter(Boolean).join('\n\n'), 2000) });
    }
    // resources
    const res = (name, cur, max) => { if (name && (max || cur)) s.resources.push({ name: str(name, 60), max: clamp(max || cur, 0, 999), cur: clamp(cur, 0, 999), reset: 'long' }); };
    res(g('class_resource_name'), n('class_resource', 0), Number(gm('class_resource')) || 0);
    res(g('other_resource_name'), n('other_resource', 0), Number(gm('other_resource')) || 0);
    for (const r of rowsOf('resource')) { res(r.resource_left_name, parseFloat(r.resource_left) || 0, parseFloat(r['resource_left#max']) || 0); res(r.resource_right_name, parseFloat(r.resource_right) || 0, parseFloat(r['resource_right#max']) || 0); }
    // inventory and money
    for (const r of rowsOf('inventory')) if (r.itemname) s.inventory.push({ name: str(r.itemname, 100), qty: clamp(r.itemcount === undefined || r.itemcount === '' ? 1 : parseFloat(r.itemcount) || 0, 0, 99999), equipped: on(r.equipped),
      notes: str([r.itemweight ? r.itemweight + ' lb' : '', r.itemproperties, plainText(r.itemcontent)].filter(Boolean).join(' · '), 500) });
    for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) s.coins[k] = clamp(n(k, 0), 0, 1e12);
    // notes
    const notes = [['Personality traits', g('personality_traits')], ['Ideals', g('ideals')], ['Bonds', g('bonds')], ['Flaws', g('flaws')], ['Appearance', [g('age') && 'Age ' + g('age'), g('height'), g('weight'), g('eyes') && g('eyes') + ' eyes', g('hair') && g('hair') + ' hair', g('skin') && g('skin') + ' skin'].filter(Boolean).join(', ')],
      ['Backstory', plainText(g('character_backstory'))], ['Allies & organizations', plainText(g('allies_and_organizations'))], ['Treasure', plainText(g('treasure'))], ['Other notes', plainText(g('options-flag') ? '' : g('other_notes'))], ['Biography', plainText(c.bio)], ['DM notes', plainText(c.gmnotes)]]
      .filter(([, v]) => v && String(v).trim()).map(([k, v]) => '## ' + k + '\n' + String(v).trim()).join('\n\n');
    s.notes = str(notes, 30000);
    s.source = { from: 'roll20', site: 'Roll20' };
    const found = Object.keys(R20_ABIL).some(k => A[k] || A[k + '_base']) || s.attacks.length || s.spells.length;
    if (!found) throw new Error("That Roll20 character has no stats Table Forge can read. Only the \"D&D 5E by Roll20\" sheet (the 2014 one) can be imported.");
    return sanitizeSheet(s);
  }
  function importSheets(obj) {
    const r20 = roll20Chars(obj);
    if (r20.length) { // one character with no stats shouldn't stop the rest
      const out = [], skipped = []; let lastErr = null;
      for (const c of r20.slice(0, 50)) { try { out.push(fromRoll20(c)); } catch (e) { skipped.push(String(c.name || '?')); lastErr = e; } }
      if (!out.length) throw lastErr || new Error('No characters in that file');
      out.skipped = skipped; return out;
    }
    return [importSheet(obj)];
  }
  function importSheet(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('No character data found');
    if (obj.type === 'tf-character' && obj.sheet) return sanitizeSheet(obj.sheet);
    if (obj.abil || obj.attacks || obj.hp) return sanitizeSheet(obj);
    if (obj.strength !== undefined && obj.hit_points !== undefined) return fromSRDMonster(obj);
    if (roll20Chars(obj).length) return fromRoll20(roll20Chars(obj)[0]);
    throw new Error("That file isn't a Table Forge character");
  }

  root.TF = { uid, code, clone, roll, rollToText, critDice, d20, EDITIONS, ABILS, ABIL_NAMES, SKILLS, CLASSES, HIT_DIE, CASTER, DAMAGE_TYPES, MASTERY, SLOTS, XP_LEVELS,
    mod, crNum, profBonus, skillsOf, findSkill, initOrder, profFromLevel, profFromCR, abilScore, abilMod, exhaustion, saveBonus, skillRank, skillBonus, checkBonus, initBonus, passive, speedOf, hpMax, spellDC, spellAttack, slotsFor, hpStatus, attackInfo, parseRange,
    blankSheet, MOVE_MODES, SPEED_FX, speedList, baseSpeed, parseSpeeds, templateHits, pointInTemplate, gridSteps, gridKind, diagRule, gridUnit, hexCentre, hexCube, HEX_K, LAYERS, encounterDifficulty, crXP, CR_XP, DRAW_KINDS, DEFAULT_MODS, CONDITIONS, cleanModValue, UNARMED, tokenDistance, newCampaign, newMap, upgrade, apply, combatOn, tokenSpeed, moveFeet, sqFt, movedThisRound, isTokensTurn,
    canSeeEntry, journalView, journalDiff, handleRequest, viewFor, canSeeMsg, opsFor, sanitizeSheet, sanitizeToken, damageScale, takeDamage,
    mapFor, blockingWalls, crossesWall, visibilityPolygon, darkvisionOf, blankFog,
    cleanAnnounce, esc, mdToHtml, cleanBrewText, plain, parseBrew, brewId, fromBrewMonster, fromSRDMonster, srdToMarkdown, attackFromText, importSheet, importSheets, fromRoll20, isImg };
})(typeof window !== 'undefined' ? window : globalThis);
