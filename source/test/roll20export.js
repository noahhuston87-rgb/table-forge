// The Roll20 exporter: runs on a stand-in Roll20 game page, saves the file, and Table Forge imports it.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs'); const path = require('path');
const APP = 'http://localhost:8123/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shots = process.env.SHOTS || '/tmp/tfshots';
const pc = require('./fixtures/roll20-pc.json'), npc = require('./fixtures/roll20-npc.json').character;
// a stand-in for Roll20's game page: characters whose stats only load when asked (like Roll20's Firebase data)
const FAKE = `<!DOCTYPE html><html><head><title>Roll20 game</title></head><body class="is-gm"><canvas id="map" width=800 height=600></canvas><script>
  const DATA = ${JSON.stringify({ chars: [Object.assign({ id: '-c1', controlledby: 'player1' }, pc), Object.assign({ id: '-c2', controlledby: '' }, npc), { id: '-c3', name: 'Empty Ed', attribs: [], controlledby: 'player1' }] })};
  function Coll(list) { this.models = list || []; this.get = id => this.models.find(m => m.id === id); }
  window.BackboneFirebase = function (coll) { this.reference = { once: () => new Promise(r => setTimeout(() => { coll.models = coll._src.map(a => ({ attributes: a })); r(); }, 50)) }; };
  window.Campaign = { attributes: { name: 'Sash Gate Test' }, characters: new Coll(DATA.chars.map(c => { const ch = { id: c.id, attributes: { id: c.id, name: c.name, avatar: c.avatar || '', controlledby: c.controlledby, tags: '' },
    attribs: Object.assign(new Coll([]), { _src: c.attribs || [] }), abilities: Object.assign(new Coll([]), { _src: [{ name: 'Attack', action: '%{selected|attack}' }] }), _blobcache: {},
    _getLatestBlob(n, cb) { setTimeout(() => cb(n === 'bio' ? (c.bio || '') : ''), 20); } }; return ch; })) };
  window.is_gm = true; window.currentPlayer = { id: 'gm1', attributes: { id: 'gm1' } };
</script></body></html>`;
(async () => {
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 }, acceptDownloads: true });
  await ctx.route('**/*', r => { const u = r.request().url(); if (u.startsWith('https://app.roll20.net/')) return r.fulfill({ contentType: 'text/html', body: FAKE }); if (u.startsWith('http://localhost')) return r.continue(); return r.abort(); });
  const errors = []; const watch = (p, n) => p.on('pageerror', e => errors.push(n + ': ' + e.message));
  // the exporter page: its bookmark link holds the same script
  const page = await ctx.newPage(); watch(page, 'exporter page');
  await page.goto(APP + 'roll20-export.html'); await page.screenshot({ path: shots + '/r20-exporter-page.png' });
  const code = await page.evaluate(() => decodeURIComponent(document.getElementById('bm').getAttribute('href').replace(/^javascript:/, '')));
  if (!/Export to Table Forge/.test(code)) throw new Error('bookmark link does not hold the exporter');
  // "click the bookmark" on the Roll20 game page
  const r20 = await ctx.newPage(); watch(r20, 'roll20');
  await r20.goto('https://app.roll20.net/editor/'); await r20.evaluate(code);
  await r20.waitForSelector('#tf-r20-export'); const names = await r20.$$eval('#tf-r20-export label', ls => ls.map(l => l.textContent));
  if (names.length !== 3) throw new Error('character list wrong: ' + names);
  await r20.screenshot({ path: shots + '/r20-exporter.png' });
  const [dl] = await Promise.all([r20.waitForEvent('download'), r20.click('#tf-r20-export [data-save]')]);
  const file = path.join('/tmp', 'r20-export-test.json'); await dl.saveAs(file);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.characters.length !== 3 || data.characters.find(c => c.name === 'Lyra Ashvale').attribs.length < 20) throw new Error('export file wrong: ' + data.characters.map(c => c.name + ':' + c.attribs.length));
  const msg = await r20.textContent('#tf-r20-export [data-msg]'); if (!/Empty Ed/.test(msg)) throw new Error('no warning for the empty character: ' + msg);
  // the file imports into Table Forge
  const tf = await ctx.newPage(); watch(tf, 'TF');
  await tf.goto(APP + '#'); await tf.fill('#myName', 'DM'); await tf.fill('#newName', 'Import Test'); await tf.click('#createBtn'); await tf.waitForSelector('#table:not(.hidden)');
  await tf.click('#tabs button[data-tab=sheets]'); await tf.click('#sheetsPane button:has-text("Import")'); await tf.waitForSelector('.r20help .r20bm');
  await tf.screenshot({ path: shots + '/r20-import-window.png' });
  const [fc] = await Promise.all([tf.waitForEvent('filechooser'), tf.click('.modal button:has-text("Pick a file")')]); await fc.setFiles(file); await sleep(400);
  const prev = await tf.textContent('.modal'); if (!/Lyra Ashvale/.test(prev) || !/Goblin Boss/.test(prev)) throw new Error('import preview: ' + prev.slice(0, 300));
  await tf.click('.modal button:has-text("Add to game")'); await sleep(400);
  const got = await tf.evaluate(() => Object.values(window.__tfState().sheets).map(s => s.name + ':' + s.spells.length).sort());
  if (!got.includes('Lyra Ashvale:3') || !got.some(x => x.startsWith('Goblin Boss'))) throw new Error('imported: ' + got);
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  console.log('roll20 export test passed · imported ' + got.join(', '));
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
