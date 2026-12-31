/* Demo app: everything runs in the browser. State lives in localStorage under "sdemo.v2". */
(function () {
  const D = window.DEMO;
  const KEY = 'sdemo.v2.' + D.id;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '\u20B9' + Math.round(n).toLocaleString('en-IN');

  // ---------- dates and session ----------
  const today = new Date();
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const TODAY = iso(today);
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const sessStart = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
  const CM = today.getMonth() >= 3 ? today.getMonth() - 3 : today.getMonth() + 9; // months since April
  const monthLabel = (k) => MN[(3 + k) % 12] + ' ' + (sessStart + Math.floor((3 + k) / 12));
  $('#sess').textContent = sessStart + '-' + String(sessStart + 1).slice(-2);

  // ---------- state ----------
  function seed() {
    const st = { att: {}, receipts: [], paid: {}, marks: { 'Term 1': {}, 'Term 2': {} }, notices: D.notices.slice() };
    D.CLASSES.forEach((c, i) => {
      if (i >= D.CLASSES.length - 2) return; // leave two classes unmarked today
      D.students.filter((s) => s.cls === c).forEach((s) => {
        st.att[TODAY + '|' + c] = st.att[TODAY + '|' + c] || {};
        st.att[TODAY + '|' + c][s.id] = D.rnd() < 0.93 ? 'P' : 'A';
      });
    });
    let rn = 1000;
    D.students.forEach((s) => {
      const r = D.rnd();
      st.paid[s.id] = r < 0.65 ? CM : r < 0.85 ? CM - 1 : Math.max(-1, CM - 2 - Math.floor(D.rnd() * 3));
      if (st.paid[s.id] === CM && D.rnd() < 0.5) {
        const d = new Date(today.getFullYear(), today.getMonth(), 1 + Math.floor(D.rnd() * today.getDate()));
        st.receipts.push({ no: 'R' + (++rn), sid: s.id, months: [CM], amount: D.MONTHLY_FEE[s.cls], mode: ['Cash', 'UPI', 'Card'][Math.floor(D.rnd() * 3)], date: iso(d) });
      }
      st.marks['Term 1'][s.id] = {};
      D.SUBJECTS.forEach((sub) => { st.marks['Term 1'][s.id][sub] = 38 + Math.floor(D.rnd() * 60); });
    });
    return st;
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.att) S = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ } };
  save();

  // ---------- helpers ----------
  const byId = (id) => D.students.find((s) => s.id === id);
  const fee = (s) => D.MONTHLY_FEE[s.cls];
  const dueMonths = (s) => { const out = []; for (let k = S.paid[s.id] + 1; k <= CM; k++) out.push(k); return out; };
  function hash(str) { let x = 0; for (let i = 0; i < str.length; i++) x = (x * 31 + str.charCodeAt(i)) >>> 0; return x; }
  function dayStatus(sid, d) { // history for the parent-app calendar and profile
    const dt = new Date(today.getFullYear(), today.getMonth(), d);
    if (dt.getDay() === 0) return 'H';
    const s = byId(sid);
    const m = S.att[iso(dt) + '|' + s.cls];
    if (m && m[sid]) return m[sid];
    if (iso(dt) === TODAY) return '';
    return hash(sid + ':' + d) % 100 < 93 ? 'P' : 'A';
  }
  function attPct(sid) {
    let p = 0, t = 0;
    for (let d = 1; d <= today.getDate(); d++) { const x = dayStatus(sid, d); if (x === 'P') { p++; t++; } else if (x === 'A') t++; }
    return t ? Math.round((p * 100) / t) : 0;
  }
  const grade = (pct) => (pct >= 91 ? 'A1' : pct >= 81 ? 'A2' : pct >= 71 ? 'B1' : pct >= 61 ? 'B2' : pct >= 51 ? 'C1' : pct >= 41 ? 'C2' : pct >= 33 ? 'D' : 'E');
  const clsOptions = (sel, all) => (all ? '<option value="">All classes</option>' : '') + D.CLASSES.map((c) => '<option' + (c === sel ? ' selected' : '') + '>' + esc(c) + '</option>').join('');

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function openModal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; }
  $('#modal .close').addEventListener('click', () => { $('#modal').hidden = true; });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('#modal').hidden = true; });
  $('#reset').addEventListener('click', () => { if (confirm('Reset all demo data to the starting sample?')) { localStorage.removeItem(KEY); location.reload(); } });

  // ---------- views ----------
  const V = {};

  V.dashboard = function (el) {
    let present = 0, marked = 0, pending = 0;
    const bars = D.CLASSES.map((c) => {
      const m = S.att[TODAY + '|' + c];
      const n = D.students.filter((s) => s.cls === c).length;
      if (!m) { pending++; return '<div class="row"><span class="name">' + esc(c) + '</span><span class="muted">Not marked</span></div>'; }
      const p = Object.values(m).filter((x) => x === 'P').length;
      present += p; marked += n;
      const pct = Math.round((p * 100) / n);
      return '<div class="row"><span class="name">' + esc(c) + '</span><span class="meter"><i class="' + (pct >= 90 ? '' : pct >= 75 ? 'mid' : 'low') + '" style="width:' + pct + '%"></i></span><b>' + pct + '%</b></div>';
    }).join('');
    const rc = S.receipts;
    const todayAmt = rc.filter((r) => r.date === TODAY).reduce((a, r) => a + r.amount, 0);
    const monthAmt = rc.filter((r) => r.date.slice(0, 7) === TODAY.slice(0, 7)).reduce((a, r) => a + r.amount, 0);
    const outstanding = D.students.reduce((a, s) => a + dueMonths(s).length * fee(s), 0);
    const defaulters = D.students.filter((s) => dueMonths(s).length >= 2).length;
    el.innerHTML = '<h1>Dashboard</h1><div class="cards">' +
      card(D.students.length, 'Students enrolled') +
      card(marked ? present + ' of ' + marked : '-', 'Present today (marked classes)') +
      card(money(todayAmt), 'Fees collected today') +
      card(money(monthAmt), 'Fees collected this month') +
      card(money(outstanding), 'Outstanding fees') + '</div>' +
      '<div class="grid2"><div class="panel"><h2>Attendance today by class</h2>' + bars + '</div>' +
      '<div><div class="panel"><h2>Needs attention</h2><p>' + pending + ' class(es) with attendance not marked today. <a href="#attendance">Mark now</a></p>' +
      '<p>' + defaulters + ' student(s) with two or more months of fees due. <a href="#fees">View defaulters</a></p></div>' +
      '<div class="panel"><h2>Latest notices</h2>' + S.notices.slice(0, 3).map((n) => '<p><b>' + esc(n.title) + '</b><br><span class="muted">' + esc(n.body) + '</span></p>').join('') + '</div></div></div>';
    function card(n, l) { return '<div class="card"><div class="n">' + esc(n) + '</div><div class="l">' + esc(l) + '</div></div>'; }
  };

  V.students = function (el) {
    el.innerHTML = '<h1>Students</h1><div class="bar"><label>Search<input id="q" placeholder="Name, ID or guardian"></label><label>Class<select id="c">' + clsOptions('', true) + '</select></label></div><div class="tw"><table><thead><tr><th>ID</th><th>Name</th><th>Class</th><th>Roll</th><th>Guardian</th><th>Mobile</th></tr></thead><tbody id="tb"></tbody></table></div><p class="muted" id="cnt"></p>';
    const draw = () => {
      const q = $('#q').value.trim().toLowerCase(), c = $('#c').value;
      const rows = D.students.filter((s) => (!c || s.cls === c) && (!q || (s.name + s.id + s.guardian).toLowerCase().includes(q)));
      $('#tb').innerHTML = rows.map((s) => '<tr data-id="' + s.id + '" style="cursor:pointer"><td>' + s.id + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + s.roll + '</td><td>' + esc(s.guardian) + '</td><td>' + esc(s.mobile) + '</td></tr>').join('');
      $('#cnt').textContent = rows.length + ' student(s). Click a row to open the profile.';
    };
    $('#q').addEventListener('input', draw); $('#c').addEventListener('change', draw); draw();
    $('#tb').addEventListener('click', (e) => {
      const tr = e.target.closest('tr'); if (!tr) return;
      const s = byId(tr.dataset.id), dm = dueMonths(s);
      openModal('<h2>' + esc(s.name) + '</h2><p>' + s.id + ' | Class ' + esc(s.cls) + ' | Roll ' + s.roll + ' | ' + s.gender + ' | DOB ' + s.dob + '</p><p>Guardian: ' + esc(s.guardian) + ' (' + esc(s.mobile) + ')</p><p>Attendance this month: <b>' + attPct(s.id) + '%</b></p><p>Fees: ' + (dm.length ? '<span class="tag bad">' + dm.length + ' month(s) due, ' + money(dm.length * fee(s)) + '</span>' : '<span class="tag ok">Paid up</span>') + '</p>');
    });
  };

  V.attendance = function (el) {
    let cls = D.CLASSES[0], date = TODAY;
    el.innerHTML = '<h1>Attendance</h1><div class="bar"><label>Class<select id="c">' + clsOptions(cls) + '</select></label><label>Date<input type="date" id="d" value="' + date + '" max="' + TODAY + '"></label><button id="all" type="button">Mark all present</button></div><div id="sum" class="muted"></div><div class="tw"><table><thead><tr><th>Roll</th><th>Name</th><th>Mark</th></tr></thead><tbody id="tb"></tbody></table></div>';
    const draw = () => {
      cls = $('#c').value; date = $('#d').value || TODAY;
      const m = S.att[date + '|' + cls] || {};
      const list = D.students.filter((s) => s.cls === cls);
      $('#tb').innerHTML = list.map((s) => '<tr><td>' + s.roll + '</td><td>' + esc(s.name) + '</td><td class="pa" data-id="' + s.id + '"><button type="button" class="p' + (m[s.id] === 'P' ? ' on' : '') + '" data-v="P">Present</button><button type="button" class="a' + (m[s.id] === 'A' ? ' on' : '') + '" data-v="A">Absent</button></td></tr>').join('');
      const p = list.filter((s) => m[s.id] === 'P').length, a = list.filter((s) => m[s.id] === 'A').length;
      $('#sum').innerHTML = 'Present <b>' + p + '</b> | Absent <b>' + a + '</b> | Not recorded <b>' + (list.length - p - a) + '</b>. A student who is not recorded is never counted as absent.';
    };
    $('#c').addEventListener('change', draw); $('#d').addEventListener('change', draw);
    $('#all').addEventListener('click', () => { const k = date + '|' + cls; S.att[k] = {}; D.students.filter((s) => s.cls === cls).forEach((s) => { S.att[k][s.id] = 'P'; }); save(); draw(); toast('Marked all present (sample).'); });
    $('#tb').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const k = date + '|' + cls; S.att[k] = S.att[k] || {};
      S.att[k][b.parentElement.dataset.id] = b.dataset.v; save(); draw();
    });
    draw();
  };

  V.fees = function (el) {
    el.innerHTML = '<h1>Fees</h1><div class="grid2"><div class="panel"><h2>Collect a fee</h2><div class="bar"><label>Class<select id="c">' + clsOptions(D.CLASSES[0]) + '</select></label><label>Student<select id="s"></select></label></div><div id="due"></div></div><div class="panel"><h2>Recent receipts</h2><div id="rc"></div></div></div><div class="panel"><h2>Defaulters (two or more months due)</h2><div class="tw"><table><thead><tr><th>Student</th><th>Class</th><th>Months due</th><th>Amount</th><th></th></tr></thead><tbody id="df"></tbody></table></div></div>';
    const fillStudents = () => { $('#s').innerHTML = D.students.filter((s) => s.cls === $('#c').value).map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (' + s.roll + ')</option>').join(''); drawDue(); };
    function drawDue() {
      const s = byId($('#s').value); if (!s) return;
      const dm = dueMonths(s);
      $('#due').innerHTML = dm.length
        ? '<p>Due: <b>' + dm.map(monthLabel).join(', ') + '</b><br>Total <b>' + money(dm.length * fee(s)) + '</b> (' + money(fee(s)) + ' per month)</p><div class="bar"><label>Payment mode<select id="mode"><option>Cash</option><option>UPI</option><option>Card</option><option>Cheque</option></select></label><button id="go" type="button">Collect and issue receipt</button></div>'
        : '<p><span class="tag ok">Fees are paid up</span></p>';
      const go = $('#go');
      if (go) go.addEventListener('click', () => {
        const r = { no: 'R' + (1001 + S.receipts.length + 500), sid: s.id, months: dm, amount: dm.length * fee(s), mode: $('#mode').value, date: TODAY };
        S.receipts.unshift(r); S.paid[s.id] = CM; save(); drawAll(); showReceipt(r);
      });
    }
    function drawRc() {
      const list = S.receipts.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 8);
      $('#rc').innerHTML = list.length ? '<table><tbody>' + list.map((r) => '<tr data-no="' + r.no + '" style="cursor:pointer"><td>' + r.no + '</td><td>' + esc(byId(r.sid).name) + '</td><td>' + money(r.amount) + '</td><td>' + r.date + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">No receipts yet.</p>';
    }
    function drawDf() {
      const rows = D.students.filter((s) => dueMonths(s).length >= 2);
      $('#df').innerHTML = rows.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + dueMonths(s).length + '</td><td>' + money(dueMonths(s).length * fee(s)) + '</td><td><button type="button" class="sec" data-id="' + s.id + '">Send reminder</button></td></tr>').join('') || '<tr><td colspan="5">No defaulters.</td></tr>';
    }
    function drawAll() { drawDue(); drawRc(); drawDf(); }
    $('#c').addEventListener('change', fillStudents); $('#s').addEventListener('change', drawDue);
    $('#rc').addEventListener('click', (e) => { const tr = e.target.closest('tr'); if (tr) showReceipt(S.receipts.find((r) => r.no === tr.dataset.no)); });
    $('#df').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) toast('Reminder sent to the guardian of ' + byId(b.dataset.id).name + ' (sample, nothing was sent).'); });
    fillStudents(); drawRc(); drawDf();
    function showReceipt(r) {
      const s = byId(r.sid);
      openModal('<div class="receipt"><h3>' + esc(D.name) + '</h3><p style="text-align:center;margin:2px 0 10px">Fee receipt (sample)</p><p>Receipt no: <b>' + r.no + '</b> &nbsp; Date: ' + r.date + '</p><p>Student: <b>' + esc(s.name) + '</b> (' + s.id + '), Class ' + esc(s.cls) + '</p><p>Months: ' + r.months.map(monthLabel).join(', ') + '</p><p>Amount: <b>' + money(r.amount) + '</b> by ' + esc(r.mode) + '</p><p class="muted">Sample receipt for demonstration. Not a real payment.</p></div><p><button type="button" onclick="window.print()">Print</button></p>');
    }
  };

  V.exams = function (el) {
    let exam = 'Term 1', cls = D.CLASSES[0];
    el.innerHTML = '<h1>Exams and report cards</h1><div class="bar"><label>Exam<select id="e"><option>Term 1</option><option>Term 2</option></select></label><label>Class<select id="c">' + clsOptions(cls) + '</select></label></div><p class="muted">Type marks out of 100. Totals, percentage and grade are worked out automatically. Click a name for the report card.</p><div class="tw"><table><thead id="th"></thead><tbody id="tb"></tbody></table></div>';
    const draw = () => {
      exam = $('#e').value; cls = $('#c').value;
      $('#th').innerHTML = '<tr><th>Roll</th><th>Name</th>' + D.SUBJECTS.map((x) => '<th>' + esc(x) + '</th>').join('') + '<th>Total</th><th>%</th><th>Grade</th></tr>';
      $('#tb').innerHTML = D.students.filter((s) => s.cls === cls).map((s) => {
        const m = (S.marks[exam] || {})[s.id] || {};
        return '<tr data-id="' + s.id + '"><td>' + s.roll + '</td><td><a href="#" class="rc">' + esc(s.name) + '</a></td>' + D.SUBJECTS.map((x) => '<td><input type="number" min="0" max="100" data-sub="' + esc(x) + '" value="' + (m[x] == null ? '' : m[x]) + '"></td>').join('') + totals(m) + '</tr>';
      }).join('');
    };
    function totals(m) {
      const v = D.SUBJECTS.map((x) => m[x]);
      if (v.some((x) => x == null || x === '')) return '<td class="t">-</td><td class="t">-</td><td class="t">-</td>';
      const t = v.reduce((a, b) => a + Number(b), 0), pct = t / D.SUBJECTS.length;
      return '<td class="t">' + t + '</td><td class="t">' + pct.toFixed(1) + '</td><td class="t">' + grade(pct) + '</td>';
    }
    $('#e').addEventListener('change', draw); $('#c').addEventListener('change', draw);
    $('#tb').addEventListener('input', (e) => {
      const inp = e.target; if (!inp.dataset.sub) return;
      let v = inp.value === '' ? null : Math.max(0, Math.min(100, Number(inp.value)));
      const tr = inp.closest('tr'), sid = tr.dataset.id;
      S.marks[exam] = S.marks[exam] || {}; S.marks[exam][sid] = S.marks[exam][sid] || {};
      if (v == null) delete S.marks[exam][sid][inp.dataset.sub]; else S.marks[exam][sid][inp.dataset.sub] = v;
      save();
      $$('.t', tr).forEach((n) => n.remove());
      tr.insertAdjacentHTML('beforeend', totals(S.marks[exam][sid]));
    });
    $('#tb').addEventListener('click', (e) => {
      const a = e.target.closest('a.rc'); if (!a) return; e.preventDefault();
      const s = byId(a.closest('tr').dataset.id), m = (S.marks[exam] || {})[s.id] || {};
      const rows = D.SUBJECTS.map((x) => '<tr><td>' + esc(x) + '</td><td>' + (m[x] == null ? '-' : m[x]) + '</td><td>100</td></tr>').join('');
      const full = D.SUBJECTS.every((x) => m[x] != null);
      const t = D.SUBJECTS.reduce((acc, x) => acc + (Number(m[x]) || 0), 0), pct = t / D.SUBJECTS.length;
      const pass = full && D.SUBJECTS.every((x) => m[x] >= 33);
      openModal('<div class="receipt"><h3>' + esc(D.name) + '</h3><p style="text-align:center;margin:2px 0 10px">Report card: ' + esc(exam) + ' (sample)</p><p>Name: <b>' + esc(s.name) + '</b> | Class ' + esc(s.cls) + ' | Roll ' + s.roll + ' | ID ' + s.id + '</p><table><thead><tr><th>Subject</th><th>Marks</th><th>Max</th></tr></thead><tbody>' + rows + '</tbody></table><p>Total <b>' + (full ? t + ' / ' + D.SUBJECTS.length * 100 : '-') + '</b> | Percentage <b>' + (full ? pct.toFixed(1) + '%' : '-') + '</b> | Grade <b>' + (full ? grade(pct) : '-') + '</b> | Result <b>' + (full ? (pass ? 'Pass' : 'Needs improvement') : 'Marks incomplete') + '</b></p><p>Attendance this month: ' + attPct(s.id) + '%</p><p class="muted">Sample report card for demonstration.</p></div><p><button type="button" onclick="window.print()">Print</button></p>');
    });
    draw();
  };

  V.notices = function (el) {
    el.innerHTML = '<h1>Notices</h1><div class="grid2"><div class="panel"><h2>Send a notice</h2><div class="bar" style="flex-direction:column;align-items:stretch"><label>To<select id="to">' + clsOptions('', true).replace('All classes', 'All classes and staff') + '</select></label><label>Title<input id="t" maxlength="80"></label><label>Message<textarea id="b" rows="4" maxlength="400"></textarea></label><label style="flex-direction:row;align-items:center"><input type="checkbox" id="u"> Mark as urgent (closures and safety alerts only)</label><button id="send" type="button">Send notice</button></div><p class="muted">In the real system this goes to the parent app, SMS, WhatsApp and email. In this demo it is only listed here.</p></div><div class="panel"><h2>Sent notices</h2><div id="ls"></div></div></div>';
    const draw = () => { $('#ls').innerHTML = S.notices.map((n) => '<div class="note"><b>' + esc(n.title) + '</b>' + (n.urgent ? ' <span class="tag bad">Urgent</span>' : '') + '<br>' + esc(n.body) + '<br><span class="muted">' + esc(n.to || 'All classes and staff') + ' | ' + esc(n.date) + '</span></div>').join(''); };
    $('#send').addEventListener('click', () => {
      const t = $('#t').value.trim(), b = $('#b').value.trim();
      if (!t || !b) { toast('Please enter a title and a message.'); return; }
      S.notices.unshift({ id: Date.now(), title: t, body: b, date: 'Just now', urgent: $('#u').checked, to: $('#to').value || 'All classes and staff' });
      save(); $('#t').value = ''; $('#b').value = ''; $('#u').checked = false; draw(); toast('Notice added (sample, nothing was sent).');
    });
    draw();
  };

  V.app = function (el) {
    let sid = (D.students.find((s) => s.cls === 'Grade 2A') || D.students[0]).id, tab = 'Home';
    el.innerHTML = '<h1>Parent app preview</h1><p class="muted">What a parent sees on their phone.</p><div class="bar"><label>Child<select id="k">' + D.students.map((s) => '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(s.name) + ' (' + esc(s.cls) + ')</option>').join('') + '</select></label></div><div class="phones"><div class="phone" id="ph"></div></div>';
    const draw = () => {
      const s = byId(sid), dm = dueMonths(s);
      let body = '';
      if (tab === 'Home') body = '<p class="muted">Notifications</p>' + S.notices.slice(0, 4).map((n) => '<div class="note"><b>' + esc(n.title) + '</b><br>' + esc(n.body) + '</div>').join('') + '<div class="note">' + (dayStatus(s.id, today.getDate()) === 'P' ? esc(s.name.split(' ')[0]) + ' has been marked present today.' : 'Attendance for today is not recorded yet.') + '</div>';
      if (tab === 'Attendance') {
        const first = new Date(today.getFullYear(), today.getMonth(), 1).getDay(), days = [];
        for (let i = 0; i < first; i++) days.push('<span></span>');
        for (let d = 1; d <= today.getDate(); d++) days.push('<span class="' + dayStatus(s.id, d) + '">' + d + '</span>');
        body = '<p><b>' + MN[today.getMonth()] + ' ' + today.getFullYear() + '</b>: ' + attPct(s.id) + '% present</p><div class="cal">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => '<b>' + x + '</b>').join('') + days.join('') + '</div><p class="muted">Green present, red absent, yellow Sunday.</p>';
      }
      if (tab === 'Homework') body = (D.homework[s.cls] || []).map((h) => '<div class="note"><b>' + esc(h.sub) + '</b><br>' + esc(h.text) + '<br><span class="muted">Due ' + esc(h.due) + '</span></div>').join('');
      if (tab === 'Fees') body = dm.length ? '<div class="note"><b>' + money(dm.length * fee(s)) + ' due</b><br>' + dm.map(monthLabel).join(', ') + '</div><button type="button" id="pay" style="width:100%">Pay now</button><p class="muted">In the real app this opens the payment gateway.</p>' : '<div class="note"><span class="tag ok">Fees are paid up</span></div>';
      $('#ph').innerHTML = '<div class="ph-top"><b>' + esc(D.name) + '</b><br>' + esc(s.name) + ', Class ' + esc(s.cls) + '</div><div class="ph-tabs">' + ['Home', 'Attendance', 'Homework', 'Fees'].map((t) => '<button type="button" class="' + (t === tab ? 'on' : '') + '">' + t + '</button>').join('') + '</div><div class="ph-body">' + body + '</div>';
      $$('#ph .ph-tabs button').forEach((b) => b.addEventListener('click', () => { tab = b.textContent; draw(); }));
      const pay = $('#pay'); if (pay) pay.addEventListener('click', () => toast('Demo only: no payment is taken.'));
    };
    $('#k').addEventListener('change', (e) => { sid = e.target.value; draw(); });
    draw();
  };

  // ---------- router ----------
  const api = { V, S, save, D, $, $$, esc, money, toast, openModal, byId, dueMonths, clsOptions, iso, TODAY, CM, today, monthLabel, MN, guard: null };
  function route() {
    let name = (location.hash || '#dashboard').slice(1);
    if (!V[name]) name = 'dashboard';
    if (api.guard) { const g = api.guard(name); if (g !== name) { name = g; history.replaceState(null, '', '#' + g); } }
    const view = name;
    $$('.side a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + view));
    $('#modal').hidden = true;
    V[view]($('#view'));
    $('#view').focus({ preventScroll: true });
  }
  if (window.DEMOMODS) window.DEMOMODS(api);
  window.addEventListener('hashchange', route);
  route();
})();
