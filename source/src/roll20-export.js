// Table Forge · Roll20 character exporter.
// Runs inside your Roll20 game page (as a bookmark, or pasted into the browser console).
// It reads the characters you're allowed to edit straight from Roll20 and saves them as one file
// that Table Forge imports (Sheets tab → ⇩ Import). Nothing is sent anywhere; the file is saved on your computer.
(function () {
  'use strict';
  var C = window.Campaign;
  if (!C || !C.characters || !/roll20\.net$/.test(location.hostname)) {
    alert('Open your Roll20 game first (the page with the map, at app.roll20.net/editor), then click this again.');
    return;
  }
  var old = document.getElementById('tf-r20-export'); if (old) old.remove();
  var me = window.currentPlayer || null;
  var isGM = !!(window.is_gm || (me && me.attributes && me.attributes.isGM)) || (document.body && document.body.classList.contains('is-gm'));
  var myId = me && (me.id || (me.attributes && me.attributes.id));
  function canSee(ch) {
    if (isGM) return true;
    var by = String((ch.attributes && ch.attributes.controlledby) || '');
    return by.indexOf('all') >= 0 || (myId && by.indexOf(myId) >= 0);
  }
  var chars = C.characters.models.filter(canSee).sort(function (a, b) { return String(a.attributes.name).localeCompare(String(b.attributes.name)); });

  // ---- a small window over the Roll20 page ----
  var box = document.createElement('div'); box.id = 'tf-r20-export';
  box.style.cssText = 'position:fixed;z-index:2147483647;top:60px;left:50%;transform:translateX(-50%);width:min(460px,94vw);max-height:80vh;display:flex;flex-direction:column;background:#1d1a16;color:#f1e6d0;border:2px solid #d4a017;border-radius:10px;box-shadow:0 10px 40px #000c;font:14px system-ui,sans-serif';
  var css = 'button{font:inherit;cursor:pointer;border-radius:6px;padding:7px 12px;border:1px solid #d4a017;background:#2b2620;color:#f1e6d0}button.go{background:#d4a017;color:#1d1a16;font-weight:700}button:disabled{opacity:.5;cursor:default}label{display:flex;gap:8px;align-items:center;padding:4px 2px;cursor:pointer}';
  box.innerHTML = '<style>#tf-r20-export ' + css.replace(/\}(?=.)/g, '}#tf-r20-export ') + '</style>' +
    '<div style="padding:12px 14px;border-bottom:1px solid #d4a01755;display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:16px">⚒ Export to Table Forge</b><button data-x title="Close">✕</button></div>' +
    '<div style="padding:8px 14px;color:#c9b99a;font-size:12.5px">' + (chars.length ? 'Pick the characters to bring over. ' + (isGM ? 'As the GM you can export every character in this game.' : 'You can export the characters you control.') : 'No characters you can edit were found in this game.') + '</div>' +
    '<div data-list style="overflow:auto;padding:0 14px;flex:1"></div>' +
    '<div style="padding:10px 14px;border-top:1px solid #d4a01755;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button data-all>Select all</button><span data-msg style="flex:1;font-size:12.5px;color:#c9b99a"></span><button data-copy>Copy</button><button class="go" data-save>Save file</button></div>';
  document.body.appendChild(box);
  var list = box.querySelector('[data-list]'), msg = box.querySelector('[data-msg]');
  chars.forEach(function (ch) {
    var l = document.createElement('label');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = ch.id; cb.checked = chars.length <= 6;
    var img = document.createElement('span'); img.style.cssText = 'width:28px;height:28px;border-radius:50%;background:#444 center/cover;flex:none;' + (ch.attributes.avatar ? 'background-image:url("' + String(ch.attributes.avatar).replace(/"/g, '%22') + '")' : '');
    var t = document.createElement('span'); t.textContent = ch.attributes.name || 'Unnamed';
    l.appendChild(cb); l.appendChild(img); l.appendChild(t); list.appendChild(l);
  });
  box.querySelector('[data-x]').onclick = function () { box.remove(); };
  box.querySelector('[data-all]').onclick = function () { var cbs = list.querySelectorAll('input'); var all = [].every.call(cbs, function (c) { return c.checked; }); [].forEach.call(cbs, function (c) { c.checked = !all; }); };

  // ---- reading one character (Roll20 only loads stats when needed, so ask for them) ----
  function wait(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }
  function load(coll) {
    try {
      if (!coll || coll.backboneFirebase || typeof window.BackboneFirebase !== 'function') return Promise.resolve();
      coll.backboneFirebase = new window.BackboneFirebase(coll);
      return wait(coll.backboneFirebase.reference.once('value'), 8000);
    } catch (e) { return Promise.resolve(); }
  }
  function blob(ch, name) { return new Promise(function (ok) { try { if (typeof ch._getLatestBlob !== 'function') return ok(''); var done = false; ch._getLatestBlob(name, function (v) { done = true; ok(v || (ch._blobcache && ch._blobcache[name]) || ''); }); setTimeout(function () { if (!done) ok((ch._blobcache && ch._blobcache[name]) || ''); }, 3000); } catch (e) { ok(''); } }); }
  function one(ch) {
    return Promise.all([load(ch.attribs), load(ch.abilities)]).then(function () { return Promise.all([blob(ch, 'bio'), isGM ? blob(ch, 'gmnotes') : '', blob(ch, 'defaulttoken')]); }).then(function (b) {
      var a = ch.attributes;
      return { name: a.name || '', avatar: a.avatar || '', bio: b[0] || '', gmnotes: b[1] || '', defaulttoken: b[2] || '', tags: a.tags || '', controlledby: a.controlledby || '',
        attribs: (ch.attribs ? ch.attribs.models : []).map(function (m) { var x = m.attributes; return { name: x.name, current: x.current, max: x.max, id: x.id }; }),
        abilities: (ch.abilities ? ch.abilities.models : []).map(function (m) { var x = m.attributes; return { name: x.name, description: x.description, istokenaction: x.istokenaction, action: x.action, order: x.order }; }) };
    });
  }
  function gather() {
    var ids = [].filter.call(list.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    if (!ids.length) { msg.textContent = 'Tick at least one character'; return Promise.resolve(null); }
    [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; });
    var out = [], i = 0;
    function next() {
      if (i >= ids.length) return Promise.resolve();
      var ch = C.characters.get(ids[i++]); msg.textContent = 'Reading ' + i + ' of ' + ids.length + '… ' + (ch ? ch.attributes.name : '');
      return (ch ? one(ch).then(function (d) { out.push(d); }) : Promise.resolve()).then(next);
    }
    return next().then(function () {
      [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = false; });
      var empty = out.filter(function (c) { return !c.attribs.length; }).map(function (c) { return c.name; });
      msg.textContent = out.length + ' character' + (out.length === 1 ? '' : 's') + ' ready' + (empty.length ? ' · no stats found for ' + empty.join(', ') + ' (open their sheet once, then try again)' : '');
      return { exporter: 'Table Forge Roll20 export', version: 1, exportedAt: new Date().toISOString(), game: (C.attributes && C.attributes.name) || document.title, characters: out };
    });
  }
  box.querySelector('[data-save]').onclick = function () {
    gather().then(function (data) {
      if (!data) return;
      var name = (data.characters.length === 1 ? data.characters[0].name : 'roll20-characters').replace(/[^\w \-]+/g, '').trim() || 'roll20-characters';
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = name + ' (Table Forge).json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      msg.textContent += ' · saved. In Table Forge: Sheets → ⇩ Import → pick the file.';
    });
  };
  box.querySelector('[data-copy]').onclick = function () {
    gather().then(function (data) {
      if (!data) return;
      var text = JSON.stringify(data);
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { msg.textContent += ' · copied. In Table Forge: Sheets → ⇩ Import → paste.'; }, function () { msg.textContent = 'Couldn\'t copy (too big?). Use Save file instead.'; });
    });
  };
})();
