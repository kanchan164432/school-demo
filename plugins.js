window.SCHOOL_PLUGINS = window.SCHOOL_PLUGINS || [];
;(function(){
(function () {
  const KC = { holiday: '#c0392b', exam: '#2b4c9b', event: '#1e8449', ptm: '#b9770e' };
  const KL = { holiday: 'Holiday', exam: 'Exam', event: 'Event', ptm: 'PTM' };
  if (!document.getElementById('cal-style')) {
    const st = document.createElement('style'); st.id = 'cal-style';
    st.textContent = '.cgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.cgrid .ch{font-weight:700;text-align:center;padding:4px;background:#eef1f7}.cgrid .cd{min-height:70px;border:1px solid #e1e5ee;padding:2px;font-size:12px;background:#fff;overflow:hidden}.cgrid .cd.off{background:#f7f7f9}.cgrid .cd.today{outline:2px solid #2b4c9b}.cgrid .cn{color:#666}.cev{display:block;color:#fff;border-radius:3px;padding:0 3px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    document.head.appendChild(st);
  }
  const kindTag = (k) => '<span class="tag" style="background:' + (KC[k] || '#555') + ';color:#fff">' + (KL[k] || k) + '</span>';
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
  const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  window.SCHOOL_PLUGINS.push({ id: 'calendar', label: 'Calendar', roles: 'at', group: 'Daily work', feature: 'calendar',
    view: async (el, { api, esc, toast, table, hint, todayIso, me, $ }) => {
      const t = todayIso(); let y = +t.slice(0, 4), m = +t.slice(5, 7) - 1;
      const admin = me.role === 'admin';
      el.innerHTML = '<h1>Calendar</h1>' + hint('<b>School year at a glance:</b> holidays, exams, events and parent-teacher meetings. ' + (admin ? 'Add them here and parents see them in the parent app.' : 'Read only for teachers.')) +
        '<div class="panel"><div class="bar"><button type="button" class="sec" id="cp">&laquo; Prev</button><b id="cm" style="min-width:140px;text-align:center"></b><button type="button" class="sec" id="cnx">Next &raquo;</button> ' + Object.keys(KL).map(kindTag).join(' ') + '</div><div id="cg"></div></div>' +
        (admin ? '<div class="panel"><h2>Add to calendar</h2><div class="bar"><label>Title<input id="et" maxlength="80"></label><label>Kind<select id="ek">' + Object.keys(KL).map((k) => '<option value="' + k + '">' + KL[k] + '</option>').join('') + '</select></label><label>From<input type="date" id="es" value="' + t + '"></label><label>To (optional)<input type="date" id="ee"></label><label>Note<input id="en" maxlength="300"></label><button id="ea" type="button">Add</button></div></div>' : '') +
        '<div class="panel"><h2>Upcoming</h2><div id="cu"></div></div>';
      const drawMonth = async () => {
        const last = new Date(y, m + 1, 0).getDate();
        const ev = await api('GET', '/calendar?from=' + iso(y, m, 1) + '&to=' + iso(y, m, last));
        $('#cm').textContent = new Date(y, m, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
        const first = (new Date(y, m, 1).getDay() + 6) % 7; let h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => '<div class="ch">' + d + '</div>').join('');
        for (let i = 0; i < first; i++) h += '<div class="cd off"></div>';
        for (let d = 1; d <= last; d++) {
          const ds = iso(y, m, d), es = ev.filter((e) => e.start_day <= ds && e.end_day >= ds);
          h += '<div class="cd' + (ds === t ? ' today' : '') + '"><span class="cn">' + d + '</span>' + es.map((e) => '<span class="cev" style="background:' + (KC[e.kind] || '#555') + '" title="' + esc(e.title) + '">' + esc(e.title) + '</span>').join('') + '</div>';
        }
        $('#cg').innerHTML = '<div class="cgrid">' + h + '</div>';
      };
      const drawList = async () => {
        const l = await api('GET', '/calendar?from=' + t);
        $('#cu').innerHTML = l.length ? table(['Date', 'Event', 'Kind', 'Note', ''], l.map((e) => '<tr><td>' + fmt(e.start_day) + (e.end_day !== e.start_day ? ' to ' + fmt(e.end_day) : '') + '</td><td>' + esc(e.title) + '</td><td>' + kindTag(e.kind) + '</td><td>' + esc(e.note || '') + '</td><td>' + (admin ? '<button type="button" class="sec del" data-id="' + e.id + '">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">Nothing coming up.</p>';
      };
      const all = () => Promise.all([drawMonth(), drawList()]);
      $('#cp').addEventListener('click', () => { if (--m < 0) { m = 11; y--; } drawMonth(); });
      $('#cnx').addEventListener('click', () => { if (++m > 11) { m = 0; y++; } drawMonth(); });
      $('#cu').addEventListener('click', async (e) => { const b = e.target.closest('.del'); if (!b || !confirm('Delete this entry?')) return; await api('DELETE', '/calendar/' + b.dataset.id); toast('Deleted.'); all(); });
      const add = $('#ea');
      if (add) add.addEventListener('click', async () => {
        await api('POST', '/calendar', { title: $('#et').value, kind: $('#ek').value, start_day: $('#es').value, end_day: $('#ee').value || $('#es').value, note: $('#en').value });
        $('#et').value = ''; $('#en').value = ''; $('#ee').value = ''; toast('Added.'); all();
      });
      all();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'leave', label: 'Leave requests', roles: 'at', group: 'Daily work', feature: 'leave',
    view: async (el, { api, esc, toast, table, hint, $ }) => {
      el.innerHTML = '<h1>Leave requests</h1>' + hint('<b>Parents ask for leave in the parent app.</b> Pending requests are on top. Approve or reject, with a short remark the parent can read. Class teachers see their own class only.') + '<div class="panel"><div id="ls"></div></div>';
      const tag = (s) => '<span class="tag ' + (s === 'approved' ? 'ok' : s === 'rejected' ? 'bad' : '') + '">' + esc(s) + '</span>';
      const draw = async () => {
        const l = await api('GET', '/leave');
        $('#ls').innerHTML = l.length ? table(['Student', 'Class', 'Dates', 'Reason', 'Status', 'Decision'], l.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.student) + '</td><td>' + esc(r.class) + '</td><td>' + fmt(r.from_day) + (r.to_day !== r.from_day ? ' to ' + fmt(r.to_day) : '') + '</td><td>' + esc(r.reason) + '</td><td>' + tag(r.status) + (r.remark ? '<br><span class="muted">' + esc(r.remark) + '</span>' : '') + '</td><td>' + (r.status === 'pending' ? '<input class="rm" maxlength="200" placeholder="Remark"> <button type="button" class="ok" data-s="approved">Approve</button> <button type="button" class="sec" data-s="rejected">Reject</button>' : '') + '</td></tr>')) : '<p class="muted">No leave requests.</p>';
      };
      $('#ls').addEventListener('click', async (e) => {
        const b = e.target.closest('button[data-s]'); if (!b) return; const tr = b.closest('tr');
        await api('PUT', '/leave/' + tr.dataset.id, { status: b.dataset.s, remark: tr.querySelector('.rm').value }); toast('Saved.'); draw();
      });
      draw();
    } });
})();

})();
;(function(){
window.SCHOOL_PLUGINS.push({ id: 'canteen', label: 'Canteen', roles: 'a', group: 'Facilities', feature: 'canteen',
  view: async (el, { api, esc, toast, table, opts, hint, money, $ }) => {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Canteen</h1>' + hint('Set the menu and prices, top up a child\'s wallet, and record purchases. A purchase is refused if the balance is too low.') +
      '<div class="panel"><h2>Sell or top up</h2><div class="bar"><label>Class<select id="cc">' + opts(classes, '', 'All classes') + '</select></label><label>Student<select id="cs"></select></label><span id="cb"><b></b></span></div>' +
      '<div id="ci"></div><p><button type="button" id="cbuy">Charge selected items</button></p><div class="bar"><label>Top-up (Rs)<input type="number" id="ct" min="1" step="1"></label><button type="button" id="ctb">Top up</button></div></div>' +
      '<div class="panel"><h2>Menu</h2><div id="cm"></div><div class="bar"><label>Item<input id="ni"></label><label>Price (Rs)<input type="number" id="np" min="0" step="1"></label><button type="button" id="nadd">Add item</button></div></div>' +
      '<div class="panel"><h2>Low balance (below Rs 50)</h2><div id="cl"></div></div><div class="panel"><h2>Wallet ledger</h2><div id="cg"></div></div>';
    let items = [];
    const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
    const bal = async () => { const sid = $('#cs').value; if (!sid) { $('#cb').innerHTML = ''; $('#cg').innerHTML = ''; return; } const ws = (await api('GET', '/canteen/wallets')).find((w) => String(w.id) === sid); $('#cb').innerHTML = 'Balance: <b>' + money(ws ? ws.balance : 0) + '</b>'; const lg = await api('GET', '/canteen/wallets/' + sid + '/ledger'); $('#cg').innerHTML = lg.length ? table(['When', 'Type', 'Amount', 'Balance', 'Note'], lg.map((l) => '<tr><td>' + esc(l.at) + '</td><td>' + esc(l.kind) + '</td><td>' + (l.kind === 'topup' ? '+' : '-') + money(l.amount) + '</td><td>' + money(l.balance_after) + '</td><td>' + esc(l.note || '') + '</td></tr>')) : '<p class="muted">No entries.</p>'; };
    const students = async () => { const cid = $('#cc').value, ws = await api('GET', '/canteen/wallets' + (cid ? '?class_id=' + cid : '')); $('#cs').innerHTML = ws.map((w) => '<option value="' + w.id + '">' + esc(w.name) + ' (' + esc(w.class) + ')</option>').join(''); await bal(); };
    const menu = async () => {
      items = await api('GET', '/canteen/items');
      $('#cm').innerHTML = table(['Item', 'Price', 'Available today', ''], items.map((i) => '<tr><td>' + esc(i.name) + '</td><td>' + money(i.price) + '</td><td><input type="checkbox" class="av" data-id="' + i.id + '"' + (i.available ? ' checked' : '') + '></td><td><button type="button" class="dx" data-id="' + i.id + '">Delete</button></td></tr>'));
      $('#ci').innerHTML = items.filter((i) => i.available).map((i) => '<label style="margin-right:12px">' + esc(i.name) + ' ' + money(i.price) + ' x <input type="number" class="q" data-id="' + i.id + '" min="0" max="20" value="0" style="width:50px"></label>').join('');
    };
    const low = async () => { const l = await api('GET', '/canteen/low-balance?below=50'); $('#cl').innerHTML = l.length ? table(['Student', 'Class', 'Balance'], l.map((x) => '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.class) + '</td><td>' + money(x.balance) + '</td></tr>')) : '<p class="muted">Nobody is low.</p>'; };
    $('#cc').onchange = () => run(students); $('#cs').onchange = () => run(bal);
    $('#ctb').onclick = () => run(async () => { await api('POST', '/canteen/wallets/' + $('#cs').value + '/topup', { amount: Number($('#ct').value) }); $('#ct').value = ''; toast('Topped up'); await bal(); await low(); });
    $('#cbuy').onclick = () => run(async () => { const its = $$q().map((q) => ({ item_id: Number(q.dataset.id), qty: Number(q.value) })).filter((x) => x.qty > 0); const r = await api('POST', '/canteen/wallets/' + $('#cs').value + '/purchase', { items: its }); toast('Charged ' + money(r.amount)); await menu(); await bal(); await low(); });
    const $$q = () => Array.from(el.querySelectorAll('.q'));
    $('#nadd').onclick = () => run(async () => { await api('POST', '/canteen/items', { name: $('#ni').value, price: Number($('#np').value) }); $('#ni').value = ''; $('#np').value = ''; await menu(); });
    $('#cm').onclick = (e) => run(async () => { const d = e.target.closest('.dx'); if (d) { await api('DELETE', '/canteen/items/' + d.dataset.id); await menu(); } });
    $('#cm').onchange = (e) => run(async () => { const a = e.target.closest('.av'); if (a) { await api('PUT', '/canteen/items/' + a.dataset.id, { available: a.checked }); await menu(); } });
    await menu(); await students(); await low();
  } });

})();
;(function(){
(function () {
  const KIND = { sibling: 'Sibling', staff_child: 'Staff child', merit: 'Merit', need: 'Need based', other: 'Other' };
  window.SCHOOL_PLUGINS.push({ id: 'concessions', label: 'Concessions and fines', roles: 'a', group: 'Money and reports', feature: 'concessions',
    view: async (el, { api, esc, toast, table, opts, hint, money, $ }) => {
      el.innerHTML = '<h1>Concessions and fines</h1>' + hint('<b>What this is for:</b> give a student a discount (percent or fixed, for all fees or one fee head), set the late fine rule, and check what one student owes. Concession and fine show as separate lines. Receipts at the counter are not changed.') +
        '<div class="grid2"><div class="panel"><h2>Late fine rule</h2><div id="fr"></div></div><div class="panel"><h2>Check a student</h2><div class="bar"><label>Class<select id="pc"></select></label><label>Student<select id="ps"></select></label></div><div id="pv"></div></div></div>' +
        '<div class="panel"><h2>New concession</h2><div class="bar"><label>Class<select id="nc"></select></label><label>Student<select id="ns"></select></label><label>Type<select id="nk">' + Object.keys(KIND).map((k) => '<option value="' + k + '">' + KIND[k] + '</option>').join('') + '</select></label><label>Discount<select id="nm"><option value="percent">Percent</option><option value="fixed">Fixed Rs per month</option></select></label><label>Value<input id="nv" type="number" min="1" style="width:80px"></label><label>Fee head<select id="nh"></select></label></div><div class="bar"><label>From<input id="nf" type="date"></label><label>To<input id="nt" type="date"></label><label>Reason<input id="nr" maxlength="200" style="width:240px"></label><button id="na" type="button">Add concession</button></div><p class="muted">Possible siblings (same guardian and mobile): <span id="sb"></span></p></div>' +
        '<div class="panel"><h2>All concessions</h2><div id="ls"></div></div>';
      const classes = await api('GET', '/classes'), heads = await api('GET', '/concessions/heads');
      ['pc', 'nc'].forEach((i) => ($('#' + i).innerHTML = opts(classes)));
      $('#nh').innerHTML = '<option value="">All fees</option>' + heads.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
      const fill = async (c, s) => { const r = await api('GET', '/students?class_id=' + $(c).value); $(s).innerHTML = r.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); };
      async function preview() { if (!$('#ps').value) { $('#pv').innerHTML = ''; return; } const d = await api('GET', '/concessions/dues/' + $('#ps').value); $('#pv').innerHTML = d.months ? '<table><tbody><tr><td>Fees for ' + d.months + ' month(s)</td><td>' + money(d.gross) + '</td></tr><tr><td>Less concession</td><td>- ' + money(d.concession) + '</td></tr><tr><td>Add late fine</td><td>+ ' + money(d.fine) + '</td></tr><tr><td><b>Amount due</b></td><td><b>' + money(d.net) + '</b></td></tr></tbody></table>' : '<p><span class="tag ok">Fees are paid up</span></p>'; }
      async function drawRule() {
        const r = await api('GET', '/concessions/rule');
        $('#fr').innerHTML = '<div class="bar"><label><input id="fe" type="checkbox"' + (r.enabled ? ' checked' : '') + '> Charge late fine</label><label>Grace days after due date<input id="fg" type="number" min="0" max="60" value="' + r.grace_days + '" style="width:70px"></label></div><div class="bar"><label>Fine<select id="fm"><option value="per_day"' + (r.mode === 'per_day' ? ' selected' : '') + '>Per day late</option><option value="flat"' + (r.mode === 'flat' ? ' selected' : '') + '>Flat per late month</option></select></label><label>Amount Rs<input id="fa" type="number" min="0" value="' + r.amount + '" style="width:80px"></label><label>Max per month<input id="fx" type="number" min="0" value="' + (r.max_fine == null ? '' : r.max_fine) + '" style="width:80px"></label><button id="fs" type="button">Save rule</button></div>';
        $('#fs').addEventListener('click', async () => { await api('PUT', '/concessions/rule', { enabled: $('#fe').checked, grace_days: $('#fg').value, mode: $('#fm').value, amount: $('#fa').value, max_fine: $('#fx').value }); toast('Fine rule saved'); preview(); });
      }
      async function draw() {
        const l = await api('GET', '/concessions');
        $('#ls').innerHTML = l.length ? table(['Student', 'Class', 'Type', 'Discount', 'Applies to', 'Valid', 'Reason', 'Status', ''], l.map((c) => '<tr data-id="' + c.id + '"><td>' + esc(c.student) + '</td><td>' + esc(c.class) + '</td><td>' + esc(KIND[c.kind]) + '</td><td>' + (c.mode === 'percent' ? c.value + '%' : money(c.value) + ' / month') + '</td><td>' + esc(c.head || 'All fees') + '</td><td>' + esc((c.valid_from || 'start') + ' to ' + (c.valid_to || 'open')) + '</td><td>' + esc(c.reason) + '</td><td>' + (c.active ? '<span class="tag ok">Active</span>' : '<span class="tag">Stopped</span>') + '</td><td><button class="sec tg" type="button">' + (c.active ? 'Stop' : 'Resume') + '</button> <button class="sec rm" type="button">Delete</button></td></tr>')) : '<p class="muted">No concessions yet.</p>';
      }
      async function sibs() { const l = await api('GET', '/concessions/siblings'); $('#sb').innerHTML = l.length ? l.slice(0, 6).map((s) => esc(s.name) + ' with ' + esc(s.sibling)).join('; ') : 'none found'; }
      $('#pc').addEventListener('change', async () => { await fill('#pc', '#ps'); preview(); }); $('#ps').addEventListener('change', preview); $('#nc').addEventListener('change', () => fill('#nc', '#ns'));
      $('#na').addEventListener('click', async () => { await api('POST', '/concessions', { student_id: $('#ns').value, kind: $('#nk').value, mode: $('#nm').value, value: $('#nv').value, head_id: $('#nh').value, valid_from: $('#nf').value, valid_to: $('#nt').value, reason: $('#nr').value }); toast('Concession added'); $('#nv').value = ''; $('#nr').value = ''; draw(); preview(); });
      $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.closest('tr').dataset.id; if (b.classList.contains('tg')) await api('POST', '/concessions/' + id + '/toggle'); else if (b.classList.contains('rm')) { if (!confirm('Delete this concession?')) return; await api('DELETE', '/concessions/' + id); } draw(); preview(); });
      await Promise.all([fill('#pc', '#ps'), fill('#nc', '#ns')]); drawRule(); draw(); sibs(); preview();
    } });
  window.SCHOOL_PLUGINS.push({ id: 'defaulters', label: 'Fee defaulters', roles: 'a', group: 'Money and reports', feature: 'concessions',
    view: async (el, { api, esc, table, hint, money, $, dl }) => {
      el.innerHTML = '<h1>Fee defaulters</h1>' + hint('<b>What this is for:</b> students with unpaid months, after concessions and late fines, with the guardian mobile for follow-up. Download the list as a CSV file.') + '<div class="panel"><div class="bar"><label>Months due at least<input id="mn" type="number" min="1" max="24" value="2" style="width:70px"></label><button id="go" type="button">Show</button><button id="cv" class="sec" type="button">Download CSV</button></div><div id="out"></div></div>';
      async function draw() { const l = await api('GET', '/concessions/defaulters?min=' + $('#mn').value); $('#out').innerHTML = l.length ? '<p class="muted">' + l.length + ' student(s), total due ' + money(l.reduce((a, s) => a + s.net, 0)) + '</p>' + table(['Student', 'Class', 'Months', 'Fee', 'Concession', 'Late fine', 'Amount due', 'Guardian', 'Mobile'], l.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + s.months + '</td><td>' + money(s.gross) + '</td><td>- ' + money(s.concession) + '</td><td>+ ' + money(s.fine) + '</td><td><b>' + money(s.net) + '</b></td><td>' + esc(s.guardian) + '</td><td>' + esc(s.mobile) + '</td></tr>')) : '<p class="muted">No defaulters.</p>'; }
      $('#go').addEventListener('click', draw); $('#cv').addEventListener('click', () => dl('/concessions/defaulters.csv?min=' + $('#mn').value)); draw();
    } });
})();

})();
;(function(){
(function () {
  const fmt = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  const fmtT = (t) => (t ? new Date(t).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '');
  window.SCHOOL_PLUGINS.push({ id: 'visitors', label: 'Visitors', roles: 'a', group: 'Facilities', feature: 'gate',
    view: async (el, { api, esc, toast, table, hint, $ }) => {
      el.innerHTML = '<h1>Visitors</h1>' + hint('<b>Gate register:</b> write down every visitor when they arrive, give a badge, and tick them out when they leave. Today shows who is inside right now.') +
        '<div class="panel"><h2>Check in a visitor</h2><div class="bar"><label>Name<input id="vn" maxlength="80"></label><label>Mobile<input id="vm" maxlength="20" placeholder="00000 12345"></label><label>Purpose<input id="vp" maxlength="120" placeholder="e.g. Meet principal"></label><label>Whom to meet<input id="vw" maxlength="80"></label><label>Badge no.<input id="vb" maxlength="20"></label><button id="vgo" type="button">Check in</button></div></div>' +
        '<div class="panel"><div class="bar"><label>Search<input id="vq" placeholder="name, mobile, badge"></label><label style="flex-direction:row;align-items:center"><input type="checkbox" id="vh"> Show history</label></div><div id="vl"></div></div>';
      const draw = async () => {
        const l = await api('GET', '/visitors?history=' + ($('#vh').checked ? 1 : 0) + '&q=' + encodeURIComponent($('#vq').value));
        $('#vl').innerHTML = table(['Name', 'Mobile', 'Purpose', 'Meeting', 'Badge', 'In', 'Out', ''], l.map((v) => '<tr><td>' + esc(v.name) + '</td><td>' + esc(v.mobile) + '</td><td>' + esc(v.purpose) + '</td><td>' + esc(v.whom_to_meet) + '</td><td>' + esc(v.badge_no) + '</td><td>' + esc(fmt(v.in_time)) + '</td><td>' + (v.out_time ? esc(fmtT(v.out_time)) : '<span class="tag bad">Inside</span>') + '</td><td>' + (v.out_time ? '' : '<button type="button" class="vo" data-id="' + v.id + '">Check out</button>') + '</td></tr>')) || '';
        if (!l.length) $('#vl').innerHTML = '<p class="muted">No visitors found.</p>';
      };
      $('#vgo').addEventListener('click', async () => {
        try { await api('POST', '/visitors', { name: $('#vn').value, mobile: $('#vm').value, purpose: $('#vp').value, whom_to_meet: $('#vw').value, badge_no: $('#vb').value }); ['vn', 'vm', 'vp', 'vw', 'vb'].forEach((i) => { $('#' + i).value = ''; }); toast('Visitor checked in.'); draw(); } catch (e) { toast(e.message || 'Failed'); }
      });
      $('#vl').addEventListener('click', async (e) => { const b = e.target.closest('.vo'); if (!b) return; try { await api('POST', '/visitors/' + b.dataset.id + '/out'); draw(); } catch (x) { toast(x.message || 'Failed'); } });
      $('#vq').addEventListener('input', draw); $('#vh').addEventListener('change', draw);
      draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'pickup', label: 'Pickup and gate passes', roles: 'at', group: 'Facilities', feature: 'gate',
    view: async (el, { api, esc, toast, table, hint, me, $ }) => {
      const students = await api('GET', '/gatepass/students');
      const isA = me.role === 'admin';
      const so = '<option value="">Choose student</option>' + students.map((s) => '<option value="' + s.id + '">' + esc(s.class + ' - ' + s.name + ' (' + s.roll + ')') + '</option>').join('');
      el.innerHTML = '<h1>Pickup and gate passes</h1>' + hint('<b>Child safety:</b> a child leaves only with someone on the authorised list who gives the right 4-digit PIN, or with an early-leave pass. PINs are never shown; parents set them in the parent app.') +
        '<div class="grid2">' + (isA ? '<div class="panel"><h2>Guard: record a pickup</h2><div class="bar" style="flex-direction:column;align-items:stretch"><label>Student<select id="ps">' + so + '</select></label><label>Collected by<select id="pa"><option value="">Someone not on the list</option></select></label><label id="pnw">Name (not on list)<input id="pn" maxlength="80"></label><label>PIN asked at the gate<input id="pp" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><button id="pg" type="button">Record pickup</button></div><div id="pr"></div><h3>Authorised people</h3><div id="pl"><p class="muted">Pick a student.</p></div><h3>Add authorised person</h3><div class="bar"><label>Name<input id="an" maxlength="80"></label><label>Relation<input id="ar" maxlength="40" placeholder="Uncle"></label><label>Mobile<input id="am" maxlength="20"></label><label>4-digit PIN<input id="ap" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><button id="aa" type="button">Add</button></div></div>' : '') +
        '<div><div class="panel"><h2>Early-leave gate pass</h2><div class="bar"><label>Student<select id="gs">' + so + '</select></label><label>Reason<input id="gr" maxlength="160" placeholder="Doctor appointment"></label><label>Leave at<input id="gt" type="time"></label><button id="gi" type="button">Issue pass</button></div><div id="gl"></div></div><div class="panel"><h2>Recent pickups</h2><div id="lg"></div></div></div></div>';
      const drawAuth = async () => {
        if (!isA) return; const s = $('#ps').value; let l = [];
        if (s) l = await api('GET', '/pickup/authorised?student_id=' + s);
        $('#pa').innerHTML = '<option value="">Someone not on the list</option>' + l.map((a) => '<option value="' + a.id + '">' + esc(a.name + ' (' + a.relation + ')') + '</option>').join('');
        $('#pl').innerHTML = s ? (table(['Name', 'Relation', 'Mobile', 'Added by', ''], l.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.relation) + '</td><td>' + esc(a.mobile) + '</td><td>' + esc(a.added_by) + '</td><td><button type="button" class="ad" data-id="' + a.id + '">Remove</button></td></tr>')) || '') : '<p class="muted">Pick a student.</p>';
        if (s && !l.length) $('#pl').innerHTML = '<p class="muted">No authorised people yet.</p>';
        pnw();
      };
      const pnw = () => { if (isA) $('#pnw').style.display = $('#pa').value ? 'none' : ''; };
      const drawLog = async () => {
        const [l, p] = await Promise.all([api('GET', '/pickup/log'), api('GET', '/gatepass')]);
        $('#lg').innerHTML = table(['Student', 'Class', 'Collected by', 'Verified', 'When', 'Note'], l.map((r) => '<tr><td>' + esc(r.student) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.collected_by) + '</td><td>' + (r.verified ? '<span class="tag ok">Yes</span>' : '<span class="tag bad">No</span>') + '</td><td>' + esc(fmt(r.at)) + '</td><td>' + esc(r.note) + '</td></tr>'));
        if (!l.length) $('#lg').innerHTML = '<p class="muted">No pickups recorded.</p>';
        $('#gl').innerHTML = table(['Student', 'Class', 'Date', 'Leave at', 'Reason', 'Issued by', 'Status'], p.map((r) => '<tr><td>' + esc(r.student) + '</td><td>' + esc(r.class) + '</td><td>' + esc(String(r.pass_date).slice(0, 10)) + '</td><td>' + esc(r.leave_time) + '</td><td>' + esc(r.reason) + '</td><td>' + esc(r.issued_by) + '</td><td>' + (r.used_at ? '<span class="tag ok">Used</span>' : '<span class="tag">Open</span>') + '</td></tr>'));
        if (!p.length) $('#gl').innerHTML = '<p class="muted">No gate passes in the last 14 days.</p>';
      };
      $('#gi').addEventListener('click', async () => { try { await api('POST', '/gatepass', { student_id: $('#gs').value, reason: $('#gr').value, leave_time: $('#gt').value }); $('#gr').value = ''; toast('Gate pass issued.'); drawLog(); } catch (e) { toast(e.message || 'Failed'); } });
      if (isA) {
        $('#ps').addEventListener('change', drawAuth); $('#pa').addEventListener('change', pnw);
        $('#pl').addEventListener('click', async (e) => { const b = e.target.closest('.ad'); if (!b) return; await api('DELETE', '/pickup/authorised/' + b.dataset.id); drawAuth(); });
        $('#aa').addEventListener('click', async () => { try { await api('POST', '/pickup/authorised', { student_id: $('#ps').value, name: $('#an').value, relation: $('#ar').value, mobile: $('#am').value, pin: $('#ap').value }); ['an', 'ar', 'am', 'ap'].forEach((i) => { $('#' + i).value = ''; }); toast('Added.'); drawAuth(); } catch (e) { toast(e.message || 'Failed'); } });
        $('#pg').addEventListener('click', async () => {
          try { const r = await api('POST', '/pickup/collect', { student_id: $('#ps').value, authorised_id: $('#pa').value, collected_by: $('#pn').value, pin: $('#pp').value }); $('#pp').value = ''; $('#pr').innerHTML = r.verified ? '<p><span class="tag ok">Verified</span> ' + esc(r.student) + ' may go with ' + esc(r.collected_by) + '.</p>' : '<p><span class="tag bad">Not verified</span> Do not release ' + esc(r.student) + '. ' + esc(r.note) + '.</p>'; drawLog(); } catch (e) { toast(e.message || 'Failed'); }
        });
        pnw();
      }
      drawLog();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.hl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.hl-grid label{display:block}@media print{body *{visibility:hidden}#modal-body,#modal-body *{visibility:visible}#modal-body{position:absolute;left:0;top:0;width:100%}.noprint{display:none!important}}';
  document.head.appendChild(st);
  const BG = ['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  window.SCHOOL_PLUGINS.push({ id: 'health', label: 'Health records', roles: 'a', group: 'People', feature: 'health',
    view: async (el, { api, esc, toast, table, opts, hint, openModal, todayIso, $ }) => {
      const classes = await api('GET', '/classes');
      el.innerHTML = '<h1>Health records</h1>' + hint('Keep each child\'s blood group, allergies, doctor and vaccines, log medical room visits, and print an emergency sheet for a class.') +
        '<div class="bar"><label>Class<select id="hc">' + opts(classes, '', 'All classes') + '</select></label><button type="button" id="hsheet">Emergency sheet</button></div><div id="hl"></div><div class="panel"><h2>Recent medical room visits</h2><div id="hv"></div></div>';
      const list = async () => {
        const cid = $('#hc').value, rows = await api('GET', '/health/students' + (cid ? '?class_id=' + cid : ''));
        $('#hl').innerHTML = table(['Student', 'Class', 'Blood group', 'Allergies', 'Conditions', ''], rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.blood_group || '-') + '</td><td>' + esc(r.allergies || '-') + '</td><td>' + esc(r.conditions || '-') + '</td><td><button type="button" class="ho" data-id="' + r.id + '">' + (r.has_record ? 'Open' : 'Add record') + '</button></td></tr>'));
        const v = await api('GET', '/health/visits');
        $('#hv').innerHTML = v.length ? table(['Date', 'Student', 'Class', 'Complaint', 'Action', 'Parent informed'], v.slice(0, 15).map((x) => '<tr><td>' + esc(x.visit_on) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.class) + '</td><td>' + esc(x.complaint) + '</td><td>' + esc(x.action || '-') + '</td><td>' + (x.parent_informed ? 'Yes' : 'No') + '</td></tr>')) : '<p class="muted">No visits yet.</p>';
      };
      async function open(id) {
        const d = await api('GET', '/health/students/' + id), r = d.record || {}, f = (k) => esc(r[k] || '');
        openModal('<h2>Health record</h2><div class="hl-grid"><label>Blood group<select id="hb">' + BG.map((b) => '<option' + (b === r.blood_group ? ' selected' : '') + '>' + b + '</option>').join('') + '</select></label><label>Allergies<input id="ha" value="' + f('allergies') + '"></label><label>Conditions<input id="hcn" value="' + f('conditions') + '"></label><label>Emergency contact<input id="hen" value="' + f('emergency_name') + '"></label><label>Emergency phone<input id="hep" value="' + f('emergency_phone') + '"></label><label>Doctor<input id="hd" value="' + f('doctor') + '"></label><label>Doctor phone<input id="hdp" value="' + f('doctor_phone') + '"></label></div><p><button type="button" id="hsave">Save record</button></p>' +
          '<h3>Vaccinations</h3><div id="hvac"></div><div class="bar"><label>Vaccine<input id="vn"></label><label>Date<input type="date" id="vd" value="' + todayIso() + '"></label><button type="button" id="vadd">Add</button></div>' +
          '<h3>Medical room visits</h3><div id="hvis"></div><div class="bar"><label>Complaint<input id="mc"></label><label>Action<input id="ma"></label><label><input type="checkbox" id="mp"> Parent informed</label><button type="button" id="madd">Log visit</button></div>');
        const draw = (d2) => {
          $('#hvac').innerHTML = d2.vaccines.length ? table(['Vaccine', 'Given on', ''], d2.vaccines.map((v) => '<tr><td>' + esc(v.vaccine) + '</td><td>' + esc(v.given_on) + '</td><td><button type="button" class="vx" data-id="' + v.id + '">Remove</button></td></tr>')) : '<p class="muted">None recorded.</p>';
          $('#hvis').innerHTML = d2.visits.length ? table(['Date', 'Complaint', 'Action', 'Parent informed', ''], d2.visits.map((v) => '<tr><td>' + esc(v.visit_on) + '</td><td>' + esc(v.complaint) + '</td><td>' + esc(v.action || '-') + '</td><td>' + (v.parent_informed ? 'Yes' : 'No') + '</td><td><button type="button" class="mx" data-id="' + v.id + '">Remove</button></td></tr>')) : '<p class="muted">None.</p>';
        };
        draw(d);
        const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
        $('#hsave').onclick = () => run(async () => { await api('PUT', '/health/students/' + id, { blood_group: $('#hb').value, allergies: $('#ha').value, conditions: $('#hcn').value, emergency_name: $('#hen').value, emergency_phone: $('#hep').value, doctor: $('#hd').value, doctor_phone: $('#hdp').value }); toast('Saved'); list(); });
        $('#vadd').onclick = () => run(async () => { draw(await api('POST', '/health/students/' + id + '/vaccines', { vaccine: $('#vn').value, given_on: $('#vd').value })); $('#vn').value = ''; });
        $('#madd').onclick = () => run(async () => { draw(await api('POST', '/health/students/' + id + '/visits', { complaint: $('#mc').value, action: $('#ma').value, parent_informed: $('#mp').checked, visit_on: todayIso() })); $('#mc').value = ''; $('#ma').value = ''; list(); });
        $('#modal-body').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('vx')) run(async () => { await api('DELETE', '/health/vaccines/' + b.dataset.id); draw(await api('GET', '/health/students/' + id)); }); if (b.classList.contains('mx')) run(async () => { await api('DELETE', '/health/visits/' + b.dataset.id); draw(await api('GET', '/health/students/' + id)); list(); }); };
      }
      $('#hc').onchange = list;
      $('#hl').onclick = (e) => { const b = e.target.closest('.ho'); if (b) open(b.dataset.id).catch((x) => toast(x.message)); };
      $('#hsheet').onclick = async () => {
        const cid = $('#hc').value; if (!cid) return toast('Pick a class first');
        const d = await api('GET', '/health/emergency-sheet?class_id=' + cid);
        openModal('<h2>Emergency contacts: Class ' + esc(d.class) + '</h2>' + table(['Roll', 'Student', 'Guardian', 'Guardian mobile', 'Blood group', 'Allergies', 'Emergency contact'], d.rows.map((r) => '<tr><td>' + r.roll + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.guardian || '-') + '</td><td>' + esc(r.mobile || '-') + '</td><td>' + esc(r.blood_group || '-') + '</td><td>' + esc(r.allergies || '-') + '</td><td>' + esc((r.emergency_name || '-') + (r.emergency_phone ? ' ' + r.emergency_phone : '')) + '</td></tr>')) + '<p class="noprint"><button type="button" onclick="window.print()">Print</button></p>');
      };
      await list();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.ins-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px}.ins-c{background:#fff;border:1px solid #e3e6ee;border-radius:10px;padding:12px}.ins-c h3{margin:0 0 8px;font-size:15px}.ins-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.ins-k div{background:#fff;border:1px solid #e3e6ee;border-radius:10px;padding:12px}.ins-k b{display:block;font-size:22px}.ins-k span{color:#667;font-size:12px}.ins-c svg{width:100%;height:auto}.ins-lg{font-size:12px;color:#556;margin-top:4px}.ins-lg i{display:inline-block;width:10px;height:10px;margin:0 4px 0 10px;border-radius:2px}';
  document.head.appendChild(st);
  const C1 = '#2f6fd6', C2 = '#f0a030', C3 = '#d6455a', C4 = '#2e9e6b';
  const NS = 'http://www.w3.org/2000/svg';
  const t = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="10" fill="#556" ' + (o || '') + '>' + s + '</text>';
  // grouped bars: series = [{name,color,vals}]
  function bars(labels, series, W, H, fmt) {
    const L = 46, B = 24, T = 8, w = W - L - 6, h = H - B - T, max = Math.max(1, ...series.flatMap((s) => s.vals)), gw = w / Math.max(1, labels.length), bw = Math.max(3, (gw * 0.8) / series.length);
    let o = '<svg viewBox="0 0 ' + W + ' ' + H + '">';
    for (let i = 0; i <= 4; i++) { const y = T + h - (h * i) / 4; o += '<line x1="' + L + '" x2="' + (W - 4) + '" y1="' + y + '" y2="' + y + '" stroke="#eef0f5"/>' + t(L - 4, y + 3, fmt(Math.round((max * i) / 4)), 'text-anchor="end"'); }
    labels.forEach((lb, i) => {
      series.forEach((s, j) => { const v = s.vals[i], bh = (h * v) / max, x = L + i * gw + gw * 0.1 + j * bw; o += '<rect x="' + x + '" y="' + (T + h - bh) + '" width="' + (bw - 1) + '" height="' + bh + '" fill="' + s.color + '"><title>' + lb + ' ' + s.name + ': ' + fmt(v) + '</title></rect>'; });
      if (labels.length <= 12 || i % 3 === 0) o += t(L + i * gw + gw / 2, H - 8, lb, 'text-anchor="middle"');
    });
    return o + '</svg>';
  }
  const legend = (s) => '<div class="ins-lg">' + s.map((x) => '<i style="background:' + x.color + '"></i>' + x.name).join('') + '</div>';
  function hbars(labels, vals, color, fmt) {
    const W = 420, rowH = 20, L = 90, H = labels.length * rowH + 6, max = Math.max(1, ...vals);
    let o = '<svg viewBox="0 0 ' + W + ' ' + H + '">';
    labels.forEach((lb, i) => { const bw = ((W - L - 70) * vals[i]) / max, y = i * rowH + 3; o += t(L - 4, y + 12, lb, 'text-anchor="end"') + '<rect x="' + L + '" y="' + y + '" width="' + bw + '" height="14" fill="' + color + '"/>' + t(L + bw + 4, y + 12, fmt(vals[i])); });
    return o + '</svg>';
  }
  function line(labels, vals) {
    const W = 460, H = 200, L = 34, B = 24, T = 8, w = W - L - 8, h = H - B - T;
    const pts = vals.map((v, i) => (v == null ? null : [L + (w * i) / Math.max(1, vals.length - 1), T + h - (h * v) / 100]));
    let o = '<svg viewBox="0 0 ' + W + ' ' + H + '">';
    for (let i = 0; i <= 4; i++) { const y = T + h - (h * i) / 4; o += '<line x1="' + L + '" x2="' + (W - 6) + '" y1="' + y + '" y2="' + y + '" stroke="#eef0f5"/>' + t(L - 4, y + 3, i * 25 + '%', 'text-anchor="end"'); }
    const ok = pts.filter(Boolean); if (ok.length) o += '<polyline fill="none" stroke="' + C1 + '" stroke-width="2" points="' + ok.map((p) => p.join(',')).join(' ') + '"/>';
    pts.forEach((p, i) => { if (p) o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + C1 + '"><title>' + labels[i] + ': ' + vals[i] + '%</title></circle>'; if (i % 5 === 0) o += t(L + (w * i) / Math.max(1, vals.length - 1), H - 8, labels[i], 'text-anchor="middle"'); });
    return o + '</svg>';
  }
  function heat(d, esc) {
    const cls = [...new Set(d.map((r) => r.name))], wks = [...new Set(d.map((r) => r.week))];
    const col = (p) => (p == null ? '#f1f2f6' : p >= 90 ? '#bfe8d2' : p >= 75 ? '#fbe7a8' : '#f4b6bf');
    let o = '<div class="tw"><table><thead><tr><th>Class</th>' + wks.map((w) => '<th>Week of ' + esc(w) + '</th>').join('') + '</tr></thead><tbody>';
    cls.forEach((c) => { o += '<tr><td>' + esc(c) + '</td>' + wks.map((w) => { const r = d.find((x) => x.name === c && x.week === w), p = r && r.marked ? Math.round((100 * r.p) / r.marked) : null; return '<td style="background:' + col(p) + ';text-align:center">' + (p == null ? '-' : p + '%') + '</td>'; }).join('') + '</tr>'; });
    return o + '</tbody></table></div>';
  }
  const card = (title, body) => '<div class="ins-c"><h3>' + title + '</h3>' + body + '</div>';

  window.SCHOOL_PLUGINS.push({ id: 'insights', label: 'Insights', roles: 'a', group: 'Home', feature: 'insights',
    view: async (el, { api, esc, hint, money }) => {
      el.innerHTML = '<h1>Insights</h1>' + hint('Charts about fees, attendance, students and admissions. For the admin only.') + '<p>Loading...</p>';
      const [d, g] = await Promise.all([api('GET', '/insights/overview'), api('GET', '/insights/digest')]);
      const m = (v) => (money ? money(v) : '₹' + v);
      const ser = [{ name: 'Expected', color: C2, vals: d.months.map((x) => x.expected) }, { name: 'Collected', color: C1, vals: d.months.map((x) => x.collected) }];
      const tot = d.modes.reduce((a, x) => a + x.amount, 0);
      const ms = [{ name: 'Boys', color: C1, vals: d.enrol.map((x) => x.boys) }, { name: 'Girls', color: C3, vals: d.enrol.map((x) => x.girls) }];
      const k = (n, l) => '<div><b>' + n + '</b><span>' + l + '</span></div>';
      el.innerHTML = '<h1>Insights</h1>' + hint('Charts about fees, attendance, students and admissions. For the admin only.') +
        '<h2>Today</h2><div class="ins-k">' + k(g.present_pct == null ? 'Not marked' : g.present_pct + '%', 'Students present (' + g.present + ' of ' + g.marked + ')') + k(m(g.fees_today), 'Fees collected (' + g.receipts_today + ' receipts)') + k(g.pending_admissions, 'Admissions pending') + k(g.leave_pending, 'Leave requests pending') + k(g.staff_absent, 'Staff absent' + (g.staff_marked ? '' : ' (not marked)')) + '</div>' +
        '<div class="ins-g">' +
        card('Fees: collected vs expected, last 6 months', bars(d.months.map((x) => x.label), ser, 460, 210, (v) => (v >= 1000 ? Math.round(v / 1000) + 'k' : v)) + legend(ser)) +
        card('Collection by mode, last 6 months', hbars(d.modes.map((x) => x.mode + ' (' + (tot ? Math.round((100 * x.amount) / tot) : 0) + '%)'), d.modes.map((x) => x.amount), C4, m)) +
        card('Outstanding fees by class', hbars(d.outstanding.map((x) => x.name), d.outstanding.map((x) => x.amount), C3, m)) +
        card('Attendance, last 30 days (% present)', line(d.trend.map((x) => x.label), d.trend.map((x) => (x.marked ? Math.round((100 * x.p) / x.marked) : null)))) +
        card('Enrolment by class and gender', bars(d.enrol.map((x) => x.name), ms, 460, 210, (v) => v) + legend(ms)) +
        card('Admissions funnel', hbars(d.funnel.map((x) => x.stage), d.funnel.map((x) => x.n), C1, (v) => v)) +
        '</div><h2>Attendance by class, last 5 weeks</h2>' + heat(d.heat, esc) + '<div class="ins-lg"><i style="background:#bfe8d2"></i>90% and above<i style="background:#fbe7a8"></i>75 to 89%<i style="background:#f4b6bf"></i>below 75%</div>';
    } });

  window.SCHOOL_PLUGINS.push({ id: 'riskList', label: 'Student risk list', roles: 'a', group: 'Home', feature: 'insights',
    view: async (el, { api, esc, hint, table, dl }) => {
      el.innerHTML = '<h1>Student risk list</h1>' + hint('Students who need a call: attendance below 75% in the last 30 marked days, 2 or more months of fees due, or marks that fell 10 points or more.') + '<p>Loading...</p>';
      const rows = await api('GET', '/insights/risk');
      el.innerHTML = '<h1>Student risk list</h1>' + hint('Students who need a call: attendance below 75% in the last 30 marked days, 2 or more months of fees due, or marks that fell 10 points or more.') +
        '<p><button class="btn" id="rkdl">Download CSV</button> ' + rows.length + ' students</p>' +
        table(['Code', 'Student', 'Class', 'Guardian', 'Mobile', 'Reason'], rows.length ? rows.map((r) => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.class_name) + '</td><td>' + esc(r.guardian || '') + '</td><td>' + esc(r.mobile || '') + '</td><td>' + esc(r.reason) + '</td></tr>') : ['<tr><td colspan="6">No students at risk.</td></tr>']);
      el.querySelector('#rkdl').onclick = () => dl('/insights/risk.csv');
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  const sel = (id, rows, ph, lab) => '<select id="' + id + '"><option value="">' + ph + '</option>' + rows.map((r) => '<option value="' + r.id + '">' + lab(r) + '</option>').join('') + '</select>';

  P.push({ id: 'learn_material', label: 'Study material', roles: 'at', group: 'Academics', feature: 'learning',
    view: async (el, { api, esc, toast, hint, me }) => {
      const classes = await api('GET', '/classes'), subjects = await api('GET', '/subjects');
      async function draw() {
        const cid = (el.querySelector('#fc') || {}).value || '';
        const rows = await api('GET', '/learning/material' + (cid ? '?class_id=' + cid : ''));
        el.querySelector('#list').innerHTML = rows.length ? rows.map((r) => '<div class="card"><b>' + esc(r.title) + '</b> <small>' + esc(r.class) + (r.subject ? ' / ' + esc(r.subject) : '') + ' - ' + esc(r.author || '') + ', ' + esc(r.at) + '</small>' +
          (r.description ? '<div>' + esc(r.description) + '</div>' : '') +
          (r.url && /^https?:\/\//i.test(r.url) ? '<div><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.url) + '</a></div>' : '') +
          (r.content ? '<pre style="white-space:pre-wrap;font:inherit">' + esc(r.content) + '</pre>' : '') +
          '<button data-del="' + r.id + '">Delete</button></div>').join('') : '<p>No material yet.</p>';
        el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this material?')) return; try { await api('DELETE', '/learning/material/' + b.dataset.del); draw(); } catch (e) { toast(e.message); } });
      }
      el.innerHTML = '<h1>Study material</h1>' + hint('Share notes and links with parents, class by class and subject by subject.') +
        '<div class="card"><h3>Post material</h3><div class="row">' + sel('mc', classes, 'Class', (c) => esc(c.name)) + sel('ms', subjects, 'Subject (optional)', (s) => esc(s.name)) +
        '<input id="mt" placeholder="Title" maxlength="120"><input id="md" placeholder="Short description" maxlength="500"><input id="mu" placeholder="Link (https://...)" maxlength="500"></div>' +
        '<textarea id="mx" rows="4" maxlength="4000" placeholder="Text content (up to 4000 characters)" style="width:100%"></textarea><button id="mp">Post</button></div>' +
        '<div class="card">Show class: ' + sel('fc', classes, 'All', (c) => esc(c.name)) + '</div><div id="list"></div>';
      el.querySelector('#fc').onchange = draw;
      el.querySelector('#mp').onclick = async () => {
        try { await api('POST', '/learning/material', { class_id: +el.querySelector('#mc').value || null, subject_id: +el.querySelector('#ms').value || null, title: el.querySelector('#mt').value, description: el.querySelector('#md').value, url: el.querySelector('#mu').value, content: el.querySelector('#mx').value });
          ['mt', 'md', 'mu', 'mx'].forEach((i) => el.querySelector('#' + i).value = ''); toast('Posted'); draw(); } catch (e) { toast(e.message); }
      };
      draw();
    } });

  P.push({ id: 'learn_behaviour', label: 'Behaviour and achievements', roles: 'at', group: 'People', feature: 'learning',
    view: async (el, { api, esc, toast, hint, todayIso }) => {
      const classes = await api('GET', '/classes');
      let studs = [];
      async function loadStudents() { const c = el.querySelector('#bc').value; studs = c ? await api('GET', '/students?class_id=' + c) : []; el.querySelector('#bs').innerHTML = '<option value="">Student</option>' + studs.map((s) => '<option value="' + s.id + '">' + esc(s.roll + '. ' + s.name) + '</option>').join(''); draw(); }
      async function draw() {
        const c = el.querySelector('#bc').value, s = el.querySelector('#bs').value;
        const rows = c ? await api('GET', '/learning/behaviour?class_id=' + c + (s ? '&student_id=' + s : '')) : [];
        el.querySelector('#blist').innerHTML = rows.length ? '<table><tr><th>Date</th><th>Student</th><th>Kind</th><th>Title</th><th>Note</th><th>By</th><th></th></tr>' + rows.map((r) => '<tr><td>' + esc(r.on_date) + '</td><td>' + esc(r.student) + '</td><td>' + (r.kind === 'achievement' ? 'Achievement' : 'Concern') + '</td><td>' + esc(r.title) + '</td><td>' + esc(r.note || '') + '</td><td>' + esc(r.recorded_by || '') + '</td><td><button data-del="' + r.id + '">Delete</button></td></tr>').join('') + '</table>' : '<p>' + (c ? 'No entries yet.' : 'Choose a class.') + '</p>';
        el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => { try { await api('DELETE', '/learning/behaviour/' + b.dataset.del); draw(); } catch (e) { toast(e.message); } });
        const pf = el.querySelector('#prof');
        if (s) { try { const p = await api('GET', '/learning/profile/' + s); pf.innerHTML = '<div class="card"><b>' + esc(p.student.name) + '</b>' + (p.house ? ' (' + esc(p.house) + ' house)' : '') + '<br>Attendance: ' + (p.attendance.percent == null ? 'no data' : p.attendance.percent + '% (' + p.attendance.present + ' of ' + p.attendance.days + ' days)') + '<br>Latest marks: ' + (p.latest_marks.length ? p.latest_marks.map((m) => esc(m.subject) + ' ' + m.marks).join(', ') : 'none') + '</div>'; } catch (e) { pf.innerHTML = ''; } } else pf.innerHTML = '';
      }
      el.innerHTML = '<h1>Behaviour and achievements</h1>' + hint('Record good work and concerns about a student. Parents see these for their own child.') +
        '<div class="card row">' + sel('bc', classes, 'Class', (c) => esc(c.name)) + '<select id="bs"><option value="">Student</option></select></div><div id="prof"></div>' +
        '<div class="card"><h3>Add entry</h3><div class="row"><select id="bk"><option value="achievement">Achievement</option><option value="concern">Concern</option></select><input type="date" id="bd" value="' + todayIso() + '"><input id="bt" placeholder="Title" maxlength="120"><input id="bn" placeholder="Note" maxlength="1000"><button id="ba">Add</button></div></div><div id="blist"></div>';
      el.querySelector('#bc').onchange = loadStudents; el.querySelector('#bs').onchange = draw;
      el.querySelector('#ba').onclick = async () => {
        try { await api('POST', '/learning/behaviour', { student_id: +el.querySelector('#bs').value || null, kind: el.querySelector('#bk').value, on_date: el.querySelector('#bd').value, title: el.querySelector('#bt').value, note: el.querySelector('#bn').value }); el.querySelector('#bt').value = ''; el.querySelector('#bn').value = ''; toast('Saved'); draw(); } catch (e) { toast(e.message); }
      };
    } });

  P.push({ id: 'learn_houses', label: 'Houses', roles: 'at', group: 'People', feature: 'learning',
    view: async (el, { api, esc, toast, hint, me }) => {
      const isAdmin = me && me.role === 'admin';
      async function draw() {
        const hs = await api('GET', '/learning/houses'), pts = await api('GET', '/learning/points');
        el.innerHTML = '<h1>Houses</h1>' + hint('Houses compete for points. Award points with a reason and watch the leaderboard.') +
          '<div class="card"><h3>Leaderboard</h3>' + (hs.length ? '<table><tr><th>#</th><th>House</th><th>Students</th><th>Points</th></tr>' + hs.map((x, i) => '<tr><td>' + (i + 1) + '</td><td style="color:' + esc(/^#?[A-Za-z0-9]+$/.test(x.color || '') ? (/^[0-9a-f]{3,6}$/i.test(x.color) ? '#' + x.color : x.color) : 'inherit') + '"><b>' + esc(x.name) + '</b></td><td>' + x.members + '</td><td>' + x.points + '</td></tr>').join('') + '</table>' : '<p>No houses yet.</p>') + '</div>' +
          (isAdmin ? '<div class="card"><h3>New house</h3><input id="hn" placeholder="Name" maxlength="40"> <input id="hc" placeholder="Colour" maxlength="20"> <button id="ha">Add</button></div>' : '') +
          '<div class="card"><h3>Award points</h3><div class="row">' + sel('pi', hs, 'House', (x) => esc(x.name)) + '<input id="pp" type="number" min="-100" max="100" placeholder="Points"><input id="pr" placeholder="Reason" maxlength="200"><button id="pa">Award</button></div></div>' +
          (isAdmin ? '<div class="card"><h3>Assign students</h3><div class="row">' + sel('ai', hs, 'House', (x) => esc(x.name)) + sel('ac', [], 'Class', () => '') + '</div><div id="alist"></div><button id="as">Assign selected</button></div>' : '') +
          '<div class="card"><h3>Recent points</h3>' + (pts.length ? '<table><tr><th>Date</th><th>House</th><th>Student</th><th>Points</th><th>Reason</th><th>By</th></tr>' + pts.map((p) => '<tr><td>' + esc(p.at) + '</td><td>' + esc(p.house) + '</td><td>' + esc(p.student || '') + '</td><td>' + p.points + '</td><td>' + esc(p.reason) + '</td><td>' + esc(p.awarded_by || '') + '</td></tr>').join('') + '</table>' : '<p>None yet.</p>') + '</div>';
        const run = (fn) => async () => { try { await fn(); draw(); } catch (e) { toast(e.message); } };
        if (isAdmin) {
          el.querySelector('#ha').onclick = run(async () => { await api('POST', '/learning/houses', { name: el.querySelector('#hn').value, color: el.querySelector('#hc').value }); });
          api('GET', '/classes').then((cl) => {
            el.querySelector('#ac').innerHTML = '<option value="">Class</option>' + cl.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');
            el.querySelector('#ac').onchange = async (ev) => { const s = ev.target.value ? await api('GET', '/students?class_id=' + ev.target.value) : []; el.querySelector('#alist').innerHTML = s.map((x) => '<label style="display:block"><input type="checkbox" value="' + x.id + '"> ' + esc(x.roll + '. ' + x.name) + '</label>').join(''); };
          });
          el.querySelector('#as').onclick = run(async () => { const ids = [...el.querySelectorAll('#alist input:checked')].map((i) => +i.value); await api('POST', '/learning/houses/' + el.querySelector('#ai').value + '/assign', { student_ids: ids }); toast('Assigned'); });
        }
        el.querySelector('#pa').onclick = run(async () => { await api('POST', '/learning/houses/' + el.querySelector('#pi').value + '/points', { points: +el.querySelector('#pp').value, reason: el.querySelector('#pr').value }); toast('Awarded'); });
      }
      draw();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.msgb{padding:8px 10px;margin:6px 0;border-radius:8px;background:#f1f3f8;max-width:80%}.msgb.me{background:#dfe9ff;margin-left:auto}.msgb small{color:#667}.ubadge{background:#c0392b;color:#fff;border-radius:9px;padding:0 6px;font-size:11px;margin-left:4px}.ptmgrid td button{padding:2px 8px}';
  document.head.appendChild(st);
  // unread badge in the menu label
  const label = 'Messages';
  const P = { id: 'messages', label, roles: 'at', group: 'Daily work', feature: 'messages',
    view: async (el, { api, esc, toast, table, hint, me, $ }) => {
      el.innerHTML = '<h1>Messages</h1>' + hint('<b>What this is:</b> conversations with parents about their child. Open one to read and reply. Close it when the matter is settled. Unread ones are in bold.') +
        '<div class="grid2"><div class="panel"><h2>Conversations</h2><div id="ml"></div></div><div class="panel"><h2 id="mh">Select a conversation</h2><div id="mt"></div><div id="mr"></div></div></div>';
      let cur = null;
      const list = async () => {
        const l = await api('GET', '/messages');
        $('#ml').innerHTML = l.map((t) => '<div class="note" data-id="' + t.id + '" style="cursor:pointer">' + (t.staff_unread ? '<b>' : '') + esc(t.subject) + (t.staff_unread ? '</b> <span class="ubadge">' + t.staff_unread + '</span>' : '') + '<br><span class="muted">' + esc(t.student) + ' (' + esc(t.class) + ') | ' + esc(t.parent) + ' | ' + (t.to_office ? 'Office' : esc(t.teacher || '')) + ' | ' + esc(t.at) + (t.status === 'closed' ? ' | closed' : '') + '</span></div>').join('') || '<p class="muted">No conversations.</p>';
      };
      const open = async (id) => {
        cur = id; const d = await api('GET', '/messages/' + id);
        $('#mh').textContent = d.thread.subject + ' - ' + d.thread.student;
        $('#mt').innerHTML = d.messages.map((m) => '<div class="msgb' + (m.sender_role !== 'parent' ? ' me' : '') + '"><small>' + esc(m.sender_name) + ' | ' + esc(m.at) + '</small><br>' + esc(m.body) + '</div>').join('');
        $('#mr').innerHTML = d.thread.status === 'closed' ? '<p class="muted">Closed.</p><button type="button" id="mo">Reopen</button>' : '<textarea id="mb" rows="3" maxlength="1000" style="width:100%"></textarea><div class="bar"><button type="button" id="ms">Reply</button><button type="button" id="mc">Close conversation</button></div>';
        const f = (sel, fn) => { const b = $(sel); if (b) b.addEventListener('click', fn); };
        f('#ms', async () => { await api('POST', '/messages/' + id + '/reply', { body: $('#mb').value }); toast('Sent.'); await open(id); list(); });
        f('#mc', async () => { await api('POST', '/messages/' + id + '/close', {}); open(id); list(); });
        f('#mo', async () => { await api('POST', '/messages/' + id + '/close', { open: true }); open(id); list(); });
        list();
      };
      $('#ml').addEventListener('click', (e) => { const n = e.target.closest('.note'); if (n) open(n.dataset.id); });
      await list();
    } };
  window.SCHOOL_PLUGINS.push(P);
  window.SCHOOL_PLUGINS.push({ id: 'ptm', label: 'PTM slots', roles: 'at', group: 'Daily work', feature: 'messages',
    view: async (el, { api, esc, toast, table, hint, me, $, todayIso }) => {
      const adm = me.role === 'admin';
      el.innerHTML = '<h1>PTM slots</h1>' + hint('<b>What this is:</b> parent-teacher meeting days. The admin sets the date and hours; each class teacher gets slots. Parents book a slot from the parent app.') +
        (adm ? '<div class="panel"><h2>Create a PTM day</h2><div class="bar"><label>Date<input type="date" id="pd" value="' + todayIso() + '"></label><label>Title<input id="pt" value="Parent-teacher meeting" maxlength="80"></label><label>From<input type="time" id="ps" value="10:00"></label><label>To<input type="time" id="pe" value="13:00"></label><label>Minutes per slot<input type="number" id="pl" value="10" min="5" max="60"></label><button type="button" id="pc">Create</button></div></div>' : '') +
        '<div class="panel"><h2>PTM days</h2><div id="dl"></div></div><div class="panel"><h2 id="sh">Schedule</h2><div id="sl"><p class="muted">Pick a day above.</p></div></div>';
      const days = async () => {
        const l = await api('GET', '/ptm/days');
        $('#dl').innerHTML = table(['Date', 'Title', 'Hours', 'Slots', 'Booked', ''], l.map((d) => '<tr><td>' + esc(d.day) + '</td><td>' + esc(d.title) + '</td><td>' + esc(d.start_time) + '-' + esc(d.end_time) + ' (' + d.slot_minutes + ' min)</td><td>' + d.slots + '</td><td>' + d.booked + '</td><td><button type="button" class="vw" data-id="' + d.id + '">View</button>' + (adm ? ' <button type="button" class="dl" data-id="' + d.id + '">Delete</button>' : '') + '</td></tr>'));
      };
      const sched = async (id) => {
        const d = await api('GET', '/ptm/days/' + id);
        $('#sh').textContent = 'Schedule: ' + d.day.title + ' on ' + d.day.day;
        $('#sl').innerHTML = table(['Teacher', 'Time', 'Student', 'Class', 'Parent', ''], d.slots.map((s) => '<tr><td>' + esc(s.teacher) + '</td><td>' + esc(s.starts) + '</td><td>' + (esc(s.student) || '<span class="muted">free</span>') + '</td><td>' + esc(s.class) + '</td><td>' + esc(s.parent) + '</td><td>' + (s.student_id ? '<button type="button" class="cn" data-id="' + s.id + '" data-d="' + id + '">Cancel booking</button>' : '') + '</td></tr>'));
      };
      $('#dl').addEventListener('click', async (e) => {
        const v = e.target.closest('.vw'), x = e.target.closest('.dl');
        if (v) sched(v.dataset.id);
        if (x && confirm('Delete this PTM day and all its bookings?')) { await api('DELETE', '/ptm/days/' + x.dataset.id); toast('Deleted.'); days(); $('#sl').innerHTML = ''; }
      });
      $('#sl').addEventListener('click', async (e) => { const b = e.target.closest('.cn'); if (!b) return; await api('POST', '/ptm/slots/' + b.dataset.id + '/cancel', {}); sched(b.dataset.d); days(); });
      const pc = $('#pc'); if (pc) pc.addEventListener('click', async () => { await api('POST', '/ptm/days', { day: $('#pd').value, title: $('#pt').value, start_time: $('#ps').value, end_time: $('#pe').value, slot_minutes: Number($('#pl').value) }); toast('PTM day created.'); days(); });
      days();
    } });
})();

})();
;(function(){
(function () {
  const css = document.createElement('style');
  css.textContent = '.rcbar{display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:10px 0}.rcbar label{display:flex;flex-direction:column;font-size:13px;gap:3px}.rcremark{width:100%;min-width:220px}.rcgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin:14px 0}.rcbox{border:1px solid #ddd;border-radius:8px;padding:10px;background:#fff}.rcbox h3{margin:0 0 6px;font-size:15px}.rcfail{color:#b00020;font-weight:600}.rcpass{color:#1b7f3b;font-weight:600}.rcscale input{width:80px}';
  document.head.appendChild(css);
  const pickers = async (el, api, opts, esc, extra) => {
    const [classes, exams] = await Promise.all([api('GET', '/classes'), api('GET', '/exams')]);
    el.insertAdjacentHTML('beforeend', '<div class="rcbar"><label>Exam<select id="rc-e">' + opts(exams) + '</select></label><label>Class<select id="rc-c">' + opts(classes) + '</select></label>' + (extra || '') + '</div><div id="rc-out"></div>');
    return { classes, exams };
  };
  const cardHtml = (d, esc) => {
    const s = d.student, rows = d.subjects.map((x) => '<tr><td>' + esc(x.name) + '</td><td>' + (s.marks[x.id] == null ? '-' : s.marks[x.id]) + '</td><td>100</td></tr>').join('');
    return '<!doctype html><html><head><meta charset="utf-8"><title>Report card - ' + esc(s.name) + '</title><style>body{font-family:Arial,sans-serif;margin:24px;color:#111}.c{max-width:760px;margin:auto;border:2px solid #222;padding:20px}h1{text-align:center;margin:0;font-size:22px}h2{text-align:center;margin:4px 0 14px;font-size:15px;font-weight:normal}table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #444;padding:6px 8px;text-align:left}th{background:#eee}.i{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px}.sum td{font-weight:bold}.sig{display:flex;justify-content:space-between;margin-top:50px}.sig div{border-top:1px solid #444;padding-top:4px;width:30%;text-align:center;font-size:13px}.no{text-align:center;margin-top:16px}@media print{.no{display:none}body{margin:0}}</style></head><body><div class="c"><h1>' + esc(d.school || '') + '</h1><h2>Report card: ' + esc(d.exam) + '</h2><div class="i"><span>Name: <b>' + esc(s.name) + '</b></span><span>Class: <b>' + esc(d.class_name) + '</b></span><span>Roll: <b>' + s.roll + '</b></span></div><table><thead><tr><th>Subject</th><th>Marks</th><th>Max</th></tr></thead><tbody>' + rows + '</tbody></table><table class="sum"><tr><td>Total</td><td>' + (s.count ? s.total + ' / ' + s.max : '-') + '</td><td>Percentage</td><td>' + (s.pct == null ? '-' : s.pct + '%') + '</td></tr><tr><td>Grade</td><td>' + esc(s.grade || '-') + (s.grade_remark ? ' (' + esc(s.grade_remark) + ')' : '') + '</td><td>Class rank</td><td>' + (s.rank ? s.rank + ' of ' + d.class_size : '-') + '</td></tr><tr><td>Attendance</td><td>' + (s.attendance == null ? '-' : s.attendance + '%') + '</td><td>Result</td><td>' + (s.pass == null ? '-' : s.pass ? 'Pass' : 'Needs improvement') + '</td></tr></table><p><b>Class teacher remark:</b> ' + esc(s.remark || '') + '</p><div class="sig"><div>Class teacher</div><div>Parent</div><div>Principal</div></div></div><p class="no"><button onclick="window.print()">Print</button></p></body></html>';
  };
  window.SCHOOL_PLUGINS.push({ id: 'reportcard', label: 'Report cards', roles: 'at', group: 'Academics', feature: 'reportcard',
    view: async (el, { api, esc, toast, opts, hint, me, $ }) => {
      el.innerHTML = '<h1>Report cards</h1>' + hint('<b>Before report card day:</b> pick the exam and class, write a short remark for each child, then print the card. Marks come from the Exams page. Teachers see only the class they are class teacher of.');
      await pickers(el, api, opts, esc);
      let data = null;
      const draw = async () => {
        $('#rc-out').innerHTML = 'Loading...';
        try { data = await api('GET', '/reportcard/class?exam_id=' + $('#rc-e').value + '&class_id=' + $('#rc-c').value); } catch (e) { $('#rc-out').innerHTML = '<p class="rcfail">' + esc(e.message || 'Could not load.') + '</p>'; return; }
        if (!data.students.length) { $('#rc-out').innerHTML = '<p>No students in this class.</p>'; return; }
        $('#rc-out').innerHTML = '<div class="tw"><table><thead><tr><th>Roll</th><th>Name</th><th>Total</th><th>%</th><th>Grade</th><th>Rank</th><th>Attend.</th><th>Class teacher remark</th><th></th></tr></thead><tbody>' + data.students.map((s) => '<tr data-id="' + s.id + '"><td>' + s.roll + '</td><td>' + esc(s.name) + '</td><td>' + (s.count ? s.total + '/' + s.max : '-') + '</td><td>' + (s.pct == null ? '-' : s.pct) + '</td><td>' + esc(s.grade || '-') + '</td><td>' + (s.rank || '-') + '</td><td>' + (s.attendance == null ? '-' : s.attendance + '%') + '</td><td><input class="rcremark" maxlength="300" value="' + esc(s.remark) + '"></td><td><button type="button" class="pr">Print</button></td></tr>').join('') + '</tbody></table></div>' + (data.ranked ? '' : '<p>No marks entered for this exam and class yet.</p>');
      };
      $('#rc-e').addEventListener('change', draw); $('#rc-c').addEventListener('change', draw);
      $('#rc-out').addEventListener('change', async (e) => {
        if (!e.target.classList.contains('rcremark')) return;
        try { await api('PUT', '/reportcard/remark', { exam_id: $('#rc-e').value, student_id: e.target.closest('tr').dataset.id, remark: e.target.value }); toast('Remark saved.'); } catch (x) { toast(x.message || 'Could not save.'); }
      });
      $('#rc-out').addEventListener('click', async (e) => {
        if (!e.target.classList.contains('pr')) return;
        const w = window.open('', '_blank'), id = e.target.closest('tr').dataset.id;
        try {
          const d = await api('GET', '/reportcard/card?exam_id=' + $('#rc-e').value + '&student_id=' + id);
          if (!w) { toast('Allow pop-ups to print the report card.'); return; }
          w.document.open(); w.document.write(cardHtml(d, esc)); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
        } catch (x) { if (w) w.close(); toast(x.message || 'Could not open the report card.'); }
      });
      if (me.role === 'admin') {
        const sc = await api('GET', '/reportcard/scale');
        const box = document.createElement('div'); box.className = 'rcbox rcscale'; box.style.marginTop = '18px';
        const rowHtml = (r) => '<tr><td><input type="number" min="0" max="100" step="0.5" class="m" value="' + r.min_pct + '"></td><td><input class="g" maxlength="6" value="' + esc(r.grade) + '"></td><td><input class="r" maxlength="60" value="' + esc(r.remark) + '"></td></tr>';
        box.innerHTML = '<h3>Grade scale and pass mark</h3><p>Pass mark (percent) <input type="number" id="rc-pm" min="0" max="100" value="' + sc.pass_mark + '"></p><table><thead><tr><th>From percent</th><th>Grade</th><th>Remark</th></tr></thead><tbody id="rc-sb">' + sc.rows.map(rowHtml).join('') + '</tbody></table><p><button type="button" id="rc-add">Add grade</button> <button type="button" id="rc-save">Save scale</button></p>';
        el.appendChild(box);
        box.querySelector('#rc-add').onclick = () => box.querySelector('#rc-sb').insertAdjacentHTML('beforeend', rowHtml({ min_pct: 0, grade: '', remark: '' }));
        box.querySelector('#rc-save').onclick = async () => {
          const rows = [...box.querySelectorAll('#rc-sb tr')].map((tr) => ({ min_pct: Number(tr.querySelector('.m').value), grade: tr.querySelector('.g').value, remark: tr.querySelector('.r').value })).filter((r) => r.grade.trim());
          try { await api('PUT', '/reportcard/scale', { pass_mark: Number(box.querySelector('#rc-pm').value), rows }); toast('Grade scale saved.'); draw(); } catch (x) { toast(x.message || 'Could not save.'); }
        };
      }
      draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'resultsanalysis', label: 'Results analysis', roles: 'at', group: 'Academics', feature: 'reportcard',
    view: async (el, { api, esc, toast, opts, hint, $ }) => {
      el.innerHTML = '<h1>Results analysis</h1>' + hint('<b>After an exam:</b> see how a class did: toppers, subject averages, pass percentage and children below the pass mark. Download the table as a CSV file for Excel.');
      await pickers(el, api, opts, esc, '<button type="button" id="rc-csv">Download CSV</button>');
      let a = null;
      const bars = (items, maxV, color) => { const W = 520, row = 26; return '<svg viewBox="0 0 ' + W + ' ' + (items.length * row + 6) + '" width="100%" role="img">' + items.map((it, i) => { const w = Math.max(0, ((it.v || 0) / maxV) * 300); return '<text x="0" y="' + (i * row + 17) + '" font-size="12">' + esc(it.l.slice(0, 18)) + '</text><rect x="120" y="' + (i * row + 5) + '" width="' + w + '" height="16" fill="' + (it.c || color) + '" rx="2"/><text x="' + (126 + w) + '" y="' + (i * row + 18) + '" font-size="12">' + (it.v == null ? '-' : it.v) + '</text>'; }).join('') + '</svg>'; };
      const draw = async () => {
        $('#rc-out').innerHTML = 'Loading...';
        try { a = await api('GET', '/reportcard/analysis?exam_id=' + $('#rc-e').value + '&class_id=' + $('#rc-c').value); } catch (e) { a = null; $('#rc-out').innerHTML = '<p class="rcfail">' + esc(e.message || 'Could not load.') + '</p>'; return; }
        if (!a.appeared) { $('#rc-out').innerHTML = '<p>No marks entered for this exam and class yet.</p>'; return; }
        const pc = a.pass_pct;
        $('#rc-out').innerHTML = '<p>Students with marks: <b>' + a.appeared + '</b> of ' + a.total_students + ' | Passed: <b>' + a.passed + '</b> | Pass percentage: <b>' + pc + '%</b> | Class average: <b>' + a.class_avg + '%</b> | Pass mark: ' + a.pass_mark + '%</p>' +
          '<div class="rcgrid"><div class="rcbox"><h3>Pass and fail</h3>' + bars([{ l: 'Passed', v: a.passed, c: '#1b7f3b' }, { l: 'Not passed', v: a.appeared - a.passed, c: '#b00020' }], Math.max(1, a.appeared), '#357') + '</div>' +
          '<div class="rcbox"><h3>Subject averages (out of 100)</h3>' + bars(a.subjects.map((s) => ({ l: s.name, v: s.avg })), 100, '#2f6fb0') + '</div></div>' +
          '<div class="rcgrid"><div class="rcbox"><h3>Toppers</h3><table><thead><tr><th>Rank</th><th>Name</th><th>Total</th><th>%</th><th>Grade</th></tr></thead><tbody>' + a.toppers.map((t) => '<tr><td>' + t.rank + '</td><td>' + esc(t.name) + '</td><td>' + t.total + '/' + t.max + '</td><td>' + t.pct + '</td><td>' + esc(t.grade) + '</td></tr>').join('') + '</tbody></table></div>' +
          '<div class="rcbox"><h3>Subject details</h3><table><thead><tr><th>Subject</th><th>Avg</th><th>High</th><th>Low</th><th>Pass %</th></tr></thead><tbody>' + a.subjects.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + s.avg + '</td><td>' + s.highest + '</td><td>' + s.lowest + '</td><td>' + s.pass_pct + '</td></tr>').join('') + '</tbody></table></div></div>' +
          '<div class="rcbox"><h3>Students needing help (below pass mark)</h3>' + (a.below.length ? '<table><thead><tr><th>Roll</th><th>Name</th><th>%</th><th>Grade</th><th>Below pass mark in</th></tr></thead><tbody>' + a.below.map((b) => '<tr><td>' + b.roll + '</td><td>' + esc(b.name) + '</td><td>' + b.pct + '</td><td>' + esc(b.grade) + '</td><td>' + esc(b.failed_in.join(', ') || 'overall percentage') + '</td></tr>').join('') + '</tbody></table>' : '<p class="rcpass">Everyone passed.</p>') + '</div>';
      };
      $('#rc-e').addEventListener('change', draw); $('#rc-c').addEventListener('change', draw);
      $('#rc-csv').onclick = () => {
        if (!a || !a.appeared) { toast('Nothing to download yet.'); return; }
        const cell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
        const lines = [['Rank', 'Roll', 'Name', 'Total', 'Max', 'Percent', 'Grade', 'Result']].concat(a.all.map((r) => [r.rank, r.roll, r.name, r.total, r.max, r.pct, r.grade, r.result]));
        lines.push([], ['Subject', 'Average', 'Highest', 'Lowest', 'Pass percent']); a.subjects.forEach((s) => lines.push([s.name, s.avg, s.highest, s.lowest, s.pass_pct]));
        const blob = new Blob([lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }), u = URL.createObjectURL(blob), l = document.createElement('a');
        l.href = u; l.download = 'results-analysis.csv'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
      };
      draw();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.sl-row{display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin:8px 0}.sl-po{display:none}.sl-tag{padding:2px 8px;border-radius:10px;font-size:12px;background:#eee}.sl-approved{background:#d4f4dd}.sl-rejected{background:#f9d6d6}.sl-pending{background:#fff0c2}@media print{.sl-po{display:inline!important}body *{visibility:hidden}#sl-print,#sl-print *{visibility:visible}#sl-print{position:absolute;left:0;top:0}.sl-noprint{display:none!important}}';
  document.head.appendChild(st);
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayName = (iso) => wd[(new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7];

  window.SCHOOL_PLUGINS.push({ id: 'staffleave', label: 'Staff leave', roles: 'at', group: 'People', feature: 'staffleave',
    view: async (el, { api, esc, toast, hint, me, todayIso }) => {
      const admin = me && me.role === 'admin', today = todayIso();
      const draw = async () => {
        const [types, reqs, bal] = await Promise.all([api('GET', '/staffleave/types'), api('GET', '/staffleave/requests'), api('GET', '/staffleave/balance')]);
        const staff = admin ? await api('GET', '/staff') : [];
        el.innerHTML = '<h1>Staff leave</h1>' + hint('Teachers apply for leave here; the principal approves or rejects. Balances show days left per leave type this year.') +
          '<h2>Apply for leave</h2><div class="sl-row">' +
          (admin ? '<label>Staff<br><select id="sl-staff">' + staff.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></label>' : '') +
          '<label>Type<br><select id="sl-type">' + types.map((t) => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join('') + '</select></label>' +
          '<label>From<br><input type="date" id="sl-from" value="' + today + '"></label><label>To<br><input type="date" id="sl-to" value="' + today + '"></label>' +
          '<label>Reason<br><input id="sl-reason" maxlength="300" size="30"></label><button id="sl-apply">Apply</button></div>' +
          '<h2>Requests</h2><table><tr><th>Staff</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th></th></tr>' +
          (reqs.map((r) => '<tr><td>' + esc(r.staff) + '</td><td>' + esc(r.type) + '</td><td>' + r.from_day + '</td><td>' + r.to_day + '</td><td>' + r.days + '</td><td>' + esc(r.reason) + '</td><td><span class="sl-tag sl-' + r.status + '">' + r.status + '</span></td><td>' +
            (admin && r.status === 'pending' ? '<button data-a="approved" data-id="' + r.id + '">Approve</button> <button data-a="rejected" data-id="' + r.id + '">Reject</button>' : '') +
            (r.status === 'pending' ? ' <button data-w="' + r.id + '">Withdraw</button>' : '') + '</td></tr>').join('') || '<tr><td colspan="8">No leave requests yet.</td></tr>') + '</table>' +
          '<h2>Balance (this year)</h2><table><tr><th>Staff</th><th>Type</th><th>Quota</th><th>Used</th><th>Left</th></tr>' +
          (bal.map((b) => '<tr><td>' + esc(b.staff) + '</td><td>' + esc(b.type) + '</td><td>' + b.quota + '</td><td>' + b.used + '</td><td>' + b.left + '</td></tr>').join('') || '<tr><td colspan="5">Nothing to show.</td></tr>') + '</table>' +
          (admin ? '<h2>Leave types</h2><div class="sl-row"><input id="sl-tn" placeholder="Name" maxlength="40"><input id="sl-tq" type="number" min="0" max="366" placeholder="Days a year"><button id="sl-addt">Add type</button></div>' +
            '<p>' + types.map((t) => esc(t.name) + ' (' + t.yearly_quota + ') <a href="#" data-dt="' + t.id + '">remove</a>').join(' &middot; ') + '</p>' +
            '<h2>Attendance summary</h2><div class="sl-row"><input type="month" id="sl-m" value="' + today.slice(0, 7) + '"><button id="sl-ms">Show</button></div><div id="sl-att"></div>' : '');
        const go = async (fn, ok) => { try { await fn(); toast(ok); draw(); } catch (e) { toast(e.message || String(e)); } };
        el.querySelector('#sl-apply').onclick = () => go(() => api('POST', '/staffleave/requests', { staff_id: admin ? Number(el.querySelector('#sl-staff').value) : undefined, type_id: Number(el.querySelector('#sl-type').value), from_day: el.querySelector('#sl-from').value, to_day: el.querySelector('#sl-to').value, reason: el.querySelector('#sl-reason').value }), 'Leave requested');
        el.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => go(() => api('PUT', '/staffleave/requests/' + b.dataset.id, { status: b.dataset.a }), 'Saved'); });
        el.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => go(() => api('DELETE', '/staffleave/requests/' + b.dataset.w), 'Withdrawn'); });
        if (admin) {
          el.querySelector('#sl-addt').onclick = () => go(() => api('POST', '/staffleave/types', { name: el.querySelector('#sl-tn').value, yearly_quota: Number(el.querySelector('#sl-tq').value) }), 'Type added');
          el.querySelectorAll('[data-dt]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); go(() => api('DELETE', '/staffleave/types/' + a.dataset.dt), 'Removed'); }; });
          const showAtt = async () => {
            const rows = await api('GET', '/staffleave/attendance?month=' + el.querySelector('#sl-m').value);
            el.querySelector('#sl-att').innerHTML = '<table><tr><th>Staff</th><th>Role</th><th>Present</th><th>Late</th><th>Absent</th><th>Days marked</th></tr>' + rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.role) + '</td><td>' + r.present + '</td><td>' + r.late + '</td><td>' + r.absent + '</td><td>' + r.marked + '</td></tr>').join('') + '</table>';
          };
          el.querySelector('#sl-ms').onclick = () => showAtt().catch((e) => toast(e.message));
          showAtt().catch(() => {});
        }
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'substitutions', label: 'Substitutions', roles: 'at', group: 'People', feature: 'staffleave',
    view: async (el, { api, esc, toast, hint, me, todayIso }) => {
      const admin = me && me.role === 'admin';
      let day = todayIso();
      const draw = async () => {
        const p = await api('GET', '/staffleave/subs?date=' + day);
        el.innerHTML = '<h1>Substitutions</h1>' + hint('When a teacher is on approved leave, assign a free teacher to each of their periods. Print the list for the staff room.') +
          '<div class="sl-row sl-noprint"><label>Day<br><input type="date" id="sb-d" value="' + day + '"></label><button id="sb-go">Show</button><button id="sb-pr">Print</button></div>' +
          '<div id="sl-print"><h2>Substitution list: ' + day + ' (' + dayName(day) + ')</h2><p>On leave: ' + (p.on_leave.map(esc).join(', ') || 'nobody') + '</p>' +
          '<table><tr><th>Period</th><th>Time</th><th>Class</th><th>Subject</th><th>Absent teacher</th><th>Substitute</th></tr>' +
          (p.slots.map((s, i) => '<tr><td>' + esc(s.period_name) + '</td><td>' + esc(s.time) + '</td><td>' + esc(s.class) + '</td><td>' + esc(s.subject) + '</td><td>' + esc(s.absent) + '</td><td>' +
            (admin ? '<select class="sb-sel sl-noprint" data-i="' + i + '"><option value="">Not assigned</option>' + s.free.concat(s.sub_staff_id && !s.free.some((f) => f.id === s.sub_staff_id) ? [{ id: s.sub_staff_id, name: s.sub }] : []).map((f) => '<option value="' + f.id + '"' + (f.id === s.sub_staff_id ? ' selected' : '') + '>' + esc(f.name) + '</option>').join('') + '</select><span class="sl-po">' + esc(s.sub || '') + '</span>' : '') +
            (admin ? '' : esc(s.sub || 'Not assigned')) + '</td></tr>').join('') || '<tr><td colspan="6">No periods need cover on this day.</td></tr>') + '</table></div>';
        el.querySelector('#sb-go').onclick = () => { day = el.querySelector('#sb-d').value; draw().catch((e) => toast(e.message)); };
        el.querySelector('#sb-pr').onclick = () => window.print();
        el.querySelectorAll('.sb-sel').forEach((sel) => { sel.onchange = async () => {
          const s = p.slots[Number(sel.dataset.i)];
          try { await api('PUT', '/staffleave/subs', { date: day, period: s.period, class_id: s.class_id, sub_staff_id: sel.value ? Number(sel.value) : null }); toast('Saved'); draw(); } catch (e) { toast(e.message); draw(); }
        }; });
      };
      await draw();
    } });
})();

})();