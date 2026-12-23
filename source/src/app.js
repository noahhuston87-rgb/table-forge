/* ===== Table Forge — app ===== */
(function () {
  'use strict';
  const N = window.TF;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k]; if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'style') e.setAttribute('style', v);
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v; else if (k === 'disabled') e.disabled = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) { if (c === null || c === undefined || c === false) continue; e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); }
    return e;
  }
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  function toast(msg, err) {
    const box = $('#toast'); const t = el('div', { class: 'tmsg' + (err ? ' err' : ''), role: err ? 'alert' : 'status' }, el('span', { class: 'ti', text: err ? '!' : '✓', 'aria-hidden': 'true' }), el('span', { class: 'tt', text: msg }), el('button', { class: 'tx', 'aria-label': 'Dismiss', text: '✕', onclick: () => t.remove() }));
    box.appendChild(t); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, err ? 5000 : 2600);
  }
  const sign = n => (n >= 0 ? '+' + n : '-' + (-n));
  const timeStr = ts => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const ago = ts => { const s = (Date.now() - ts) / 1000; if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' days ago'; };

  // ---------- identity ----------
  const me = { id: LS.get('tf-id', null), name: LS.get('tf-name', ''), color: LS.get('tf-color', '#d4a017') };
  if (!me.id) { me.id = 'u' + N.uid(12); LS.set('tf-id', me.id); }
  // older versions kept the DM's music on players' computers; the game's files now stay with the DM
  setTimeout(() => { if (!LS.get('tf-audiocache-cleared', false)) DB.tx('audiocache', 'readwrite', st => st.clear()).then(() => LS.set('tf-audiocache-cleared', true)).catch(() => { }); }, 3000);
  const DESKTOP = !!window.tfDesktop; // running inside the installed desktop app
  const ONLINE = !DESKTOP && /^https?:$/.test(location.protocol);
  const APP_URL = ONLINE ? location.origin + location.pathname : '';
  const R20_EXPORT = /*R20EXPORT*/''; // the Roll20 exporter script (from roll20-export.js)
  const WEB_URL = 'https://noahhuston87-rgb.github.io/table-forge/'; // the online copy anyone can open in a browser
  const PEER_PREFIX = 'tforge-v1-';

  // ---------- IndexedDB (games are stored on the DM's computer) ----------
  const DB = {
    _db: null,
    open() {
      if (this._db) return Promise.resolve(this._db);
      return new Promise((res, rej) => {
        const r = indexedDB.open('table-forge', 4);
        r.onupgradeneeded = () => { const db = r.result; for (const n of ['games', 'audio', 'audiocache', 'books', 'booktext', 'core', 'vault']) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n, { keyPath: 'id' }); };
        r.onsuccess = () => { this._db = r.result; res(this._db); };
        r.onerror = () => rej(r.error);
      });
    },
    tx(store, mode, fn) { return this.open().then(db => new Promise((res, rej) => { const t = db.transaction(store, mode); const out = fn(t.objectStore(store)); t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Storage is full')); })); },
    all(store) { return this.tx(store || 'games', 'readonly', s => s.getAll()); },
    get(id, store) { return this.tx(store || 'games', 'readonly', s => s.get(id)); },
    put(g, store) { return this.tx(store || 'games', 'readwrite', s => s.put(g)); },
    del(id, store) { return this.tx(store || 'games', 'readwrite', s => s.delete(id)); }
  };

  // ---------- runtime state ----------
  let clockSkew = 0;       // DM's clock minus ours, for keeping music in sync
  const audioWaiters = new Map();
  let openEntryId = null;
  let S = null;            // the campaign (host: full truth; player: their view)
  window.__tfState = () => S; // read-only peek for the automated tests
  window.__tfScreen = (x, y) => { const v = view(), r = cv.getBoundingClientRect(); return { x: r.left + x * v.z + v.x, y: r.top + y * v.z + v.y }; }; // map spot → screen spot (tests)
  window.__tfRequest = r => request(r); // same as using the app; the DM's app still checks everything
  let role = null;         // 'host' | 'client'
  let joinCode = null;
  const net = { peer: null, conns: new Map(), conn: null, online: new Set(), retry: null, closing: false, seq: -1, pending: [], rid: 0, done: new Map() };
  const isGM = () => role === 'host';
  let gmView = null; // the map the DM is looking at (players don't move with it)
  const activeMap = () => { if (!S) return null; const id = isGM() ? (gmView && S.maps[gmView] ? gmView : S.activeMapId) : N.mapFor(S, me.id); return id ? S.maps[id] || null : null; };
  const playerName = id => (S && S.players[id] && S.players[id].name) || 'Someone';
  const playerColor = id => (S && S.players[id] && S.players[id].color) || '#8aa0c2';
  const ED = () => (S && S.edition) || '2024';
  const canEditSheet = s => isGM() || (s && s.ownerId === me.id);
  const canMoveToken = t => isGM() || (t && t.ownerId === me.id);

  function setNet(kind, text) { $('#netDot').className = 'dot ' + kind; $('#netText').textContent = text; }
  setTimeout(() => { for (const id of ['#netDot', '#netText', '#netSig']) { const e = $(id); if (e) { e.style.cursor = 'pointer'; e.title = 'Connection details, test and reconnect'; e.addEventListener('click', () => { if (role) openConnection(); }); } } }, 0);

  // ================= CONNECTIONS =================
  // How the apps find each other: a public "meeting" server (PeerJS) introduces them, then they talk directly.
  // STUN servers help them find a way through home routers; TURN servers relay the traffic when no direct way exists.
  // Several of each, so one being down doesn't stop the game. The DM or a player can add their own relay in Settings.
  function iceServers() {
    const list = [
      { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
      { urls: 'stun:stun.cloudflare.com:3478' },
      { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
    const mine = LS.get('tf-turn', null);
    if (mine && /^turns?:/.test(mine.url || '')) list.unshift({ urls: String(mine.url).split(/[\s,]+/).filter(u => /^turns?:/.test(u)), username: mine.user || '', credential: mine.pass || '' });
    return list;
  }
  const peerOptions = () => ({ debug: 0, config: { iceServers: iceServers(), iceCandidatePoolSize: 4, sdpSemantics: 'unified-plan' } });
  const NET_FAST = LS.get('tf-net-test', false); // the automated tests shrink the timings
  const HEARTBEAT = NET_FAST ? 400 : 3000, SLOW_AFTER = NET_FAST ? 1200 : 9000, DEAD_AFTER = NET_FAST ? 2500 : 20000; // ms
  // how the link is doing, shown next to the dot at the top
  const link = { rtt: null, kind: '', lastHeard: 0, slow: false };
  // 0 = no connection … 4 = excellent, from the delay and how long since we last heard anything
  function quality(rtt, quietMs, up) { if (!up) return 0; if (quietMs > SLOW_AFTER) return 1; if (rtt == null) return 2; return rtt < 80 ? 4 : rtt < 180 ? 3 : rtt < 400 ? 2 : 1; }
  const QWORD = ['No connection', 'Poor', 'OK', 'Good', 'Excellent'];
  function sigBars(q, small) { return el('span', { class: 'bars q' + q + (small ? ' small' : '') }, el('i'), el('i'), el('i'), el('i')); }
  function updateSig() {
    const box = $('#netSig'); if (!box) return;
    if (!role || !S) { box.classList.add('hidden'); return; }
    let q, ms, tip;
    if (role === 'client') {
      const up = !!(net.conn && net.conn.open && net.seq >= 0); const quiet = Date.now() - link.lastHeard;
      q = quality(link.rtt, quiet, up); ms = up ? link.rtt : null;
      tip = up ? QWORD[q] + ' connection to the DM' + (link.rtt != null ? ' · ' + link.rtt + ' ms delay' : '') + (link.kind ? ' · ' + link.kind : '') + (quiet > SLOW_AFTER ? ' · nothing heard for ' + Math.round(quiet / 1000) + ' s' : '') : 'Not connected to the DM';
    } else {
      const ps = [...net.conns.values()].filter(c => c.pid);
      if (!ps.length) { q = net.peer && !net.peer.disconnected ? 4 : 1; ms = null; tip = net.peer && !net.peer.disconnected ? 'Hosting, no players yet' : 'Re-joining the meeting server'; }
      else { const each = ps.map(c => ({ c, q: quality(c.rtt, Date.now() - (c.lastHeard || 0), c.open) })); const worst = each.reduce((a, b) => b.q < a.q ? b : a);
        q = worst.q; ms = worst.c.rtt; tip = each.map(x => playerName(x.c.pid) + ': ' + QWORD[x.q] + (x.c.rtt != null ? ' (' + x.c.rtt + ' ms)' : '')).join('\n') + '\n(the bar shows the weakest player)'; }
    }
    box.classList.remove('hidden'); box.querySelector('.bars').className = 'bars q' + q; box.querySelector('.ms').textContent = ms != null ? ms + ' ms' : (q ? '' : '—'); box.title = tip + '\nClick for details';
  }
  setInterval(updateSig, 1000);
  function linkText() { return link.kind ? ' · ' + link.kind : ''; }
  // which route the connection took: same network, direct over the internet, or through a relay server
  async function routeOf(conn) {
    try {
      const pc = conn && conn.peerConnection; if (!pc || !pc.getStats) return '';
      const st = await pc.getStats(); let pair = null; const by = {};
      st.forEach(r => { by[r.id] = r; if (r.type === 'transport' && r.selectedCandidatePairId) pair = r.selectedCandidatePairId; });
      if (!pair) st.forEach(r => { if (r.type === 'candidate-pair' && (r.nominated || r.selected) && r.state === 'succeeded') pair = r.id; });
      const p = by[pair]; const loc = p && by[p.localCandidateId], rem = p && by[p.remoteCandidateId]; if (!loc) return '';
      const t = [loc.candidateType, rem && rem.candidateType];
      return t.includes('relay') ? 'via relay' : t.every(x => x === 'host') ? 'same network' : 'direct';
    } catch (e) { return ''; }
  }

  // ================= HOSTING (DM) =================
  async function hostGame(game) {
    S = N.upgrade(game); role = 'host'; joinCode = S.id; clockSkew = 0;
    if (S.gmId !== me.id) { // opened on a different computer (e.g. from a backup): this browser becomes the DM
      const old = S.players[S.gmId]; if (old) old.isGM = false; S.gmId = me.id;
    }
    S.players[me.id] = Object.assign(S.players[me.id] || {}, { id: me.id, name: me.name || 'DM', color: me.color, isGM: true });
    S.lastPlayed = Date.now(); saveNow();
    history.replaceState(null, '', '#host=' + S.id);
    showTable();
    startHostPeer(); startBackups();
  }
  let hostSweep = null, hostFails = 0;
  async function startHostPeer() {
    clearTimeout(net.retry);
    setNet('warn', 'Starting…');
    const ok = await window.peerReady;
    if (role !== 'host') return;
    if (!ok) { setNet('off', 'Offline (no internet), solo only'); net.retry = setTimeout(() => { if (role === 'host' && !net.peer) location.reload(); }, 60000); return; }
    const peer = new window.Peer(PEER_PREFIX + S.id, peerOptions());
    net.peer = peer;
    peer.on('open', () => { hostFails = 0; updateHostStatus(); });
    peer.on('connection', conn => hostAccept(conn));
    // lost the meeting server: players already connected keep playing; new ones can join again once it's back
    peer.on('disconnected', () => { if (net.closing || net.peer !== peer) return; setNet('warn', net.conns.size ? 'Hosting (re-joining the meeting server…)' : 'Reconnecting…'); hostRetry(peer); });
    peer.on('error', e => {
      if (net.peer !== peer || net.closing) return;
      if (e.type === 'unavailable-id') { setNet('warn', 'Game busy, retrying. Is it open in another tab or on another computer?'); peer.destroy(); net.retry = setTimeout(startHostPeer, 4000 + Math.random() * 2000); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        // don't throw away players' working connections because the meeting server hiccupped
        if (net.conns.size) { setNet('warn', 'Hosting (meeting server unreachable, retrying…)'); hostRetry(peer); }
        else { setNet('warn', 'Connection problem, retrying…'); peer.destroy(); net.retry = setTimeout(startHostPeer, backoff(++hostFails)); }
      }
    });
    clearInterval(hostSweep); let tick = 0;
    hostSweep = setInterval(() => {
      if (++tick % (NET_FAST ? 4 : 1) === 0 && net.conns.size && role === 'host') broadcastPresence(); // share everyone's connection bars; also drop players whose connection died without saying so (closed laptop, lost Wi-Fi)
      if (role !== 'host') return clearInterval(hostSweep);
      const now = Date.now(); let gone = false;
      for (const [k, c] of net.conns) if (c.pid && now - (c.lastHeard || 0) > DEAD_AFTER + (NET_FAST ? 500 : 5000)) { net.conns.delete(k); try { c.close(); } catch (e) { } gone = true; }
      if (gone) { broadcastPresence(); updateHostStatus(); }
    }, NET_FAST ? 500 : 5000);
  }
  function hostRetry(peer) {
    clearTimeout(net.retry);
    net.retry = setTimeout(() => {
      if (net.peer !== peer || net.closing || role !== 'host') return;
      if (peer.destroyed) return startHostPeer();
      if (peer.disconnected) { try { peer.reconnect(); } catch (e) { } hostFails++; if (!net.conns.size && hostFails > 4) { peer.destroy(); startHostPeer(); return; } hostRetry(peer); }
      else updateHostStatus();
    }, backoff(hostFails + 1));
  }
  function backoff(n) { return Math.min(15000, 800 * Math.pow(1.7, Math.max(0, n - 1))) * (0.8 + Math.random() * 0.4); }
  function updateHostStatus() {
    const ps = [...net.conns.values()].filter(c => c.pid);
    const n = new Set(ps.map(c => c.pid)).size;
    const slow = ps.filter(c => c.rtt > 400 || Date.now() - (c.lastHeard || 0) > SLOW_AFTER).length;
    setNet(slow || (net.peer && net.peer.disconnected) ? 'warn' : 'on', 'Hosting · ' + n + ' player' + (n === 1 ? '' : 's') + (slow ? ' · ' + slow + ' slow' : '') + (net.peer && net.peer.disconnected ? ' · joining paused' : ''));
  }
  function hostAccept(conn) {
    conn.lastHeard = Date.now(); conn.seq = 0;
    conn.on('data', d => { conn.lastHeard = Date.now(); hostRecv(conn, d); });
    const gone = () => { if (net.conns.get(conn.peer) === conn) { net.conns.delete(conn.peer); broadcastPresence(); updateHostStatus(); } };
    conn.on('close', gone); conn.on('error', gone);
    conn.on('open', () => routeOf(conn).then(k => { conn.kind = k; renderPeople(); }));
    setTimeout(() => { if (!conn.pid && !conn.hello) try { conn.close(); } catch (e) { } }, 60000); // never said hello
  }
  // everything to one player goes through here, numbered, so they can tell if something got lost
  function sendTo(conn, msg) { if (!conn.open) return false; if (msg.t === 'ops' || msg.t === 'fx') msg.s = ++conn.seq; try { conn.send(msg); return true; } catch (e) { return false; } }
  function welcome(conn, kind) { conn.seq = 0; sendTo(conn, { t: kind || 'welcome', you: conn.pid, state: N.viewFor(S, conn.pid), hostNow: Date.now(), s: 0 }); }
  function hostRecv(conn, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'ping') { conn.rtt = d.rtt == null ? conn.rtt : Math.max(0, Math.min(99999, Number(d.rtt) || 0)); if (d.kind) conn.kind = String(d.kind).slice(0, 20); sendTo(conn, { t: 'pong', n: d.n, s: conn.seq, hostNow: Date.now() }); return; }
    if (d.t === 'hello') { hostHello(conn, d); return; }
    if (d.t === 'account') { hostAccount(conn, d); return; }
    if (!conn.pid) return;
    if (d.t === 'resync') { welcome(conn, 'state'); return; } // the player missed something: send them everything again
    if (d.t === 'audio.get') { // a player needs an uploaded music/sound file
      DB.get(String(d.id), 'audio').then(rec => conn.send({ t: 'audio.data', id: d.id, data: rec ? rec.data : null })).catch(() => conn.send({ t: 'audio.data', id: d.id, data: null }));
      return;
    }
    if (d.t === 'req') {
      // every action has a number; one that arrives twice (sent again after a reconnect) is only done once
      const rid = d.r ? String(d.r).slice(0, 40) : null; const done = net.done.get(conn.pid) || [];
      if (rid && done.includes(rid)) { conn.send({ t: 'ack', r: rid }); return; }
      const res = N.handleRequest(S, d.req || {}, { id: conn.pid, isGM: false });
      if (rid) { done.push(rid); if (done.length > 400) done.splice(0, done.length - 400); net.done.set(conn.pid, done); }
      if (res.error) conn.send({ t: 'err', msg: res.error });
      hostCommit(res);
      if (rid) try { conn.send({ t: 'ack', r: rid }); } catch (e) { }
    }
  }
  function hostCommit(res) {
    if (!res || (!res.ops.length && !res.transient.length)) return;
    // journal: each player only gets what they're allowed to see (and loses what was hidden again)
    const jOps = res.ops.filter(o => o.type.startsWith('journal.'));
    const before = new Map();
    if (jOps.length) for (const conn of net.conns.values()) if (conn.pid && !before.has(conn.pid)) before.set(conn.pid, N.journalView(S, conn.pid));
    const changed = new Set(jOps.map(o => o.folder ? 'f:' + o.folder.id : o.entry ? 'e:' + o.entry.id : ''));
    for (const op of res.ops) N.apply(S, op);
    for (const conn of net.conns.values()) {
      if (!conn.open || !conn.pid) continue;
      const ops = N.opsFor(res.ops, conn.pid).concat(jOps.length ? N.journalDiff(S, before.get(conn.pid), conn.pid, changed) : []);
      if (ops.length) sendTo(conn, { t: 'ops', ops }); if (res.transient.length) sendTo(conn, { t: 'fx', fx: res.transient });
    }
    onOps(res.ops); onFx(res.transient);
    if (res.ops.length) saveSoon();
  }
  function linkInfo() { const o = {}; for (const c of net.conns.values()) if (c.pid) o[c.pid] = { rtt: c.rtt == null ? null : c.rtt, q: quality(c.rtt, Date.now() - (c.lastHeard || 0), c.open) }; return o; }
  function broadcastPresence() {
    net.online = new Set([S.gmId, ...[...net.conns.values()].map(c => c.pid).filter(Boolean)]); net.links = linkInfo();
    for (const c of net.conns.values()) if (c.open) try { c.send({ t: 'presence', online: [...net.online], links: net.links }); } catch (e) { }
    renderPeople();
  }
  let saveTimer = null;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
  function saveNow() { if (role !== 'host' || !S) return Promise.resolve(); clearTimeout(saveTimer); S.updatedAt = Date.now(); return DB.put(N.clone(S)).catch(e => toast('Could not save the game: ' + e.message, true)); }

  // ================= USERS (like Foundry: the DM sets up a user for each player; players pick theirs to join) =================
  // The DM's game keeps the users. A password is optional. It never leaves the player's computer: it's turned
  // into a key there (PBKDF2), and the DM's game only keeps a salted hash of that key.
  const ACC_NAME = /^[\p{L}\p{N} _.'-]{2,30}$/u;
  const accKey = u => String(u || '').trim().toLowerCase();
  async function deriveKey(user, pass, code) {
    if (!pass) return '';
    if (!(window.crypto && crypto.subtle)) throw new Error('This browser can\'t do secure passwords here. Use the Table Forge app, or open the game over https.');
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pass)), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('tableforge:' + String(code).toUpperCase() + ':' + accKey(user)), iterations: 150000 }, base, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function sha256(text) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function setAccountKey(acc, key) { if (!key) { acc.salt = null; acc.hash = null; return; } acc.salt = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); acc.hash = await sha256(acc.salt + ':' + key); }
  async function checkKey(acc, key) { if (!acc) return false; if (!acc.hash) return true; if (!/^[0-9a-f]{64}$/.test(String(key || ''))) return false; const h = await sha256(acc.salt + ':' + key); let diff = 0; for (let i = 0; i < h.length; i++) diff |= h.charCodeAt(i) ^ acc.hash.charCodeAt(i); return diff === 0; }
  const accountOfPid = pid => Object.values(S.accounts || {}).find(a => a.pid === pid) || null;
  const tooMany = conn => { const now = Date.now(); conn.tries = (conn.tries || []).filter(t => now - t < 60000); if (conn.tries.length >= 8) return true; conn.tries.push(now); return false; };
  const guestsAllowed = () => !Object.keys(S.accounts || {}).length || S.allowGuests !== false;
  // what a joining player sees on the "who are you?" screen
  function userList() {
    return Object.values(S.accounts || {}).sort((a, b) => a.user.localeCompare(b.user)).map(a => { const p = S.players[a.pid] || {}; const chars = Object.values(S.sheets).filter(s => s.ownerId === a.pid);
      return { user: a.user, color: p.color || '#888', chars: chars.map(s => s.name), pic: (chars.find(s => s.portrait && s.portrait.length < 200000) || {}).portrait || '', pass: !!a.hash, online: net.online.has(a.pid) }; });
  }
  async function hostHello(conn, d) {
    let pid = String(d.id || '').slice(0, 40); if (!pid) return; conn.hello = d;
    if (pid === S.gmId) { conn.send({ t: 'err', fatal: true, msg: "You're the DM of this game. Open it from the home screen under 'Your games' instead." }); setTimeout(() => conn.close(), 500); return; }
    if (d.web && !S.allowWeb) { conn.send({ t: 'err', fatal: true, msg: "The DM hasn't switched on web browser joining for this game. Ask them to turn it on (Invite players → Allow web browser players), or join with the Table Forge app." }); setTimeout(() => conn.close(), 500); return; }
    conn.web = !!d.web; let note = '';
    if (d.auth && d.auth.user) { // remembered from last time
      const acc = S.accounts[accKey(d.auth.user)];
      if (!tooMany(conn) && acc && await checkKey(acc, d.auth.key)) return seat(conn, acc.pid, d, acc);
      note = acc ? 'Your saved password didn\'t work (did the DM change it?). Pick your user again.' : 'Your user was removed from this game. Pick another.';
    }
    if (!Object.keys(S.accounts || {}).length) return seat(conn, pid, d, null); // no users set up: everyone joins as themselves
    if (d.guest && guestsAllowed()) return seat(conn, accountOfPid(pid) ? 'u' + N.uid(12) : pid, d, null);
    sendPick(conn, note);
  }
  function sendPick(conn, note) { try { conn.send({ t: 'pick', users: userList(), guests: guestsAllowed(), game: S.name, note: note || '' }); } catch (e) { } }
  function seat(conn, pid, d, account) {
    for (const [k, c] of net.conns) if (c !== conn && c.pid === pid) { net.conns.delete(k); try { c.send({ t: 'err', fatal: true, msg: 'Someone logged in as this user from another window, so this one was signed out.' }); c.close(); } catch (e) { } }
    conn.pid = pid; conn.account = account ? account.user : null; net.conns.set(conn.peer, conn);
    if (!net.done.has(pid)) net.done.set(pid, []);
    const known = S.players[pid];
    hostCommit(N.handleRequest(S, { type: 'player.upsert', name: account ? (known ? known.name : account.user) : d.name, color: account && known ? known.color : d.color }, { id: pid }));
    conn.seq = 0; sendTo(conn, { t: 'welcome', you: pid, state: N.viewFor(S, pid), hostNow: Date.now(), s: 0, account: conn.account, users: Object.keys(S.accounts || {}).length });
    broadcastPresence(); updateHostStatus();
  }
  async function hostAccount(conn, d) {
    const reply = (ok, msg, extra) => { try { conn.send(Object.assign({ t: 'account.res', op: d.op, ok, msg }, extra || {})); } catch (e) { } };
    if (!conn.hello) return;
    if (tooMany(conn)) return reply(false, 'Too many tries. Wait a minute and try again.');
    if (d.op === 'list') return sendPick(conn, '');
    if (d.op === 'login') {
      const acc = S.accounts[accKey(d.user)];
      if (!acc || !(await checkKey(acc, d.key))) return reply(false, acc ? 'Wrong password' : 'That user doesn\'t exist any more');
      reply(true, 'Logged in', { user: acc.user }); return seat(conn, acc.pid, Object.assign({}, conn.hello, d), acc);
    }
    if (d.op === 'guest') {
      if (!guestsAllowed()) return reply(false, 'The DM only lets people join as one of the users');
      const base = String(conn.hello.id || ''); reply(true, 'Guest'); return seat(conn, accountOfPid(base) || base === S.gmId ? 'u' + N.uid(12) : base, conn.hello, null);
    }
    if (d.op === 'password') {
      const acc = conn.account && S.accounts[accKey(conn.account)];
      if (!acc || !(await checkKey(acc, d.key))) return reply(false, 'Your current password is wrong');
      if (d.newKey && !/^[0-9a-f]{64}$/.test(String(d.newKey))) return reply(false, 'Something went wrong with the new password');
      await setAccountKey(acc, d.newKey || ''); saveNow(); return reply(true, 'Password changed', { user: acc.user });
    }
  }
  // ---- the player's side ----
  const logins = () => LS.get('tf-logins', {}) || {};
  function saveLogin(code, v) { const all = logins(); if (v) all[code] = v; else delete all[code]; LS.set('tf-logins', all); }
  function guestIdFor(code) { return (LS.get('tf-gid', {}) || {})[code] || LS.get('tf-id', me.id); }
  function rememberGuestId(code, id) { const all = LS.get('tf-gid', {}) || {}; if (id) all[code] = id; else delete all[code]; LS.set('tf-gid', all); }
  function accountBtn() {
    const b = $('#accountBtn'); if (!b) return;
    const show = role === 'client' && (net.users > 0 || net.picking); b.classList.toggle('hidden', !show); if (!show) return;
    b.textContent = net.picking ? '👤 Choose your user' : net.account ? '👤 ' + net.account : '👤 Guest';
    b.classList.toggle('pink', !!net.picking);
    b.title = net.account ? 'Playing as ' + net.account + ' · switch user or change password' : 'Pick your user';
  }
  const sendAccount = msg => new Promise(res => { if (!net.conn || !net.conn.open) { toast('Not connected to the DM right now', true); return res(null); } net.accountWait = res; try { net.conn.send(Object.assign({ t: 'account' }, msg)); } catch (e) { res(null); }
    setTimeout(() => { if (net.accountWait === res) { net.accountWait = null; res({ ok: false, msg: 'The DM didn\'t answer. Try again.' }); } }, 15000); });
  // the "who are you?" screen
  function showPicker(d) {
    net.picking = d; accountBtn(); setNet('on', 'Connected · choose your user'); hint('Choose your user to join ' + (d.game || 'the game') + '.\n(Click 👤 Choose your user at the top if the window closed.)');
    const m = modal('Who are you?', true); const code = joinCode;
    const status = el('div', { class: 'dim', style: 'min-height:1.2em' });
    if (d.note) m.append(el('div', { class: 'nw-warn', style: 'margin-bottom:8px', text: d.note }));
    m.append(el('p', { class: 'dim', text: 'Pick your user in ' + (d.game || 'this game') + '. You get the characters the DM gave them.' }));
    const grid = el('div', { class: 'userpick' }); m.append(grid);
    const pw = el('input', { type: 'password', placeholder: 'Password', autocomplete: 'current-password' });
    let chosen = null;
    const go = async () => {
      if (!chosen) return; if (chosen.pass && !pw.value) { pw.focus(); return toast('Type the password for ' + chosen.user, true); }
      status.textContent = 'Joining…'; try { const key = chosen.pass ? await deriveKey(chosen.user, pw.value, code) : '';
        const r = await sendAccount({ op: 'login', user: chosen.user, key, name: me.name, color: me.color });
        if (r && r.ok) { saveLogin(code, { user: r.user, key }); net.picking = null; closeModal(); toast('Playing as ' + r.user); } else if (r) { status.textContent = '✗ ' + r.msg; pw.select(); } } catch (e) { status.textContent = '✗ ' + e.message; } };
    pw.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    const passRow = el('div', { class: 'row hidden', style: 'margin-top:10px' }, pw, el('button', { class: 'primary', text: 'Join', onclick: go }));
    for (const u of d.users) grid.append(el('button', { class: 'usercard', style: '--uc:' + u.color, onclick: e => { chosen = u; grid.querySelectorAll('.usercard').forEach(b => b.classList.toggle('on', b === e.currentTarget)); if (u.pass) { passRow.classList.remove('hidden'); pw.value = ''; pw.focus(); } else { passRow.classList.add('hidden'); go(); } } },
      el('div', { class: 'avatar', style: u.pic ? 'background-image:url("' + u.pic.replace(/"/g, '%22') + '")' : 'background:' + u.color }, u.pic ? '' : (u.user[0] || '?').toUpperCase()),
      el('b', { text: u.user }), el('small', { class: 'dim', text: u.chars.length ? u.chars.join(', ') : 'no character yet' }),
      el('small', { text: (u.pass ? '🔒' : '') + (u.online ? ' · playing now' : '') })));
    if (!d.users.length) grid.append(el('p', { class: 'dim', text: 'The DM hasn\'t set up any users yet.' }));
    m.append(passRow, status, el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }),
      d.guests ? el('button', { class: 'ghost', text: 'Join as a guest instead', onclick: async () => { const r = await sendAccount({ op: 'guest' }); if (r && r.ok) { saveLogin(code, null); net.picking = null; closeModal(); } else if (r) status.textContent = '✗ ' + r.msg; } }) : null,
      el('button', { class: 'ghost', text: 'Leave', onclick: () => { closeModal(); leave(); } })));
  }
  function openAccount() {
    if (net.picking) return showPicker(net.picking);
    const m = modal('👤 ' + (net.account ? 'Playing as ' + net.account : 'Playing as a guest'));
    const code = joinCode, status = el('div', { class: 'dim', style: 'min-height:1.2em' });
    const switchUser = () => { saveLogin(code, null); closeModal(); sendAccount({ op: 'list' }); };
    if (net.account) {
      const pw = (ph, a) => el('input', { type: 'password', placeholder: ph, autocomplete: a || 'current-password' });
      const cur = pw('Current password (empty if none)'), n1 = pw('New password (empty = no password)', 'new-password'), n2 = pw('New password again', 'new-password');
      m.append(el('p', null, 'You\'re playing as ', el('b', { text: net.account }), '. Pick this user (and its password) when you join from another computer.'),
        el('details', { class: 'ms-adv' }, el('summary', { text: 'Change my password' }), cur, n1, n2, el('button', { class: 'primary', text: 'Change password', onclick: async () => {
          if (n1.value !== n2.value) return toast('The new passwords don\'t match', true);
          status.textContent = 'Working…'; try { const r = await sendAccount({ op: 'password', key: await deriveKey(net.account, cur.value, code), newKey: await deriveKey(net.account, n1.value, code) });
            if (r && r.ok) { saveLogin(code, { user: net.account, key: await deriveKey(net.account, n1.value, code) }); toast('Password changed'); closeModal(); } else if (r) status.textContent = '✗ ' + r.msg; } catch (e) { status.textContent = '✗ ' + e.message; } } })), status);
    } else m.append(el('p', { class: 'dim', text: 'Guests keep their characters on this computer\'s place in the game only. Pick a user to play one of the DM\'s characters.' }));
    m.append(el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'pink', text: '⇄ Switch user', onclick: switchUser })));
  }
  // ---- the DM's side: the users window ----
  function openUsers() {
    if (!isGM()) return;
    const m = modal('👥 Users', true);
    const draw = () => {
      m.querySelectorAll('.users-body').forEach(x => x.remove()); const body = el('div', { class: 'users-body col', style: 'gap:8px' }); m.append(body);
      body.append(el('p', { class: 'dim', text: 'Like Foundry: make a user for each player and give them their characters. When someone joins, they pick their user (and type its password, if it has one) and get those characters, from any computer.' }));
      const accs = Object.values(S.accounts || {}).sort((a, b) => a.user.localeCompare(b.user));
      const pcs = Object.values(S.sheets).filter(s => s.kind === 'pc' || s.ownerId).sort((a, b) => a.name.localeCompare(b.name));
      for (const a of accs) {
        const p = S.players[a.pid] || { color: '#888' }; const mine = pcs.filter(s => s.ownerId === a.pid);
        const add = el('select', { class: 'small' }, el('option', { value: '', text: '+ Give a character…' }), ...pcs.filter(s => s.ownerId !== a.pid).map(s => el('option', { value: s.id, text: s.name + (s.ownerId && S.players[s.ownerId] ? ' (now ' + S.players[s.ownerId].name + ')' : '') })));
        add.onchange = () => { const s = S.sheets[add.value]; if (!s) return; request({ type: 'sheet.upsert', sheet: Object.assign(N.clone(s), { ownerId: a.pid }) }); setTimeout(draw, 80); };
        body.append(el('div', { class: 'usercard-dm', style: '--uc:' + p.color },
          el('div', { class: 'row' }, el('span', { class: 'dot ' + (net.online.has(a.pid) ? 'on' : 'off'), title: net.online.has(a.pid) ? 'Playing now' : 'Not connected' }), el('b', { class: 'grow', text: a.user }),
            el('span', { class: 'dim', style: 'font-size:.8rem', text: a.hash ? '🔒 password' : 'no password' }),
            el('button', { class: 'small ghost', text: a.hash ? 'Change password' : 'Set password', onclick: async () => { const pw = prompt('Password for ' + a.user + ' (leave empty for no password)'); if (pw === null) return; await setAccountKey(a, await deriveKey(a.user, pw, S.id)); saveNow(); toast(pw ? 'Password set for ' + a.user : a.user + ' has no password now'); draw(); } }),
            el('button', { class: 'small ghost danger', text: 'Remove', onclick: () => askConfirm('Remove the user "' + a.user + '"?', 'Their characters stay in the game (give them to someone else here).', 'Remove', () => { delete S.accounts[accKey(a.user)]; saveNow(); openUsers(); }) })),
          el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...mine.map(s => el('span', { class: 'chip' }, s.name, el('button', { class: 'small ghost', text: '✕', title: 'Take this character back', onclick: () => { request({ type: 'sheet.upsert', sheet: Object.assign(N.clone(s), { ownerId: null }) }); setTimeout(draw, 80); } }))), mine.length ? null : el('span', { class: 'dim', text: 'No characters yet' }), add)));
      }
      // new user (optionally from someone who already played as a guest, keeping their characters)
      const guests = Object.values(S.players).filter(p => p.id !== S.gmId && !accountOfPid(p.id));
      const from = el('select', null, el('option', { value: '', text: 'A new player' }), ...guests.map(p => el('option', { value: p.id, text: p.name + ' (joined before, ' + Object.values(S.sheets).filter(s => s.ownerId === p.id).length + ' characters)' })));
      const nm = el('input', { placeholder: 'User name, e.g. Sam', style: 'width:160px' }), pw = el('input', { placeholder: 'Password (optional)', style: 'width:150px' });
      from.onchange = () => { const p = S.players[from.value]; if (p && !nm.value) nm.value = p.name; };
      body.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Add a user' }), el('div', { class: 'row', style: 'flex-wrap:wrap' }, nm, pw, el('span', { class: 'dim', text: 'for' }), from,
        el('button', { class: 'primary', text: '+ Add user', onclick: async () => {
          const name = nm.value.trim(); if (!ACC_NAME.test(name)) return toast('Pick a name of 2 to 30 letters, numbers or spaces', true); if (S.accounts[accKey(name)]) return toast('There\'s already a user called that', true);
          const pid = from.value || 'u' + N.uid(12); const acc = { user: name, pid, created: Date.now() }; await setAccountKey(acc, await deriveKey(name, pw.value, S.id)); S.accounts[accKey(name)] = acc;
          if (!S.players[pid]) hostCommit(N.handleRequest(S, { type: 'player.upsert', name, color: ['#e6b422', '#2f80ed', '#3fbf5f', '#d63031', '#9b4dff', '#05d9e8', '#ff8c42'][Object.keys(S.accounts).length % 7] }, { id: pid }));
          saveNow(); toast('User ' + name + ' added'); draw(); } }))));
      body.append(el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: S.allowGuests !== false, onchange: e => { S.allowGuests = e.target.checked; saveNow(); } }), 'Let people join as a guest too (without picking a user)'));
    };
    draw();
  }
  // ================= JOINING (players) =================
  let joinFails = 0, beat = null;
  async function joinGame(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    if (!code) return toast('Paste the invite link or game code first', true);
    if (role !== 'client' || joinCode !== code) { S = null; net.pending = []; joinFails = 0; }
    role = 'client'; joinCode = code;
    history.replaceState(null, '', '#join=' + code);
    if (!S || $('#table').classList.contains('hidden')) showTable();
    setNet('warn', S ? 'Reconnecting…' : 'Connecting…');
    const ok = await window.peerReady;
    if (role !== 'client') return;
    if (!ok) { setNet('off', 'No internet connection service'); hint('Could not load the connection service. Check your internet connection and reload.'); return; }
    try { net.peer && !net.peer.destroyed && net.peer.destroy(); } catch (e) { }
    const peer = new window.Peer(peerOptions());
    net.peer = peer;
    peer.on('open', () => clientConnect());
    peer.on('error', e => {
      if (net.peer !== peer || net.closing) return;
      if (e.type === 'peer-unavailable') { setNet('off', "No game with code " + joinCode + " is open right now · retrying"); if (!S) hint("No game with code " + joinCode + " is open right now.\nCheck the code with your DM, and ask them to open the game.\nThis keeps trying by itself."); scheduleRejoin(); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        if (net.conn && net.conn.open) { try { peer.reconnect(); } catch (er) { } return; } // still talking to the DM: just re-join the meeting server quietly
        setNet('warn', 'Connection problem, retrying…'); scheduleRejoin(true);
      }
    });
    peer.on('disconnected', () => { if (net.closing || net.peer !== peer) return; setTimeout(() => { try { if (net.peer === peer && !peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) { } }, 1000); });
  }
  function scheduleRejoin(fullRestart, soon) {
    clearTimeout(net.retry);
    const wait = soon ? 300 : backoff(++joinFails);
    net.retry = setTimeout(() => {
      if (role !== 'client' || net.closing) return;
      if (fullRestart || !net.peer || net.peer.destroyed || net.peer.disconnected) joinGame(joinCode);
      else clientConnect();
    }, wait);
  }
  function clientConnect() {
    if (!net.peer || net.peer.destroyed) return;
    try { net.conn && net.conn.close(); } catch (e) { }
    const conn = net.peer.connect(PEER_PREFIX + joinCode, { reliable: true });
    net.conn = conn; net.seq = -1; link.lastHeard = Date.now(); link.kind = '';
    // some networks need a relay and take a while to connect, so wait up to 30 s before trying again
    const slow = setTimeout(() => { if (!conn.open && net.conn === conn) setNet('warn', 'Still connecting… (some networks take up to 30 seconds)'); }, 8000);
    const t = setTimeout(() => { if (!conn.open && net.conn === conn) { setNet('off', "Can't reach the DM. Check the code, and that the DM's game is open. Retrying…"); if (!S) hint("Can't reach the DM's game yet.\nCheck the game code (" + joinCode + ") is right, and that the DM has the game open.\nThis keeps trying by itself."); scheduleRejoin(); } }, 30000);
    conn.on('open', () => { clearTimeout(t); clearTimeout(slow); link.lastHeard = Date.now(); conn.send({ t: 'hello', id: guestIdFor(joinCode), name: me.name, color: me.color, web: !DESKTOP, auth: logins()[joinCode] || null }); startBeat(conn); routeOf(conn).then(k => { link.kind = k; }); });
    conn.on('data', d => { if (net.conn !== conn) return; link.lastHeard = Date.now(); if (link.slow) { link.slow = false; if (S) setNet('on', 'Connected' + linkText()); } clientRecv(d); });
    const lost = () => { if (net.conn !== conn || net.closing) return; clearInterval(beat); setNet('warn', 'Lost the DM, reconnecting…'); scheduleRejoin(false, joinFails === 0); };
    conn.on('close', lost); conn.on('error', lost);
  }
  // heartbeat: notice a dead link in seconds instead of minutes, and measure the delay
  function startBeat(conn) {
    clearInterval(beat); let n = 0; const sent = new Map();
    conn._pong = d => { const t0 = sent.get(d.n); if (t0) { link.rtt = Math.round(performance.now() - t0); sent.delete(d.n); }
      if (typeof d.s === 'number' && net.seq >= 0 && d.s > net.seq) resync('missed ' + (d.s - net.seq)); // something got lost on the way
      if (S && !link.slow) setNet(link.rtt > 400 ? 'warn' : 'on', 'Connected' + linkText()); };
    beat = setInterval(() => {
      if (net.conn !== conn || role !== 'client') return clearInterval(beat);
      const quiet = Date.now() - link.lastHeard;
      if (quiet > DEAD_AFTER) { clearInterval(beat); setNet('warn', 'Lost the DM, reconnecting…'); try { conn.close(); } catch (e) { } if (net.conn === conn) scheduleRejoin(true, true); return; }
      if (quiet > SLOW_AFTER && S) { link.slow = true; setNet('warn', 'Connection slow… (' + Math.round(quiet / 1000) + ' s)'); }
      if (conn.open) { sent.set(++n, performance.now()); if (sent.size > 20) sent.delete(sent.keys().next().value); try { conn.send({ t: 'ping', n, rtt: link.rtt, kind: link.kind }); } catch (e) { } }
    }, HEARTBEAT);
  }
  let resyncAt = 0;
  function resync(why) { if (!net.conn || !net.conn.open || Date.now() - resyncAt < (NET_FAST ? 300 : 1500)) return; resyncAt = Date.now(); net.seq = -1; try { net.conn.send({ t: 'resync', why }); } catch (e) { } }
  function clientRecv(d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'pong') { if (net.conn && net.conn._pong) net.conn._pong(d); if (d.hostNow) clockSkew = clockSkew * 0.8 + (d.hostNow - Date.now() + (link.rtt || 0) / 2) * 0.2; return; }
    if (d.t === 'ack') { net.pending = net.pending.filter(p => p.r !== d.r); return; }
    if (d.t === 'account.res') { const w = net.accountWait; net.accountWait = null; if (w) w(d); return; }
    if (d.t === 'pick') { if (d.note) saveLogin(joinCode, null); showPicker(d); return; }
    if (typeof d.s === 'number' && (d.t === 'ops' || d.t === 'fx')) { // numbered updates: if one went missing, ask for everything again
      if (net.seq < 0) return; // waiting for a fresh copy
      if (d.s !== net.seq + 1) { resync('gap'); return; }
      net.seq = d.s;
    }
    if (d.t === 'welcome' || d.t === 'state') {
      const first = !S || d.t === 'welcome' && !net.everConnected;
      S = N.upgrade(d.state); me.id = d.you; net.seq = d.s || 0; joinFails = 0; net.everConnected = true;
      if (d.t === 'welcome') { net.account = d.account || null; net.users = d.users || 0; net.picking = null;
        if (!d.account) rememberGuestId(joinCode, d.you !== LS.get('tf-id', null) ? d.you : null); // a guest given a different place keeps it in this game
        accountBtn(); }
      setNet('on', 'Connected' + linkText()); clockSkew = (d.hostNow || Date.now()) - Date.now();
      if (d.t === 'welcome') {
        setTimeout(autoKeepAll, 1500);
        const joins = LS.get('tf-joins', []).filter(j => j.code !== joinCode); joins.unshift({ code: joinCode, name: S.name, at: Date.now() }); LS.set('tf-joins', joins.slice(0, 12));
        // anything done while the link was down goes now (the DM ignores repeats)
        const now = Date.now(); const keep = net.pending.filter(p => now - p.at < 5 * 60000); const dropped = net.pending.length - keep.length; net.pending = keep;
        for (const p of keep) try { net.conn.send({ t: 'req', req: p.req, r: p.r }); } catch (e) { }
        if (keep.length) toast('Back online: sent ' + keep.length + ' thing' + (keep.length === 1 ? '' : 's') + ' you did while disconnected'); if (dropped) toast(dropped + ' older action' + (dropped === 1 ? ' was' : 's were') + ' too old to send', true);
      }
      fitView(first); renderAll(true); if (first) checkPendingImport(); applyTheme(); applyMusic(); hint('');
    } else if (d.t === 'ops' && S) { try { for (const op of d.ops) N.apply(S, op); onOps(d.ops); } catch (e) { console.error(e); resync('apply'); } }
    else if (d.t === 'audio.data') { const w = audioWaiters.get(d.id); if (w) { audioWaiters.delete(d.id); w(d.data); } }
    else if (d.t === 'fx') onFx(d.fx);
    else if (d.t === 'presence') { net.online = new Set(d.online || []); net.links = d.links || {}; renderPeople(); }
    else if (d.t === 'err') { toast(d.msg || 'Not allowed', true); if (d.fatal) leave(); }
  }
  // come back straight away when the computer wakes up or the Wi-Fi returns
  const wake = () => { if (role === 'client' && !net.closing && (!net.conn || !net.conn.open || Date.now() - link.lastHeard > SLOW_AFTER)) { joinFails = 0; scheduleRejoin(!net.peer || net.peer.disconnected || net.peer.destroyed, true); }
    if (role === 'host' && net.peer && net.peer.disconnected && !net.peer.destroyed) { hostFails = 0; hostRetry(net.peer); } };
  window.addEventListener('online', wake);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.addEventListener('offline', () => { if (role) setNet('off', 'No internet · will reconnect by itself'); });

  // one function for every action, host or player
  function request(req) {
    if (!S) return;
    if (role === 'host') { const res = N.handleRequest(S, req, { id: me.id, isGM: true }); if (res.error) toast(res.error, true); else undoRecord(req, res.ops); hostCommit(res); return; }
    // players: every action is numbered and kept until the DM confirms it, so nothing is lost if the link drops
    const r = me.id.slice(-6) + '-' + Date.now().toString(36) + '-' + (++net.rid).toString(36);
    if (['ping', 'token.preview'].includes(req.type)) { if (net.conn && net.conn.open) try { net.conn.send({ t: 'req', req }); } catch (e) { } return; } // not worth sending later
    net.pending.push({ r, req, at: Date.now() }); if (net.pending.length > 300) net.pending.shift();
    if (net.conn && net.conn.open && net.seq >= 0) { try { net.conn.send({ t: 'req', req, r }); } catch (e) { } }
    else if (!net.warnedOffline || Date.now() - net.warnedOffline > 15000) { net.warnedOffline = Date.now(); toast('Not connected right now · this will be sent when you reconnect', true); }
  }

  function leave() {
    try { closeNoteWins(); } catch (e) { }
    if (role === 'host') { try { saveNow(); backupNow('leave'); } catch (e) { } }
    if (role === 'host') saveNow();
    net.closing = true; clearTimeout(net.retry);
    try { net.conn && net.conn.close(); } catch (e) { }
    for (const c of net.conns.values()) try { c.close(); } catch (e) { }
    try { net.peer && net.peer.destroy(); } catch (e) { }
    clearInterval(beat); clearInterval(hostSweep); net.pending = []; net.seq = -1; net.everConnected = false; net.account = null; net.users = 0; net.picking = null;
    net.peer = null; net.conn = null; net.conns.clear(); net.online.clear();
    setTimeout(() => { net.closing = false; }, 50);
    S = null; role = null; joinCode = null; closeModal(); stopAllAudio(); applyTheme();
    history.replaceState(null, '', location.pathname + location.search);
    showHome();
  }
  window.addEventListener('beforeunload', e => { if (role === 'host') { saveNow(); if (net.conns.size) { e.preventDefault(); e.returnValue = ''; } } });

  // ================= HOME =================
  function showHome() {
    $('#home').classList.remove('hidden'); $('#table').classList.add('hidden'); $('#importscreen').classList.add('hidden');
    $('#myName').value = me.name; $('#myColor').value = me.color;
    $('#fileNotice').classList.toggle('hidden', ONLINE || DESKTOP);
    renderMyGames(); renderRecentJoins();
  }
  function saveIdentity() {
    me.name = $('#myName').value.trim().slice(0, 40); me.color = $('#myColor').value;
    LS.set('tf-name', me.name); LS.set('tf-color', me.color);
  }
  function needName() { saveIdentity(); if (!me.name) { toast('Type your name first', true); $('#myName').focus(); return true; } return false; }
  async function renderMyGames() {
    const box = $('#myGames'); box.textContent = '';
    let games = []; try { games = await DB.all(); } catch (e) { box.appendChild(el('div', { class: 'dim', text: 'This browser blocks saving (private mode?). Games will not be kept.' })); return; }
    games.sort((a, b) => (b.lastPlayed || b.updatedAt || 0) - (a.lastPlayed || a.updatedAt || 0));
    if (!games.length) box.appendChild(el('div', { class: 'dim', text: 'No games yet.' }));
    for (const g of games) {
      box.appendChild(el('div', { class: 'gameitem' },
        el('div', { class: 'grow' }, el('div', { class: 'name', text: g.name }), el('div', { class: 'meta', text: 'Code ' + g.id + ' · ' + Object.keys(g.players || {}).length + ' people · ' + ago(g.lastPlayed || g.updatedAt || g.createdAt) })),
        el('button', { class: 'small primary', text: 'Open', onclick: () => { if (!needName()) hostGame(g); } }),
        el('button', { class: 'small ghost', title: 'Download backup', text: '⤓', onclick: () => downloadJSON(g, 'table-forge-' + g.name.replace(/[^\w-]+/g, '_') + '.json') }),
        el('button', { class: 'small ghost danger', title: 'Delete', text: '✕', onclick: () => askConfirm('Delete "' + g.name + '" forever?', 'Download a backup first if you\'re not sure. This can\'t be undone.', 'Delete', async () => { await DB.del(g.id); renderMyGames(); }) })
      ));
    }
  }
  function renderRecentJoins() {
    const box = $('#recentJoins'); box.textContent = '';
    const joins = LS.get('tf-joins', []);
    for (const j of joins.slice(0, 6)) box.appendChild(el('div', { class: 'gameitem' },
      el('div', { class: 'grow' }, el('div', { class: 'name', text: j.name || j.code }), el('div', { class: 'meta', text: 'Code ' + j.code + ' · ' + ago(j.at) })),
      el('button', { class: 'small pink', text: 'Rejoin', onclick: () => { if (!needName()) joinGame(j.code); } }),
      el('button', { class: 'small ghost', text: '✕', title: 'Forget', onclick: () => { LS.set('tf-joins', LS.get('tf-joins', []).filter(x => x.code !== j.code)); renderRecentJoins(); } })));
  }
  // accepts a code, an invite link, or the whole invite message pasted in
  function parseJoin(v) {
    v = String(v || '').trim();
    let m = v.match(/join=([A-Za-z0-9]+)/) || v.match(/code[^A-Za-z0-9]{0,3}([A-Za-z0-9]{4,12})/i);
    if (m) return m[1];
    if (/\s/.test(v)) { const t = v.match(/\b[A-HJ-NP-Z2-9]{6}\b/); if (t) return t[0]; }
    return v;
  }
  function downloadJSON(obj, name) { const b = new Blob([JSON.stringify(obj)], { type: 'application/json' }); const a = el('a', { href: URL.createObjectURL(b), download: name }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

  $('#myName').addEventListener('change', saveIdentity); $('#myColor').addEventListener('change', saveIdentity);
  $('#createBtn').onclick = async () => {
    if (needName()) return;
    const g = N.newCampaign($('#newName').value.trim() || 'New Campaign', me.id, me.name, $('#newEdition').value);
    g.players[me.id].color = me.color;
    try { for (let i = 0; i < 5 && await DB.get(g.id); i++) g.id = N.code(6); } catch (e) { }
    hostGame(g);
  };
  $('#joinBtn').onclick = () => { if (!needName()) joinGame(parseJoin($('#joinCode').value)); };
  $('#accountBtn').onclick = () => openAccount();
  $('#usersBtn').onclick = () => openUsers();
  $('#joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('#joinBtn').click(); });
  $('#importGameBtn').onclick = () => $('#importGameFile').click();
  $('#importGameFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const g = JSON.parse(await f.text()); if (!g || !g.id || !g.maps || !g.players) throw new Error('Not a Table Forge backup'); N.upgrade(g); await DB.put(g); toast('Loaded "' + g.name + '"'); renderMyGames(); }
    catch (err) { toast('Could not load that file: ' + err.message, true); }
  };
  $('#howHost').onclick = e => { e.preventDefault(); $('#helpBox').open = true; $('#hostSteps').scrollIntoView({ behavior: 'smooth' }); };

  // ================= TABLE =================
  function showTable() {
    $('#home').classList.add('hidden'); $('#importscreen').classList.add('hidden'); $('#table').classList.remove('hidden');
    $('#chatlog').textContent = ''; renderedMsgs.clear();
    selectTab('chat'); if (isPhone()) selectTab('map');
    resizeCanvas(); fitView(true); renderAll(true); keysTipOnce();
    if (role === 'host') checkPendingImport();
  }
  function hint(text, mapBtns) {
    const h = $('#maphint'); const key = (text || '') + (mapBtns ? '|b' : ''); if (h.dataset.k === key) return; h.dataset.k = key; h.textContent = text || ''; h.style.whiteSpace = 'pre-line';
    if (mapBtns) h.append(el('div', { class: 'hint-btns' }, el('button', { class: 'primary', text: '⬆ Upload a map picture', onclick: () => pickImage(LS.get('tf-map-quality', 4096), (url, w, hh, name) => openMapSetup({ name: name.replace(/\.[^.]+$/, ''), img: url, w, h: hh })) }), el('button', { text: '＋ Blank map', onclick: () => openMapSetup({ name: 'Blank map' }) })));
  }

  let rafPending = false, fullPending = false;
  function renderAll(full) { if (full) fullPending = true; if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; const f = fullPending; fullPending = false; doRender(f); }); }
  function doRender(full) {
    if (!S) { $('#campTitle').textContent = 'Connecting to game ' + (joinCode || ''); draw(); return; }
    $('#campTitle').textContent = S.name;
    $('#gameBtn').classList.toggle('hidden', !isGM()); $('#inviteBtn').classList.toggle('hidden', !isGM()); $('#usersBtn').classList.toggle('hidden', !isGM()); accountBtn();
    const wb = $('#webBtn'); wb.classList.toggle('hidden', role !== 'host'); wb.textContent = '🌐 Web: ' + (S.allowWeb ? 'ON' : 'off'); wb.classList.toggle('primary', !!S.allowWeb);
    $('#backupBtn').classList.toggle('hidden', !isGM());
    $('#announceBtn').classList.toggle('hidden', !canAnnounce());
    $$('.gmonly,.gmtool').forEach(b => b.classList.toggle('hidden', !isGM()));
    if (!isGM() && (tool === 'fog' || tool === 'walls')) $('#tools button[data-tool=move]').click();
    renderPeople();
    renderChat(full);
    renderMacroBar();
    renderAmmoBar();
    renderTokenHud();
    renderPane();
    mapBarMaybe(); renderLayerBar();
    draw();
  }
  let mbKey = '', mbDragging = false;
  function mapBarMaybe() { // rebuild the map bar only when something it shows has changed (and never mid-drag)
    if (mbDragging || !S) return; const a = activeMap();
    const k = JSON.stringify([isGM(), LS.get('tf-mapbar', true), S.activeMapId, a && a.id, S.playerMaps, Object.values(S.players).map(p => [p.id, p.name, p.color]), Object.values(S.maps).map(m => [m.id, m.name, m.order, m.archived, (m.img || '').length, m.bg])]);
    if (k !== mbKey) { mbKey = k; renderMapBar(); }
  }
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('#mapbar')) mbDragging = true; });
  const mbDragDone = () => { if (mbDragging) { mbDragging = false; mbKey = ''; setTimeout(mapBarMaybe, 50); } };
  document.addEventListener('dragend', mbDragDone); document.addEventListener('drop', () => setTimeout(mbDragDone, 30)); document.addEventListener('pointerdown', mbDragDone);
  function onOps(ops) {
    let mapChanged = false;
    if (ops.some(o => /^(tmpl|draw)\./.test(o.type) || (o.type === 'token.update' && o.patch && (o.patch.effects || o.patch.aura !== undefined)))) { if (tool === 'aoe' || tool === 'draw') setTimeout(extraToolPanel, 0); requestAnimationFrame(draw); }
    for (const op of ops) {
      if (op.type === 'map.activate' || op.type === 'map.add' || op.type === 'map.delete' || op.type === 'player.map') mapChanged = true;
      if (op.type === 'map.add' && isGM() && wantNewMapView && op.map.name === wantNewMapView) { gmView = op.map.id; wantNewMapView = null; }
      if (op.type === 'player.map' && op.pid === me.id && !isGM()) movedFade((S.maps[N.mapFor(S, me.id)] || {}).name);
      if (op.type === 'map.activate' && !isGM() && (op.everyone || !(S.playerMaps || {})[me.id])) movedFade((S.maps[op.id] || {}).name);
      if (op.type === 'player.map' && op.pid === me.id) toast('🗺 The DM moved you to ' + ((S.maps[N.mapFor(S, me.id)] || {}).name || 'another map'));
      if (op.type === 'map.activate' && !isGM() && !(S.playerMaps || {})[me.id]) toast('🗺 Now showing: ' + ((S.maps[op.id] || {}).name || 'a new map'));
      if (op.type === 'sheet.upsert' && openSheet && openSheet.id === op.sheet.id) refreshOpenSheet(op.sheet);
      if (op.type === 'sheet.upsert') autoKeep(op.sheet);
      if (op.type === 'sheet.delete' && openSheet && openSheet.id === op.id) closeModal();
      if (op.type === 'music.set') applyMusic();
      if (op.type === 'meta' && op.theme !== undefined) applyTheme();
      if (op.type === 'journal.entry.upsert') entryChanged(op.entry);
      if (op.type === 'journal.entry.delete') entryChanged(null, op.id);
      if (op.type === 'chat' && op.msg.announce && op.msg.from !== me.id) showAnnouncement(op.msg);
    }
    if (mapChanged) { fitView(false); toolPanel(); }
    renderAll(ops.some(o => o.type === 'meta' && o.settings)); // who may announce changed: redraw the chat's forward buttons
  }
  function renderPeople() {
    try { fillChatTo(); } catch (e) { }
    const box = $('#people'); box.textContent = ''; if (!S) return;
    const ids = Object.keys(S.players).sort((a, b) => (b === S.gmId) - (a === S.gmId));
    for (const id of ids) {
      const p = S.players[id]; const on = net.online.has(id) || (role === 'host' && id === me.id) || id === me.id;
      if (!on && id !== S.gmId) continue;
      const li = id === S.gmId ? null : id === me.id && role === 'client' ? { rtt: link.rtt, q: quality(link.rtt, Date.now() - link.lastHeard, !!(net.conn && net.conn.open)) } : (net.links || {})[id];
      box.appendChild(el('span', { class: 'chip', style: 'border-color:' + p.color, title: li ? QWORD[li.q] + ' connection' + (li.rtt != null ? ' · ' + li.rtt + ' ms' : '') : '' }, el('span', { class: 'dot ' + (on ? 'on' : 'off') }), (id === S.gmId ? '★ ' : '') + p.name + (id === me.id ? ' (you)' : ''), li && on ? sigBars(li.q, true) : null, li && on && li.rtt != null ? el('small', { class: 'chipms', text: li.rtt + 'ms' }) : null));
    }
  }
  $('#leaveBtn').onclick = () => { if (role === 'host' && net.conns.size) askConfirm('Leave the game?', 'Your players will be disconnected until you open the game again. Your game is saved.', 'Leave', leave); else leave(); };
  $('#backupBtn').onclick = () => openBackups();
  function setAllowWeb(on) {
    hostCommit(N.handleRequest(S, { type: 'web.allow', on }, { id: me.id, isGM: true }));
    if (!on) for (const c of net.conns.values()) if (c.web) { try { c.send({ t: 'err', fatal: true, msg: 'The DM switched off web browser joining. Use the Table Forge app to rejoin.' }); } catch (er) { } setTimeout(() => { try { c.close(); } catch (er) { } }, 400); }
    saveNow(); renderAll();
    toast(on ? 'Web joining ON: players can join from a browser or phone (Invite players has the link)' : 'Web joining off: only the app can join');
  }
  $('#webBtn').onclick = () => { if (role === 'host' && S) setAllowWeb(!S.allowWeb); };
  $('#inviteBtn').onclick = () => {
    const link = APP_URL ? APP_URL + '#join=' + S.id : '';
    const m = modal('Invite players');
    if (DESKTOP) {
      const dl = window.tfDesktop.downloadUrl;
      const msg = 'Join my D&D game on Table Forge!\nGame code: ' + S.id + (dl ? '\nGet the app (free): ' + dl : '') + '\nOpen the app, type your name, paste the code under "Join a game" and press Join.';
      m.append(el('p', { text: 'For players with the Table Forge app, copy this message and send it to them (Discord, text, anything). For players without it, use the web link below.' }),
        el('textarea', { readonly: true, style: 'width:100%;height:110px', value: msg }),
        el('div', { class: 'row', style: 'margin:6px 0 12px' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Copy message', onclick: () => copyText(msg) })),
        el('div', { style: 'text-align:center;font-family:var(--display);font-size:42px;letter-spacing:.2em;color:var(--cyan);text-shadow:0 0 14px var(--cyan)', text: S.id }));
    } else if (!ONLINE) {
      m.append(el('p', { class: 'notice', text: "This copy is running from a file on your computer, so there's no link to share yet. Put it online first (see 'How does this work?' on the home screen). Until then players can't join over the internet." }));
    }
    const webLink = (ONLINE ? APP_URL : WEB_URL) + '#join=' + S.id;
    const webBox = el('div');
    const drawWeb = () => {
      webBox.textContent = '';
      const sw = el('input', { type: 'checkbox', checked: !!S.allowWeb, onchange: e => { setAllowWeb(e.target.checked); drawWeb(); } });
      webBox.append(el('div', { class: 'section-h', style: 'margin-top:16px', text: 'Web link (no install)' }),
        el('label', { class: 'row', style: 'gap:8px' }, sw, el('b', { text: 'Allow web browser players' })),
        el('p', { class: 'dim', style: 'font-size:13px', text: S.allowWeb ? 'On: anyone with this link can join from Chrome, Edge, Safari or a phone. Switch it off and web players are disconnected.' : 'Off: players must use the app. Switch on to let people join from a web browser with a link.' }));
      if (S.allowWeb) webBox.append(el('div', { class: 'row' }, el('input', { value: webLink, readonly: true, class: 'grow mono', onclick: e => e.target.select() }), el('button', { class: 'primary', text: 'Copy link', onclick: () => copyText(webLink) })));
    };
    if (role === 'host') { drawWeb(); m.append(webBox); }
    m.append(el('p', { class: 'dim' }, 'Game code: ', el('b', { class: 'mono', text: S.id }), '. Players can also type this code on the home screen. Keep this tab open while you play. If you close it, players wait until you open the game again.'));
  };
  function copyText(t) {
    if (DESKTOP) { window.tfDesktop.writeClipboard(t); toast('Copied!'); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied!'), () => { const m = modal('Copy this'); const ta = el('textarea', { style: 'width:100%;height:90px', value: t, readonly: true }); m.append(ta); ta.select(); });
  }
  function askConfirm(title, detail, yesLabel, onYes) {
    const m = modal(title);
    m.append(el('p', { class: 'dim', text: detail || '' }), el('div', { class: 'row' }, el('div', { class: 'grow' }),
      el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
      el('button', { class: 'pink', text: yesLabel || 'OK', onclick: () => { closeModal(); onYes(); } })));
  }
  function askText(title, value, cb) {
    const m = modal(title); const inp = el('input', { class: 'grow', value: value || '' });
    const ok = () => { const v = inp.value; closeModal(); cb(v); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    m.append(el('div', { class: 'row' }, inp, el('button', { class: 'primary', text: 'OK', onclick: ok }))); setTimeout(() => { inp.focus(); inp.select(); }, 0);
  }

  // tabs
  let curTab = 'chat';
  const isPhone = () => window.matchMedia('(max-width:760px)').matches;
  function selectTab(t) {
    if (t === 'map') { document.body.classList.add('mtab-map'); $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'map')); requestAnimationFrame(resizeCanvas); return; }
    document.body.classList.remove('mtab-map'); curTab = t; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $$('.pane').forEach(p => p.classList.toggle('hidden', p.id !== 'pane-' + t)); renderPane(); }
  $$('#tabs button').forEach(b => b.onclick = () => selectTab(b.dataset.tab));
  function renderPane() { if (!S) return; const pn = $('#pane-' + curTab); if (pn && pn.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) return; if (curTab === 'sheets') renderSheets(); else if (curTab === 'init') renderInit(); else if (curTab === 'maps') renderMaps(); else if (curTab === 'journal') renderJournal(); else if (curTab === 'audio') renderAudio(); else if (curTab === 'books') renderBooks(); else if (curTab === 'vault') renderVault(); }

  // ================= CHAT =================
  const renderedMsgs = new Set();
  function renderChat(full) {
    const log = $('#chatlog');
    if (full) { log.textContent = ''; renderedMsgs.clear(); }
    const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    for (const m of S.chat) { if (renderedMsgs.has(m.id)) continue; renderedMsgs.add(m.id); log.appendChild(msgEl(m)); }
    while (log.children.length > 400) log.firstChild.remove();
    if (nearBottom || full) log.scrollTop = log.scrollHeight;
  }
  function msgEl(m) {
    if (m.combat) return combatMsgEl(m);
    if (m.announce) return announceMsgEl(m);
    const d = el('div', { class: 'msg' + (m.private ? ' priv' : '') + (m.whisper ? ' whisper' : ''), style: '--c:' + playerColor(m.from) },
      el('span', { class: 'when', text: timeStr(m.ts) }), el('div', { class: 'who', text: (m.name || playerName(m.from)) + (m.whisper ? ' 🤫 to ' + m.whisper.join(', ') : '') }));
    if (m.roll) {
      const r = m.roll; const badges = [];
      if (m.private) badges.push(el('span', { class: 'badge b-priv', text: 'SECRET' }));
      if (r.nat === 20) badges.push(el('span', { class: 'badge b-crit', text: 'NAT 20!' }));
      if (r.nat === 1) badges.push(el('span', { class: 'badge b-fum', text: 'NAT 1' }));
      if (m.dc !== null && m.dc !== undefined) badges.push(el('span', { class: 'badge ' + (r.total >= m.dc ? 'b-ok' : 'b-fail'), text: (r.total >= m.dc ? 'SUCCESS' : 'FAILED') + ' (DC ' + m.dc + ')' }));
      if (m.kind === 'hit') badges.unshift(el('span', { class: 'badge b-vis', style: 'color:var(--p)', text: 'ATTACK' }));
      if (m.kind === 'dmg') badges.unshift(el('span', { class: 'badge b-vis', style: 'color:var(--red)', text: (m.crit ? 'CRIT ' : '') + 'DAMAGE' + (m.dtype ? ' · ' + m.dtype.toUpperCase() : '') }));
      if (m.kind === 'save') badges.unshift(el('span', { class: 'badge b-vis', style: 'color:var(--t)', text: 'SAVE' }));
      if (m.label) d.appendChild(el('div', { class: 'lbl', text: m.label }));
      d.appendChild(el('div', { class: 'total' + (r.nat === 20 ? ' nat20' : r.nat === 1 ? ' nat1' : '') }, String(r.total), ...badges));
      d.appendChild(el('div', { class: 'brk', text: N.rollToText(r) }));
      if (m.kind === 'dmg') d.appendChild(el('button', { class: 'small pink', style: 'margin-top:5px', text: '💥 Apply damage…', title: 'Take this damage off a creature\'s hit points (resistances worked out for you)', onclick: () => applyDamageDialog(m) }));
    } else d.appendChild(el('div', { text: m.text }));
    if (canAnnounce() && (m.text || m.roll)) d.appendChild(el('button', { class: 'small ghost fwd', text: '📣', title: 'Forward as an announcement', onclick: () => openAnnounce({ text: m.text || ((m.label ? m.label + ': ' : '') + m.roll.total + '  (' + N.rollToText(m.roll) + ')'), from: m.name || playerName(m.from), forward: true }) }));
    return d;
  }
  function sendChat() {
    const inp = $('#chatInput'); let t = inp.value.trim(); if (!t) return;
    if ($('#privRoll').checked) t = t.replace(/^\/(r|roll)\s/i, '/gr ');
    const to = $('#chatTo').value; request(to && !/^\//.test(t) ? { type: 'chat', text: t, to: [to] } : { type: 'chat', text: t }); inp.value = '';
  }
  function fillChatTo() { const sel = $('#chatTo'); if (!sel || !S) return; const cur = sel.value; sel.textContent = ''; sel.append(el('option', { value: '', text: 'Everyone' }));
    for (const p of Object.values(S.players)) if (p.id !== me.id) sel.append(el('option', { value: p.id, text: (p.id === S.gmId ? '🤫 DM' : '🤫 ' + p.name) }));
    sel.value = [...sel.options].some(o => o.value === cur) ? cur : ''; sel.classList.toggle('whisper', !!sel.value); }
  $('#chatTo').addEventListener('change', () => $('#chatTo').classList.toggle('whisper', !!$('#chatTo').value));
  $('#sendBtn').onclick = sendChat;
  $('#chatInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
  $$('#quickdice button[data-roll]').forEach(b => b.onclick = () => request({ type: 'roll', formula: b.dataset.roll, private: $('#privRoll').checked }));
  function rollReq(formula, label, extra) { request(Object.assign({ type: 'roll', formula, label, private: $('#privRoll').checked }, extra || {})); if (curTab !== 'chat' && window.innerWidth > 900) flashChat(); }
  function flashChat() { const b = $('#tabs button[data-tab=chat]'); b.style.color = 'var(--yellow)'; setTimeout(() => { b.style.color = ''; }, 900); }

  // ================= MAP CANVAS =================
  const cv = $('#canvas'), ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  const views = {};
  let tool = 'move', drag = null, pan = null, ruler = null, selected = null, pings = [];
  const imgCache = new Map();
  function getImg(src) {
    if (!src) return null; let im = imgCache.get(src);
    if (!im) { im = new Image(); im.onload = () => draw(); im.src = src; imgCache.set(src, im); if (imgCache.size > 80) imgCache.delete(imgCache.keys().next().value); }
    return im.complete && im.naturalWidth ? im : null;
  }
  function resizeCanvas() { const r = $('#stage').getBoundingClientRect(); DPR = window.devicePixelRatio || 1; W = r.width; H = r.height; cv.width = Math.max(1, W * DPR); cv.height = Math.max(1, H * DPR); draw(); }
  window.addEventListener('resize', () => {
    if (!isPhone() && document.body.classList.contains('mtab-map')) selectTab(curTab);
    if (!$('#table').classList.contains('hidden')) resizeCanvas();
  });
  function view() { const m = activeMap(); if (!m) return { x: 0, y: 0, z: 1 }; if (!views[m.id]) views[m.id] = fitFor(m); return views[m.id]; }
  function fitFor(m) { const top = S && isGM() && LS.get('tf-mapbar', true) && !isPhone() ? 112 : 0; const w = W || 800, h = Math.max(200, (H || 600) - top); const z = Math.min(w / m.w, h / m.h) * 0.95 || 1; return { z, x: (w - m.w * z) / 2, y: top + (h - m.h * z) / 2 }; }
  function fitView(force) { const m = activeMap(); if (!m) return; if (force || !views[m.id]) views[m.id] = fitFor(m); draw(); }
  const toWorld = (sx, sy) => { const v = view(); return { x: (sx - v.x) / v.z, y: (sy - v.y) / v.z }; };
  function tokenPx(t, m) { return t.size * m.grid.size; }
  function visibleTokens(m) { return Object.values(m.tokens).filter(t => t.layer !== 'map' && (isGM() || (!t.hidden && t.layer !== 'gm')) && tokenSeen(m, t)); }
  function mapPics(m) { return Object.values(m.tokens).filter(t => t.layer === 'map'); }
  // which tokens the pointer can pick: the DM picks on the layer they are working on; players only on the token layer
  function pickable(m) { if (!isGM()) return visibleTokens(m).filter(t => t.layer !== 'gm'); const L = curLayer; return L === 'map' ? mapPics(m) : visibleTokens(m).filter(t => (t.layer || 'tokens') === L); }
  let touchSlop = 0; // extra screen pixels around tokens for fingers
  function hitToken(wx, wy) {
    const m = activeMap(); if (!m) return null; const list = pickable(m);
    for (let i = list.length - 1; i >= 0; i--) { const t = list[i]; const p = tokenPx(t, m); const cx = t.x + p / 2, cy = t.y + p / 2; if (t.layer === 'map' ? (wx >= t.x && wx <= t.x + p && wy >= t.y && wy <= t.y + p) : (wx - cx) ** 2 + (wy - cy) ** 2 <= (p / 2) ** 2) return t; }
    if (!touchSlop) return null;
    const reach = touchSlop / view().z; let best = null, bd = Infinity;
    for (const t of list) { const p = tokenPx(t, m); const d = Math.hypot(wx - (t.x + p / 2), wy - (t.y + p / 2)) - p / 2; if (d < reach && d < bd) { bd = d; best = t; } }
    return best;
  }
  // the map is redrawn at most once per screen frame, however many things ask for it
  let drawQueued = false;
  function draw() { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; drawNow(); }); }
  function drawNow() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = lum(TH.bg) > 0.55 ? '#3a2c1e' : '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    const m = S && activeMap();
    if (!S) { hint(role === 'client' ? 'Connecting to the DM…' : ''); return; }
    if (!m) { hint(isGM() ? 'No map yet' : 'Waiting for the DM to put up a map…', isGM()); return; }
    hint('');
    const v = view();
    ctx.setTransform(DPR * v.z, 0, 0, DPR * v.z, DPR * v.x, DPR * v.y);
    ctx.fillStyle = m.bg || '#0b0f1a'; ctx.fillRect(0, 0, m.w, m.h);
    const im = getImg(m.img); if (im) ctx.drawImage(im, 0, 0, m.w, m.h);
    for (const t of mapPics(m)) drawMapPic(t, m, v);
    const g = m.grid;
    if (g.show && g.size >= 4) {
      ctx.save(); ctx.globalAlpha = g.alpha; ctx.strokeStyle = g.color || TH.p; ctx.lineWidth = 1 / v.z; ctx.beginPath();
      if (N.gridKind(m) === 'hex') { ctx.rect(0, 0, m.w, m.h); ctx.clip(); ctx.beginPath(); hexPath(ctx, m); }
      else {
        const ox = ((g.ox % g.size) + g.size) % g.size, oy = ((g.oy % g.size) + g.size) % g.size;
        for (let x = ox; x <= m.w; x += g.size) { ctx.moveTo(x, 0); ctx.lineTo(x, m.h); }
        for (let y = oy; y <= m.h; y += g.size) { ctx.moveTo(0, y); ctx.lineTo(m.w, y); }
      }
      ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = TH.p; ctx.globalAlpha = 0.5; ctx.lineWidth = 2 / v.z; ctx.strokeRect(0, 0, m.w, m.h); ctx.globalAlpha = 1;
    N.upgrade(S); drawDrawings(m, v); drawFog(m, v); if (isGM() && tool === 'walls' && m.fog.mode !== 'vision') drawWalls(m, v); drawFogDraft(m, v);
    if (drag && m.tokens[drag.id]) drawMoveRuler(m.tokens[drag.id], m, v, 'under');
    drawAuras(m, v);
    for (const t of visibleTokens(m)) drawToken(t, m, v);
    drawTemplates(m, v);
    if (selBox) { ctx.save(); ctx.strokeStyle = TH.t; ctx.fillStyle = TH.t + '22'; ctx.lineWidth = 1.5 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]); const bx = Math.min(selBox.x0, selBox.x1), by = Math.min(selBox.y0, selBox.y1), bw = Math.abs(selBox.x1 - selBox.x0), bh = Math.abs(selBox.y1 - selBox.y0); ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh); ctx.restore(); }
    if (drag && m.tokens[drag.id]) drawMoveRuler(m.tokens[drag.id], m, v, 'over');
    drawTargeting(m, v);
    if (ruler) {
      ctx.save(); ctx.strokeStyle = TH.t; ctx.lineWidth = 3 / v.z; ctx.setLineDash([10 / v.z, 6 / v.z]);
      const rp = [[ruler.x1, ruler.y1]].concat((ruler.wps || []).map(w => [w.x, w.y]), [[ruler.x2, ruler.y2]]);
      ctx.beginPath(); rp.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = TH.t; for (const [px, py] of rp.slice(1, -1)) { ctx.beginPath(); ctx.arc(px, py, 4 / v.z, 0, Math.PI * 2); ctx.fill(); }
      let sqs = 0; for (let i = 1; i < rp.length; i++) sqs += N.gridSteps(m, rp[i - 1][0], rp[i - 1][1], rp[i][0], rp[i][1]);
      const label = sqs + (N.gridKind(m) === 'hex' ? ' hex' : ' sq') + ' · ' + sqs * N.sqFt(m) + ' ' + N.gridUnit(m) + (rp.length > 2 ? ' (' + (rp.length - 1) + ' legs)' : '') + (ruler.active && rp.length < 3 ? '  ·  Space adds a waypoint' : '');
      ctx.font = 'bold ' + (16 / v.z) + 'px ' + mapFont() + ''; const tw = ctx.measureText(label).width;
      ctx.fillStyle = '#000c'; ctx.fillRect(ruler.x2 + 10 / v.z, ruler.y2 - 22 / v.z, tw + 12 / v.z, 24 / v.z);
      ctx.fillStyle = TH.t; ctx.fillText(label, ruler.x2 + 16 / v.z, ruler.y2 - 5 / v.z); ctx.restore();
    }
    const now = performance.now(); pings = pings.filter(p => now - p.t0 < 1600 && p.mapId === m.id);
    for (const p of pings) {
      const k = (now - p.t0) / 1600; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.color; ctx.lineWidth = 4 / v.z;
      ctx.beginPath(); ctx.arc(p.x, p.y, (10 + k * 60) / v.z * Math.max(1, v.z), 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, (4 + k * 30) / v.z * Math.max(1, v.z), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (pings.length) requestAnimationFrame(draw);
    const zp = $('#zoomPct'); if (zp) { const t = Math.round(v.z * 100) + '%'; if (zp.textContent !== t) zp.textContent = t; }
  }
  // while dragging a token: line from where it started, distance in squares and feet, and its speed
  // how far this token may still move: its speed, minus what it already moved this round in combat
  function moveBudget(t) {
    if (!S || !t || !t.sheetId || !S.sheets[t.sheetId]) return null;
    const run = N.tokenSpeed(S, t); if (run === null) return null;
    if (!N.combatOn(S)) return { run, left: run, combat: false, limit: false };
    const used = N.movedThisRound(S, t);
    return { run, used, left: Math.max(0, run - used), combat: true, limit: N.upgrade(S).init.rules.limit };
  }
  function drawMoveRuler(t, m, v, layer) {
    const g = m.grid.size, p = tokenPx(t, m);
    let nx = drag.x, ny = drag.y; if (g >= 4) { const q = snapTok(m, nx, ny, t); nx = q.x; ny = q.y; }
    const x1 = t.x + p / 2, y1 = t.y + p / 2, x2 = nx + p / 2, y2 = ny + p / 2;
    const path = [[x1, y1]].concat((drag.wps || []).map(w => [w.x + p / 2, w.y + p / 2]), [[x2, y2]]); // waypoints (Space while dragging)
    let sq = 0; for (let i = 1; i < path.length; i++) sq += Math.round(Math.max(Math.abs(path[i][0] - path[i - 1][0]), Math.abs(path[i][1] - path[i - 1][1])) / g);
    const metres = sq * N.sqFt(m);
    const b = moveBudget(t); const run = b ? b.left : null;
    const over = run !== null && metres > run;
    ctx.save();
    if (layer === 'under') {
      if (run) { const rs = Math.floor(run / N.sqFt(m)); ctx.setLineDash([8 / v.z, 6 / v.z]); ctx.strokeStyle = b && b.combat && over ? '#ff3344' : TH.s; ctx.globalAlpha = 0.6; ctx.lineWidth = 2 / v.z; ctx.beginPath(); ctx.rect(x1 - (rs + 0.5) * g, y1 - (rs + 0.5) * g, (rs * 2 + 1) * g, (rs * 2 + 1) * g); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 0.08; ctx.fillStyle = TH.s; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.globalAlpha = 0.35; ctx.strokeStyle = TH.p; ctx.lineWidth = 2 / v.z; ctx.setLineDash([4 / v.z, 4 / v.z]); ctx.strokeRect(nx, ny, p, p); // where it will land
      ctx.restore(); return;
    }
    if (sq < 1) { ctx.restore(); return; }
    const col = over ? '#ff3344' : TH.t;
    ctx.strokeStyle = col; ctx.lineWidth = 3 / v.z; ctx.setLineDash([10 / v.z, 6 / v.z]);
    ctx.beginPath(); path.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col; for (const [px, py] of path.slice(0, -1)) { ctx.beginPath(); ctx.arc(px, py, 5 / v.z, 0, Math.PI * 2); ctx.fill(); }
    const label = ((t.move && t.move !== 'walk') ? (N.MOVE_MODES.find(x => x[0] === t.move) || [])[2] + ' ' : '') + sq + ' sq · ' + metres + ' ft' + (b ? (b.combat ? (over ? '  TOO FAR · ' + b.left + ' ft left this round' : '  · ' + (b.left - metres) + ' ft left after') : (over ? '  OVER SPEED (' + b.run + ' ft)' : '  / speed ' + b.run + ' ft')) : '');
    ctx.font = 'bold ' + (15 / v.z) + 'px ' + mapFont() + ''; const tw = ctx.measureText(label).width;
    let lx = x2 + p / 2 + 8 / v.z, ly = y2 - 10 / v.z;
    if ((lx + tw + 8 / v.z) * v.z + v.x > W) lx = x2 - p / 2 - 12 / v.z - tw; // keep it on screen
    if ((ly - 15 / v.z) * v.z + v.y < 0) ly = y2 + p / 2 + 22 / v.z;
    ctx.fillStyle = '#000d'; ctx.fillRect(lx - 4 / v.z, ly - 15 / v.z, tw + 8 / v.z, 21 / v.z);
    ctx.strokeStyle = col; ctx.lineWidth = 1 / v.z; ctx.strokeRect(lx - 4 / v.z, ly - 15 / v.z, tw + 8 / v.z, 21 / v.z);
    ctx.fillStyle = col; ctx.fillText(label, lx, ly);
    ctx.restore();
  }
  // tokens slide to where they moved (on everyone's screen) instead of jumping
  const glides = new Map(); const GLIDE_MS = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
  function shownPos(t, m) {
    const now = performance.now(); let g = glides.get(t.id);
    const dragged = drag && (drag.id === t.id || (drag.group && drag.group.some(q => q.id === t.id)));
    if (dragged) { const q = drag.id === t.id ? { ox: 0, oy: 0 } : drag.group.find(q => q.id === t.id); const pos = { x: drag.x + q.ox, y: drag.y + q.oy }; glides.set(t.id, { fx: pos.x, fy: pos.y, tx: pos.x, ty: pos.y, t0: 0, cx: pos.x, cy: pos.y }); return pos; }
    if (!g) { glides.set(t.id, { fx: t.x, fy: t.y, tx: t.x, ty: t.y, t0: 0, cx: t.x, cy: t.y }); return { x: t.x, y: t.y }; }
    if (g.tx !== t.x || g.ty !== t.y) { const far = Math.hypot(t.x - g.cx, t.y - g.cy) > m.grid.size * 25; g.fx = far ? t.x : g.cx; g.fy = far ? t.y : g.cy; g.tx = t.x; g.ty = t.y; g.t0 = now; }
    const k = GLIDE_MS ? Math.min(1, (now - g.t0) / GLIDE_MS) : 1; const e = 1 - Math.pow(1 - k, 3);
    g.cx = g.fx + (g.tx - g.fx) * e; g.cy = g.fy + (g.ty - g.fy) * e; if (k < 1) draw();
    return { x: g.cx, y: g.cy };
  }
  function drawToken(t, m, v) {
    const p = tokenPx(t, m); const sp = shownPos(t, m); let x = sp.x, y = sp.y;
    const cx = x + p / 2, cy = y + p / 2, r = p / 2 - 2 / v.z;
    const sh = t.sheetId && S.sheets[t.sheetId];
    const face = t.face > 0 && t.faces && t.faces[t.face - 1];
    const img = getImg((face && face.img) || t.img || (sh && sh.portrait));
    const rot = (t.rot || 0) * Math.PI / 180;
    ctx.save(); if (t.hidden || t.layer === 'gm') ctx.globalAlpha = 0.45; else if (isGM() && curLayer !== 'tokens') ctx.globalAlpha = 0.7;
    ctx.shadowColor = t.color; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = TH.bg; ctx.fill(); ctx.shadowBlur = 0;
    if (img) { ctx.save(); ctx.clip(); ctx.translate(cx, cy); ctx.rotate(rot); if (t.flip) ctx.scale(-1, 1); const s = Math.max(p / img.naturalWidth, p / img.naturalHeight); const iw = img.naturalWidth * s, ih = img.naturalHeight * s; ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih); ctx.restore(); }
    else {
      ctx.fillStyle = t.color + '55'; ctx.fill();
      ctx.fillStyle = lum(TH.bg) > 0.55 ? '#2a1a0a' : '#fff'; ctx.font = '700 ' + (p * 0.38) + 'px ' + mapFont(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((t.name || (sh && sh.name) || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || '?', cx, cy + 1);
    }
    drawRing(ctx, cx, cy, r, p, v, t.color, t.hidden);
    if (t.rot) { // facing marker: a small arrow on the ring (0° = up)
      const a = rot - Math.PI / 2, tip = r + Math.max(7 / v.z, p * 0.12), base = r - 1 / v.z, w = 0.22;
      ctx.fillStyle = t.color; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip); ctx.lineTo(cx + Math.cos(a - w) * base, cy + Math.sin(a - w) * base); ctx.lineTo(cx + Math.cos(a + w) * base, cy + Math.sin(a + w) * base); ctx.closePath(); ctx.fill();
    }
    if (t.conds && t.conds.length) { // condition badges around the top-right
      const bs = Math.max(13 / v.z, p * 0.26); ctx.font = (bs * 0.72) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      t.conds.slice(0, 8).forEach((k, i) => { const c = N.CONDITIONS.find(x => x[0] === k); if (!c) return; const ang = -Math.PI / 2 + 0.5 + i * 0.62, bx = cx + Math.cos(ang) * (r + bs * 0.15), by = cy + Math.sin(ang) * (r + bs * 0.15);
        ctx.fillStyle = '#000d'; ctx.beginPath(); ctx.arc(bx, by, bs / 2, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = k === 'dead' ? '#ff4d4d' : TH.s; ctx.lineWidth = 1.5 / v.z; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(c[2], bx, by + bs * 0.04); });
      if (t.conds.includes('dead')) { ctx.strokeStyle = '#ff4d4dcc'; ctx.lineWidth = Math.max(3 / v.z, p * 0.06); ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy - r * 0.6); ctx.lineTo(cx + r * 0.6, cy + r * 0.6); ctx.moveTo(cx + r * 0.6, cy - r * 0.6); ctx.lineTo(cx - r * 0.6, cy + r * 0.6); ctx.stroke(); }
    }
    drawTokenExtras(t, cx, cy, r, p, v, y);
    if (selected === t.id || selSet.has(t.id)) { ctx.strokeStyle = TH.t; ctx.lineWidth = 2 / v.z; ctx.beginPath(); ctx.arc(cx, cy, r + 5 / v.z, 0, Math.PI * 2); ctx.stroke(); }
    const hpShow = sh && sh.hp && sh.hp.max > 0 && (sh.ownerId || isGM() || settings.look.showNpcHp) && sh.hp.cur < N.hpMax(sh, ED());
    if (hpShow) {
      const bw = p * 0.9, bh = Math.max(4 / v.z, p * 0.08), k = Math.max(0, Math.min(1, sh.hp.cur / N.hpMax(sh, ED())));
      ctx.fillStyle = '#000a'; ctx.fillRect(cx - bw / 2, y + p + 1 / v.z, bw, bh);
      ctx.fillStyle = k <= 0.25 ? '#ff4d4d' : k <= 0.5 ? '#ff9f1c' : '#5fd068'; ctx.fillRect(cx - bw / 2, y + p + 1 / v.z, bw * k, bh);
    }
    const label = t.name || (sh && sh.name) || '';
    if (label) {
      const fs = Math.max(11 / v.z, Math.min(p * 0.24, 22 / v.z)); ctx.font = '700 ' + fs + 'px ' + mapFont() + ''; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const tw = ctx.measureText(label).width; const ly = y + p + (hpShow ? p * 0.1 + 3 / v.z : 3 / v.z);
      ctx.fillStyle = '#000b'; ctx.fillRect(cx - tw / 2 - 4 / v.z, ly, tw + 8 / v.z, fs * 1.15);
      ctx.fillStyle = TH.p; ctx.fillText(label, cx, ly + fs * 0.05);
    }
    ctx.restore();
  }
  function onFx(list) {
    for (const f of list || []) if (f.type === 'sound') playSound(f.track, f.volume); else if (f.type === 'ping') { pings.push({ x: f.x, y: f.y, mapId: f.mapId, t0: performance.now(), color: playerColor(f.by) }); draw(); }
  }
  let mapFontCache = null, mapFontAt = 0;
  function mapFont() { if (!mapFontCache || performance.now() - mapFontAt > 2000) { mapFontCache = getComputedStyle(document.documentElement).getPropertyValue('--ui').trim() || 'Georgia,serif'; mapFontAt = performance.now(); } return mapFontCache; }
  function snap(v, size, off) { return Math.round((v - off) / size) * size + off; }
  // where a token's top-left corner lands: on the squares, or with its middle on a hex
  function snapTok(m, x, y, t) {
    const g = m.grid.size; if (g < 4) return { x, y };
    if (N.gridKind(m) === 'hex') { const p = ((t && t.size) || 1) * g; const c = N.hexCentre(m, x + p / 2, y + p / 2); return { x: Math.round((c.x - p / 2) * 100) / 100, y: Math.round((c.y - p / 2) * 100) / 100 }; }
    return { x: snap(x, g, m.grid.ox), y: snap(y, g, m.grid.oy) };
  }
  function hexPath(c, m) { // every hex of the map as one path (pointy-top, rows offset)
    const g = m.grid.size, rh = g * N.HEX_K, R = g / Math.sqrt(3), ox = m.grid.ox || 0, oy = m.grid.oy || 0;
    const rows = Math.ceil(m.h / rh) + 2, cols = Math.ceil(m.w / g) + 2;
    for (let r = -1; r < rows; r++) for (let q = -1; q < cols; q++) {
      const cx = ox + g / 2 + q * g + ((r & 1) ? g / 2 : 0), cy = oy + g / 2 + r * rh;
      for (let k = 0; k < 4; k++) { const a1 = (-90 + 60 * k) * Math.PI / 180, a2 = (-30 + 60 * k) * Math.PI / 180; c.moveTo(cx + R * Math.cos(a1), cy + R * Math.sin(a1)); c.lineTo(cx + R * Math.cos(a2), cy + R * Math.sin(a2)); }
    }
  }

  // pointer handling
  let ctxDown = null;
  // touch: two fingers pinch-zoom and pan, a long press on a token opens its menu
  const touches = new Map(); let pinch = null, longPress = null;
  const pinchInfo = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  function cancelLongPress() { if (longPress) { clearTimeout(longPress.timer); longPress = null; } }
  cv.addEventListener('pointerdown', e => {
    touchSlop = e.pointerType === 'touch' ? 22 : 0;
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (touches.size === 2) { cancelLongPress(); drag = null; pan = null; if (ruler) ruler.active = false; pinch = pinchInfo(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } draw(); return; }
      if (touches.size > 2 || pinch) return;
    }
    closeCtx(); if (!S) return; const m = activeMap(); if (!m) return;
    try { cv.setPointerCapture(e.pointerId); } catch (er) { }
    const w = toWorld(e.offsetX, e.offsetY);
    if (fogPointer('down', e, w) || extraPointer('down', e, w)) return;
    if (e.pointerType === 'touch' && tool === 'move') {
      const lt = hitToken(w.x, w.y);
      if (lt) { const cx = e.clientX, cy = e.clientY, sx = e.offsetX, sy = e.offsetY; longPress = { sx, sy, timer: setTimeout(() => { longPress = null; drag = null; draw(); if (navigator.vibrate) navigator.vibrate(15); openCtx(lt, cx, cy); }, 550) }; }
    }
    if (e.button === 1 || e.button === 2) { pan = { sx: e.offsetX, sy: e.offsetY, moved: false, button: e.button }; if (e.button === 2) ctxDown = { x: e.clientX, y: e.clientY, w }; return; }
    if (spaceDown && e.button === 0) { pan = { sx: e.offsetX, sy: e.offsetY, moved: false, button: 0 }; cv.style.cursor = 'grabbing'; return; }
    if (e.altKey || tool === 'ping') { request({ type: 'ping', x: w.x, y: w.y, mapId: m.id }); return; }
    if (tool === 'ruler') { ruler = { x1: w.x, y1: w.y, x2: w.x, y2: w.y, active: true }; draw(); return; }
    if (tool === 'target') { const tt = hitToken(w.x, w.y); setTarget(tt && (!myTokenOnMap() || tt.id !== myTokenOnMap().id) ? tt : null); return; }
    if (tool === 'move' && m.fog && m.fog.mode === 'vision') { const dr = hitDoor(m, w.x, w.y); if (dr && (isGM() || (m.fog.doors !== false && pointSeen(m, (dr.x1 + dr.x2) / 2, (dr.y1 + dr.y2) / 2)))) { request({ type: 'wall.update', mapId: m.id, id: dr.id, open: !dr.open }); return; } }
    const t = spaceDown ? null : hitToken(w.x, w.y);
    if (t) {
      if (e.shiftKey && tool === 'move') { if (selSet.has(t.id)) selSet.delete(t.id); else selSet.add(t.id); selected = selSet.size ? (selSet.has(t.id) ? t.id : [...selSet][0]) : null; draw(); renderTokenHud(); return; }
      if (!selSet.has(t.id)) { selSet.clear(); selSet.add(t.id); }
      selected = t.id;
      if (canMoveToken(t)) {
        if (!isGM() && N.combatOn(S) && t.sheetId && N.upgrade(S).init.rules.turnOnly && !N.isTokensTurn(S, t)) toast("It's not your turn yet. You can move when initiative reaches you.", true);
        else { drag = { id: t.id, dx: w.x - t.x, dy: w.y - t.y, x: t.x, y: t.y, wps: [] };
          const others = [...selSet].filter(id => id !== t.id && m.tokens[id] && canMoveToken(m.tokens[id])); if (others.length) drag.group = others.map(id => ({ id, ox: m.tokens[id].x - t.x, oy: m.tokens[id].y - t.y })); }
      }
      draw(); renderTokenHud(); return;
    }
    // empty space: drag a box to select several tokens (like Roll20); hold Space, or use the right/middle button, to move the map
    if (tool === 'move' && e.pointerType !== 'touch' && !spaceDown && LS.get('tf-box-select', true)) { if (!e.shiftKey) selSet.clear(); selected = selSet.size ? selected : null; selBox = { x0: w.x, y0: w.y, x1: w.x, y1: w.y, add: e.shiftKey }; draw(); renderTokenHud(); return; }
    selSet.clear(); selected = null; pan = { sx: e.offsetX, sy: e.offsetY, moved: false, button: 0 }; draw(); renderTokenHud();
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (pinch && touches.size === 2) {
        const p = pinchInfo(), v = view(); const nz = Math.max(0.05, Math.min(8, v.z * p.d / pinch.d));
        v.x = p.x - (pinch.x - v.x) * (nz / v.z); v.y = p.y - (pinch.y - v.y) * (nz / v.z); v.z = nz; pinch = p; draw(); return;
      }
      if (pinch) return;
      if (longPress && Math.hypot(e.offsetX - longPress.sx, e.offsetY - longPress.sy) > 10) cancelLongPress();
    }
    if (pan) { const v = view(); const dx = e.offsetX - pan.sx, dy = e.offsetY - pan.sy; if (Math.abs(dx) + Math.abs(dy) > 3) pan.moved = true; v.x += dx; v.y += dy; pan.sx = e.offsetX; pan.sy = e.offsetY; draw(); return; }
    const w = toWorld(e.offsetX, e.offsetY);
    if (fogPointer('move', e, w) || extraPointer('move', e, w)) return;
    if (drag) { drag.x = w.x - drag.dx; drag.y = w.y - drag.dy; draw(); return; }
    if (selBox) { selBox.x1 = w.x; selBox.y1 = w.y; draw(); return; }
    if (ruler && ruler.active) { ruler.x2 = w.x; ruler.y2 = w.y; draw(); }
    const t = hitToken(w.x, w.y); cv.style.cursor = tool === 'ruler' || tool === 'target' ? 'crosshair' : tool === 'ping' ? 'cell' : t && canMoveToken(t) ? 'grab' : 'default';
  });
  const touchEnd = e => {
    if (e.pointerType !== 'touch') return false;
    touches.delete(e.pointerId);
    if (pinch) { if (!touches.size) pinch = null; return true; }
    return false;
  };
  cv.addEventListener('pointercancel', e => { cancelLongPress(); touchEnd(e); drag = null; pan = null; draw(); });
  cv.addEventListener('pointerup', e => {
    cancelLongPress(); if (touchEnd(e)) return;
    const m = activeMap();
    if (!pan && (fogPointer('up', e, toWorld(e.offsetX, e.offsetY)) || extraPointer('up', e, toWorld(e.offsetX, e.offsetY)))) return;
    if (pan) { const wasRight = pan.button === 2 && !pan.moved; pan = null; if (wasRight && ctxDown) { const t = hitToken(ctxDown.w.x, ctxDown.w.y); if (t) openCtx(t, ctxDown.x, ctxDown.y); } ctxDown = null; return; }
    if (selBox && m) {
      const b = selBox; selBox = null; const x0 = Math.min(b.x0, b.x1), x1 = Math.max(b.x0, b.x1), y0 = Math.min(b.y0, b.y1), y1 = Math.max(b.y0, b.y1);
      if (x1 - x0 > 4 / view().z || y1 - y0 > 4 / view().z) for (const tk of pickable(m)) { const p = tokenPx(tk, m), cx = tk.x + p / 2, cy = tk.y + p / 2; if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1 && (isGM() || canMoveToken(tk))) selSet.add(tk.id); }
      selected = selSet.size ? [...selSet][selSet.size - 1] : null; if (selSet.size > 1) toast(selSet.size + ' tokens selected: drag one to move them all · Delete removes · arrow keys nudge');
      draw(); renderTokenHud(); return;
    }
    if (drag && m && drag.group) { // several tokens at once
      const lead = snapTok(m, drag.x, drag.y, m.tokens[drag.id]); const batch = [];
      for (const q of [{ id: drag.id, ox: 0, oy: 0 }].concat(drag.group)) { const tk = m.tokens[q.id]; if (!tk) continue; const { x, y } = snapTok(m, lead.x + q.ox, lead.y + q.oy, tk); if (x === tk.x && y === tk.y) continue; batch.push({ id: q.id, from: { x: tk.x, y: tk.y }, to: { x, y } }); request({ type: 'token.update', mapId: m.id, id: q.id, patch: { x, y } }); }
      drag = null; draw(); return;
    }
    if (drag && m) {
      const t = m.tokens[drag.id]; let x = drag.x, y = drag.y;
      if (m.grid.size >= 4) { const q = snapTok(m, x, y, t); x = q.x; y = q.y; }
      if (t && (x !== t.x || y !== t.y)) {
        const b = moveBudget(t);
        const via = (drag.wps || []).map(p => [p.x, p.y]); let cost = 0, px0 = t.x, py0 = t.y; for (const [vx, vy] of via.concat([[x, y]])) { cost += N.moveFeet(m, px0, py0, vx, vy); px0 = vx; py0 = vy; }
        if (b && !isGM() && b.limit && cost > b.left) toast("Not enough movement left this round (" + b.left + ' ft, that path is ' + cost + ' ft). Take the Dash action, or wait for the next round.', true);
        else { request({ type: 'token.update', mapId: m.id, id: drag.id, patch: via.length ? { x, y, via } : { x, y } }); }
      }
      drag = null; draw(); return;
    }
    if (ruler && ruler.active) { ruler.active = false; const r = ruler; setTimeout(() => { if (ruler === r) { ruler = null; draw(); } }, 2500); }
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => {
    e.preventDefault(); if (!activeMap()) return; const v = view();
    const k = Math.exp(-e.deltaY * 0.0015); const nz = Math.max(0.05, Math.min(8, v.z * k));
    v.x = e.offsetX - (e.offsetX - v.x) * (nz / v.z); v.y = e.offsetY - (e.offsetY - v.y) * (nz / v.z); v.z = nz; draw();
  }, { passive: false });
  cv.addEventListener('dblclick', e => { const w = toWorld(e.offsetX, e.offsetY); if (fogPointer('dbl', e, w)) return; const t = hitToken(w.x, w.y); if (t && t.sheetId && S.sheets[t.sheetId]) openSheetModal(t.sheetId); });
  function zoomBy(k) { // eases in over a few frames
    const v = view(); const cx = W / 2, cy = H / 2; const target = Math.max(0.05, Math.min(8, v.z * k)); const z0 = v.z, t0 = performance.now(), D = GLIDE_MS ? 160 : 0;
    const step = () => { const e = D ? Math.min(1, (performance.now() - t0) / D) : 1; const nz = z0 * Math.pow(target / z0, 1 - Math.pow(1 - e, 3)); v.x = cx - (cx - v.x) * (nz / v.z); v.y = cy - (cy - v.y) * (nz / v.z); v.z = nz; drawNow(); if (e < 1) requestAnimationFrame(step); };
    step(); }
  $('#zoomIn').onclick = () => zoomBy(1.25); $('#zoomOut').onclick = () => zoomBy(0.8); $('#centerBtn').onclick = () => fitView(true); $('#zoomPct').onclick = () => fitView(true);
  $$('#tools button[data-tool]').forEach(b => b.onclick = () => { tool = b.dataset.tool; wallDraft = null; fogDraft = null; drawDraft = null; aoeDraft = null; aoeSel = null; $$('#tools button[data-tool]').forEach(x => x.classList.toggle('on', x === b)); toolPanel(); draw(); });
  let spaceDown = false, selBox = null; const selSet = new Set();
  document.addEventListener('keyup', e => { if (e.key === ' ') { spaceDown = false; cv.style.cursor = ''; } });
  window.addEventListener('blur', () => { spaceDown = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#overlay2')) { closeLayer(); return; }
    if (e.key === 'Escape' && openSheet && sheetEditing && $('#overlay')) { mustFinishSheet(); return; }
    if (e.key === 'Escape' && document.activeElement && document.activeElement.closest && document.activeElement.closest('.notewin')) { const w = [...noteWins.values()].find(x => x.win.contains(document.activeElement)); if (w) w.tryClose(); return; }
    if (e.key === 'Escape') { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); closeModal(); closeCtx(); $$('.popover').forEach(p => p.remove()); if (drag) { drag = null; draw(); } selSet.clear(); selBox = null; draw(); return; }
    if (e.target.matches('input,textarea,select')) return;
    if (['q', 'e', 'f'].includes(e.key.toLowerCase()) && !e.ctrlKey && !e.metaKey && selected && activeMap()) {
      const t = activeMap().tokens[selected]; if (t && canMoveToken(t)) { const k = e.key.toLowerCase(); const step = e.shiftKey ? 15 : 45;
        request({ type: 'token.update', mapId: activeMap().id, id: t.id, patch: k === 'f' ? { flip: !t.flip } : { rot: (t.rot || 0) + (k === 'q' ? -step : step) } }); } return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && (selected || selSet.size) && activeMap()) { const m = activeMap(); for (const id of new Set([...selSet, selected].filter(Boolean))) { const t = m.tokens[id]; if (t && canMoveToken(t)) request({ type: 'token.delete', mapId: m.id, id }); } selected = null; selSet.clear(); renderTokenHud(); return; }
    if (e.key === ' ' && !e.repeat) { e.preventDefault();
      if (drag && activeMap()) { const m = activeMap(), g = m.grid.size; drag.wps.push(snapTok(m, drag.x, drag.y, m.tokens[drag.id])); draw(); return; } // waypoint while moving
      if (ruler && ruler.active) { (ruler.wps = ruler.wps || []).push({ x: ruler.x2, y: ruler.y2 }); draw(); return; } // waypoint while measuring
      spaceDown = true; cv.style.cursor = 'grab'; return; }
    if (e.key.startsWith('Arrow') && (selected || selSet.size) && activeMap() && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const m = activeMap(), g = m.grid.size >= 4 ? m.grid.size : 10;
      const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      for (const id of new Set([...selSet, selected].filter(Boolean))) { const t = m.tokens[id]; if (t && canMoveToken(t)) request({ type: 'token.update', mapId: m.id, id, patch: { x: t.x + dx * g, y: t.y + dy * g } }); } return; }
    if ((e.key === '+' || e.key === '=') && !e.ctrlKey && !e.metaKey) { zoomBy(1.2); return; } if (e.key === '-' && !e.ctrlKey && !e.metaKey) { zoomBy(1 / 1.2); return; }
  });

  // token context menu
  function closeCtx() { const c = $('#ctx'); if (c) c.remove(); }
  function openCtx(t, x, y) {
    closeCtx();
    const m = activeMap(); const upd = patch => request({ type: 'token.update', mapId: m.id, id: t.id, patch });
    const items = [];
    const mine = myTokenOnMap();
    if (!mine || mine.id !== t.id) { items.push([targetId === t.id ? '🎯 Clear target' : '🎯 Target', () => setTarget(targetId === t.id ? null : t)]); if (mine) items.push(['🎯 Attack this…', () => { setTarget(t); openAttack(); }]); }
    if (t.sheetId && S.sheets[t.sheetId]) { items.push(['Open character sheet', () => openSheetModal(t.sheetId)]); if (canEditSheet(S.sheets[t.sheetId])) items.push(['❤ Damage / heal…', () => openHpDialog(t.sheetId)]); }
    if (canMoveToken(t) && N.combatOn(S) && t.sheetId) items.push(['🏃 Dash (double movement)', () => request({ type: 'dash', mapId: m.id, id: t.id })]);
    if (canMoveToken(t)) {
      items.push(['Rename…', () => askText('Token name', t.name, n => upd({ name: n }))]);
      items.push(['Size… (now ' + t.size + ')', () => openTokenSize(t)]);
      items.push(['✨ Add effect… (Bless, Hunter\'s Mark…)', () => openEffectDialog(m, [t.id])]);
      for (const ef of (t.effects || [])) items.push(['✕ End ' + ef.name + (ef.rounds ? ' (' + ef.left + ' left)' : ''), () => request({ type: 'effect.remove', mapId: m.id, id: t.id, effectId: ef.id })]);
      items.push([(t.aura ? '🌟 Aura (' + t.aura.r + ' ft)…' : '🌟 Aura…'), () => openAuraDialog(m, t)]);
      items.push([(t.elev ? '🪽 Height (' + t.elev + ' ft)…' : '🪽 Height / flying…'), () => openHeightDialog(m, t)]);
      if (t.sheetId && S.sheets[t.sheetId]) items.push(['🏃 Speed & movement… (' + ({ walk: 'walking', fly: 'flying', swim: 'swimming', climb: 'climbing', burrow: 'burrowing' })[t.move || 'walk'] + ' ' + N.tokenSpeed(S, t) + ' ft)', () => openSpeed(t.sheetId, { mapId: m.id, id: t.id })]);
      items.push(['Bigger', () => upd({ size: Math.min(10, t.size + (t.size < 1 ? 0.25 : 1)) })]);
      items.push(['Smaller', () => upd({ size: Math.max(0.25, t.size - (t.size <= 1 ? 0.25 : 1)) })]);
      items.push(['↻ Turn / flip…', () => openTurn(t)]);
      items.push(['🎭 Faces / transform…' + (t.faces && t.faces.length ? ' (' + (t.face ? t.faces[t.face - 1].name : 'normal') + ')' : ''), () => openFaces(t)]);
      items.push(['🏷 Conditions…' + (t.conds && t.conds.length ? ' (' + t.conds.length + ')' : ''), () => openConditions(t)]);
      items.push(['Change picture…', () => pickImage(256, url => upd({ img: url }))]);
      items.push(['🪙 Make a token picture…', () => openTokenMaker(url => upd({ img: url }), { src: t.img || '', name: t.name })]);
      items.push(['Change colour…', () => { const i = el('input', { type: 'color', value: t.color }); i.onchange = () => upd({ color: i.value }); i.click(); }]);
    }
    if (isGM()) {
      items.push([t.hidden ? 'Show to players' : 'Hide from players', () => upd({ hidden: !t.hidden })]);
      for (const [k, l] of LAYER_INFO) if ((t.layer || 'tokens') !== k) items.push(['Move to ' + l.replace(/^\S+ /, '') + ' layer', () => { upd({ layer: k }); toast((t.name || 'Token') + ' moved to the ' + l.replace(/^\S+ /, '') + ' layer'); }]);
      items.push(['Link to a character…', () => linkTokenDialog(t)]);
    }
    if (canMoveToken(t)) items.push(['💡 Light & vision…' + (t.light ? ' (' + t.light.bright + '/' + t.light.dim + ' ft)' : ''), () => openLightDialog(t)]);
    if (isGM() && t.ownerId && S.players[t.ownerId] && t.ownerId !== me.id) items.push(['🗺 Send ' + playerName(t.ownerId) + ' to another map…', () => { const mm = modal('Send ' + playerName(t.ownerId) + ' to…'); mm.append(...Object.values(S.maps).map(mp => el('button', { class: 'grow', style: 'display:block;width:100%;margin:4px 0', text: mp.name + (mp.id === S.activeMapId ? ' (main map)' : ''), onclick: () => { request({ type: 'player.map', pid: t.ownerId, mapId: mp.id === S.activeMapId ? null : mp.id }); closeModal(); toast(playerName(t.ownerId) + ' sent to ' + mp.name + '. Place their character there.'); } }))); }]);
    if (canMoveToken(t) || isGM()) items.push(['📦 Save token to my library', () => vaultSaveToken(t)]);
    if (t.sheetId && S.sheets[t.sheetId] && canEditSheet(S.sheets[t.sheetId])) items.push(['📦 Save character to my library', () => vaultSaveSheet(S.sheets[t.sheetId])]);
    if (canMoveToken(t)) items.push(['Delete token', () => request({ type: 'token.delete', mapId: m.id, id: t.id })]);
    if (!items.length) return;
    const box = el('div', { id: 'ctx', style: 'left:' + Math.min(x, innerWidth - 190) + 'px;top:' + Math.min(y, innerHeight - items.length * 34 - 10) + 'px' });
    for (const [label, fn] of items) box.appendChild(el('button', { text: label, onclick: () => { closeCtx(); fn(); } }));
    document.body.appendChild(box);
  }
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#ctx') && e.target !== cv) closeCtx(); });
  function linkTokenDialog(t) {
    const m = modal('Link token to a character');
    const sel = el('select', { class: 'grow' }, el('option', { value: '', text: '— none —' }), ...Object.values(S.sheets).map(s => el('option', { value: s.id, text: s.name + (s.ownerId ? ' (' + playerName(s.ownerId) + ')' : ' (NPC)'), selected: s.id === t.sheetId })));
    m.append(el('p', { class: 'dim', text: "A linked token shows the character's picture and damage, and the character's owner can move it." }), el('div', { class: 'row' }, sel,
      el('button', { class: 'primary', text: 'Save', onclick: () => { request({ type: 'token.update', mapId: activeMap().id, id: t.id, patch: { sheetId: sel.value || null } }); closeModal(); } })));
  }

  // ================= IMAGES =================
  function pickImage(maxDim, cb) {
    const inp = el('input', { type: 'file', accept: 'image/*' });
    inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const r = await loadImage(f, maxDim); cb(r.url, r.w, r.h, f.name); } catch (e) { toast('Could not read that image', true); } };
    inp.click();
  }
  function loadImage(file, maxDim) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const im = new Image();
      im.onload = () => {
        let w = im.naturalWidth, h = im.naturalHeight; const k = Math.min(1, maxDim / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(url);
        let out = c.toDataURL('image/webp', maxDim <= 512 ? 0.9 : 0.82);
        if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', 0.85);
        res({ url: out, w, h });
      };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
      im.src = url;
    });
  }

  // ================= MAPS PANE (DM) =================
  function renderMaps() {
    const box = $('#mapsPane'); box.textContent = ''; if (!isGM()) return;
    const q = LS.get('tf-map-quality', 4096);
    box.append(el('div', { class: 'row' },
      el('button', { class: 'primary grow', text: '⬆ Upload map image', onclick: () => pickImage(q, (url, w, h, name) => openMapSetup({ name: name.replace(/\.[^.]+$/, ''), img: url, w, h })) }),
      el('button', { class: 'grow', text: '+ Blank map', onclick: () => openMapSetup({ name: 'Blank map' }) })),
      el('label', { class: 'row', style: 'font-size:.78rem' }, el('span', { class: 'grow', text: 'Upload quality (longest side)' }),
        el('select', { onchange: e => LS.set('tf-map-quality', Number(e.target.value)) }, ...[[2048, '2048 px (fast)'], [4096, '4096 px (sharp)'], [8192, '8192 px (very sharp, big)'], [16000, 'Original (up to 16000 px)']].map(([v, l]) => el('option', { value: v, text: l, selected: q === v })))));
    const maps = Object.values(S.maps);
    if (maps.length) box.append(el('div', { class: 'section-h', text: 'MAPS · ⭐ LIVE = THE MAIN MAP PLAYERS SEE' }));
    for (const m of maps) {
      const act = m.id === S.activeMapId;
      box.append(el('div', { class: 'item' + (act ? ' active' : '') },
        el('div', { class: 'grow' }, el('div', { text: m.name + (activeMap() && activeMap().id === m.id ? '  👁' : ''), style: 'font-weight:700' }), el('div', { class: 'dim', style: 'font-size:13px', text: Object.keys(m.tokens).length + ' tokens' + (m.fog && m.fog.mode !== 'off' ? ' · ' + (m.fog.mode === 'vision' ? '🔦 vision' : '🌫 fog') : '') + (Object.entries(S.playerMaps || {}).filter(([, id]) => id === m.id).length ? ' · ' + Object.entries(S.playerMaps).filter(([, id]) => id === m.id).map(([pid]) => playerName(pid)).join(', ') + ' here' : '') })),
        activeMap() && activeMap().id === m.id ? null : el('button', { class: 'small ghost', text: 'View', title: 'Look at this map yourself (players don\'t move)', onclick: () => { gmView = m.id; fitView(false); renderMaps(); toolPanel(); } }),
        act ? el('span', { class: 'badge b-ok', text: '⭐ LIVE' }) : el('button', { class: 'small', text: 'Show to players', title: 'Make this the main map for everyone who isn\'t on their own map', onclick: () => { gmView = m.id; request({ type: 'map.activate', id: m.id }); } }),
        el('button', { class: 'small ghost danger', text: '✕', title: 'Delete map', onclick: () => askConfirm('Delete map "' + m.name + '"?', 'Its tokens are deleted too.', 'Delete', () => request({ type: 'map.delete', id: m.id })) })));
    }
    const m = activeMap(); if (!m) return;
    const up = patch => request({ type: 'map.update', id: m.id, patch });
    const num = (label, val, min, max, fn) => el('label', { class: 'row' }, el('span', { class: 'grow', text: label }), el('input', { type: 'number', value: val, min, max, onchange: e => fn(Number(e.target.value)) }));
    const g = m.grid, cols = m.w / g.size, rows = m.h / g.size;
    const r1 = n => Math.round(n * 100) / 100;
    box.append(el('div', { class: 'section-h', text: 'THE MAP YOU ARE VIEWING' }),
      el('div', { class: 'mapcard' }, el('div', { class: 'mapthumb', style: m.img ? 'background-image:url("' + m.img.replace(/"/g, '%22') + '")' : 'background:' + (m.bg || '#222') }),
        el('div', { class: 'grow' }, el('div', { style: 'font-weight:700', text: m.name }),
          el('div', { class: 'dim', style: 'font-size:13px', text: r1(cols) + ' × ' + r1(rows) + ' squares · 1 square = ' + (N.sqFt(m) === 5280 ? '1 mile' : N.sqFt(m) + ' ft') + ' · grid ' + (g.show ? 'on' : 'off') }))),
      el('button', { class: 'primary', style: 'width:100%', text: '⚙ Set up size & grid…', title: 'Name, how big the squares are, find the squares on the picture, feet per square', onclick: () => openMapSetup({ map: m }) }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: g.show, onchange: e => up({ grid: { show: e.target.checked } }) }), 'Show grid'),
        el('div', { class: 'grow' }), el('button', { class: 'small ghost', text: '🖼 Change picture…', onclick: () => pickImage(LS.get('tf-map-quality', 4096), url => up({ img: url })) })));
    box.append(el('details', { class: 'ms-adv' }, el('summary', { text: 'More map settings (pixels, grid colour, shift)' }),
      el('label', { class: 'row' }, el('span', { text: 'Name' }), el('input', { class: 'grow', value: m.name, onchange: e => up({ name: e.target.value }) })),
      el('div', { class: 'pagebox' },
        el('div', { class: 'row', style: 'justify-content:space-between' }, el('b', { text: 'Page size' }), el('span', { class: 'dim mono', style: 'font-size:.8rem', text: Math.round(m.w) + ' × ' + Math.round(m.h) + ' px' })),
        el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Squares' }),
          el('input', { type: 'number', value: r1(cols), min: 1, max: 500, step: 'any', title: 'Width in squares', onchange: e => up({ w: Math.max(1, Number(e.target.value)) * g.size }) }), el('span', { text: '×' }),
          el('input', { type: 'number', value: r1(rows), min: 1, max: 500, step: 'any', title: 'Height in squares', onchange: e => up({ h: Math.max(1, Number(e.target.value)) * g.size }) })),
        el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Pixels' }),
          el('input', { type: 'number', value: Math.round(m.w), min: 50, max: 20000, title: 'Width in pixels', onchange: e => up({ w: Number(e.target.value) }) }), el('span', { text: '×' }),
          el('input', { type: 'number', value: Math.round(m.h), min: 50, max: 20000, title: 'Height in pixels', onchange: e => up({ h: Number(e.target.value) }) })),
        el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Cell width (px per square)' }), el('input', { type: 'number', value: r1(g.size), min: 8, max: 1000, step: 'any', onchange: e => setCell(m, Number(e.target.value)) })),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...[35, 50, 70, 100, 140, 200].map(v => el('button', { class: 'small' + (Math.round(g.size) === v ? ' primary' : ' ghost'), text: v + (v === 70 ? ' (Roll20)' : ''), onclick: () => setCell(m, v) }))),
        el('input', { type: 'range', min: 8, max: 400, value: Math.min(400, g.size), style: 'width:100%', title: 'Cell width', oninput: e => { e.target.title = e.target.value + ' px'; }, onchange: e => setCell(m, Number(e.target.value)) }),
        el('label', { class: 'row', style: 'font-size:.78rem' }, el('span', { class: 'grow', text: 'When the cell width changes' }),
          el('select', { onchange: e => LS.set('tf-cell-keep', e.target.value) }, el('option', { value: 'squares', text: 'keep the squares (map grows or shrinks)', selected: LS.get('tf-cell-keep', 'squares') === 'squares' }), el('option', { value: 'pixels', text: 'keep the pixels (more or fewer squares)', selected: LS.get('tf-cell-keep', 'squares') === 'pixels' }))),
        el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Scale: 1 square =' }), el('input', { type: 'number', value: N.sqFt(m), min: 1, max: 1000, onchange: e => up({ grid: { ft: Number(e.target.value) } }) }), el('span', { text: 'ft' })),
        m.img ? el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('button', { class: 'small pink', text: '📐 Line up with the picture\'s grid…', title: 'For map pictures that already have a grid drawn on them', onclick: () => openMapSetup({ map: m, align: true }) }),
          el('button', { class: 'small ghost', text: 'Picture\'s own size', title: 'Set the page to the picture\'s pixel size', onclick: () => { const im = new Image(); im.onload = () => syncMap(m, { w: im.naturalWidth, h: im.naturalHeight }); im.src = m.img; } })) : null),
      num('Grid shift left/right (px)', g.ox, -1000, 1000, v => up({ grid: { ox: v } })),
      num('Grid shift up/down (px)', g.oy, -1000, 1000, v => up({ grid: { oy: v } })),
      el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: g.show, onchange: e => up({ grid: { show: e.target.checked } }) }), 'Show grid',
        el('input', { type: 'color', value: g.color || TH.p, title: 'Grid colour', onchange: e => up({ grid: { color: e.target.value } }), style: 'width:40px;height:26px;padding:0;margin-left:auto' }),
        el('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: g.alpha, onchange: e => up({ grid: { alpha: Number(e.target.value) } }), title: 'Grid opacity' })),
      el('label', { class: 'row' }, el('span', { class: 'grow', text: 'Background colour' }), el('input', { type: 'color', value: m.bg || '#0b0f1a', onchange: e => up({ bg: e.target.value }), style: 'width:40px;height:26px;padding:0' }))));
    box.append(el('div', { class: 'section-h', text: 'PLAYERS & FOG' }), playersOnMapsBox(), fogSetupBox(m));
    box.append(el('div', { class: 'section-h', text: 'ADD A TOKEN (NPC, ENEMY, OBJECT)' }));
    const tn = el('input', { class: 'grow', placeholder: 'Name, e.g. Goblin #1' });
    const tc = el('input', { type: 'color', value: '#b33a3a', style: 'width:40px;height:32px;padding:0' });
    let timg = '';
    const prev = el('div', { class: 'avatar', style: 'width:40px;height:40px;flex:none', title: 'Token picture' });
    const setT = u => { timg = u; prev.style.backgroundImage = u ? 'url("' + u.replace(/"/g, '%22') + '")' : ''; };
    const pic = el('button', { class: 'small pink', text: '🪙 Token maker…', onclick: () => openTokenMaker(setT, { name: tn.value.trim(), saveLabel: '✓ Use this picture' }) });
    const plain = el('button', { class: 'small ghost', text: 'Plain picture…', onclick: () => pickImage(256, setT) });
    const hid = el('input', { type: 'checkbox' });
    const cnt = el('input', { type: 'number', value: 1, min: 1, max: 20, style: 'width:54px', title: 'How many to place. More than one get numbers: Goblin 1, Goblin 2…' });
    box.append(el('div', { class: 'row' }, prev, tn, tc), el('div', { class: 'row', style: 'flex-wrap:wrap' }, pic, plain, el('label', { class: 'row' }, hid, 'hidden'), el('div', { class: 'grow' }), el('span', { class: 'dim', text: '×' }), cnt,
      el('button', { class: 'primary', text: 'Place', onclick: () => { const n = Math.max(1, Math.min(20, Number(cnt.value) || 1)); const base = tn.value.trim() || 'NPC';
        for (let i = 1; i <= n; i++) placeToken({ name: n > 1 ? base + ' ' + i : base, color: tc.value, img: timg, hidden: hid.checked });
        tn.value = ''; setT(''); cnt.value = 1; } })));
    box.append(el('p', { class: 'dim', style: 'font-size:14px', text: 'Tips: drag tokens to move them (they snap to the 5-foot grid). Right-click a token for options, double-click to open its sheet. Hidden tokens are only visible to you. Drag empty space to pan, scroll to zoom. For monsters with stats, use Sheets → Monster library.' }));
  }
  // change the cell width: either keep the number of squares (the map and its tokens scale) or keep the map's pixel size
  function setCell(m, size) {
    size = Math.max(8, Math.min(1000, Number(size) || 70)); const k = size / m.grid.size; if (!isFinite(k) || k === 1) return;
    if (LS.get('tf-cell-keep', 'squares') === 'squares') request({ type: 'map.update', id: m.id, patch: { w: m.w * k, h: m.h * k, grid: { size }, scaleTokens: k } });
    else request({ type: 'map.update', id: m.id, patch: { grid: { size } } });
    if (views[m.id]) delete views[m.id]; setTimeout(() => fitView(true), 60);
  }
  // send a locally previewed change (slider) or a new page size, scaling tokens with the map
  function syncMap(m, size) {
    const cur = S.maps[m.id]; if (!cur) return;
    if (size) { const k = size.w / cur.w; request({ type: 'map.update', id: m.id, patch: { w: size.w, h: size.h, grid: { size: cur.grid.size * k }, scaleTokens: k } }); }
    else request({ type: 'map.update', id: m.id, patch: { w: m.w, h: m.h, grid: { size: m.grid.size } } });
    if (views[m.id]) delete views[m.id]; setTimeout(() => fitView(true), 60);
  }
  // ================= MAP SETUP (one window: picture, grid, size) =================
  // Find the squares drawn on a map picture. Returns { cell, ox, oy, score } in the picture's own pixels, or null.
  function detectGrid(im) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || !ih) return null;
    const A = Math.min(1400, iw), sc = A / iw, B = Math.max(2, Math.round(ih * sc));
    const c = document.createElement('canvas'); c.width = A; c.height = B; const g = c.getContext('2d', { willReadFrequently: true });
    let d; try { g.drawImage(im, 0, 0, A, B); d = g.getImageData(0, 0, A, B).data; } catch (e) { return null; }
    const gray = new Float32Array(A * B); for (let i = 0; i < A * B; i++) gray[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    const colP = new Float64Array(A), rowP = new Float64Array(B);
    for (let y = 0; y < B - 1; y++) for (let x = 0; x < A - 1; x++) { const i = y * A + x, v = gray[i]; colP[x] += Math.abs(gray[i + 1] - v); rowP[y] += Math.abs(gray[i + A] - v); }
    const detrend = p => { const n = p.length, w = 15, out = new Float64Array(n); let acc = 0; const pre = new Float64Array(n + 1); for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + p[i];
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); out[i] = Math.max(0, p[i] - (pre[b] - pre[a]) / (b - a)); }
      // soften the line spikes a little so squares that aren't a whole number of pixels still line up
      let sm = out; for (let pass = 0; pass < 2; pass++) { const t = new Float64Array(n); for (let i = 0; i < n; i++) { let v = 0, c = 0; for (let j = i - 2; j <= i + 2; j++) if (j >= 0 && j < n) { v += sm[j]; c++; } t[i] = v / c; } sm = t; }
      let mean = 0; for (let i = 0; i < n; i++) mean += sm[i]; mean /= n; for (let i = 0; i < n; i++) { sm[i] -= mean; acc += sm[i] * sm[i]; } return acc ? sm : null; };
    const period = p => {
      const n = p.length, maxL = Math.floor(n / 3); if (maxL < 10) return null; const ac = new Float64Array(maxL + 2);
      let e0 = 0; for (let i = 0; i < n; i++) e0 += p[i] * p[i]; if (!e0) return null;
      for (let L = 6; L <= maxL + 1; L++) { let s = 0; for (let i = 0; i + L < n; i++) s += p[i] * p[i + L]; ac[L] = s / (n - L) / (e0 / n); }
      let best = 0; for (let L = 8; L <= maxL; L++) if (ac[L] > ac[L - 1] && ac[L] >= ac[L + 1] && (!best || ac[L] > ac[best])) best = L;
      if (!best || ac[best] < 0.08) return null;
      for (const div of [4, 3, 2]) { const q = Math.round(best / div); if (q >= 8) { let lb = q; for (let j = q - 2; j <= q + 2; j++) if (j >= 6 && ac[j] > ac[lb]) lb = j; if (ac[lb] > ac[best] * 0.6) { best = lb; break; } } }
      // refine using the farthest strong repeat (k × period) for sub-pixel accuracy
      let per = best; const a = ac[best - 1], b = ac[best], cc = ac[best + 1]; const den = a - 2 * b + cc; if (den < 0) per = best + 0.5 * (a - cc) / den;
      for (let k = Math.floor(maxL / best); k >= 2; k--) { const L0 = Math.round(per * k); let lb = L0; for (let j = L0 - 2; j <= L0 + 2; j++) if (j > 6 && j <= maxL && ac[j] > ac[lb]) lb = j; if (lb > 6 && lb < maxL && ac[lb] > ac[best] * 0.5) { const a2 = ac[lb - 1], b2 = ac[lb], c2 = ac[lb + 1], dn = a2 - 2 * b2 + c2; per = (lb + (dn < 0 ? 0.5 * (a2 - c2) / dn : 0)) / k; break; } }
      // where the lines fall
      let bo = 0, bs = -Infinity; for (let o = 0; o < per; o += 0.5) { let s = 0; for (let x = o; x < n; x += per) s += p[Math.round(x)] || 0; if (s > bs) { bs = s; bo = o; } }
      return { per, off: bo, score: ac[best] };
    };
    const cp = detrend(colP), rp = detrend(rowP); const px = cp && period(cp), py = rp && period(rp);
    let cell, ox = 0, oy = 0, score;
    if (px && py && Math.abs(px.per - py.per) / px.per < 0.05) { cell = (px.per + py.per) / 2; score = Math.min(px.score, py.score); ox = px.off; oy = py.off; }
    else { const one = [px, py].filter(Boolean).sort((a, b) => b.score - a.score)[0]; if (!one) return null; cell = one.per; score = one.score * 0.6; ox = px ? px.off % cell : 0; oy = py ? py.off % cell : 0; }
    return { cell: cell / sc, ox: ox / sc, oy: oy / sc, score };
  }
  let wantNewMapView = null;
  function openPageSize(o) { openMapSetup(o); }
  // o: { img, w, h, name } for a new map from a picture · { name } for a blank map · { map } to change an existing map
  function openMapSetup(o) {
    const edit = o.map || null;
    const md = modal(edit ? '🗺 Set up "' + edit.name + '"' : o.img ? '🗺 New map' : '🗺 New blank map', true);
    const hasImg = !!(edit ? edit.img : o.img);
    // everything here is in "base" units: the map's current pixels (edit) or the picture's pixels (new)
    const st = edit ? { w: edit.w, h: edit.h, cell: edit.grid.size, ox: edit.grid.ox || 0, oy: edit.grid.oy || 0, ft: N.sqFt(edit), show: edit.grid.show !== false, bg: edit.bg || '#1b1610', hasGrid: null }
      : o.img ? { w: o.w, h: o.h, cell: Math.max(20, o.w / 25), ox: 0, oy: 0, ft: 5, show: true, bg: '#1b1610', hasGrid: null }
      : { w: 25 * 70, h: 20 * 70, cell: 70, ox: 0, oy: 0, ft: 5, show: true, bg: '#2b2418', hasGrid: false };
    { const dft = LS.get('tf-map-defaults', null) || {}; const gsrc = edit ? edit.grid : dft;
      st.unit = N.gridUnit({ grid: gsrc }); st.diag = N.diagRule({ grid: gsrc }); st.type = N.gridKind({ grid: gsrc }); st.color = gsrc.color || ''; st.alpha = gsrc.alpha !== undefined ? gsrc.alpha : 0.25; if (!edit && dft.ft) st.ft = dft.ft; }
    let a3 = null; // Roll20-style line-up: anchor corner, then a 3×3 box
    let im = null; let px = edit ? Math.round(edit.grid.size) : 0; // pixels per square wanted on the table (advanced)
    const P = { W: 660, H: 470 }; const cv = el('canvas', { class: 'ms-canvas' }); const g = cv.getContext('2d');
    let vw = null, mode = 'look', box = null, dragG = null, panS = null;
    const fitV = () => { const z = Math.min(P.W / st.w, P.H / st.h) * 0.94; vw = { z, x: (P.W - st.w * z) / 2, y: (P.H - st.h * z) / 2 }; };
    const sizeCanvas = () => { const r = cv.getBoundingClientRect(); const w = Math.max(200, Math.round(r.width || 660)); const h = Math.round(w * 0.71); if (w !== P.W || !cv.width) { P.W = w; P.H = h; const D = window.devicePixelRatio || 1; cv.width = w * D; cv.height = h * D; fitV(); } };
    const draw = () => {
      if (!vw) fitV(); const D = window.devicePixelRatio || 1; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, P.W, P.H);
      g.fillStyle = '#0006'; g.fillRect(0, 0, P.W, P.H);
      g.save(); g.translate(vw.x, vw.y); g.scale(vw.z, vw.z);
      g.fillStyle = st.bg; g.fillRect(0, 0, st.w, st.h); if (im) g.drawImage(im, 0, 0, st.w, st.h);
      const cell = st.cell; if (cell * vw.z >= 3 && (st.show || mode !== 'look' || st.hasGrid)) {
        g.beginPath(); if (st.type === 'hex') hexPath(g, { w: st.w, h: st.h, grid: { size: cell, ox: st.ox, oy: st.oy } }); else { for (let x = ((st.ox % cell) + cell) % cell; x <= st.w + 0.01; x += cell) { g.moveTo(x, 0); g.lineTo(x, st.h); } for (let y = ((st.oy % cell) + cell) % cell; y <= st.h + 0.01; y += cell) { g.moveTo(0, y); g.lineTo(st.w, y); } }
        g.lineWidth = 1.5 / vw.z; if (st.hasGrid) g.strokeStyle = 'rgba(255,40,140,.85)'; else { g.strokeStyle = st.color || '#ffffff'; g.globalAlpha = Math.max(0.2, Math.min(1, st.alpha * 2)); } g.stroke(); g.globalAlpha = 1;
      }
      if (mode === 'align3' && a3) { // anchor crosshair and the 3×3 sample grid
        const c = a3.cell || cell; g.lineWidth = 2 / vw.z; g.strokeStyle = '#ffd23f'; g.fillStyle = 'rgba(255,210,63,.12)'; g.fillRect(a3.x, a3.y, c * 3, c * 3);
        g.beginPath(); for (let i = 0; i <= 3; i++) { g.moveTo(a3.x + i * c, a3.y); g.lineTo(a3.x + i * c, a3.y + 3 * c); g.moveTo(a3.x, a3.y + i * c); g.lineTo(a3.x + 3 * c, a3.y + i * c); } g.stroke();
        g.strokeStyle = '#ff5c5c'; g.beginPath(); const k = 12 / vw.z; g.moveTo(a3.x - k, a3.y); g.lineTo(a3.x + k, a3.y); g.moveTo(a3.x, a3.y - k); g.lineTo(a3.x, a3.y + k); g.stroke(); g.beginPath(); g.arc(a3.x, a3.y, k / 2, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#ffd23f'; g.fillRect(a3.x + 3 * c - 5 / vw.z, a3.y + 3 * c - 5 / vw.z, 10 / vw.z, 10 / vw.z);
      }
      g.lineWidth = 2 / vw.z; g.strokeStyle = TH.p; g.strokeRect(0, 0, st.w, st.h);
      if (box) { g.lineWidth = 2 / vw.z; g.strokeStyle = '#ffe066'; g.setLineDash([6 / vw.z, 4 / vw.z]); g.strokeRect(Math.min(box.x0, box.x1), Math.min(box.y0, box.y1), Math.abs(box.x1 - box.x0), Math.abs(box.y1 - box.y0)); g.setLineDash([]); }
      g.restore();
      g.fillStyle = '#000a'; g.fillRect(0, P.H - 24, P.W, 24); g.fillStyle = '#fff'; g.font = '13px ' + mapFont(); g.textAlign = 'left';
      g.fillText(({ look: 'Scroll to zoom · drag to look around', box: 'Drag a box over exactly ONE square on the picture', move: 'Drag to slide the grid until it sits on the picture\'s lines', align3: a3 ? 'Drag the yellow corner until the box covers exactly 3 squares each way' : 'Click one corner where the picture\'s grid lines cross' })[mode], 8, P.H - 8);
      const fake = { grid: { size: 1, ft: st.ft, diag: st.diag, type: st.type, unit: st.unit, ox: 0, oy: 0 } }; const steps = N.gridSteps(fake, 0, 0, 3, 3);
      const lbl = st.type === 'hex' ? 'Hexes · ' + st.ft + ' ' + st.unit + ' each' : '3 squares diagonally = ' + steps * st.ft + ' ' + st.unit + ' (' + ({ '5e': '5e rule', alt: '5-10-5', true: 'true distance' })[st.diag] + ')';
      const lw = g.measureText(lbl).width + 16; g.fillStyle = '#000b'; g.fillRect(P.W - lw - 6, 6, lw, 22); g.textAlign = 'right'; g.fillStyle = '#ffd23f'; g.fillText(lbl, P.W - 14, 22); g.textAlign = 'left';
    };
    const toMap = e => { const r = cv.getBoundingClientRect(); const sx = (e.clientX - r.left) * P.W / r.width, sy = (e.clientY - r.top) * P.H / r.height; return { sx, sy, x: (sx - vw.x) / vw.z, y: (sy - vw.y) / vw.z }; };
    cv.addEventListener('pointerdown', e => { const p = toMap(e); try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      if (mode === 'align3') { if (!a3 || Math.hypot(p.x - (a3.x + 3 * (a3.cell || st.cell)), p.y - (a3.y + 3 * (a3.cell || st.cell))) > 14 / vw.z && !a3.dragging) { a3 = { x: p.x, y: p.y, cell: null, dragging: true }; } else a3.dragging = true; draw(); return; }
      if (mode === 'box') box = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; else if (mode === 'move') dragG = { x: p.x, y: p.y, ox: st.ox, oy: st.oy }; else panS = { sx: p.sx, sy: p.sy, x: vw.x, y: vw.y }; });
    cv.addEventListener('pointermove', e => { const p = toMap(e);
      if (a3 && a3.dragging && mode === 'align3') { const dx = p.x - a3.x, dy = p.y - a3.y; const c = Math.max(Math.abs(dx), Math.abs(dy)) / 3; if (c >= 2) { a3.cell = c; st.cell = c; st.ox = a3.x; st.oy = a3.y; st.hasGrid = true; refresh(); } else draw(); return; }
      if (box) { box.x1 = p.x; box.y1 = p.y; draw(); } else if (dragG) { st.ox = dragG.ox + (p.x - dragG.x); st.oy = dragG.oy + (p.y - dragG.y); draw(); } else if (panS) { vw.x = panS.x + p.sx - panS.sx; vw.y = panS.y + p.sy - panS.sy; draw(); } });
    cv.addEventListener('pointerup', () => {
      if (a3 && a3.dragging) { a3.dragging = false; if (a3.cell) { status.textContent = '✓ ' + r2(a3.cell) + ' px per square (' + r2(st.w / a3.cell) + ' across). Drag the yellow corner again to adjust, or Save.'; } refresh(); return; }
      if (box) { const bw = Math.abs(box.x1 - box.x0), bh = Math.abs(box.y1 - box.y0); const b = box; box = null;
        if (bw < 4 && bh < 4) { draw(); return toast('Drag a box around one square', true); }
        const cell = bw && bh ? (Math.abs(bw - bh) / Math.max(bw, bh) < 0.25 ? (bw + bh) / 2 : Math.max(bw, bh)) : Math.max(bw, bh);
        st.cell = cell; st.ox = Math.min(b.x0, b.x1); st.oy = Math.min(b.y0, b.y1); st.hasGrid = true; setMode('move'); refresh(); toast('Got it: ' + Math.round(cell * 10) / 10 + ' px per square. Slide the grid if it is a little off, or use the fine-tune buttons.'); }
      dragG = null; panS = null; refresh();
    });
    cv.addEventListener('wheel', e => { e.preventDefault(); const p = toMap(e); const f = e.deltaY < 0 ? 1.15 : 1 / 1.15; vw.z *= f; vw.x = p.sx - (p.sx - vw.x) * f; vw.y = p.sy - (p.sy - vw.y) * f; draw(); }, { passive: false });
    const MODES = ['look', 'box', 'move', 'align3'];
    const modeBtns = [['look', '✋ Look around'], ['box', '▢ Mark one square'], ['move', '✥ Slide the grid'], ['align3', '⌖ Line up: corner + 3×3']].map(([k, l]) => el('button', { class: 'small', text: l, onclick: () => setMode(k) }));
    function setMode(k) { mode = k; if (k === 'align3') { a3 = null; st.hasGrid = true; } modeBtns.forEach((b, i) => b.classList.toggle('primary', MODES[i] === k)); cv.style.cursor = k === 'look' ? 'grab' : k === 'box' || k === 'align3' ? 'crosshair' : 'move'; draw(); }
    // ---- the right-hand side ----
    const name = el('input', { class: 'grow', value: edit ? edit.name : (o.name || 'Map') });
    const across = el('input', { type: 'number', min: 1, max: 500, step: 'any', title: 'How many squares wide the map is' });
    const down = el('input', { type: 'number', min: 1, max: 500, step: 'any', title: 'How many squares tall' });
    const info = el('div', { class: 'ms-info' });
    const ftSel = el('select', null, ...[[5, '5 ft (normal)'], [10, '10 ft'], [1, '1 ft'], [30, '30 ft'], [5280, '1 mile (travel map)'], [0, 'Other…']].map(([v, l]) => el('option', { value: v, text: l })));
    const ftOther = el('input', { type: 'number', min: 1, max: 1000, style: 'width:70px', class: 'hidden' });
    const showG = el('input', { type: 'checkbox' });
    const bgI = el('input', { type: 'color', style: 'width:40px;height:26px;padding:0' });
    const pxI = el('input', { type: 'number', min: 20, max: 400, style: 'width:80px', title: 'How many pixels each square is on the table. Bigger = sharper tokens, more zooming out.' });
    const live = el('input', { type: 'checkbox', checked: !edit });
    // ---- measuring rules: unit, diagonals, squares or hexes, grid look, defaults ----
    const seg = (opts, get, set) => { const w = el('div', { class: 'seg' }); const paint = () => [...w.children].forEach((b, i) => b.classList.toggle('on', opts[i][0] === get())); opts.forEach(([v, l, t]) => w.append(el('button', { type: 'button', text: l, title: t || '', onclick: () => { set(v); paint(); refresh(); } }))); paint(); return w; };
    const unitSel = el('select', { title: 'What one square measures in' }, ...['ft', 'm', 'mi', 'km', 'other'].map(u => el('option', { value: u, text: { ft: 'feet', m: 'metres', mi: 'miles', km: 'km', other: 'other…' }[u] })));
    const unitOther = el('input', { class: 'hidden', maxlength: 8, style: 'width:70px', placeholder: 'e.g. hex' });
    unitSel.value = ['ft', 'm', 'mi', 'km'].includes(st.unit) ? st.unit : 'other'; if (unitSel.value === 'other') { unitOther.value = st.unit; unitOther.classList.remove('hidden'); }
    unitSel.onchange = () => { unitOther.classList.toggle('hidden', unitSel.value !== 'other'); st.unit = unitSel.value === 'other' ? (unitOther.value.trim() || 'sq') : unitSel.value; refresh(); };
    unitOther.oninput = () => { st.unit = unitOther.value.trim() || 'sq'; refresh(); };
    const colI = el('input', { type: 'color', value: st.color || '#ffffff', title: 'Grid colour', style: 'width:40px;height:26px;padding:0', oninput: e => { st.color = e.target.value; draw(); } });
    const alphaI = el('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: st.alpha, title: 'Grid strength', class: 'grow', oninput: e => { st.alpha = Number(e.target.value); draw(); } });
    const asDefault = el('input', { type: 'checkbox' });
    const rulesStep = el('div', { class: 'ms-step ms-rules' }, el('b', { text: 'Measuring' }),
      el('div', { class: 'row' }, el('label', { text: 'Units' }), unitSel, unitOther),
      el('div', { class: 'row' }, el('label', { text: 'Diagonals' }), seg([['5e', '5e', 'Every diagonal counts as one square (the 5e default)'], ['alt', '5-10-5', 'Every second diagonal counts double (optional rule)'], ['true', 'True', 'Real straight-line distance']], () => st.diag, v => { st.diag = v; })),
      el('div', { class: 'row' }, el('label', { text: 'Grid' }), seg([['square', 'Squares'], ['hex', 'Hexes ⬡']], () => st.type, v => { st.type = v; })),
      el('div', { class: 'row' }, el('label', { text: 'Look' }), colI, alphaI),
      el('label', { class: 'row', style: 'font-size:.85rem' }, asDefault, 'Use these as the default for new maps'));
    const r2 = n => Math.round(n * 100) / 100;
    function refresh() {
      const cols = st.w / st.cell, rows = st.h / st.cell;
      if (document.activeElement !== across) across.value = r2(cols); if (document.activeElement !== down) down.value = r2(rows);
      const ft = st.ft; info.textContent = r2(cols) + ' × ' + r2(rows) + ' squares' + (ft === 5280 ? ' · ' + r2(cols) + ' × ' + r2(rows) + ' miles' : ' · ' + Math.round(cols * ft) + ' × ' + Math.round(rows * ft) + ' ft') + ' · ' + r2(st.cell) + ' px per square in the picture';
      showG.checked = st.show; bgI.value = st.bg; if (document.activeElement !== pxI) pxI.value = px || Math.round(st.cell);
      gridQ.classList.toggle('hidden', !hasImg); yesBox.classList.toggle('hidden', st.hasGrid !== true); noBox.classList.toggle('hidden', st.hasGrid === true || (hasImg && st.hasGrid === null));
      qBtns[0].classList.toggle('primary', st.hasGrid === true); qBtns[1].classList.toggle('primary', st.hasGrid === false);
      draw();
    }
    across.oninput = () => { const n = Number(across.value); if (n > 0) { if (hasImg) { st.cell = st.w / n; } else { st.w = n * st.cell; fitV(); } refresh(); } };
    down.oninput = () => { const n = Number(down.value); if (n > 0) { if (hasImg) { st.cell = st.h / n; } else { st.h = n * st.cell; fitV(); } refresh(); } };
    ftSel.onchange = () => { const v = Number(ftSel.value); ftOther.classList.toggle('hidden', v !== 0); if (v) st.ft = v; else ftOther.focus(); refresh(); };
    ftOther.oninput = () => { const v = Number(ftOther.value); if (v > 0) { st.ft = v; refresh(); } };
    showG.onchange = () => { st.show = showG.checked; refresh(); }; bgI.oninput = () => { st.bg = bgI.value; draw(); };
    pxI.onchange = () => { px = Math.max(20, Math.min(400, Number(pxI.value) || 0)); refresh(); };
    { const k = [5, 10, 1, 30, 5280].includes(st.ft) ? st.ft : 0; ftSel.value = k; if (!k) { ftOther.value = st.ft; ftOther.classList.remove('hidden'); } }
    // "does the picture have a grid?"
    const qBtns = [el('button', { class: 'grow', text: '✓ Yes, it has squares', onclick: () => { st.hasGrid = true; st.show = false; refresh(); autoFind(true); } }),
      el('button', { class: 'grow', text: '✗ No, add squares for me', onclick: () => { st.hasGrid = false; st.show = true; st.ox = 0; st.oy = 0; setMode('look'); refresh(); } })];
    const gridQ = el('div', { class: 'ms-step' }, el('b', { text: 'Does the picture already have squares drawn on it?' }), el('div', { class: 'row' }, ...qBtns));
    const status = el('div', { class: 'dim', style: 'font-size:.8rem' });
    const autoFind = quiet => {
      if (!im) return; const r = detectGrid(im); const kx = st.w / im.naturalWidth;
      if (!r || r.score < 0.12) { status.textContent = 'Couldn\'t spot the squares on this picture. Use "Mark one square" and drag a box over one square.'; setMode('box'); return; }
      st.cell = r.cell * kx; st.ox = r.ox * kx; st.oy = r.oy * kx; st.hasGrid = true;
      status.textContent = '✨ Found squares of ' + r2(st.cell) + ' px (' + r2(st.w / st.cell) + ' across). Pink lines should sit on the picture\'s lines; zoom in to check.'; setMode('look'); refresh();
    };
    const nudge = (label, title, fn) => el('button', { class: 'small', text: label, title, onclick: () => { fn(); refresh(); } });
    const yesBox = el('div', { class: 'ms-step' },
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('button', { class: 'pink', text: '✨ Find the squares for me', onclick: () => autoFind() }), el('span', { class: 'dim', text: 'or' }), modeBtns[3], modeBtns[1]),
      status,
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('span', { class: 'dim', style: 'width:110px', text: 'Square size' }),
        nudge('−−', 'Much smaller', () => { st.cell = Math.max(5, st.cell - 1); }), nudge('−', 'A little smaller', () => { st.cell = Math.max(5, st.cell - 0.1); }), nudge('+', 'A little bigger', () => { st.cell += 0.1; }), nudge('++', 'Much bigger', () => { st.cell += 1; })),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('span', { class: 'dim', style: 'width:110px', text: 'Slide the grid' }),
        nudge('←', 'Left', () => { st.ox -= 1; }), nudge('→', 'Right', () => { st.ox += 1; }), nudge('↑', 'Up', () => { st.oy -= 1; }), nudge('↓', 'Down', () => { st.oy += 1; }), modeBtns[2]),
      el('div', { class: 'dim', style: 'font-size:.78rem', text: 'Tip: zoom into a corner of the picture (scroll) to check the lines match; small errors add up across a big map.' }));
    const presets = hasImg ? [10, 15, 20, 25, 30, 40, 50] : null;
    const noBox = el('div', { class: 'ms-step' },
      hasImg ? el('b', { text: 'How many squares across should the map be?' }) : el('b', { text: 'How big?' }),
      hasImg ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...presets.map(n => el('button', { class: 'small ghost', text: String(n), onclick: () => { st.cell = st.w / n; refresh(); } })))
        : el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...[['Small room', 10, 10], ['Tavern', 20, 15], ['Dungeon', 30, 20], ['Battlefield', 40, 30], ['Huge', 60, 40]].map(([l, a, b]) => el('button', { class: 'small ghost', text: l + ' ' + a + '×' + b, onclick: () => { st.w = a * st.cell; st.h = b * st.cell; fitV(); refresh(); } }))),
      el('div', { class: 'dim', style: 'font-size:.78rem', text: hasImg ? 'The picture stays the same; this only decides how big a square is on it. A 5 ft square is about one person.' : 'You can draw on it, add tokens and fog, or upload a picture for it later.' }));
    md.append(el('div', { class: 'ms' },
      el('div', { class: 'ms-left' }, cv, el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, modeBtns[0], el('button', { class: 'small ghost', text: '⤢ Whole map', onclick: () => { fitV(); draw(); } }), el('div', { class: 'grow' }), info)),
      el('div', { class: 'ms-right col' },
        el('div', { class: 'row' }, el('label', { text: 'Name' }), name),
        gridQ, yesBox, noBox,
        el('div', { class: 'ms-step' }, el('div', { class: 'row' }, el('label', { text: 'Squares' }), across, el('span', { text: '×' }), down),
          el('div', { class: 'row' }, el('label', { text: '1 square =' }), ftSel, ftOther),
          el('label', { class: 'row' }, showG, 'Draw grid lines on the table', el('div', { class: 'grow' }), hasImg ? null : el('span', { class: 'dim', text: 'Ground' }), hasImg ? null : bgI)),
        rulesStep,
        el('details', { class: 'ms-adv' }, el('summary', { text: 'More options' }),
          el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Pixels per square on the table' }), pxI),
          el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...[[50, '50'], [70, '70 (Roll20)'], [100, '100'], [140, '140']].map(([v, l]) => el('button', { class: 'small ghost', text: l, onclick: () => { px = v; refresh(); } }))),
          el('div', { class: 'dim', style: 'font-size:.78rem', text: 'Leave this alone unless you want Roll20-style sizing. It rescales the whole map (picture, grid and tokens) so each square is this many pixels.' }),
          hasImg ? el('label', { class: 'row' }, el('span', { class: 'grow', text: 'Ground colour (around the picture)' }), bgI) : null),
        edit ? null : el('label', { class: 'row' }, live, 'Show it to the players right away'),
        el('div', { class: 'row', style: 'margin-top:8px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
          el('button', { class: 'primary', style: 'padding:10px 22px', text: edit ? '✓ Save map' : 'Create map', onclick: save })))));
    function save() {
      if (hasImg && st.hasGrid === null && !edit) { st.hasGrid = false; }
      if (asDefault.checked) LS.set('tf-map-defaults', { ft: st.ft, unit: st.unit, diag: st.diag, type: st.type, color: st.color, alpha: st.alpha });
      const k = px && Math.abs(px - st.cell) > 0.01 ? px / st.cell : 1;
      const cell = st.cell * k, w = st.w * k, h = st.h * k; const ox = (((st.ox % st.cell) + st.cell) % st.cell) * k, oy = (((st.oy % st.cell) + st.cell) % st.cell) * k;
      const nm = name.value.trim() || 'Map';
      if (w > 20000 || h > 20000) return toast('That makes the map ' + Math.round(w) + ' × ' + Math.round(h) + ' px, which is too big. Use fewer pixels per square (More options).', true);
      if (cell < 8) return toast('The squares are too small. Use more pixels per square (More options).', true);
      if (edit) {
        const patch = { name: nm, w, h, grid: { size: cell, ox, oy, ft: st.ft, show: st.show, unit: st.unit, diag: st.diag, type: st.type, alpha: st.alpha, color: st.color || undefined }, bg: st.bg }; if (!st.color) delete patch.grid.color; if (Math.abs(k - 1) > 0.0001) patch.scaleTokens = k;
        request({ type: 'map.update', id: edit.id, patch }); if (views[edit.id]) delete views[edit.id]; setTimeout(() => fitView(true), 80);
        closeModal(); toast('Map saved: ' + r2(w / cell) + ' × ' + r2(h / cell) + ' squares');
      } else {
        wantNewMapView = nm;
        request({ type: 'map.add', name: nm, img: o.img || '', w, h, grid: cell, ox, oy, ft: st.ft, show: st.show, bg: st.bg, activate: live.checked, unit: st.unit, diag: st.diag, gridType: st.type, alpha: st.alpha, color: st.color || undefined });
        closeModal(); toast('Map added' + (live.checked ? ' and shown to the players' : ''));
      }
    }
    const start = () => { sizeCanvas(); setMode(o.align ? 'align3' : 'look'); refresh(); };
    const src = edit ? edit.img : o.img;
    if (src) { const i2 = new Image(); i2.onload = () => { im = i2; if (!edit) { st.w = o.w || i2.naturalWidth; st.h = o.h || i2.naturalHeight; st.cell = st.w / 25; fitV(); } refresh(); }; i2.src = src; }
    requestAnimationFrame(start);
  }
  // line up the grid with a grid that is already drawn on the map picture
  function openAlignGrid(m) {
    const md = modal('📐 Line up with the picture\'s grid');
    const across = el('input', { type: 'number', value: Math.round(m.w / m.grid.size * 100) / 100, min: 1, max: 500, step: 'any' });
    const down = el('input', { type: 'number', value: Math.round(m.h / m.grid.size * 100) / 100, min: 1, max: 500, step: 'any' });
    md.append(el('p', { class: 'dim', text: 'Count the squares drawn on the picture, left to right (and top to bottom if they aren\'t square). The grid is resized to match; the picture stays the same.' }),
      el('div', { class: 'row' }, el('label', { text: 'Squares across' }), across, el('label', { text: 'down' }), down),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Line it up', onclick: () => {
        const a = Number(across.value), d = Number(down.value); if (!(a > 0)) return toast('Type how many squares across', true);
        const size = m.w / a; const patch = { grid: { size, ox: 0, oy: 0 } }; if (d > 0 && Math.abs(m.h / d - size) > 0.5) patch.h = d * size;
        request({ type: 'map.update', id: m.id, patch }); closeModal(); toast('Grid lined up: ' + Math.round(size * 10) / 10 + ' px per square. Use grid shift to nudge it.');
      } })));
  }
  function placeToken(t) {
    if (isPhone()) setTimeout(() => selectTab('map'), 50);
    const m = activeMap(); if (!m) return toast('Show a map first', true);
    const w = toWorld(W / 2, H / 2); const p = (t.size || 1) * m.grid.size;
    const g = m.grid.size;
    let bx = snap(Math.max(0, Math.min(m.w - p, w.x - p / 2)), g, m.grid.ox), by = snap(Math.max(0, Math.min(m.h - p, w.y - p / 2)), g, m.grid.oy);
    const taken = (x, y) => Object.values(m.tokens).some(o => Math.abs(o.x - x) < g / 2 && Math.abs(o.y - y) < g / 2);
    t.x = bx; t.y = by;
    outer: for (let r = 1; r < 8 && taken(t.x, t.y); r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = bx + dx * g, y = by + dy * g; if (x < 0 || y < 0 || x > m.w - p || y > m.h - p) continue;
      if (!taken(x, y)) { t.x = x; t.y = y; break outer; }
    }
    request({ type: 'token.add', mapId: m.id, token: t });
  }

  // ================= INITIATIVE =================
  function renderInit() {
    const box = $('#initPane'); box.textContent = '';
    const init = N.upgrade(S).init;
    const set = (list, turn, extra) => request(Object.assign({ type: 'init.set', init: { list, turn: turn === undefined ? init.turn : turn } }, extra || {}));
    if (isGM()) box.append(el('div', { class: 'row' }, el('button', { class: 'small grow nowrap', text: '⚔ Encounter builder', onclick: openEncounterBuilder }), el('button', { class: 'small grow', text: '🎁 Loot & XP', onclick: openRewards })));
    const mine = Object.values(S.sheets).filter(s => s.ownerId === me.id || (isGM() && !s.ownerId));
    if (mine.length) box.append(el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...mine.map(s => el('button', { class: 'small primary', text: '🎲 ' + s.name, title: 'Roll initiative (d20 ' + sign(N.initBonus(s, ED())) + ')', onclick: () => rollInit(s) }))));
    if (!init.list.length) { box.append(el('div', { class: 'dim', text: 'Nobody has rolled initiative yet. Roll from the buttons above or from a character sheet. Once someone is on the list, combat movement rules switch on.' })); }
    else box.append(el('div', { class: 'row' }, el('span', { class: 'section-h grow', style: 'margin:0', text: 'Round ' + init.round }),
      el('span', { class: 'dim', style: 'font-size:.75rem', text: init.rules.limit ? 'Movement: speed per round' + (init.rules.turnOnly ? ', on your turn only' : '') : 'Movement: unlimited' })));
    const m = activeMap();
    const tokFor = e => !m ? null : e.sheetId ? Object.values(m.tokens).find(t => t.sheetId === e.sheetId) : Object.values(m.tokens).find(t => t.name === e.name) || null;
    init.list.forEach((e, i) => {
      const t = tokFor(e); const b = t ? moveBudget(t) : null;
      box.append(el('div', { class: 'init-row' + (i === init.turn ? ' cur' : '') },
        el('span', { class: 'v', text: String(e.value) }),
        (init.list[i - 1] && init.list[i - 1].value === e.value) || (init.list[i + 1] && init.list[i + 1].value === e.value) ? el('span', { class: 'badge b-vis', title: 'Tied: the higher Dexterity score goes first', text: 'DEX ' + (e.dex ?? 10) }) : null,
        el('div', { class: 'grow' }, el('div', { text: e.name }),
          t && t.effects && t.effects.length ? el('div', { class: 'init-fx' }, ...t.effects.map(ef => el('span', { class: 'fx-chip' + (ef.conc ? ' conc' : ''), title: ef.conc ? 'Concentration' : '', text: (ef.icon || '✨') + ' ' + ef.name + (ef.rounds ? ' · ' + ef.left : '') }))) : null,
          b ? el('div', { class: 'dim', style: 'font-size:.72rem', text: 'moved ' + (b.used || 0) + ' / ' + b.run + ' ft' + (b.left <= 0 ? ' · no movement left' : b.used < 0 ? ' · dashing' : '') }) : null, e.sheetId && S.sheets[e.sheetId] ? el('div', { class: 'dim', style: 'font-size:.72rem', text: 'AC ' + S.sheets[e.sheetId].ac + ' · HP ' + (S.sheets[e.sheetId].ownerId || isGM() ? S.sheets[e.sheetId].hp.cur + '/' + N.hpMax(S.sheets[e.sheetId], ED()) : N.hpStatus(S.sheets[e.sheetId], ED()).label) }) : null),
        i === init.turn ? el('span', { class: 'badge b-crit', text: 'NOW' }) : null,
        isGM() && t && b && b.used ? el('button', { class: 'small ghost', text: '↺', title: 'Give back this round\'s movement', onclick: () => set(init.list, init.turn, { init: { list: init.list, turn: init.turn, resetToken: t.id } }) }) : null,
        isGM() ? el('button', { class: 'small ghost', text: '✕', onclick: () => { const l = init.list.filter(x => x.id !== e.id); set(l, Math.min(init.turn, Math.max(0, l.length - 1))); } }) : null));
    });
    if (isGM()) {
      const n = el('input', { class: 'grow', placeholder: 'Name' }), v = el('input', { type: 'number', value: 10, title: 'Initiative total' }), dx = el('input', { type: 'number', value: 10, title: 'Dexterity score (breaks ties)', style: 'width:60px' });
      const next = () => { const len = Math.max(1, init.list.length); const t = (init.turn + 1) % len; set(init.list, t, t === 0 ? { newRound: true } : null); if (t === 0) toast('Round ' + (init.round + 1) + ': movement resets'); };
      const rules = (patch) => request({ type: 'init.set', init: { list: init.list, turn: init.turn, rules: Object.assign({}, init.rules, patch) } });
      box.append(el('div', { class: 'row' },
        el('button', { class: 'primary grow', text: 'Next turn ▶', disabled: !init.list.length, onclick: next }),
        el('button', { text: '◀', disabled: !init.list.length, onclick: () => set(init.list, (init.turn - 1 + init.list.length) % Math.max(1, init.list.length)) }),
        el('button', { text: 'New round', title: 'Back to the top of the order and reset everyone\'s movement', disabled: !init.list.length, onclick: () => { set(init.list, 0, { newRound: true }); toast('Round ' + (init.round + 1) + ': movement resets'); } }),
        el('button', { class: 'danger', text: 'End combat', onclick: () => set([], 0) })),
        el('div', { class: 'section-h', text: 'COMBAT MOVEMENT RULES' }),
        el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: init.rules.limit, onchange: e => rules({ limit: e.target.checked }) }), 'Limit movement to each creature\'s speed per round, split across moves (Dash doubles it)'),
        el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: init.rules.turnOnly, onchange: e => rules({ turnOnly: e.target.checked }) }), 'Players can only move on their own turn'),
        el('div', { class: 'dim', style: 'font-size:.75rem', text: 'You (the DM) can always move any token. Movement only counts for tokens linked to a character.' }),
        el('div', { class: 'section-h', text: 'ADD BY HAND' }),
        el('div', { class: 'row' }, n, v, el('span', { class: 'dim', text: 'DEX' }), dx, el('button', { text: 'Add', onclick: () => { if (!n.value.trim()) return; const l = init.list.concat([{ id: N.uid(), name: n.value.trim(), value: Number(v.value) || 0, dex: Number(dx.value) || 10 }]).sort(N.initOrder); set(l); } })),
        el('div', { class: 'dim', style: 'font-size:.75rem', text: 'Order: highest initiative first. On a tie, the higher Dexterity score goes first.' }));
    }
  }
  function rollInit(s, adv) {
    const b = N.initBonus(s, ED());
    rollReq(N.d20(adv || 0) + sign(b), s.name + ': Initiative (' + sign(b) + ')' + (adv > 0 ? ' with advantage' : adv < 0 ? ' with disadvantage' : ''), { init: { name: s.name, sheetId: s.id, dexScore: N.abilScore(s, 'DEX') }, kind: 'check' });
  }

  // ================= SHEETS PANE =================
  function renderSheets() {
    const box = $('#sheetsPane'); box.textContent = '';
    box.append(el('div', { class: 'row' },
      el('button', { class: 'primary grow', text: '+ New character', onclick: () => newSheet('pc') }),
      el('button', { class: 'pink grow', text: '⇩ Import', title: 'Load a character from Table Forge or Roll20', onclick: importCharacterFile })),
      el('button', { text: '📦 Add from my library', title: 'Characters and NPCs you saved, from any game', onclick: openVaultPicker }));
    if (isGM()) box.append(el('div', { class: 'row' }, el('button', { class: 'grow', text: '+ New NPC', onclick: () => newSheet('npc') }), el('button', { class: 'grow', text: '+ New monster', onclick: () => newSheet('monster') })),
      el('button', { class: 'pink', text: '🐉 Monster library (core rules + homebrew)', onclick: openNpcLibrary }), el('div', { class: 'row' }, el('button', { class: 'grow', text: '⚔ Encounter builder', onclick: openEncounterBuilder }), el('button', { class: 'grow', text: '🎁 Loot & XP', onclick: openRewards })));
    const list = Object.values(S.sheets).sort((a, b) => ((b.ownerId === me.id) - (a.ownerId === me.id)) || ((a.kind === 'pc') ? -1 : 1) - ((b.kind === 'pc') ? -1 : 1) || a.name.localeCompare(b.name));
    if (!list.length) box.append(el('p', { class: 'dim', text: 'No characters yet. Make one with + New character.' }));
    for (const s of list) {
      const st = N.hpStatus(s, ED());
      const av = el('div', { class: 'avatar', style: (s.portrait ? 'background-image:url("' + s.portrait.replace(/"/g, '%22') + '");' : '') + 'border-color:' + (s.ownerId ? playerColor(s.ownerId) : 'var(--s)') }, s.portrait ? '' : (s.name[0] || '?').toUpperCase());
      const sub = s.kind === 'monster' ? (s.ctype || 'Monster') + (s.cr !== '' ? ' · CR ' + s.cr : '') : [s.species, s.cls ? s.cls + ' ' + s.level : 'Level ' + s.level].filter(Boolean).join(' · ');
      box.append(el('div', { class: 'item' }, av,
        el('div', { class: 'grow', style: 'min-width:0' }, el('div', { style: 'font-weight:700', text: s.name }),
          el('div', { class: 'dim', style: 'font-size:13px', text: sub + ' · ' + (s.ownerId ? playerName(s.ownerId) : 'DM only') + ' · AC ' + s.ac + ' · ' + (canEditSheet(s) ? s.hp.cur + '/' + N.hpMax(s, ED()) + ' HP' : st.label) })),
        el('button', { class: 'small', text: 'Open', onclick: () => openSheetModal(s.id) }),
        (canEditSheet(s) && activeMap()) ? (() => { const here = Object.values(activeMap().tokens).some(t => t.sheetId === s.id) && s.kind === 'pc';
          return el('button', { class: 'small ghost', text: here ? 'Find' : 'Place', title: here ? 'Already on the map: jump to the token' : 'Put a token for this character on the map', onclick: () => placeSheetToken(s) }); })() : null));
    }
  }
  // put a character's token on the map; a player character only ever gets one token per map (if it's there already, jump to it)
  function placeSheetToken(s, extra) {
    const m = activeMap(); if (!m || !s) return toast('Show a map first', true);
    const mine = Object.values(m.tokens).filter(t => t.sheetId === s.id);
    if (mine.length && s.kind === 'pc') { focusToken(mine[0]); return toast(s.name + ' is already on this map'); }
    const t = Object.assign({ name: s.name, color: s.ownerId ? playerColor(s.ownerId) : '#b33a3a', sheetId: s.id, size: sizeSquares(s.size), img: s.portrait || '' }, extra || {});
    if (mine.length) { const names = new Set(Object.values(m.tokens).map(x => x.name)); let i = mine.length + 1; while (names.has(s.name + ' ' + i)) i++; t.name = s.name + ' ' + i; }
    placeToken(t);
  }
  // centre the view on a token and select it
  function focusToken(t) {
    const m = activeMap(); if (!m || !t) return; if (isPhone()) selectTab('map');
    const v = view(), p = t.size * m.grid.size; v.x = W / 2 - (t.x + p / 2) * v.z; v.y = H / 2 - (t.y + p / 2) * v.z; selected = t.id; draw(); renderTokenHud();
  }
  // a character's picture changed: give its tokens the same picture
  function sheetTokenPics(sheetId, img) {
    for (const m of Object.values(S.maps)) for (const t of Object.values(m.tokens)) if (t.sheetId === sheetId && t.img !== img && (isGM() || t.ownerId === me.id)) request({ type: 'token.update', mapId: m.id, id: t.id, patch: { img } });
  }
  function sizeSquares(sz) { return ({ Tiny: 0.5, Small: 1, Medium: 1, Large: 2, Huge: 3, Gargantuan: 4 })[sz] || 1; }
  function newSheet(kind) {
    const s = N.blankSheet(kind === 'pc' ? me.id : null, kind);
    s.name = kind === 'monster' ? 'New Monster' : kind === 'npc' ? 'New NPC' : (me.name ? me.name + "'s character" : 'New Character');
    if (isGM()) s.ownerId = kind === 'pc' ? me.id : null;
    if (kind === 'monster') { s.cr = '1'; s.hp = { max: 20, cur: 20, temp: 0 }; s.ac = 12; s.hitDice = '3d8+6'; }
    request({ type: 'sheet.upsert', sheet: s });
    setTimeout(() => { const f = Object.values(S.sheets).filter(x => x.name === s.name).sort((a, b) => b.updatedAt - a.updatedAt)[0]; if (f) openSheetModal(f.id, true); }, role === 'host' ? 30 : 700);
  }

  // ================= MODAL =================
  function modal(title, wide) {
    closeModal();
    const ov = el('div', { class: 'overlay', id: 'overlay', onclick: e => { if (e.target.id !== 'overlay') return; if (openSheet && sheetEditing) return mustFinishSheet(); closeModal(); } });
    const m = el('div', { class: 'modal frame' + (wide ? ' wide' : '') }, el('button', { class: 'small ghost x', text: '✕', onclick: closeModal }), el('h2', { text: title }));
    ov.appendChild(m); document.body.appendChild(ov); return m;
  }
  function closeModal() { const o = $('#overlay'); if (o) o.remove(); openSheet = null; }
  // a sheet being edited only closes with its own buttons, so nothing typed is lost by clicking beside it
  function finishSheet() { if (openSheet && sheetEditing) { clearTimeout(sheetSaveTimer); const el2 = document.activeElement; if (el2 && el2.blur) el2.blur(); if (openSheet) request({ type: 'sheet.upsert', sheet: N.clone(openSheet) }); sheetEditing = false; } closeModal(); }
  function mustFinishSheet() { const b = $('#overlay .editbtn'); if (b) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); } toast('Click ✓ Done editing first (that saves the sheet)', true); }
  // a second window on top of the current one (e.g. the token maker over a character sheet); closing it leaves the one below open
  function layer(title, wide) {
    closeLayer();
    const ov = el('div', { class: 'overlay layer2', id: 'overlay2', onclick: e => { if (e.target.id === 'overlay2') closeLayer(); } });
    const m = el('div', { class: 'modal frame' + (wide ? ' wide' : '') }, el('button', { class: 'small ghost x', text: '✕', onclick: closeLayer }), el('h2', { text: title }));
    ov.appendChild(m); document.body.appendChild(ov); return m;
  }
  function closeLayer() { const o = $('#overlay2'); if (o) o.remove(); }

  // ================= CHARACTER SHEET (D&D 5e) =================
  let openSheet = null; // draft being edited
  let sheetSaveTimer = null;
  let sheetEditing = false; // the sheet opens locked; the Edit button unlocks it
  function openSheetModal(id, edit) { const s = S.sheets[id]; if (!s) return; if (!openSheet || openSheet.id !== id) sheetEditing = !!edit; openSheet = N.clone(s); renderSheetModal(true); }
  function refreshOpenSheet(fresh) {
    const ov = $('#overlay'); if (!ov || !openSheet) return;
    if (ov.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) return; // they're typing
    openSheet = N.clone(fresh); renderSheetModal(false);
  }
  function saveSheetSoon() { if (!openSheet) return; clearTimeout(sheetSaveTimer); const snap = N.clone(openSheet); sheetSaveTimer = setTimeout(() => request({ type: 'sheet.upsert', sheet: snap }), 400); }
  let sheetTab = 'main';
  const ADV_KEY = 'tf-adv';
  // the advantage switch shown on the sheet: −1 disadvantage, 0 normal, 1 advantage (resets after each roll unless locked)
  let advState = 0;
  function advLabel(a) { return a > 0 ? ' (advantage)' : a < 0 ? ' (disadvantage)' : ''; }
  function d20Roll(sh, bonus, label, kind, extra) {
    const a = advState; if (!LS.get(ADV_KEY + '-lock', false)) { advState = 0; renderAdvBar(); }
    rollWithMods(sh, N.d20(a) + sign(bonus), label + advLabel(a), kind, extra);
  }
  function renderAdvBar() { $$('.advbar').forEach(b => { b.querySelectorAll('button[data-a]').forEach(x => x.classList.toggle('primary', Number(x.dataset.a) === advState)); }); }
  function advBar() {
    const lock = el('input', { type: 'checkbox', checked: LS.get(ADV_KEY + '-lock', false), onchange: e => LS.set(ADV_KEY + '-lock', e.target.checked) });
    const bar = el('div', { class: 'row advbar', style: 'flex-wrap:wrap;gap:4px' }, el('span', { class: 'dim', style: 'font-size:.8rem', text: 'NEXT d20:' }),
      ...[[-1, 'Disadvantage'], [0, 'Normal'], [1, 'Advantage']].map(([a, l]) => el('button', { class: 'small' + (advState === a ? ' primary' : ''), 'data-a': a, text: l, onclick: () => { advState = a; renderAdvBar(); } })),
      el('label', { class: 'row', style: 'font-size:.75rem', title: 'Keep the choice for every roll instead of resetting after one' }, lock, 'keep'));
    return bar;
  }
  function renderSheetModal(first) {
    const s = openSheet; if (!s) return;
    const canEd = canEditSheet(S.sheets[s.id] || s); const ed = canEd && sheetEditing; const E = ED();
    const prev = $('#overlay'); const scroll = prev ? prev.scrollTop : 0;
    const m = modal((canEd ? '' : '👁 ') + s.name, true); const ov = $('#overlay'); m.classList.toggle('editing', ed);
    { const xb = m.querySelector('.x'); if (xb) xb.onclick = finishSheet; }
    if (canEd) m.insertBefore(el('button', { class: 'editbtn ' + (ed ? 'primary' : 'pink'), text: ed ? '✓ Done editing' : '✏ Edit', title: ed ? 'Lock the sheet again' : 'Unlock the sheet to change it', onclick: () => { sheetEditing = !sheetEditing; if (!sheetEditing) { clearTimeout(sheetSaveTimer); request({ type: 'sheet.upsert', sheet: N.clone(openSheet) }); } renderSheetModal(false); } }), m.children[1]);
    const change = (fn, rerender) => e => { fn(e.target.type === 'number' ? Number(e.target.value) : (e.target.type === 'checkbox' ? e.target.checked : e.target.value)); saveSheetSoon(); if (rerender !== false) renderSheetModal(false); };
    const inp = (val, fn, attrs) => el('input', Object.assign({ value: val, disabled: !ed, onchange: change(fn) }, attrs || {}));
    const pb = N.profBonus(s); const ex = N.exhaustion(s, E);
    const lbl = (t, c) => el('label', { text: t, class: c || '' });

    // ---- header ----
    const portrait = el('div', { class: 'portrait', title: ed ? 'Click to change picture' : '', style: s.portrait ? 'background-image:url("' + s.portrait.replace(/"/g, '%22') + '")' : '', onclick: () => { if (ed) pickImage(400, u => setPic(u)); } }, s.portrait ? '' : (ed ? 'Click to add picture' : ''));
    const setPic = u => { const cur = openSheet || s; cur.portrait = u; openSheet = cur; saveSheetSoon(); sheetTokenPics(cur.id, u); renderSheetModal(false); };
    const onMap = activeMap() && Object.values(activeMap().tokens).some(t => t.sheetId === s.id);
    const portraitBox = canEd ? el('div', { class: 'col', style: 'gap:4px;align-items:center' }, portrait,
      ed ? el('button', { class: 'small ghost', text: '🪙 Make token', title: 'Turn a picture into a round token. It becomes this character\'s picture and its token on the map.', onclick: () => openTokenMaker(setPic, { src: s.portrait || '', name: s.name, saveLabel: '✓ Use for ' + (s.name || 'this character') }) }) : null,
      activeMap() && S.sheets[s.id] ? el('button', { class: 'small ' + (onMap ? 'ghost' : 'primary'), text: onMap ? '📍 Find on map' : '📍 Put on map', title: onMap ? 'This character already has a token here; jump to it' : 'Put this character\'s token on the map', onclick: () => { closeModal(); placeSheetToken(S.sheets[s.id]); } }) : null) : portrait;
    const kindSel = isGM() ? el('select', { disabled: !ed, onchange: change(v => { s.kind = v; }) }, ...[['pc', 'Player character'], ['npc', 'NPC'], ['monster', 'Monster']].map(([k, l]) => el('option', { value: k, text: l, selected: s.kind === k }))) : null;
    const classList = el('datalist', { id: 'tfClasses' }, ...N.CLASSES.map(c => el('option', { value: c })));
    const idRow = s.kind === 'monster'
      ? el('div', { class: 'row', style: 'flex-wrap:wrap' }, lbl('Type'), inp(s.ctype, v => { s.ctype = v; }, { class: 'grow', placeholder: 'Medium humanoid, neutral' }), lbl('CR'), inp(s.cr, v => { s.cr = v; }, { style: 'width:60px' }), lbl('Size'),
        el('select', { disabled: !ed, onchange: change(v => { s.size = v; }) }, ...['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'].map(z => el('option', { value: z, text: z, selected: s.size === z }))))
      : el('div', { class: 'row', style: 'flex-wrap:wrap' }, lbl(E === '2024' ? 'Species' : 'Race'), inp(s.species, v => { s.species = v; }, { style: 'width:120px' }), lbl('Class'), inp(s.cls, v => { s.cls = v; }, { style: 'width:120px', list: 'tfClasses' }),
        lbl('Subclass'), inp(s.subclass, v => { s.subclass = v; }, { style: 'width:110px' }), lbl('Level'), inp(s.level, v => { s.level = v; }, { type: 'number', min: 1, max: 20, style: 'width:56px' }));
    const head = el('div', { class: 'dossier full' }, portraitBox,
      el('div', { class: 'col grow', style: 'min-width:240px' },
        el('div', { class: 'dlabel', text: '— ' + (s.kind === 'monster' ? 'MONSTER' : s.kind === 'npc' ? 'NPC' : 'ADVENTURER') + ' · ' + N.EDITIONS[E] + ' —' }),
        inp(s.name, v => { s.name = v; }, { class: 'dname', placeholder: 'Name' }), classList, idRow,
        s.kind === 'monster' ? null : el('div', { class: 'row', style: 'flex-wrap:wrap' }, lbl('Background'), inp(s.background, v => { s.background = v; }, { style: 'width:130px' }), lbl('Alignment'), inp(s.alignment, v => { s.alignment = v; }, { style: 'width:120px' }), lbl('XP'), inp(s.xp, v => { s.xp = v; }, { type: 'number', style: 'width:80px' })),
        el('div', { class: 'row', style: 'flex-wrap:wrap' },
          isGM() ? lbl('Owner') : null,
          isGM() ? el('select', { disabled: !ed, onchange: e => { s.ownerId = e.target.value || null; if (s.ownerId && s.kind !== 'pc') s.kind = 'pc'; request({ type: 'sheet.upsert', sheet: N.clone(s) }); } }, el('option', { value: '', text: 'DM only' }), ...Object.values(S.players).map(p => el('option', { value: p.id, text: p.name, selected: p.id === s.ownerId }))) : el('span', { class: 'dim', text: 'Player: ' + (s.ownerId ? playerName(s.ownerId) : 'DM') }),
          kindSel, s.source ? el('span', { class: 'dim', style: 'font-size:.75rem', text: 'From ' + (s.source.site || s.source.from || 'another app') }) : null)),
      el('div', { class: 'wallets statrow' },
        wallet('Armor Class', inp(s.ac, v => { s.ac = v; }, { type: 'number', class: 'wv' }), 'var(--p)'),
        wallet('Hit Points', el('div', { class: 'row', style: 'gap:2px;justify-content:center' }, inp(s.hp.cur, v => { s.hp.cur = v; if (v > 0) s.deathSaves = { s: 0, f: 0 }; }, { type: 'number', class: 'wv', style: 'width:64px' }), el('span', { text: '/' }), inp(s.hp.max, v => { s.hp.max = v; }, { type: 'number', class: 'wv', style: 'width:64px' })), N.hpStatus(s, E).level >= 2 ? 'var(--red)' : 'var(--green)', N.hpStatus(s, E).label + (ex.hpHalf ? ' · max halved' : '')),
        wallet('Temp HP', inp(s.hp.temp, v => { s.hp.temp = v; }, { type: 'number', class: 'wv' }), '#6fa8dc'),
        (() => { const q = speedSummary(s); const w = wallet('Speed', el('div', { class: 'wv', text: q.main }), 'var(--t)', [q.rest, q.fx].filter(Boolean).join(' · ') || (canEd ? 'click to change' : '')); if (canEd && S.sheets[s.id]) { w.classList.add('clicky'); w.title = 'Change speed: fly, swim, Haste, Slow…'; w.onclick = () => openSpeed(s.id); } return w; })(),
        wallet('Initiative', el('div', { class: 'wv', text: sign(N.initBonus(s, E)), title: 'Click to roll initiative', style: 'cursor:pointer', onclick: () => d20Roll(s, N.initBonus(s, E), s.name + ': initiative', 'check') }), 'var(--s)', 'prof ' + sign(s.profOverride != null ? s.profOverride : N.profBonus(s)) + ' · passive ' + N.passive(s, 'perception', E))));

    // ---- main: abilities, saves, skills, combat basics ----
    const abilBox = el('div', { class: 'abilgrid' }, ...N.ABILS.map(a => {
      const v = s.abil[a]; const md = N.abilMod(s, a);
      return el('div', { class: 'abil' },
        el('div', { class: 'ak', text: a, title: N.ABIL_NAMES[a] + ' check: click to roll', onclick: () => d20Roll(s, N.checkBonus(s, a, E), s.name + ': ' + N.ABIL_NAMES[a] + ' check', 'check') }),
        el('div', { class: 'am', text: sign(md), title: 'Click to roll a ' + N.ABIL_NAMES[a] + ' check', onclick: () => d20Roll(s, N.checkBonus(s, a, E), s.name + ': ' + N.ABIL_NAMES[a] + ' check', 'check') }),
        el('input', { type: 'number', class: 'as', value: v.score, min: 1, max: 30, disabled: !ed, onchange: change(x => { v.score = x; }) }),
        el('div', { class: 'asv' },
          el('input', { type: 'checkbox', checked: v.save, disabled: !ed, title: 'Proficient in this saving throw', onchange: change(x => { v.save = x; }) }),
          el('button', { class: 'small ghost', text: 'Save ' + sign(N.saveBonus(s, a, E)), title: 'Roll a ' + N.ABIL_NAMES[a] + ' saving throw', onclick: () => d20Roll(s, N.saveBonus(s, a, E), s.name + ': ' + N.ABIL_NAMES[a] + ' save', 'save') })));
    }));
    // skills grouped under the ability they use, A to Z inside each group
    const skillRow = ([k, nm, a, custom]) => {
      const r = N.skillRank(s, k); const base = custom ? null : N.SKILLS.find(x => x[0] === k)[2];
      const cycle = el('button', { class: 'small ghost pr', text: r === 2 ? '◆' : r === 1 ? '●' : '○', title: r === 2 ? 'Expertise' : r === 1 ? 'Proficient' : 'Not proficient', disabled: !ed, onclick: () => { s.skills[k] = (r + 1) % 3; if (!s.skills[k]) delete s.skills[k]; saveSheetSoon(); renderSheetModal(false); } });
      const roll = el('button', { class: 'small sb', text: sign(N.skillBonus(s, k, E)), title: 'Roll ' + nm, onclick: () => d20Roll(s, N.skillBonus(s, k, E), s.name + ': ' + nm, 'check') });
      const tag = base && base !== a ? el('span', { class: 'moved', text: 'usually ' + base, title: 'This skill normally uses ' + N.ABIL_NAMES[base] }) : custom ? el('span', { class: 'moved', text: 'custom' }) : null;
      if (!ed) return el('div', { class: 'sk5' + (r ? ' trained' : '') }, cycle, el('span', { class: 'n', text: nm }), tag, roll);
      const rename = el('input', { class: 'n', value: nm, title: 'Rename this skill', onchange: e => { const v = e.target.value.trim(); if (custom) { const c = s.customSkills.find(x => x.key === k); if (c) c.name = v || c.name; } else { s.skillNames = s.skillNames || {}; const bn = N.SKILLS.find(x => x[0] === k)[1]; if (!v || v === bn) delete s.skillNames[k]; else s.skillNames[k] = v; } saveSheetSoon(); renderSheetModal(false); } });
      const abSel = el('select', { class: 's', title: 'Which ability this skill uses', onchange: e => { if (custom) { const c = s.customSkills.find(x => x.key === k); if (c) c.abil = e.target.value; } else { s.skillAbil = s.skillAbil || {}; if (e.target.value === base) delete s.skillAbil[k]; else s.skillAbil[k] = e.target.value; } saveSheetSoon(); renderSheetModal(false); } }, ...N.ABILS.map(x => el('option', { value: x, text: x, selected: x === a })));
      const del = el('button', { class: 'small ghost danger', text: '✕', title: custom ? 'Delete this skill' : 'Hide this skill (you can bring it back)', onclick: () => { if (custom) s.customSkills = s.customSkills.filter(x => x.key !== k); else s.skillHidden = (s.skillHidden || []).concat([k]); delete s.skills[k]; saveSheetSoon(); renderSheetModal(false); } });
      return el('div', { class: 'sk5 ed' + (r ? ' trained' : '') }, cycle, rename, abSel, roll, del);
    };
    const allSkills = N.skillsOf(s);
    const skillRows = el('div', { class: 'skillgroups' + (ed ? ' editing' : '') }, ...N.ABILS.map(ab => {
      const list = allSkills.filter(x => x[2] === ab).sort((p, q) => p[1].localeCompare(q[1]));
      if (!list.length && !ed) return null;
      return el('div', { class: 'skgroup' },
        el('div', { class: 'skhead' }, el('b', { text: N.ABIL_NAMES[ab] }), el('span', { class: 'dim', text: ab + ' ' + sign(N.abilMod(s, ab)) }),
          ed ? el('button', { class: 'small ghost', text: '+', title: 'New ' + N.ABIL_NAMES[ab] + ' skill', onclick: () => { s.customSkills = s.customSkills || []; s.customSkills.push({ key: 'c_' + N.uid(8), name: 'New skill', abil: ab }); saveSheetSoon(); renderSheetModal(false); setTimeout(() => { const ins = $$('.skillgroups.editing .sk5 input.n').filter(i => i.value === 'New skill'); const i = ins[ins.length - 1]; if (i) { i.focus(); i.select(); } }, 30); } }) : null),
        ...(list.length ? list.map(skillRow) : [el('div', { class: 'dim', style: 'font-size:.75rem;padding:2px 0', text: 'No skills' })]));
    }));
    const skillTools = ed ? el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:6px' },
      el('span', { class: 'dim', style: 'font-size:.75rem', text: 'Click + on a group to add a skill there.' }),
      (s.skillHidden || []).length ? el('button', { class: 'small ghost', text: 'Bring back hidden skills (' + s.skillHidden.length + ')', onclick: () => { s.skillHidden = []; saveSheetSoon(); renderSheetModal(false); } }) : null,
      (Object.keys(s.skillNames || {}).length || Object.keys(s.skillAbil || {}).length) ? el('button', { class: 'small ghost', text: 'Reset names & abilities', title: 'Standard skill names and abilities again (your custom skills stay)', onclick: () => { s.skillNames = {}; s.skillAbil = {}; saveSheetSoon(); renderSheetModal(false); } }) : null) : null;
    const tile = (k, v, sub, onclick) => el('div', { class: 'tile' + (onclick ? ' click' : ''), onclick }, el('div', { class: 'tk', text: k }), el('div', { class: 'tv', text: v }), el('div', { class: 'ts', text: sub }));
    const sDC = N.spellDC(s);
    const tiles = el('div', { class: 'tiles' },
      tile('PROFICIENCY', sign(pb), s.kind === 'monster' ? 'from CR' : 'from level'),
      tile('INITIATIVE', sign(N.initBonus(s, E)), 'click to roll', () => rollInit(s, advState)),
      tile('PASSIVE PERCEPTION', String(N.passive(s, 'perception', E)), '10 + Perception'),
      tile('PASSIVE INSIGHT', String(N.passive(s, 'insight', E)), '10 + Insight'),
      sDC !== null ? tile('SPELL SAVE DC', String(sDC), 'attack ' + sign(N.spellAttack(s))) : null,
      tile('HIT DICE', s.hitDice || '—', s.hitDiceLeft + ' left', s.hitDice ? () => { const dm = (String(s.hitDice).match(/d(\d+)/) || [0, 8])[1]; if (canEd && s.hitDiceLeft > 0) { s.hitDiceLeft -= 1; saveSheetSoon(); } rollReq('1d' + dm + sign(N.abilMod(s, 'CON')), s.name + ': spends a Hit Die (short rest healing)'); } : null));
    const deathBox = s.kind === 'pc' ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, el('b', { text: 'DEATH SAVES' }),
      el('span', { class: 'dim', text: 'Successes' }), ...[0, 1, 2].map(i => el('input', { type: 'checkbox', checked: s.deathSaves.s > i, disabled: !ed, onchange: change(x => { s.deathSaves.s = x ? i + 1 : i; }) })),
      el('span', { class: 'dim', text: 'Failures' }), ...[0, 1, 2].map(i => el('input', { type: 'checkbox', checked: s.deathSaves.f > i, disabled: !ed, onchange: change(x => { s.deathSaves.f = x ? i + 1 : i; }) })),
      el('button', { class: 'small pink', text: '🎲 Death save', onclick: () => deathSave(s) })) : null;
    const statusBox = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' },
      el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: s.inspiration, disabled: !ed, onchange: change(x => { s.inspiration = x; }) }), E === '2024' ? 'Heroic Inspiration' : 'Inspiration'),
      lbl('Exhaustion'), el('select', { disabled: !ed, onchange: change(x => { s.exhaustion = Number(x); }) }, ...[0, 1, 2, 3, 4, 5, 6].map(n => el('option', { value: n, text: String(n), selected: s.exhaustion === n }))),
      ex.text ? el('span', { class: 'dim', style: 'font-size:.8rem', text: ex.text }) : null,
      lbl('Concentrating on'), inp(s.concentration, v => { s.concentration = v; }, { style: 'width:140px', placeholder: 'nothing' }),
      lbl('Speed'), el('button', { class: 'small', text: '🏃 ' + (() => { const q = speedSummary(s); return q.main + (q.rest ? ' · ' + q.rest : ''); })() + ' — change…', disabled: !canEd, onclick: () => openSpeed(s.id) }));
    const restRow = canEd ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' },
      el('button', { class: 'small', text: '☕ Short rest', title: 'Resets short-rest resources and warlock pact slots', onclick: () => rest(s, 'short') }),
      el('button', { class: 'small', text: '🛏 Long rest', title: 'Full HP, spell slots, resources, half your Hit Dice back' + (E === '2024' ? ', exhaustion −1' : ', exhaustion −1'), onclick: () => rest(s, 'long') }),
      el('button', { class: 'small pink', text: '❤ Damage / heal…', onclick: () => openHpDialog(s.id) })) : null;
    const defBox = el('div', { class: 'box' }, el('h3', { text: 'DEFENCES & SENSES' }),
      ...[['resist', 'Resistances'], ['immune', 'Immunities'], ['vuln', 'Vulnerabilities'], ['condImmune', 'Condition immunities'], ['senses', 'Senses'], ['languages', 'Languages'], ['profsText', 'Other proficiencies (armor, weapons, tools)']].map(([k, l]) =>
        el('div', { class: 'row' }, el('span', { class: 'dim', style: 'width:170px;font-size:.8rem', text: l }), inp(s[k], v => { s[k] = v; }, { class: 'grow' }))),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, lbl('Proficiency override'), inp(s.profOverride === null ? '' : s.profOverride, v => { s.profOverride = v === '' ? null : Number(v); }, { style: 'width:50px', placeholder: 'auto' }),
        lbl('Initiative extra'), inp(s.initExtra, v => { s.initExtra = v; }, { type: 'number', style: 'width:56px' }),
        el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: s.jack, disabled: !ed, onchange: change(x => { s.jack = x; }) }), 'Jack of All Trades')));
    const mainBox = [el('div', { class: 'box full' }, advBar(), el('h3', { text: 'ABILITIES · CLICK TO ROLL CHECKS AND SAVES' }), abilBox, tiles, statusBox, deathBox, restRow),
      el('div', { class: 'box' }, el('h3', { text: 'SKILLS · ○ none ● proficient ◆ expertise' + (ed ? ' · rename, change ability, add or remove' : '') }), el('div', { class: 'dim', style: 'font-size:.75rem;margin:-4px 0 6px', text: 'Passive Perception ' + N.passive(s, 'perception', E) + ' · Passive Insight ' + N.passive(s, 'insight', E) + ' · Passive Investigation ' + N.passive(s, 'investigation', E) }), skillRows, skillTools), defBox];

    // ---- attacks ----
    const at = el('table', { class: 'wt' }, el('tr', null, ...['Attack', 'Ability', 'Prof', 'Bonus', 'Damage', 'Type', 'Range', E === '2024' ? 'Mastery' : null, 'Ammo', ''].filter(Boolean).map(h => el('th', { text: h }))));
    s.attacks.forEach((a, i) => {
      const info = N.attackInfo(s, a, E);
      const cell = (k, attrs) => el('td', null, inp(a[k] ?? '', v => { a[k] = v; }, attrs));
      at.appendChild(el('tr', null, cell('name'),
        el('td', null, a.fixedHit !== undefined ? el('span', { class: 'dim', text: 'fixed' }) : el('select', { disabled: !ed, onchange: change(v => { a.ability = v; }) }, ...['STR', 'DEX', 'finesse', 'spell', 'CON', 'INT', 'WIS', 'CHA', 'none'].map(k => el('option', { value: k, text: k === 'finesse' ? 'Finesse' : k === 'spell' ? 'Spell' : k === 'none' ? '—' : k, selected: a.ability === k })))),
        el('td', null, a.fixedHit !== undefined ? inp(a.fixedHit, v => { a.fixedHit = v; }, { type: 'number', style: 'width:46px', title: 'To-hit bonus' }) : el('input', { type: 'checkbox', checked: a.prof !== false, disabled: !ed, onchange: change(v => { a.prof = v; }) })),
        cell('bonus', { type: 'number', style: 'width:46px', title: 'Extra to-hit (magic weapon etc.)' }), cell('damage', { style: 'width:80px' }),
        el('td', null, el('select', { disabled: !ed, onchange: change(v => { a.type = v; }) }, el('option', { value: '', text: '—' }), ...N.DAMAGE_TYPES.map(t => el('option', { value: t, text: t, selected: a.type === t })))),
        cell('range', { style: 'width:70px', placeholder: '5 or 80/320' }),
        E === '2024' ? el('td', null, el('select', { disabled: !ed, onchange: change(v => { a.mastery = v; }) }, ...N.MASTERY.map(t => el('option', { value: t, text: t || '—', selected: a.mastery === t })))) : null,
        cell('ammo', { style: 'width:50px', placeholder: '—', title: 'Ammunition left (leave empty if none)' }),
        el('td', { style: 'white-space:nowrap' },
          el('button', { class: 'small primary', text: 'Hit ' + sign(info.hit), title: 'Roll to hit', onclick: () => d20Roll(s, info.hit, s.name + ' attacks with ' + a.name, 'hit') }), ' ',
          el('button', { class: 'small pink', text: info.dmg || 'Dmg', title: 'Roll damage', onclick: () => rollWithMods(s, info.dmg || '0', a.name + ' damage', 'dmg', { dtype: a.type }) }), ' ',
          el('button', { class: 'small pink', text: 'Crit', title: 'Roll critical damage (dice doubled)', onclick: () => rollWithMods(s, N.critDice(info.dmg || '0'), a.name + ' CRITICAL damage', 'dmg', { dtype: a.type, crit: true }) }), ' ',
          el('button', { class: 'small', text: '🎯', title: 'Attack your target on the map (hit, AC and damage worked out for you)', onclick: () => { closeModal(); openAttack(i); } }), ' ',
          ed ? el('button', { class: 'small ghost', text: '✕', onclick: () => { s.attacks.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } }) : null)));
    });
    const atkBox = el('div', { class: 'box full' }, advBar(), el('h3', { text: 'ATTACKS' }), s.attacks.length ? el('div', { style: 'overflow:auto' }, at) : el('div', { class: 'dim', text: 'No attacks yet.' }),
      ed ? el('div', { class: 'row', style: 'margin-top:6px;flex-wrap:wrap' },
        el('button', { class: 'small', text: '+ Melee weapon', onclick: () => { s.attacks.push({ name: 'Longsword', ability: 'STR', prof: true, damage: '1d8', type: 'slashing', range: '5', mastery: E === '2024' ? 'Sap' : '' }); saveSheetSoon(); renderSheetModal(false); } }),
        el('button', { class: 'small', text: '+ Ranged weapon', onclick: () => { s.attacks.push({ name: 'Shortbow', ability: 'DEX', prof: true, damage: '1d6', type: 'piercing', range: '80/320', ammo: 20, mastery: E === '2024' ? 'Vex' : '' }); saveSheetSoon(); renderSheetModal(false); } }),
        el('button', { class: 'small', text: '+ Spell attack', onclick: () => { s.attacks.push({ name: 'Fire Bolt', ability: 'spell', prof: true, damage: '1d10', type: 'fire', range: '120', addMod: false }); saveSheetSoon(); renderSheetModal(false); } }),
        el('button', { class: 'small ghost', text: '+ Fixed bonus (monster)', onclick: () => { s.attacks.push({ name: 'Bite', fixedHit: 4, ability: 'none', prof: false, addMod: false, damage: '1d6+2', type: 'piercing', range: '5' }); saveSheetSoon(); renderSheetModal(false); } })) : null,
      el('p', { class: 'dim', style: 'font-size:.78rem', text: 'Finesse uses the better of STR and DEX. Spell uses your spellcasting ability. Damage adds the ability modifier unless it is a spell or a fixed-bonus attack. Criticals double the dice.' }));

    // ---- spells ----
    const sc = s.spellcasting;
    const slotRow = el('div', { class: 'slots' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(lv => { const sl = sc.slots[lv]; return el('div', { class: 'slot' + (sl.max ? '' : ' none') }, el('div', { class: 'sl', text: 'Lv ' + lv }),
      el('div', { class: 'pips' }, ...Array.from({ length: sl.max }, (_, k) => el('i', { class: k < sl.max - sl.used ? 'f' : '', title: 'Click to use / regain a slot', onclick: () => { if (!ed) return; sl.used = k < sl.max - sl.used ? sl.used + 1 : Math.max(0, sl.used - 1); saveSheetSoon(); renderSheetModal(false); } }))),
      ed ? inp(sl.max, v => { sl.max = v; sl.used = Math.min(sl.used, v); }, { type: 'number', min: 0, max: 9, style: 'width:42px', title: 'Slots at this level' }) : null); }));
    const spellList = el('div', { class: 'col', style: 'gap:4px' });
    for (let lv = 0; lv <= 9; lv++) {
      const ls = s.spells.map((x, i) => [x, i]).filter(([x]) => x.level === lv); if (!ls.length) continue;
      spellList.append(el('div', { class: 'section-h', text: lv === 0 ? 'Cantrips' : 'Level ' + lv }));
      for (const [sp, i] of ls) spellList.append(el('div', { class: 'row spellrow' },
        lv ? el('input', { type: 'checkbox', checked: sp.prepared, disabled: !ed, title: 'Prepared', onchange: change(v => { sp.prepared = v; }) }) : el('span', { style: 'width:13px' }),
        el('span', { class: 'grow', style: 'font-weight:700;cursor:pointer', text: sp.name + (sp.conc ? ' Ⓒ' : '') + (sp.ritual ? ' Ⓡ' : ''), title: 'Show the spell (from the core rules or homebrew)', onclick: () => showRule(sp.name, 'spells') }),
        lv ? el('button', { class: 'small', text: 'Cast', title: 'Use a level ' + lv + ' slot (or higher if none left) and post it to chat', onclick: () => castSpell(s, sp) }) : el('button', { class: 'small', text: 'Cast', onclick: () => request({ type: 'chat', text: '✨ ' + s.name + ' casts ' + sp.name }) }),
        ed ? el('button', { class: 'small ghost', text: '✕', onclick: () => { s.spells.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } }) : null));
    }
    const newSp = el('input', { class: 'grow', placeholder: 'Spell name', list: 'tfSpellNames' }); const newLv = el('select', null, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => el('option', { value: n, text: n ? 'Level ' + n : 'Cantrip' })));
    newSp.addEventListener('change', () => { const hit = coreSpellLevel(newSp.value); if (hit !== null) newLv.value = hit; });
    const spellBox = el('div', { class: 'box full' }, el('h3', { text: 'SPELLCASTING' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, lbl('Ability'), el('select', { disabled: !ed, onchange: change(v => { sc.ability = v; }) }, el('option', { value: '', text: '—' }), ...N.ABILS.map(a => el('option', { value: a, text: a, selected: sc.ability === a }))),
        sDC !== null ? el('span', { text: 'Save DC ' + sDC + ' · Attack ' + sign(N.spellAttack(s)) }) : el('span', { class: 'dim', text: 'Pick the spellcasting ability' }),
        sDC !== null ? el('button', { class: 'small primary', text: 'Spell attack', onclick: () => d20Roll(s, N.spellAttack(s), s.name + ': spell attack', 'hit') }) : null,
        ed ? el('button', { class: 'small ghost', text: 'Fill slots from level', title: 'Set slots for a full caster of this level (half casters: use half your level, rounded up)', onclick: () => { const fill = N.slotsFor(s.level); for (let i = 1; i <= 9; i++) { sc.slots[i].max = fill[i].max; sc.slots[i].used = 0; } if (!sc.ability && N.CASTER[s.cls]) sc.ability = N.CASTER[s.cls]; saveSheetSoon(); renderSheetModal(false); } }) : null),
      slotRow,
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin:6px 0' }, lbl('Pact slots'), inp(sc.pact.max, v => { sc.pact.max = v; }, { type: 'number', style: 'width:44px' }), lbl('used'), inp(sc.pact.used, v => { sc.pact.used = v; }, { type: 'number', style: 'width:44px' }), lbl('slot level'), inp(sc.pact.level, v => { sc.pact.level = v; }, { type: 'number', style: 'width:44px' })),
      spellList.children.length ? spellList : el('div', { class: 'dim', text: 'No spells yet.' }),
      ed ? el('div', { class: 'row', style: 'margin-top:6px' }, newSp, newLv, el('button', { class: 'small', text: '+ Add spell', onclick: () => { const n = newSp.value.trim(); if (!n) return; const info = coreSpellInfo(n); s.spells.push({ name: n, level: Number(newLv.value), prepared: true, conc: !!(info && info.conc), ritual: !!(info && info.ritual) }); s.spells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)); saveSheetSoon(); renderSheetModal(false); } })) : null,
      spellNameList());

    // ---- features & resources ----
    const resBox = el('div', { class: 'box full' }, el('h3', { text: 'LIMITED-USE RESOURCES' }),
      ...(s.resources.length ? s.resources.map((r, i) => el('div', { class: 'row' }, inp(r.name, v => { r.name = v; }, { class: 'grow' }),
        el('button', { class: 'small', text: '−', disabled: !ed, onclick: () => { r.cur = Math.max(0, r.cur - 1); saveSheetSoon(); renderSheetModal(false); } }),
        el('b', { text: r.cur + ' / ' + r.max }), el('button', { class: 'small', text: '+', disabled: !ed, onclick: () => { r.cur = Math.min(r.max, r.cur + 1); saveSheetSoon(); renderSheetModal(false); } }),
        inp(r.max, v => { r.max = v; r.cur = Math.min(r.cur, v); }, { type: 'number', style: 'width:50px', title: 'Maximum' }),
        el('select', { disabled: !ed, onchange: change(v => { r.reset = v; }) }, ...[['short', 'Short rest'], ['long', 'Long rest'], ['none', 'Manual']].map(([k, l]) => el('option', { value: k, text: l, selected: r.reset === k }))),
        ed ? el('button', { class: 'small ghost', text: '✕', onclick: () => { s.resources.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } }) : null)) : [el('div', { class: 'dim', text: 'Rage, Ki / Focus, Channel Divinity, Bardic Inspiration, Second Wind… add them here.' })]),
      ed ? el('button', { class: 'small', style: 'margin-top:6px', text: '+ Add resource', onclick: () => { s.resources.push({ name: 'New resource', max: 2, cur: 2, reset: 'long' }); saveSheetSoon(); renderSheetModal(false); } }) : null);
    const featBox = el('div', { class: 'box full' }, el('h3', { text: s.kind === 'monster' ? 'TRAITS & ACTIONS' : 'FEATURES & TRAITS' }),
      ...(s.features.length ? s.features.map((f, i) => el('div', { class: 'feat' },
        el('div', { class: 'row' }, inp(f.name, v => { f.name = v; }, { class: 'grow', style: 'font-weight:700' }),
          el('select', { disabled: !ed, onchange: change(v => { f.kind = v; }) }, ...[['', 'Feature'], ['trait', 'Trait'], ['action', 'Action'], ['bonus', 'Bonus action'], ['reaction', 'Reaction'], ['legendary', 'Legendary'], ['feat', 'Feat']].map(([k, l]) => el('option', { value: k, text: l, selected: (f.kind || '') === k }))),
          el('button', { class: 'small ghost', text: 'Share', title: 'Post to chat', onclick: () => request({ type: 'chat', text: '📜 ' + s.name + ' · ' + f.name + ': ' + f.text }) }),
          ed ? el('button', { class: 'small ghost', text: '✕', onclick: () => { s.features.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } }) : null),
        el('textarea', { disabled: !ed, value: f.text, style: 'width:100%;min-height:54px', onchange: change(v => { f.text = v; }, false) }))) : [el('div', { class: 'dim', text: 'Nothing yet.' })]),
      ed ? el('button', { class: 'small', style: 'margin-top:6px', text: '+ Add feature', onclick: () => { s.features.push({ name: 'New feature', text: '', kind: '' }); saveSheetSoon(); renderSheetModal(false); } }) : null);

    // ---- inventory ----
    const coins = el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...['pp', 'gp', 'ep', 'sp', 'cp'].map(k => el('label', { class: 'row coin c-' + k }, k.toUpperCase(), inp(s.coins[k], v => { s.coins[k] = v; }, { type: 'number', style: 'width:80px' }))));
    const invBox = el('div', { class: 'box full' }, el('h3', { text: 'INVENTORY' }), coins,
      el('div', { class: 'list-ed' }, ...(s.inventory.length ? s.inventory.map((it, i) => el('div', { class: 'r inv' },
        el('input', { type: 'checkbox', checked: it.equipped, disabled: !ed, title: 'Equipped / attuned', onchange: change(v => { it.equipped = v; }) }),
        inp(it.qty, v => { it.qty = v; }, { type: 'number', style: 'width:56px' }), inp(it.name, v => { it.name = v; }, { placeholder: 'Item' }), inp(it.notes, v => { it.notes = v; }, { placeholder: 'Notes' }),
        ed ? el('button', { class: 'small ghost', text: '✕', onclick: () => { s.inventory.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } }) : el('span'))) : [el('div', { class: 'dim', text: 'Nothing yet.' })])),
      ed ? el('button', { class: 'small', style: 'margin-top:6px', text: '+ Add item', onclick: () => { s.inventory.push({ name: '', qty: 1, notes: '' }); saveSheetSoon(); renderSheetModal(false); } }) : null);

    // ---- macros & toggles ----
    const macBox = el('div', { class: 'box full' }, el('h3', { text: 'MACROS & ROLL TOGGLES' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...(s.macros || []).map(mc => el('button', { class: 'small primary', style: 'text-transform:none', title: mc.formula + (ed ? ' (right-click to edit)' : ''), text: '▶ ' + mc.name, onclick: () => runMacro(s, mc), oncontextmenu: e => { e.preventDefault(); if (ed) editMacroDialog(s, mc, () => openSheetModal(s.id)); } })),
        ed ? el('button', { class: 'small ghost', text: '+ New macro', onclick: () => editMacroDialog(s, null, () => openSheetModal(s.id)) }) : null),
      el('div', { class: 'dim', style: 'font-size:.78rem;margin:8px 0 4px', text: 'Toggles: switched-on ones (●) are added to your rolls automatically (Bless, Rage, Hunter\'s Mark…).' }),
      modChips(s, canEd, () => { saveSheetSoon(); renderSheetModal(false); }),
      ed ? el('button', { class: 'small ghost', style: 'margin-top:6px', text: 'Edit toggles…', onclick: () => editModsDialog(s, () => openSheetModal(s.id)) }) : null);
    const notesTa = el('textarea', { disabled: !ed, style: 'width:100%;min-height:160px', value: s.notes, onchange: change(v => { s.notes = v; }, false) });
    const notesStatus = el('div', { class: 'dim', style: 'font-size:.75rem' });
    if (ed) wordAutosave([notesTa], () => { const cur = openSheet || s; cur.notes = notesTa.value; openSheet = cur; saveSheetSoon(); }, notesStatus);
    const notes = el('div', { class: 'box full' }, el('h3', { text: 'NOTES · BACKSTORY · ALLIES' }), notesTa, ed ? notesStatus : null);
    const foot = el('div', { class: 'row full' }, el('div', { class: 'grow' }),
      canEd ? el('button', { class: 'pink', text: '📦 Save to library', title: 'Keep a copy on this computer to use in any game (saving again updates it)', onclick: () => vaultSaveSheet(s) }) : null,
      canEd ? el('button', { class: 'ghost', text: 'Download sheet', onclick: () => downloadJSON({ type: 'tf-character', sheet: s }, s.name.replace(/[^\w-]+/g, '_') + '.tf-character.json') }) : null,
      isGM() ? el('button', { class: 'ghost', text: 'Duplicate', title: 'Make a copy (for more monsters of the same kind)', onclick: () => { const c = N.clone(s); delete c.id; c.name = s.name.replace(/ #\d+$/, '') + ' #' + (Object.values(S.sheets).filter(x => x.name.startsWith(s.name.replace(/ #\d+$/, ''))).length + 1); request({ type: 'sheet.upsert', sheet: c }); toast('Copied: ' + c.name); } }) : null,
      ed ? el('button', { class: 'ghost danger', text: 'Delete', onclick: () => askConfirm('Delete ' + s.name + '?', 'This sheet is removed for everyone.', 'Delete', () => request({ type: 'sheet.delete', id: s.id })) }) : null,
      el('button', { class: 'primary', text: ed ? '💾 Save & close' : 'Close', onclick: finishSheet }));
    const tabs = [['main', 'Main'], ['attacks', 'Attacks'], ['spells', 'Spells'], ['features', s.kind === 'monster' ? 'Traits & actions' : 'Features'], ['inventory', 'Inventory'], ['macros', 'Macros'], ['notes', 'Notes']];
    const tabBar = el('div', { class: 'sheettabs full' }, ...tabs.map(([k, l]) => el('button', { class: sheetTab === k ? 'on' : '', text: l, onclick: () => { sheetTab = k; renderSheetModal(false); } })));
    const body = sheetTab === 'attacks' ? [atkBox] : sheetTab === 'spells' ? [spellBox] : sheetTab === 'features' ? [resBox, featBox] : sheetTab === 'inventory' ? [invBox] : sheetTab === 'macros' ? [macBox] : sheetTab === 'notes' ? [notes] : mainBox;
    body.forEach(b => b.classList.add('full'));
    m.appendChild(el('div', { class: 'sheet' }, head, tabBar, ...body, foot));
    openSheet = s;
    ov.scrollTop = scroll;
    if (!canEd && first) toast('You can view this character but only its owner or the DM can change it.');
  }
  function wallet(label, body, color, sub) { return el('div', { class: 'wallet', style: '--wc:' + color }, el('div', { class: 'wl', text: label }), body, sub ? el('div', { class: 'ws', text: sub }) : null); }
  function deathSave(s) {
    const r = N.roll('1d20'); const sh = N.clone(S.sheets[s.id] || s); let out;
    if (r.nat === 20) { sh.hp.cur = Math.max(1, sh.hp.cur); sh.deathSaves = { s: 0, f: 0 }; out = 'NATURAL 20: back up with 1 HP!'; }
    else if (r.nat === 1) { sh.deathSaves.f = Math.min(3, sh.deathSaves.f + 2); out = 'Natural 1: two failures'; }
    else if (r.total >= 10) { sh.deathSaves.s = Math.min(3, sh.deathSaves.s + 1); out = 'Success'; }
    else { sh.deathSaves.f = Math.min(3, sh.deathSaves.f + 1); out = 'Failure'; }
    if (sh.deathSaves.s >= 3) out += ' · three successes: stable'; if (sh.deathSaves.f >= 3) { out += ' · three failures: dead'; sh.dead = true; }
    if (canEditSheet(sh)) request({ type: 'sheet.upsert', sheet: sh });
    request({ type: 'chat', text: '💀 ' + sh.name + ' death save: ' + r.total + ' → ' + out + ' (' + sh.deathSaves.s + ' ✓ / ' + sh.deathSaves.f + ' ✗)' });
  }
  function rest(s, kind) {
    const sh = openSheet && openSheet.id === s.id ? openSheet : N.clone(s); const E = ED();
    for (const r of sh.resources) if (r.reset === 'short' || (kind === 'long' && r.reset === 'long')) r.cur = r.max;
    sh.spellcasting.pact.used = 0;
    if (kind === 'long') {
      sh.hp.cur = N.hpMax(sh, E); sh.hp.temp = 0; sh.deathSaves = { s: 0, f: 0 };
      for (let i = 1; i <= 9; i++) sh.spellcasting.slots[i].used = 0;
      const total = (String(sh.hitDice).match(/^(\d+)d/) || [0, sh.level])[1]; sh.hitDiceLeft = Math.min(Number(total) || sh.level, sh.hitDiceLeft + Math.max(1, Math.floor((Number(total) || sh.level) / 2)));
      if (sh.exhaustion > 0) sh.exhaustion -= 1;
    }
    request({ type: 'sheet.upsert', sheet: N.clone(sh) }); request({ type: 'chat', text: (kind === 'long' ? '🛏 ' : '☕ ') + sh.name + ' takes a ' + kind + ' rest.' });
    if (openSheet && openSheet.id === s.id) renderSheetModal(false);
  }
  function castSpell(s, sp) {
    const sh = openSheet && openSheet.id === s.id ? openSheet : N.clone(s); const sc = sh.spellcasting;
    let used = 0; for (let lv = sp.level; lv <= 9; lv++) if (sc.slots[lv].max - sc.slots[lv].used > 0) { sc.slots[lv].used++; used = lv; break; }
    if (!used && sc.pact.max - sc.pact.used > 0 && sc.pact.level >= sp.level) { sc.pact.used++; used = sc.pact.level; }
    if (!used) return toast('No spell slots left for ' + sp.name + ' (level ' + sp.level + ' or higher)', true);
    if (sp.conc) sh.concentration = sp.name;
    request({ type: 'sheet.upsert', sheet: N.clone(sh) }); request({ type: 'chat', text: '✨ ' + sh.name + ' casts ' + sp.name + (used > sp.level ? ' at level ' + used : '') + (sp.conc ? ' (concentration)' : '') });
    if (openSheet && openSheet.id === s.id) renderSheetModal(false);
  }
  // quick damage / heal / temp HP for any creature you control
  function openHpDialog(id) {
    const sh = S.sheets[id]; if (!sh) return;
    const m = modal('❤ ' + sh.name + ': ' + sh.hp.cur + ' / ' + N.hpMax(sh, ED()) + ' HP' + (sh.hp.temp ? ' (+' + sh.hp.temp + ' temp)' : ''));
    const amt = el('input', { type: 'number', value: '', placeholder: 'Amount', style: 'width:110px;font-size:1.3rem' });
    const type = el('select', null, el('option', { value: '', text: 'Damage type (optional)' }), ...N.DAMAGE_TYPES.map(t => el('option', { value: t, text: t })));
    const go = mode => { const n = Number(amt.value) || 0; if (n <= 0) return toast('Type an amount first', true); request({ type: 'hp', id, mode, amount: n, dtype: type.value }); closeModal(); };
    m.append(el('div', { class: 'row' }, amt, type), el('div', { class: 'row', style: 'margin-top:12px' },
      el('button', { class: 'pink grow', text: '💥 Damage', onclick: () => go('dmg') }), el('button', { class: 'primary grow', text: '💚 Heal', onclick: () => go('heal') }), el('button', { class: 'grow', text: '🛡 Temp HP', onclick: () => go('temp') })),
      el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Damage uses temporary HP first and works out resistance, immunity and vulnerability from the sheet. Concentration saves and death saves are reminded in chat.' }));
    setTimeout(() => amt.focus(), 0);
  }

  // ================= IMPORT CHARACTERS =================
  function importCharacterFile() {
    const m = modal('⇩ Import a character');
    const inp = el('input', { type: 'file', accept: '.json,application/json,.txt', multiple: true, class: 'hidden' });
    const ta = el('textarea', { rows: 5, placeholder: '…or paste the file\'s text here', style: 'width:100%;font-family:monospace;font-size:12px' });
    const go = async objs => { const out = []; for (const o of objs) { try { const l = N.importSheets(o); out.push(...l); if (l.skipped && l.skipped.length) toast('Skipped (no stats found): ' + l.skipped.join(', ') + '. Open their sheet in Roll20 once, then export again.', true); } catch (e) { toast(e.message, true); } } if (out.length) handleIncomingCharacter(out); };
    inp.onchange = async () => { const objs = []; for (const f of inp.files) { try { objs.push(JSON.parse(await f.text())); } catch (e) { toast('"' + f.name + '" couldn\'t be read: it isn\'t a character file', true); } } go(objs); };
    m.append(el('p', { text: 'Bring in characters from:' }),
      el('ul', { class: 'dim', style: 'margin:0 0 8px 18px;line-height:1.6' },
        el('li', { text: 'Table Forge (a character you exported, or a library file)' }),
        el('li', null, el('b', { text: 'Roll20' }), ' — characters on the "D&D 5E by Roll20" sheet, using Table Forge\'s own Roll20 exporter (see below)'),
        el('li', { text: 'D&D 5e API monster files (dnd5eapi.co)' })),
      el('details', { class: 'ms-adv r20help', open: true }, el('summary', { text: '⚒ Getting characters out of Roll20' }),
        el('ol', { style: 'margin:6px 0 6px 18px;line-height:1.55;font-size:.9rem' },
          el('li', null, 'Add the exporter to your browser\'s bookmarks bar: ', DESKTOP ? el('button', { class: 'small primary', text: '🌐 Open the exporter page in my browser', onclick: () => window.tfDesktop.openExternal(WEB_URL + 'roll20-export.html') })
            : el('a', { class: 'r20bm', href: 'javascript:' + encodeURIComponent(R20_EXPORT), title: 'Drag me to your bookmarks bar', onclick: e => { e.preventDefault(); toast('Drag this button onto your bookmarks bar (Ctrl+Shift+B shows it), then click it on your Roll20 game page'); }, text: '⚒ Roll20 → Table Forge' }),
            ' ', el('button', { class: 'small ghost', text: 'Copy bookmark link', title: 'For making the bookmark by hand: paste this as the bookmark\'s address', onclick: () => { copyText('javascript:' + encodeURIComponent(R20_EXPORT)); setTimeout(() => toast('Make a new bookmark and paste this as its address (URL)'), 600); } })),
          el('li', { text: 'Open your Roll20 game (the page with the map) and click the bookmark.' }),
          el('li', { text: 'Tick your characters and press Save file (or Copy, then paste below).' }),
          el('li', { text: 'Pick that file here.' })),
        el('div', { class: 'dim', style: 'font-size:.8rem' }, 'Bookmark does nothing? On the Roll20 page press F12 → Console, ', el('button', { class: 'small ghost', text: 'copy the script', onclick: () => { copyText(R20_EXPORT); setTimeout(() => toast('Paste it into the Roll20 console and press Enter'), 600); } }), ', paste it there and press Enter (Brave/Chrome may ask you to type "allow pasting" first).')),
      el('button', { class: 'primary', style: 'width:100%', text: '📂 Pick a file…', onclick: () => inp.click() }), inp, ta,
      el('div', { class: 'row', style: 'margin-top:6px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
        el('button', { class: 'pink', text: 'Import pasted text', onclick: () => { const t = ta.value.trim(); if (!t) return toast('Paste the file\'s text first', true); let o; try { o = JSON.parse(t); } catch (e) { return toast('That text isn\'t a character file (it should start with { )', true); } go([o]); } })));
  }
  function handleIncomingCharacter(obj) {
    let list; try { list = Array.isArray(obj) && obj.length && obj[0] && obj[0].abil ? obj : N.importSheets(obj); } catch (e) { toast(e.message, true); return; }
    const m = modal(list.length === 1 ? 'Add ' + list[0].name + '?' : 'Add ' + list.length + ' characters?');
    const picks = list.map(() => el('input', { type: 'checkbox', checked: true }));
    for (const [i, sh] of list.entries()) m.append(el(list.length > 1 ? 'label' : 'div', { class: 'row importrow', style: 'align-items:center;margin-bottom:8px' }, list.length > 1 ? picks[i] : null,
      el('div', { class: 'avatar', style: 'width:56px;height:56px;flex:none;' + (sh.portrait ? 'background-image:url("' + sh.portrait.replace(/"/g, '%22') + '")' : '') }, sh.portrait ? '' : (sh.name[0] || '?').toUpperCase()),
      el('div', null, el('div', { style: 'font-size:18px;font-weight:700', text: sh.name + (sh.source && sh.source.from === 'roll20' ? '  (from Roll20)' : '') }),
        el('div', { class: 'dim', text: [sh.species, sh.cls && sh.cls + (/\d/.test(sh.cls) ? '' : ' ' + sh.level), sh.kind === 'monster' && sh.cr && 'CR ' + sh.cr].filter(Boolean).join(' · ') + ' · AC ' + sh.ac + ' · ' + sh.hp.max + ' HP' },),
        el('div', { class: 'mono dim', style: 'font-size:12px', text: N.ABILS.map(a => a + ' ' + N.abilScore(sh, a)).join('  ') + ' · ' + sh.attacks.length + ' attacks · ' + sh.spells.length + ' spells · ' + sh.inventory.length + ' items' }))));
    if (list.some(sh => sh.source && sh.source.from === 'roll20')) m.append(el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Check the sheet after importing: Roll20 macros and custom roll formulas don\'t come across, and anything the sheet worked out with its own formulas is recalculated by Table Forge.' }));
    m.append(el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'primary', text: 'Add to game', onclick: () => {
      let n = 0;
      for (const [i, sh] of list.entries()) { if (list.length > 1 && !picks[i].checked) continue; sh.id = undefined; if (!isGM() || sh.kind === 'pc') sh.ownerId = me.id; else sh.ownerId = null; if (!isGM()) sh.kind = 'pc'; request({ type: 'sheet.upsert', sheet: sh }); n++; }
      closeModal(); toast(n === 1 ? list[0].name + ' added!' : n + ' characters added!'); selectTab('sheets'); } })));
  }
  function checkPendingImport() { }

/*FEATURES*/
  // ================= INSTALL AS AN APP =================
  let installEvt = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function updateInstallBar() {
    const bar = $('#installBar'); if (!bar) return;
    if (DESKTOP) {
      const u = window.tfDesktop.getUpdate();
      if (u && u.available) { bar.classList.remove('hidden'); $('#installBar b').textContent = 'Update available: version ' + u.version; $('#installSub').textContent = "You have version " + window.tfDesktop.version + ". Download the new one and install it over this one. Your games are kept."; $('#installBtn').textContent = window.tfDesktop.canAutoUpdate ? 'Update now' : 'Download update'; if (window.tfDesktop.canAutoUpdate) $('#installSub').textContent = 'You have version ' + window.tfDesktop.version + '. One click and it updates and reopens. Your games are kept.'; }
      else bar.classList.add('hidden');
      return;
    }
    bar.classList.add('hidden'); return; // the web version plays right in the browser: nothing to install
    bar.classList.remove('hidden');
    if (window.matchMedia('(pointer:coarse)').matches) { $('#installBar b').textContent = 'Add to your home screen'; $('#installSub').textContent = 'Put Table Forge on your phone\'s home screen. It opens full screen, like an app.'; }
    $('#installBtn').textContent = installEvt ? 'Install app' : 'How to install';
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; updateInstallBar(); });
  window.addEventListener('appinstalled', () => { installEvt = null; LS.set('tf-installed', true); updateInstallBar(); toast('Installed! Open Table Forge from your desktop or Start menu / Applications.'); });
  $('#installBtn').onclick = async () => {
    if (DESKTOP) { if (window.tfDesktop.canAutoUpdate) startUpdate(); else window.tfDesktop.openExternal(window.tfDesktop.getUpdate().url); return; }
    if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r && r.outcome === 'accepted') { LS.set('tf-installed', true); } installEvt = null; updateInstallBar(); return; }
    const ua = navigator.userAgent; const m = modal('Install Table Forge');
    const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
    const isFirefox = /Firefox/.test(ua);
    const steps = isIOS ? ['Tap the Share button (the square with an arrow).', "Tap 'Add to Home Screen', then 'Add'."]
      : isSafari ? ["In the menu bar, choose File → 'Add to Dock…'.", "Click 'Add'. Table Forge now has its own icon in your Dock."]
      : isFirefox ? ["Firefox can't install web apps on computers. Open this same page in Chrome or Microsoft Edge (Edge comes with Windows) and click 'Install app' there."]
      : ['Look for the install icon (a small screen with a down-arrow) at the right end of the address bar, and click it.', "Or open the browser menu (⋮) → 'Cast, save and share' → 'Install page as app' (Chrome), or '…' → Apps → 'Install this site as an app' (Edge)."];
    m.append(el('ol', { class: 'steps' }, ...steps.map(t => el('li', { text: t }))),
      el('p', { class: 'dim', text: "Once it's installed, open it like any other app. Your games are kept, and it updates itself whenever the online version changes." }),
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Already installed, hide this', onclick: () => { LS.set('tf-installed', true); updateInstallBar(); closeModal(); } })));
  };
  function startUpdate() {
    const go = () => saveNow().then(() => {
      if (role === 'host' && S) LS.set('tf-resume-host', { id: S.id, at: Date.now() });
      const m = modal('Updating Table Forge');
      const bar = el('div', { style: 'height:10px;background:var(--cyan);width:0%;box-shadow:0 0 10px var(--cyan);transition:width .2s' });
      const txt = el('p', { class: 'dim', text: 'Downloading the new version…' });
      m.append(txt, el('div', { style: 'background:#0a0f1c;border:1px solid var(--line);border-radius:4px;overflow:hidden' }, bar),
        el('p', { class: 'dim', style: 'font-size:14px', text: 'The app closes, installs the update and opens again by itself. Your games are kept.' }));
      $('#overlay .x').remove();
      window.tfDesktop.installUpdate(p => { bar.style.width = p + '%'; txt.textContent = p >= 100 ? 'Installing… the app will reopen in a moment.' : 'Downloading the new version… ' + p + '%'; })
        .catch(err => {
          closeModal();
          const f = modal("The update didn't finish");
          f.append(el('p', { class: 'dim', text: (err && err.message ? err.message + '. ' : '') + 'You can download it yourself instead. Your games are safe.' }),
            el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Open download page', onclick: () => { window.tfDesktop.openExternal(window.tfDesktop.getUpdate().url); closeModal(); } })));
        });
    });
    if (role === 'host' && net.conns.size) askConfirm('Update now?', 'The app restarts to update, so your players will be disconnected for about a minute. Your game reopens by itself and they reconnect automatically.', 'Update now', go);
    else go();
  }
  if (DESKTOP) {
    window.tfDesktop.onUpdate(() => { updateInstallBar(); if (S) toast('A new version of Table Forge is available. Update from the home screen.'); });
    if (window.tfDesktop.onCloseRequested) window.tfDesktop.onCloseRequested(() => { // the window's close button (Rust app)
      const close = () => saveNow().then(() => window.tfDesktop.closeNow());
      if (role === 'host' && net.conns.size) askConfirm('Close Table Forge?', 'Players are connected to your game. They will be disconnected until you open it again. Your game is saved.', 'Close anyway', close);
      else close();
    });
  }
  if (ONLINE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });


  // ================= START =================
  function start() {
    updateInstallBar();
    const h = location.hash;
    showHome();
    const j = h.match(/join=([A-Za-z0-9]+)/), ho = h.match(/host=([A-Za-z0-9]+)/);
    if (j) { $('#joinCode').value = j[1]; if (me.name) joinGame(j[1]); else { $('#home').classList.add('invited'); toast("Type your name, then press 'Join game'"); $('#myName').focus(); } }
    else if (ho) DB.get(ho[1]).then(g => { if (g && me.name) hostGame(g); }).catch(() => { });
    else { const r = LS.get('tf-resume-host', null); LS.del('tf-resume-host'); if (r && Date.now() - r.at < 15 * 60e3) DB.get(r.id).then(g => { if (g && me.name) { hostGame(g); toast('Updated! Your game is open again.'); } }).catch(() => { }); }
  }
  start();
})();
