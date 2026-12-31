/* Demo glue: runs the real server code in the browser. Loaded before app.js. */
(function () {
  var realFetch = window.fetch.bind(window);
  var CK = 'demo.cookies', jarData = {};
  try { jarData = JSON.parse(sessionStorage.getItem(CK) || '{}'); } catch (e) {}
  var jar = { get: function () { return jarData; }, set: function (k, v) { jarData[k] = v; sessionStorage.setItem(CK, JSON.stringify(jarData)); }, clear: function (k) { delete jarData[k]; sessionStorage.setItem(CK, JSON.stringify(jarData)); } };
  var BUILD = 'bmyc6qtzy', DB = 'school-demo-' + BUILD, engine = null, resolveReady, ready = new Promise(function (r) { resolveReady = r; });
  var status = document.createElement('div');
  status.id = 'demo-loading';
  status.style.cssText = 'position:fixed;inset:0;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px system-ui;z-index:9999;text-align:center;padding:20px';
  status.innerHTML = '<b>Starting the demo…</b><p style="max-width:420px;color:#555">The school database is starting inside your browser. The first visit downloads about 16 MB, later visits are quick.</p>';
  document.addEventListener('DOMContentLoaded', function () { if (!engine) document.body.appendChild(status); });

  (async function () {
    try {
      try { if (indexedDB.databases) (await indexedDB.databases()).forEach(function (d) { if (d.name && d.name.indexOf('school-demo') >= 0 && d.name.indexOf(BUILD) < 0) indexedDB.deleteDatabase(d.name); }); } catch (e) {}
      var mod = await import('./engine.js');
      var wasm = WebAssembly.compileStreaming(realFetch('pglite.wasm'));
      var initdb = WebAssembly.compileStreaming(realFetch('initdb.wasm'));
      var bundle = realFetch('pglite.data').then(function (r) { return r.blob(); });
      engine = await mod.boot({ dataDir: 'idb://' + DB, wasmModule: await wasm, initdbWasmModule: await initdb, fsBundle: await bundle, seedSql: function () { return realFetch('seed.sql').then(function (r) { return r.text(); }); }, jar: jar });
      window.__demoDb = engine.db;
      status.remove(); resolveReady();
    } catch (e) {
      console.error(e); status.innerHTML = '<b>The demo could not start.</b><p style="max-width:460px;color:#555">This browser may not support what the demo needs (WebAssembly and IndexedDB). Try a recent Chrome, Edge, Firefox or Safari, and not a private window.</p>';
    }
  })();

  function hdrs(h) { var o = {}; if (!h) return o; if (h.forEach && !Array.isArray(h)) { h.forEach(function (v, k) { o[k] = v; }); return o; } if (Array.isArray(h)) { h.forEach(function (p) { o[p[0]] = p[1]; }); return o; } return Object.assign(o, h); }
  async function toBytes(b) { if (b == null) return undefined; if (typeof b === 'string') return new TextEncoder().encode(b); if (b instanceof Blob) return new Uint8Array(await b.arrayBuffer()); if (b instanceof ArrayBuffer) return new Uint8Array(b); if (ArrayBuffer.isView(b)) return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); return new TextEncoder().encode(String(b)); }
  async function api(url, init) {
    init = init || {}; await ready;
    var h = hdrs(init.headers), body = await toBytes(init.body);
    if (body && !h['content-type'] && !h['Content-Type']) h['content-type'] = 'application/json';
    var r = await engine.handle((init.method || 'GET').toUpperCase(), url, h, body);
    var nobody = r.status === 204 || r.status === 304;
    return new Response(nobody ? null : r.body, { status: r.status, headers: r.headers });
  }
  window.fetch = function (url, init) {
    var u = typeof url === 'string' ? url : (url && url.url) || '';
    if (u.indexOf('/api/') === 0) return api(u, init);
    return realFetch(url, init);
  };

  // Downloads (<a href="/api/..." download>)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="/api/"]'); if (!a) return;
    ev.preventDefault();
    api(a.getAttribute('href')).then(async function (r) {
      var blob = await r.blob(), cd = r.headers.get('content-disposition') || '', m = /filename="?([^";]+)"?/.exec(cd);
      var l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = m ? m[1] : 'download.csv'; document.body.appendChild(l); l.click(); l.remove();
    });
  }, true);

  // Photos (<img src="/api/photo/...">)
  var PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  function fix(img) {
    var s = img.getAttribute && img.getAttribute('src'); if (!s || s.indexOf('/api/') !== 0) return;
    img.setAttribute('src', PX);
    api(s).then(async function (r) { if (!r.ok) throw 0; var b = await r.blob(); if (!b.size) throw 0; img.setAttribute('src', URL.createObjectURL(b)); }).catch(function () { img.dispatchEvent(new Event('error')); });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') fix(m.target);
      else m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') fix(n); else if (n.querySelectorAll) n.querySelectorAll('img').forEach(fix); });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  // Login helpers and reset
  var USERS = [
    ['Owner (platform)', 'owner@platform.local'],
    ['Sunrise admin', 'admin@school.local'],
    ['Class teacher', 'teacher@school.local'],
    ['Maths teacher', 'maths@school.local'],
    ['English teacher', 'english@school.local'],
    ['Parent', 'parent@school.local'],
    ['Greenfield parent', 'parent@greenfield.local'],
    ['Greenfield admin', 'admin@greenfield.local'],
    ['Greenfield class teacher', 'classteacher@greenfield.local'],
    ['Greenfield science teacher', 'science@greenfield.local'],
  ];
  async function reset() {
    if (!confirm('Reset the demo to its starting data? Your changes in this browser will be lost.')) return;
    try { if (window.__demoDb) await window.__demoDb.close(); } catch (e) {}
    sessionStorage.removeItem(CK);
    var dbs = (indexedDB.databases ? await indexedDB.databases() : []);
    await Promise.all(dbs.filter(function (d) { return d.name && d.name.indexOf('school-demo') >= 0; }).map(function (d) { return new Promise(function (res) { var q = indexedDB.deleteDatabase(d.name); q.onsuccess = q.onerror = q.onblocked = function () { res(); }; }); }));
    location.reload();
  }
  document.addEventListener('DOMContentLoaded', function () {
    var login = document.getElementById('login'); if (!login) return;
    var box = document.createElement('div');
    box.style.cssText = 'margin-top:18px;padding:12px;border:1px dashed #9aa;border-radius:8px;font-size:14px';
    box.innerHTML = '<b>Demo</b><p style="margin:6px 0">This is the full school app running in your browser with invented data. Nothing is sent anywhere. Pick a login (password for all: <code>demo1234</code>).</p>' +
      '<div id="demo-users"></div>' +
      '<p style="margin:8px 0 0;color:#555">Not in the demo: real email/SMS/WhatsApp, real payments (online pay uses a mock), bus tracking from a driver phone, biometric devices.</p>' +
      '<p style="margin:6px 0 0"><a href="#" id="demo-reset">Reset demo data</a></p>';
    login.appendChild(box);
    var wrap = box.querySelector('#demo-users');
    var GROUPS = [
      ['Platform', [['Owner (platform)', 'Owner: platform view across schools']]],
      ['Sunrise Public School', [['Sunrise admin', 'Admin: fees, analytics, staff, everything'], ['Class teacher', 'Class teacher: attendance, homework, own class'], ['Maths teacher', 'Subject teacher: Maths classes'], ['English teacher', 'Subject teacher: English classes'], ['Parent', 'Parent: two children, fees, homework, quizzes']]],
      ['Greenfield Academy', [['Greenfield admin', 'Admin: a second, separate school'], ['Greenfield class teacher', 'Class teacher'], ['Greenfield science teacher', 'Subject teacher: Science'], ['Greenfield parent', 'Parent']]]
    ];
    var byLabel = {}; USERS.forEach(function (u) { byLabel[u[0]] = u; });
    function mk(u, cap) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = u[0]; b.title = cap; b.style.cssText = 'padding:4px 8px;font-size:13px;width:auto';
      b.onclick = function () { document.getElementById('em').value = u[1]; document.getElementById('pw').value = 'demo1234'; document.getElementById('lf').requestSubmit(); };
      return b;
    }
    var used = {};
    try {
      GROUPS.forEach(function (g) {
        var h = document.createElement('div'); h.style.cssText = 'margin:10px 0 4px;font-weight:bold;font-size:13px'; h.textContent = g[0]; wrap.appendChild(h);
        g[1].forEach(function (it) {
          var u = byLabel[it[0]]; if (!u) return; used[u[0]] = 1;
          var r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:8px;margin:3px 0';
          r.appendChild(mk(u, it[1]));
          var c = document.createElement('span'); c.className = 'muted'; c.textContent = it[1]; r.appendChild(c); wrap.appendChild(r);
        });
      });
    } catch (e) { console.error(e); }
    USERS.forEach(function (u) { if (!used[u[0]]) wrap.appendChild(mk(u, '')); });
    try {
      var tips = document.createElement('div'); tips.className = 'hint'; tips.style.marginTop = '10px';
      tips.innerHTML = '<b>What you can try</b><ul style="margin:6px 0 0;padding-left:18px">' +
        '<li>As admin, open Fee analytics.</li>' +
        '<li>As parent, switch child at the top of the sidebar.</li>' +
        '<li>As a teacher, mark attendance and set homework, then log in as parent to see it.</li>' +
        '<li>As owner, compare the two schools.</li>' +
        '<li>Print buttons need pop-ups allowed.</li>' +
        '<li>Use Reset demo data below to start over.</li></ul>' +
        '<p style="margin:6px 0 0">All data is invented and stays in this browser only.</p>';
      box.insertBefore(tips, wrap.nextSibling);
    } catch (e) { console.error(e); }
    box.querySelector('#demo-reset').onclick = function (e) { e.preventDefault(); reset(); };
    var pill = document.createElement('a'); pill.href = '#'; pill.textContent = 'Demo · reset data';
    pill.style.cssText = 'position:fixed;right:10px;bottom:10px;background:#222;color:#fff;padding:4px 10px;border-radius:14px;font:12px system-ui;opacity:.8;z-index:50;text-decoration:none';
    pill.onclick = function (e) { e.preventDefault(); reset(); };
    document.body.appendChild(pill);
  });
})();
