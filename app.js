(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '\u20B9' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const mlabel = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleString('en-IN', { month: 'short', year: 'numeric' });
  const todayIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let me = null;

  async function api(method, url, body) {
    const r = await fetch('/api' + url, { method, headers: { 'content-type': 'application/json', 'x-requested-with': 'school-app' }, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
    let j = null; try { j = await r.json(); } catch (e) { /* no body */ }
    if (r.status === 401 && url !== '/auth/login') { showLogin(); throw new Error('Please sign in.'); }
    if (!r.ok) { const m = (j && j.error) || 'Something went wrong.'; toast(m); throw new Error(m); }
    return j;
  }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200); }
  function openModal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; }
  $('#modal .close').addEventListener('click', () => { $('#modal').hidden = true; });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('#modal').hidden = true; });
  const table = (head, rows) => '<div class="tw"><table><thead><tr>' + head.map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  const opts = (list, sel, all) => (all ? '<option value="">' + all + '</option>' : '') + list.map((x) => '<option value="' + x.id + '"' + (String(x.id) === String(sel) ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('');
  const hint = (html) => '<div class="hint">' + html + '</div>';

  // ---------- navigation ----------
  // [id, label, roles (a=admin t=teacher o=owner), group, feature switch]
  const NAV = [
    ['platform', 'Schools', 'o', 'Platform'],
    ['dashboard', 'Dashboard', 'at', 'Home'],
    ['attendance', 'Attendance', 'at', 'Daily work'], ['fees', 'Fees', 'a', 'Daily work', 'fees'], ['homework', 'Homework', 'at', 'Daily work', 'homework'], ['diary', 'Class diary', 'at', 'Daily work', 'diary'], ['notices', 'Notices', 'at', 'Daily work', 'notices'],
    ['students', 'Students', 'at', 'People'], ['admissions', 'Admissions', 'a', 'People', 'admissions'], ['staff', 'Staff', 'a', 'People', 'staff'], ['logins', 'Logins', 'a', 'People'],
    ['exams', 'Exams and marks', 'at', 'Academics', 'exams'], ['timetable', 'Timetable', 'at', 'Academics', 'timetable'], ['certificates', 'Certificates', 'a', 'Academics', 'certificates'],
    ['library', 'Library', 'at', 'Facilities', 'library'], ['transport', 'Transport', 'a', 'Facilities', 'transport'], ['devices', 'Drivers, bus tracking, devices', 'a', 'Facilities', 'transport'], ['photos', 'Photos', 'a', 'People'], ['hostel', 'Hostel', 'a', 'Facilities', 'hostel'], ['inventory', 'Inventory', 'a', 'Facilities', 'inventory'],
    ['payroll', 'Payroll', 'a', 'Money and reports', 'payroll'], ['reminders', 'Fee reminders', 'a', 'Money and reports', 'notifications'], ['reports', 'Reports', 'a', 'Money and reports', 'reports'],
    ['feestructure', 'Fee structure', 'a', 'Set up', 'fees'], ['setup', 'School setup', 'a', 'Set up'], ['data', 'Upload and download', 'at', 'Set up'],
    ['guide', 'Guide', 'at', 'Help'],
  ];
  const myCls = (id) => me.scope && me.scope.classes.find((c) => String(c.id) === String(id));
  const subjFor = (cid, all) => { if (me.role !== 'teacher') return all; const c = myCls(cid); return !c ? [] : c.ct ? all : all.filter((x) => c.subjects.includes(x.id)); };
  const hasAtt = () => me.role !== 'teacher' || !!(me.scope && me.scope.classes.some((c) => c.ct));
  const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const periodsEditor = (cfg) => '<div class="pe"><div class="bar">' + DAYN.map((d, i) => '<label style="flex-direction:row;align-items:center;gap:4px"><input type="checkbox" data-day="' + i + '"' + (cfg.days.includes(i) ? ' checked' : '') + '> ' + d + '</label>').join('') + '</div><div class="pl">' + cfg.periods.map((p) => '<div class="bar pr"><label>Name<input data-n value="' + esc(p.name) + '" size="12"></label><label>Start<input data-s type="time" value="' + p.start + '"></label><label>End<input data-e type="time" value="' + p.end + '"></label><label style="flex-direction:row;align-items:center;gap:4px"><input type="checkbox" data-b' + (p.break ? ' checked' : '') + '> Break</label><button type="button" class="sec prm">Remove</button></div>').join('') + '</div><button type="button" class="sec pad">Add period</button></div>';
  const periodsRead = (root) => ({ days: [...root.querySelectorAll('[data-day]')].filter((c) => c.checked).map((c) => Number(c.dataset.day)), periods: [...root.querySelectorAll('.pr')].map((r) => ({ name: r.querySelector('[data-n]').value, start: r.querySelector('[data-s]').value, end: r.querySelector('[data-e]').value, break: r.querySelector('[data-b]').checked })) });
  const periodsWire = (root) => root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('prm')) b.closest('.pr').remove(); else if (b.classList.contains('pad')) { const l = root.querySelector('.pl'), last = l.lastElementChild, st = last ? last.querySelector('[data-e]').value : '08:00'; l.insertAdjacentHTML('beforeend', '<div class="bar pr"><label>Name<input data-n value="Period ' + (l.children.length + 1) + '" size="12"></label><label>Start<input data-s type="time" value="' + st + '"></label><label>End<input data-e type="time" value="' + st + '"></label><label style="flex-direction:row;align-items:center;gap:4px"><input type="checkbox" data-b> Break</label><button type="button" class="sec prm">Remove</button></div>'); } });
  const rk = () => (me.role === 'admin' ? 'a' : me.role === 'owner' ? 'o' : me.role === 'parent' ? 'p' : 't');
  const featOn = (n) => !n[4] || !me.features || me.features[n[4]] !== false;
  const navOk = (n) => n[2].includes(rk()) && featOn(n) && (n[0] !== 'attendance' || hasAtt());
  const allowed = (id) => { const n = NAV.find((x) => x[0] === id); return !!n && navOk(n); };
  function buildNav() {
    let html = '', cur = (location.hash || '#dashboard').slice(1), groups = [];
    if (me.role === 'parent') { const kids = me.children || [], sel = me.child_id; html += '<label class="kidsw">Child<select id="kidsw">' + kids.map((k) => '<option value="' + k.id + '"' + (String(k.id) === String(sel) ? ' selected' : '') + '>' + esc(k.name + ' (' + k.class + ')') + '</option>').join('') + '</select></label>'; }
    NAV.filter(navOk).forEach((n) => { let g = groups.find((x) => x.name === n[3]); if (!g) groups.push(g = { name: n[3], items: [] }); g.items.push(n); });
    groups.forEach((g) => {
      const only = g.items.length === 1 && g.name === 'Home', open = g.name !== 'Set up' && g.name !== 'Help' || g.items.some((n) => n[0] === cur);
      html += only ? '<a href="#' + g.items[0][0] + '">' + g.items[0][1] + '</a>' : '<details class="grp"' + (open ? ' open' : '') + '><summary>' + g.name + '</summary>' + g.items.map((n) => '<a href="#' + n[0] + '">' + n[1] + '</a>').join('') + '</details>';
    });
    $('#nav').innerHTML = html; const ks = $('#kidsw'); if (ks) ks.addEventListener('change', () => { me.child_id = ks.value; try { localStorage.setItem('srm.child', ks.value); } catch (e) { /* private mode */ } route(); }); $('#sn').textContent = me.school; $('#su').textContent = me.name + ' (' + me.role + ')';
  }
  const dl = (url) => { const a = document.createElement('a'); a.href = '/api' + url; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); };
  const customInputs = (ent, vals) => (me.fields || []).filter((f) => f.entity === ent).map((f) => '<label>' + esc(f.label) + (f.required ? ' *' : '') + (f.type === 'choice' ? '<select data-cf="' + f.key + '"><option value="">-</option>' + f.options.split(',').map((o) => '<option' + (vals && vals[f.key] === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : '<input data-cf="' + f.key + '" type="' + (f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text') + '" value="' + esc(vals && vals[f.key] || '') + '">') + '</label>').join('');
  const customVals = (root) => { const o = {}; root.querySelectorAll('[data-cf]').forEach((i) => { o[i.dataset.cf] = i.value; }); return o; };

  // ---------- views ----------
  const V = {};

  V.dashboard = async function (el) {
    const d = await api('GET', '/dashboard');
    let html = '<h1>Dashboard</h1>';
    const card = (n, l) => '<div class="card"><div class="n">' + esc(n) + '</div><div class="l">' + esc(l) + '</div></div>';
    if (me.role === 'admin') {
      const [cls, staff, fs] = await Promise.all([api('GET', '/classes'), api('GET', '/staff'), api('GET', '/fee-structure')]);
      const monthlyIds = fs.heads.filter((x) => x.monthly).map((x) => x.id);
      const steps = [
        [cls.length > 0, 'Add your classes', 'setup'],
        [staff.length > 0, 'Add your teachers and staff', 'staff'],
        [cls.length > 0 && cls.every((c) => c.teacher_id), 'Pick a class teacher for every class', 'setup'],
        [fs.amounts.some((a) => monthlyIds.includes(a.head_id) && a.amount > 0), 'Fill in the monthly fee for each class', 'feestructure'],
        [d.students > 0, 'Add students (or take them through Admissions)', 'students'],
      ];
      if (steps.some((s) => !s[0])) html += '<div class="panel"><h2>Start here: first-time setup</h2><ol class="steps">' + steps.map((s) => '<li class="' + (s[0] ? 'done' : '') + '">' + (s[0] ? esc(s[1]) : '<a href="#' + s[2] + '">' + esc(s[1]) + '</a>') + '</li>').join('') + '</ol><p class="muted">Do these once, top to bottom. Then your daily work is Attendance and Fees. The <a href="#guide">Guide</a> explains the rest.</p></div>';
    }
    const marked = d.attendance.filter((a) => a.marked > 0), pending = d.attendance.length - marked.length;
    const present = marked.reduce((a, c) => a + c.p, 0), total = marked.reduce((a, c) => a + c.marked, 0);
    html += '<div class="cards">' + card(d.students, 'Students enrolled') + card(total ? present + ' of ' + total : '-', 'Present today (marked classes)');
    if (me.role === 'admin') html += card(money(d.collected.today), 'Fees collected today') + card(money(d.collected.month_total), 'Fees collected this month') + card(money(d.outstanding), 'Outstanding fees');
    html += '</div><div class="grid2"><div class="panel"><h2>Attendance today by class</h2>' + d.attendance.map((c) => {
      if (!c.marked) return '<div class="row"><span class="name">' + esc(c.name) + '</span><span class="muted">Not marked</span></div>';
      const pct = Math.round((c.p * 100) / c.marked);
      return '<div class="row"><span class="name">' + esc(c.name) + '</span><span class="meter"><i class="' + (pct >= 90 ? '' : pct >= 75 ? 'mid' : 'low') + '" style="width:' + pct + '%"></i></span><b>' + pct + '%</b></div>';
    }).join('') + '</div><div><div class="panel"><h2>Needs attention</h2><p>' + pending + ' class(es) with attendance not marked today. <a href="#attendance">Mark now</a></p>' + (me.role === 'admin' ? '<p>' + d.defaulters + ' student(s) with two or more months due. <a href="#fees">Open fees</a></p>' : '') + '</div><div class="panel"><h2>Latest notices</h2>' + (d.notices.map((n) => '<p><b>' + esc(n.title) + '</b><br><span class="muted">' + esc(n.body) + '</span></p>').join('') || '<p class="muted">No notices yet.</p>') + '</div></div></div>';
    el.innerHTML = html;
  };

  V.students = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Students</h1>' + hint('<b>Find a student:</b> type part of a name, ID or guardian, or pick a class. Click a row for the profile. ' + (me.role === 'admin' ? '<b>New child?</b> Use Admissions so the fee account and roll number start correctly; use Add student here only for children already studying.' : '')) +
      '<div class="bar"><label>Search<input id="q"></label><label>Class<select id="c">' + opts(classes, '', 'All classes') + '</select></label></div><div id="ls"></div>' +
      (me.role === 'admin' ? '<div class="panel"><h2>Add an existing student</h2><div class="bar"><label>Name<input id="an"></label><label>Class<select id="ac">' + opts(classes) + '</select></label><label>Gender<select id="ag"><option>Girl</option><option>Boy</option></select></label><label>Date of birth<input type="date" id="ad"></label><label>Guardian<input id="aq"></label><label>Mobile<input id="am" placeholder="10 digits"></label>' + customInputs('students') + '<button id="aa" type="button">Add student</button></div></div>' : '');
    const draw = async () => {
      const rows = await api('GET', '/students?class_id=' + encodeURIComponent($('#c').value) + '&q=' + encodeURIComponent($('#q').value));
      $('#ls').innerHTML = table(['ID', 'Name', 'Class', 'Roll', 'Guardian', 'Mobile'], rows.map((s) => '<tr data-id="' + s.id + '" style="cursor:pointer"><td>' + esc(s.code) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + s.roll + '</td><td>' + esc(s.guardian) + '</td><td>' + esc(s.mobile) + '</td></tr>')) + '<p class="muted">' + rows.length + ' student(s).</p>';
    };
    let tm; $('#q').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 250); }); $('#c').addEventListener('change', draw);
    $('#ls').addEventListener('click', async (e) => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return; const s = await api('GET', '/students/' + tr.dataset.id), ex = (me.fields || []).some((f) => f.entity === 'students') ? await api('GET', '/extra/students/' + tr.dataset.id) : {}, exh = (me.fields || []).filter((f) => f.entity === 'students').map((f) => '<p>' + esc(f.label) + ': <b>' + esc(ex[f.key] || '-') + '</b></p>').join('');
      openModal('<h2>' + esc(s.name) + '</h2>' + photoBox('students', s.id, me.role === 'admin') + '<p>' + esc(s.code) + ' | Class ' + esc(s.class) + ' | Roll ' + s.roll + ' | ' + esc(s.gender) + '</p><p>Guardian: ' + esc(s.guardian) + ' (' + esc(s.mobile) + ')</p><p>Attendance this month: <b>' + (s.attendance_pct == null ? 'not recorded' : s.attendance_pct + '%') + '</b></p>' + (s.months_due == null ? '' : '<p>Fees: ' + (s.months_due ? '<span class="tag bad">' + s.months_due + ' month(s) due, ' + money(s.amount_due) + '</span>' : '<span class="tag ok">Paid up</span>') + '</p>')); $('#modal-body').insertAdjacentHTML('beforeend', exh);
    });
    const add = $('#aa');
    if (add) add.addEventListener('click', async () => {
      const r = await api('POST', '/students', { name: $('#an').value, class_id: $('#ac').value, gender: $('#ag').value, dob: $('#ad').value, guardian: $('#aq').value, mobile: $('#am').value });
      if ((me.fields || []).some((f) => f.entity === 'students')) await api('PUT', '/extra/students/' + r.id, { values: customVals($('#aa').closest('.bar')) });
      toast('Added as ' + r.code + '.'); ['an', 'aq', 'am'].forEach((i) => { $('#' + i).value = ''; }); draw();
    });
    draw();
  };

  V.admissions = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Admissions</h1>' + hint('<b>Flow:</b> ' + me.stages.join(', ') + '. Add an enquiry when a parent first asks. Move it one step each time something happens. At <b>Admitted</b> the child becomes a student with the next roll number and fees start from this month.') +
      '<div class="panel"><h2>New enquiry</h2><div class="bar"><label>Child name<input id="an"></label><label>Gender<select id="ag"><option>Girl</option><option>Boy</option></select></label><label>Date of birth<input type="date" id="ad"></label><label>Class applied for<select id="ac">' + opts(classes) + '</select></label><label>Guardian<input id="aq"></label><label>Mobile<input id="am"></label><button id="aa" type="button">Add enquiry</button></div></div><div id="ls"></div>';
    const draw = async () => {
      const rows = await api('GET', '/admissions'), next = {}; me.stages.forEach((x, i) => { if (me.stages[i + 1]) next[x] = me.stages[i + 1]; });
      $('#ls').innerHTML = '<p>' + me.stages.map((s) => s + ': <b>' + rows.filter((r) => r.stage === s).length + '</b>').join(' | ') + '</p>' + table(['Child', 'Class', 'Guardian', 'Stage', ''], rows.map((a) => '<tr data-id="' + a.id + '"><td>' + esc(a.child) + '</td><td>' + esc(a.class) + '</td><td>' + esc(a.guardian) + '</td><td><span class="tag ' + (a.stage === 'Admitted' ? 'ok' : 'bad') + '">' + a.stage + '</span></td><td>' + (next[a.stage] ? '<button type="button">' + (next[a.stage] === 'Admitted' ? 'Admit now' : 'Move to ' + next[a.stage]) + '</button>' : '') + '</td></tr>'));
    };
    $('#aa').addEventListener('click', async () => { await api('POST', '/admissions', { name: $('#an').value, class_id: $('#ac').value, gender: $('#ag').value, dob: $('#ad').value, guardian: $('#aq').value, mobile: $('#am').value }); ['an', 'aq', 'am'].forEach((i) => { $('#' + i).value = ''; }); draw(); });
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; const r = await api('POST', '/admissions/' + b.closest('tr').dataset.id + '/advance'); if (r.code) toast('Admitted as ' + r.code + '. One-time fees to collect: ' + money(r.one_time) + '.'); draw(); });
    draw();
  };

  V.attendance = async function (el) {
    const classes = (await api('GET', '/classes')).filter((c) => me.role !== 'teacher' || (myCls(c.id) || {}).ct);
    el.innerHTML = '<h1>Attendance</h1>' + hint('<b>Daily, first period:</b> pick your class, press <b>Mark all present</b>, then tap <b>Absent</b> for children who are away, then <b>Save</b>. A child you leave unmarked is never counted as absent.') +
      '<div class="bar"><label>Class<select id="c">' + opts(classes) + '</select></label><label>Date<input type="date" id="d" value="' + todayIso() + '"></label><span class="dq"><button type="button" class="sec" data-o="-1">&laquo; Prev day</button> <button type="button" class="sec" data-o="-1" data-n="Yesterday">Yesterday</button> <button type="button" class="sec" data-o="0">Today</button> <button type="button" class="sec" data-o="1" data-n="Tomorrow">Tomorrow</button> <button type="button" class="sec" data-o="1">Next day &raquo;</button></span><button id="all" type="button" class="sec">Mark all present</button><button id="save" type="button">Save</button></div><div id="sum" class="muted"></div><div id="ls"></div>';
    let rows = [];
    const shift = (o) => { const d = o === 0 ? new Date() : new Date($('#d').value + 'T12:00:00'); if (o) d.setDate(d.getDate() + o); $('#d').value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); $('#d').dispatchEvent(new Event('change')); };
    el.querySelector('.dq').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const n = b.dataset.n; if (n === 'Yesterday' || n === 'Tomorrow') { $('#d').value = todayIso(); } shift(Number(b.dataset.o)); });
    const sum = () => { const fut = $('#d').value > todayIso(); $('#save').disabled = fut; const p = rows.filter((r) => r.status === 'P').length, a = rows.filter((r) => r.status === 'A').length; $('#sum').innerHTML = (fut ? '<b class="err">This date is in the future. You can look at it, but attendance can only be saved for today or earlier.</b> ' : '') + 'Present <b>' + p + '</b> | Absent <b>' + a + '</b> | Not recorded <b>' + (rows.length - p - a) + '</b>'; };
    const draw = () => { $('#ls').innerHTML = table(['Roll', 'Name', 'Mark'], rows.map((s, i) => '<tr><td>' + s.roll + '</td><td>' + esc(s.name) + '</td><td class="pa" data-i="' + i + '"><button type="button" class="p' + (s.status === 'P' ? ' on' : '') + '" data-v="P">Present</button><button type="button" class="a' + (s.status === 'A' ? ' on' : '') + '" data-v="A">Absent</button></td></tr>')); sum(); };
    const load = async () => { rows = await api('GET', '/attendance?class_id=' + $('#c').value + '&date=' + $('#d').value); draw(); };
    $('#c').addEventListener('change', load); $('#d').addEventListener('change', load);
    $('#all').addEventListener('click', () => { rows.forEach((r) => { r.status = 'P'; }); draw(); });
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; rows[b.parentElement.dataset.i].status = b.dataset.v; draw(); });
    $('#save').addEventListener('click', async () => { await api('PUT', '/attendance', { class_id: $('#c').value, date: $('#d').value, records: rows.filter((r) => r.status).map((r) => ({ student_id: r.id, status: r.status })) }); toast('Attendance saved.'); });
    load();
  };

  V.fees = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Fees</h1>' + hint('<b>At the counter:</b> pick the class and the student. The months due and the total appear. Choose how the parent paid and press <b>Collect</b>; a receipt opens to print. Months are always paid oldest first, so nothing is skipped.') +
      '<div class="grid2"><div class="panel"><h2>Collect a fee</h2><div class="bar"><label>Class<select id="c">' + opts(classes) + '</select></label><label>Student<select id="s"></select></label></div><div id="due"></div></div><div class="panel"><h2>Recent receipts</h2><div id="rc"></div></div></div><div class="panel"><h2>Defaulters (two or more months due)</h2><div id="df"></div></div>';
    const fillStudents = async () => { const rows = await api('GET', '/students?class_id=' + $('#c').value); $('#s').innerHTML = rows.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (' + s.roll + ')</option>').join(''); drawDue(); };
    async function drawDue() {
      if (!$('#s').value) { $('#due').innerHTML = ''; return; }
      const d = await api('GET', '/fees/due/' + $('#s').value);
      $('#due').innerHTML = d.months.length ? '<p>Due: <b>' + d.months.map(mlabel).join(', ') + '</b><br>Total <b>' + money(d.total) + '</b> (' + money(d.monthly_fee) + ' per month)</p><div class="bar"><label>Payment mode<select id="mode"><option>Cash</option><option>UPI</option><option>Card</option><option>Cheque</option></select></label><button id="go" type="button">Collect and issue receipt</button></div>' : '<p><span class="tag ok">Fees are paid up</span></p>';
      const go = $('#go'); if (go) go.addEventListener('click', async () => { go.disabled = true; try { const r = await api('POST', '/fees/collect', { student_id: $('#s').value, mode: $('#mode').value }); await refresh(); showReceipt(r.id); } finally { go.disabled = false; } });
    }
    async function drawRc() { const l = await api('GET', '/fees/receipts'); $('#rc').innerHTML = l.length ? '<table><tbody>' + l.slice(0, 8).map((r) => '<tr data-id="' + r.id + '" style="cursor:pointer"><td>' + esc(r.no) + '</td><td>' + esc(r.name) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.paid_on) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">No receipts yet.</p>'; }
    async function drawDf() { const l = await api('GET', '/fees/defaulters'); $('#df').innerHTML = l.length ? table(['Student', 'Class', 'Months due', 'Amount'], l.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + s.months + '</td><td>' + money(s.amount) + '</td></tr>')) : '<p class="muted">No defaulters.</p>'; }
    async function refresh() { await Promise.all([drawDue(), drawRc(), drawDf()]); }
    async function showReceipt(id) { const r = await api('GET', '/fees/receipts/' + id); openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Fee receipt</p><p>Receipt no: <b>' + esc(r.no) + '</b> &nbsp; Date: ' + esc(r.paid_on) + '</p><p>Student: <b>' + esc(r.name) + '</b> (' + esc(r.code) + '), Class ' + esc(r.class) + '</p><p>Months: ' + r.months.map(esc).join(', ') + '</p><p>Amount: <b>' + money(r.amount) + '</b> by ' + esc(r.mode) + '</p></div><p><button type="button" onclick="window.print()">Print</button></p>'); }
    $('#c').addEventListener('change', fillStudents); $('#s').addEventListener('change', drawDue);
    $('#rc').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) showReceipt(tr.dataset.id); });
    await fillStudents(); drawRc(); drawDf();
  };

  V.feestructure = async function (el) {
    const fs = await api('GET', '/fee-structure');
    el.innerHTML = '<h1>Fee structure</h1>' + hint('<b>One-time setup, then yearly:</b> each row is a fee head, each column a class. Type the amount in rupees and click away to save. Tick <b>Monthly</b> only for fees charged every month (tuition). The <b>Monthly total</b> row is what parents are billed each month. Zero means no charge.') +
      '<div class="tw"><table><thead><tr><th>Fee head</th><th>Monthly</th>' + fs.classes.map((c) => '<th>' + esc(c.name) + '</th>').join('') + '<th></th></tr></thead><tbody id="tb"></tbody><tfoot><tr><th colspan="2">Monthly total</th>' + fs.classes.map((c) => '<th class="mt" data-c="' + c.id + '"></th>').join('') + '<th></th></tr></tfoot></table></div><div class="panel"><h2>Add a fee head</h2><div class="bar"><label>Name<input id="nn"></label><label>Amount for every class<input type="number" id="na" min="0" value="0"></label><label><span>Monthly?</span><input type="checkbox" id="nm"></label><button id="add" type="button">Add head</button></div></div>';
    const amt = {}; fs.amounts.forEach((a) => { amt[a.head_id + ':' + a.class_id] = a.amount; });
    const totals = () => $$('.mt', el).forEach((t) => { t.textContent = money(fs.heads.filter((h) => h.monthly).reduce((a, h) => a + (amt[h.id + ':' + t.dataset.c] || 0), 0)); });
    $('#tb').innerHTML = fs.heads.map((h) => '<tr data-h="' + h.id + '"><td>' + esc(h.name) + '</td><td><input type="checkbox" class="m"' + (h.monthly ? ' checked' : '') + '></td>' + fs.classes.map((c) => '<td><input type="number" min="0" data-c="' + c.id + '" value="' + (amt[h.id + ':' + c.id] || 0) + '"></td>').join('') + '<td><button type="button" class="sec del">Remove</button></td></tr>').join('');
    totals();
    $('#tb').addEventListener('change', async (e) => {
      const tr = e.target.closest('tr'), hid = tr.dataset.h, head = fs.heads.find((x) => String(x.id) === hid);
      if (e.target.classList.contains('m')) { head.monthly = e.target.checked; await api('PUT', '/fee-structure/heads/' + hid, { monthly: head.monthly }); totals(); return; }
      if (!e.target.dataset.c) return; const v = Math.max(0, Math.round(Number(e.target.value) || 0)); e.target.value = v;
      await api('PUT', '/fee-structure/amount', { head_id: hid, class_id: e.target.dataset.c, amount: v }); amt[hid + ':' + e.target.dataset.c] = v; totals();
    });
    $('#tb').addEventListener('click', async (e) => { const b = e.target.closest('.del'); if (!b) return; if (!confirm('Remove this fee head? Amounts for all classes are deleted. Past receipts are not affected.')) return; await api('DELETE', '/fee-structure/heads/' + b.closest('tr').dataset.h); V.feestructure(el); });
    $('#add').addEventListener('click', async () => { await api('POST', '/fee-structure/heads', { name: $('#nn').value, amount: $('#na').value, monthly: $('#nm').checked }); V.feestructure(el); });
  };

  V.exams = async function (el) {
    const [classes, exams, allSub] = await Promise.all([api('GET', '/classes'), api('GET', '/exams'), api('GET', '/subjects')]); let subjects = allSub;
    el.innerHTML = '<h1>Exams and report cards</h1>' + hint('<b>After each test:</b> pick the exam and your class, then type marks out of 100 for each child. Each mark saves when you click away. Total, percentage and grade appear once all subjects are filled. Click a name for the report card.') +
      '<div class="bar"><label>Exam<select id="e">' + opts(exams) + '</select></label><label>Class<select id="c">' + opts(classes) + '</select></label></div><div id="g"></div>';
    const grade = (p) => (p >= 91 ? 'A1' : p >= 81 ? 'A2' : p >= 71 ? 'B1' : p >= 61 ? 'B2' : p >= 51 ? 'C1' : p >= 41 ? 'C2' : p >= 33 ? 'D' : 'E');
    let data = {};
    const tot = (m) => { const v = subjects.map((s) => m[s.id]); if (v.some((x) => x == null)) return '<td class="t">-</td><td class="t">-</td><td class="t">-</td>'; const t = v.reduce((a, b) => a + b, 0), p = t / subjects.length; return '<td class="t">' + t + '</td><td class="t">' + p.toFixed(1) + '</td><td class="t">' + grade(p) + '</td>'; };
    const draw = async () => {
      subjects = subjFor($('#c').value, allSub); const rows = await api('GET', '/marks?exam_id=' + $('#e').value + '&class_id=' + $('#c').value); data = {};
      rows.forEach((r) => { const d = (data[r.student_id] = data[r.student_id] || { name: r.name, roll: r.roll, m: {} }); if (r.subject_id) d.m[r.subject_id] = r.marks; });
      $('#g').innerHTML = table(['Roll', 'Name'].concat(subjects.map((s) => esc(s.name)), ['Total', '%', 'Grade']), Object.keys(data).map((id) => '<tr data-id="' + id + '"><td>' + data[id].roll + '</td><td><a href="#" class="rc">' + esc(data[id].name) + '</a></td>' + subjects.map((s) => '<td><input type="number" min="0" max="100" data-s="' + s.id + '" value="' + (data[id].m[s.id] == null ? '' : data[id].m[s.id]) + '"></td>').join('') + tot(data[id].m) + '</tr>'));
    };
    $('#e').addEventListener('change', draw); $('#c').addEventListener('change', draw);
    $('#g').addEventListener('change', async (e) => {
      const i = e.target; if (!i.dataset.s) return; const tr = i.closest('tr'), id = tr.dataset.id;
      let v = i.value === '' ? null : Math.round(Number(i.value)); if (v != null && (v < 0 || v > 100)) { toast('Marks must be from 0 to 100.'); i.value = data[id].m[i.dataset.s] == null ? '' : data[id].m[i.dataset.s]; return; }
      await api('PUT', '/marks', { exam_id: $('#e').value, student_id: id, subject_id: i.dataset.s, marks: v });
      if (v == null) delete data[id].m[i.dataset.s]; else data[id].m[i.dataset.s] = v; $$('.t', tr).forEach((n) => n.remove()); tr.insertAdjacentHTML('beforeend', tot(data[id].m));
    });
    $('#g').addEventListener('click', (e) => {
      const a = e.target.closest('a.rc'); if (!a) return; e.preventDefault(); const d = data[a.closest('tr').dataset.id], full = subjects.every((s) => d.m[s.id] != null), t = subjects.reduce((x, s) => x + (d.m[s.id] || 0), 0), p = t / subjects.length;
      openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Report card: ' + esc($('#e').selectedOptions[0].text) + '</p><p>Name: <b>' + esc(d.name) + '</b> | Class ' + esc($('#c').selectedOptions[0].text) + ' | Roll ' + d.roll + '</p><table><thead><tr><th>Subject</th><th>Marks</th><th>Max</th></tr></thead><tbody>' + subjects.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + (d.m[s.id] == null ? '-' : d.m[s.id]) + '</td><td>100</td></tr>').join('') + '</tbody></table><p>Total <b>' + (full ? t + ' / ' + subjects.length * 100 : '-') + '</b> | Percentage <b>' + (full ? p.toFixed(1) + '%' : '-') + '</b> | Grade <b>' + (full ? grade(p) : '-') + '</b> | Result <b>' + (full ? (subjects.every((s) => d.m[s.id] >= 33) ? 'Pass' : 'Needs improvement') : 'Marks incomplete') + '</b></p></div><p><button type="button" onclick="window.print()">Print</button></p>');
    });
    draw();
  };

  V.homework = async function (el) {
    const [classes, subjects] = await Promise.all([api('GET', '/classes'), api('GET', '/subjects')]);
    el.innerHTML = '<h1>Homework</h1>' + hint('<b>After class:</b> pick the class and subject, write what the children must do, and say when it is due. Parents see it in the app straight away. Delete an entry once it is old.') +
      '<div class="bar"><label>Class<select id="c">' + opts(classes) + '</select></label></div><div class="grid2"><div class="panel"><h2>Assign homework</h2><div class="bar" style="flex-direction:column;align-items:stretch"><label>Subject<select id="s">' + subjects.map((s) => '<option>' + esc(s.name) + '</option>').join('') + '</select></label><label>Task<input id="t" maxlength="120"></label><label>Due<input id="d" maxlength="20" placeholder="e.g. Friday"></label><button id="a" type="button">Assign</button></div></div><div class="panel"><h2>Assigned</h2><div id="ls"></div></div></div>';
    const fillS = () => { $('#s').innerHTML = subjFor($('#c').value, subjects).map((x) => '<option>' + esc(x.name) + '</option>').join(''); }; fillS(); $('#c').addEventListener('change', fillS);
    const draw = async () => { const l = await api('GET', '/homework?class_id=' + $('#c').value); $('#ls').innerHTML = l.map((h) => '<div class="note"><b>' + esc(h.subject) + '</b><br>' + esc(h.task) + '<br><span class="muted">Due ' + esc(h.due) + '</span> <button type="button" class="sec" data-id="' + h.id + '">Delete</button></div>').join('') || '<p class="muted">Nothing assigned.</p>'; };
    $('#c').addEventListener('change', draw);
    $('#a').addEventListener('click', async () => { await api('POST', '/homework', { class_id: $('#c').value, subject: $('#s').value, task: $('#t').value, due: $('#d').value }); $('#t').value = ''; draw(); });
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; await api('DELETE', '/homework/' + b.dataset.id); draw(); });
    draw();
  };

  V.notices = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Notices</h1>' + (me.role === 'admin' ? hint('<b>When to send:</b> holidays, events, fee due dates. Tick <b>Urgent</b> only for closures and safety alerts, or parents stop paying attention to it.') : '') +
      '<div class="grid2">' + (me.role === 'admin' ? '<div class="panel"><h2>Send a notice</h2><div class="bar" style="flex-direction:column;align-items:stretch"><label>To<select id="to"><option>All classes and staff</option>' + classes.map((c) => '<option>' + esc(c.name) + '</option>').join('') + '</select></label><label>Title<input id="t" maxlength="80"></label><label>Message<textarea id="b" rows="4" maxlength="400"></textarea></label><label style="flex-direction:row;align-items:center"><input type="checkbox" id="u"> Urgent</label><button id="send" type="button">Send notice</button></div><p class="muted">Notices are stored and shown here. SMS, WhatsApp and push delivery are not connected yet.</p></div>' : '') + '<div class="panel"><h2>Notices</h2><div id="ls"></div></div></div>';
    const draw = async () => { const l = await api('GET', '/notices'); $('#ls').innerHTML = l.map((n) => '<div class="note"><b>' + esc(n.title) + '</b>' + (n.urgent ? ' <span class="tag bad">Urgent</span>' : '') + '<br>' + esc(n.body) + '<br><span class="muted">' + esc(n.audience) + ' | ' + esc(n.at) + '</span></div>').join('') || '<p class="muted">No notices.</p>'; };
    const send = $('#send'); if (send) send.addEventListener('click', async () => { await api('POST', '/notices', { title: $('#t').value, body: $('#b').value, audience: $('#to').value, urgent: $('#u').checked }); $('#t').value = ''; $('#b').value = ''; $('#u').checked = false; draw(); toast('Notice saved.'); });
    draw();
  };

  V.staff = async function (el) {
    const subjects = await api('GET', '/subjects');
    el.innerHTML = '<h1>Staff</h1>' + hint('<b>Add teachers first</b> (before assigning class teachers in School setup). Role is free text such as Teacher, Accountant, Librarian. Only people with the role <b>Teacher</b> can be picked as class teacher.') +
      '<div class="panel"><h2>Add a staff member</h2><div class="bar"><label>Name<input id="n"></label><label>Role<input id="r" value="Teacher"></label><label>Subject<select id="s"><option value="">-</option>' + subjects.map((s) => '<option>' + esc(s.name) + '</option>').join('') + '</select></label><label>Mobile<input id="m"></label><label>Monthly salary<input type="number" id="sa" value="20000" min="0"></label><button id="a" type="button">Add</button></div></div><div id="ls"></div><div class="panel"><h2>Staff attendance</h2><div class="bar"><label>Date<input type="date" id="sd" value="' + todayIso() + '"></label></div><div id="sa2"></div><p class="muted">P = present, L = on leave (reduces payroll), A = absent. Saved when you click.</p></div>';
    const drawAtt = async () => { const l = await api('GET', '/staff-attendance?date=' + $('#sd').value); $('#sa2').innerHTML = table(['Name', 'Role', 'Mark'], l.map((t) => '<tr data-id="' + t.id + '"><td>' + esc(t.name) + '</td><td>' + esc(t.role) + '</td><td>' + ['P', 'L', 'A'].map((x) => '<button type="button" class="sab" data-s="' + x + '"' + (t.status === x ? ' style="font-weight:700;outline:2px solid #2b4c9b"' : '') + '>' + x + '</button>').join(' ') + '</td></tr>')); };
    $('#sd').addEventListener('change', drawAtt);
    $('#sa2').addEventListener('click', async (e) => { const b = e.target.closest('.sab'); if (!b) return; await api('PUT', '/staff-attendance', { date: $('#sd').value, staff_id: b.closest('tr').dataset.id, status: b.dataset.s }); drawAtt(); });
    const draw = async () => { const l = await api('GET', '/staff'); $('#ls').innerHTML = table(['Name', 'Role', 'Subject', 'Mobile', 'Salary'], l.map((t) => '<tr><td>' + esc(t.name) + '</td><td>' + esc(t.role) + '</td><td>' + esc(t.subject) + '</td><td>' + esc(t.mobile) + '</td><td>' + money(t.salary) + '</td></tr>')); };
    $('#a').addEventListener('click', async () => { await api('POST', '/staff', { name: $('#n').value, role: $('#r').value, subject: $('#s').value, mobile: $('#m').value, salary: $('#sa').value }); $('#n').value = ''; draw(); });
    draw(); drawAtt();
  };

  V.setup = async function (el) {
    const [classes, teachers, subjects] = await Promise.all([api('GET', '/classes'), api('GET', '/teachers'), api('GET', '/subjects')]);
    el.innerHTML = '<h1>School setup</h1>' + hint('<b>Once, at the start of the year:</b> add each class (make sections separate classes, for example Grade 2A and Grade 2B), pick a class teacher for each, and list the subjects you teach. New classes start with zero fees; set them in Fee structure.') +
      '<div class="grid2"><div class="panel"><h2>Classes</h2>' + table(['Class', 'Students', 'Class teacher'], classes.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + c.students + '</td><td><select data-c="' + c.id + '">' + opts(teachers, c.teacher_id, 'Not assigned') + '</select></td></tr>')) + '<h3>Add a class</h3><div class="bar"><label>Name<input id="cn" placeholder="e.g. Grade 6"></label><button id="ca" type="button">Add class</button></div></div><div class="panel"><h2>Subjects</h2><p>' + subjects.map((s) => '<span class="tag ok">' + esc(s.name) + '</span> ').join('') + '</p><div class="bar"><label>Name<input id="sn2"></label><button id="sa" type="button">Add subject</button></div></div></div>';
    const [tcfg, teaching, allStaff] = await Promise.all([api('GET', '/timetable/config'), api('GET', '/teaching'), api('GET', '/staff')]);
    el.insertAdjacentHTML('beforeend', '<div class="panel" id="pp"><h2>Periods and working days</h2><p class="muted">Every school is different: choose the days you teach, then list the periods and breaks in order with their times. The Timetable page follows this.</p>' + periodsEditor(tcfg) + '<div class="bar"><button type="button" id="pps">Save periods</button></div></div>' +
      '<div class="panel" id="tp"><h2>Subject teachers</h2><p class="muted"><b>Class teacher</b> is picked above (full access to their own class: attendance, all marks, student details). Add a <b>subject teacher</b> here: they enter marks and homework for their subject in the chosen class only, and cannot take attendance. A class teacher can also be given another class\'s subject here.</p>' +
      (teaching.length ? table(['Teacher', 'Class', 'Subject', ''], teaching.map((t) => '<tr data-s="' + t.staff_id + '" data-c="' + t.class_id + '" data-u="' + t.subject_id + '"><td>' + esc(t.staff) + '</td><td>' + esc(t.class) + '</td><td>' + esc(t.subject) + '</td><td><button type="button" class="sec trm">Remove</button></td></tr>')) : '<p class="muted">None yet.</p>') +
      '<div class="bar"><label>Teacher<select id="tps">' + opts(allStaff.filter((x) => x.role === 'Teacher')) + '</select></label><label>Class<select id="tpc">' + opts(classes) + '</select></label><label>Subject<select id="tpu">' + opts(subjects) + '</select></label><button type="button" id="tpa">Add</button></div></div>');
    periodsWire($('#pp')); $('#pps').addEventListener('click', async () => { await api('PUT', '/timetable/config', periodsRead($('#pp'))); toast('Periods saved.'); });
    $('#tpa').addEventListener('click', async () => { await api('POST', '/teaching', { staff_id: $('#tps').value, class_id: $('#tpc').value, subject_id: $('#tpu').value }); V.setup(el); });
    $('#tp').addEventListener('click', async (e) => { const b = e.target.closest('.trm'); if (!b) return; const tr = b.closest('tr'); await api('DELETE', '/teaching', { staff_id: tr.dataset.s, class_id: tr.dataset.c, subject_id: tr.dataset.u }); V.setup(el); });
    el.addEventListener('change', async (e) => { if (e.target.dataset.c) { await api('PUT', '/classes/' + e.target.dataset.c, { teacher_id: e.target.value || null }); toast('Class teacher saved.'); } });
    $('#ca').addEventListener('click', async () => { await api('POST', '/classes', { name: $('#cn').value }); V.setup(el); });
    $('#sa').addEventListener('click', async () => { await api('POST', '/subjects', { name: $('#sn2').value }); V.setup(el); });
  };

  // ---------- more modules ----------
  const picker = (classes, c, s) => '<label>Class<select id="' + c + '">' + opts(classes) + '</select></label><label>Student<select id="' + s + '"></select></label>';
  async function wirePicker(c, s) { const fill = async () => { const rows = await api('GET', '/students?class_id=' + $('#' + c).value); $('#' + s).innerHTML = rows.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); }; $('#' + c).addEventListener('change', fill); await fill(); }
  const monthKeys = () => { const n = new Date(); return [0, 1, 2].map((i) => { const d = new Date(n.getFullYear(), n.getMonth() - i, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01'; }); };

  V.timetable = async function (el) {
    const [classes, subjects, cfg] = await Promise.all([api('GET', '/classes'), api('GET', '/subjects'), api('GET', '/timetable/config')]), canEdit = me.role === 'admin';
    el.innerHTML = '<h1>Timetable</h1>' + hint(canEdit ? '<b>Once per term:</b> pick the class, then choose a subject for each period. Changes save when you pick. A red warning shows if the only teacher of a subject is needed in two classes at the same time.' : 'Pick a class to see its weekly timetable.') + '<div class="bar"><label>Class<select id="c">' + opts(classes) + '</select></label></div><div id="g"></div>';
    const draw = async () => {
      const [slots, clashes] = await Promise.all([api('GET', '/timetable?class_id=' + $('#c').value), api('GET', '/timetable/clashes')]), cur = {}; slots.forEach((s) => { cur[s.day + ':' + s.period] = s.subject; });
      const bad = new Set(clashes.filter((x) => String(x.class_id) === $('#c').value).map((x) => x.day + ':' + x.period));
      $('#g').innerHTML = table(['Day'].concat(cfg.periods.map((p) => esc(p.name) + '<br><small>' + p.start + '-' + p.end + '</small>')), cfg.days.map((di) => '<tr><td><b>' + DAYN[di] + '</b></td>' + cfg.periods.map((pp, p) => { if (pp.break) return '<td class="muted">Break</td>'; const v = cur[di + ':' + p] || ''; return '<td>' + (canEdit ? '<select data-d="' + di + '" data-p="' + p + '"><option value="">-</option>' + subjects.map((x) => '<option' + (x.name === v ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select>' : esc(v || '-')) + (bad.has(di + ':' + p) ? '<br><span class="tag bad">Teacher clash</span>' : '') + '</td>'; }).join('') + '</tr>'));
    };
    $('#c').addEventListener('change', draw);
    $('#g').addEventListener('change', async (e) => { const s = e.target; if (s.dataset.d == null || !s.value) return; await api('PUT', '/timetable', { class_id: $('#c').value, day: s.dataset.d, period: s.dataset.p, subject: s.value }); draw(); });
    draw();
  };

  V.payroll = async function (el) {
    const keys = monthKeys();
    el.innerHTML = '<h1>Payroll</h1>' + hint('<b>Monthly:</b> pick the month, type each person\'s leave days, check the net pay, then press <b>Mark paid</b>. Net pay is salary minus one day of pay (salary / 26) for each leave day. Once paid, a month is locked.') + '<div class="bar"><label>Month<select id="mo">' + keys.map((k) => '<option value="' + k + '">' + mlabel(k) + '</option>').join('') + '</select></label></div><div id="ls"></div><p id="tot"></p>';
    const draw = async () => {
      const rows = await api('GET', '/payroll?month=' + $('#mo').value); let due = 0;
      $('#ls').innerHTML = table(['Name', 'Role', 'Salary', 'Leave days', 'Net pay', 'Status', ''], rows.map((r) => { if (!r.paid) due += r.net; return '<tr data-id="' + r.id + '"><td>' + esc(r.name) + '</td><td>' + esc(r.role) + '</td><td>' + money(r.salary) + '</td><td><input type="number" min="0" max="31" value="' + r.leave_days + '"' + (r.paid ? ' disabled' : '') + '></td><td>' + money(r.net) + '</td><td><span class="tag ' + (r.paid ? 'ok' : 'bad') + '">' + (r.paid ? 'Paid' : 'Pending') + '</span></td><td>' + (r.paid ? '' : '<button type="button" class="pd">Mark paid</button> ') + '<button type="button" class="sec sl">Payslip</button></td></tr>'; }));
      $('#tot').innerHTML = 'Still to pay for ' + mlabel($('#mo').value) + ': <b>' + money(due) + '</b>'; el._rows = rows;
    };
    $('#mo').addEventListener('change', draw);
    $('#ls').addEventListener('change', async (e) => { if (e.target.type !== 'number') return; await api('PUT', '/payroll', { staff_id: e.target.closest('tr').dataset.id, month: $('#mo').value, leave_days: Number(e.target.value) || 0 }); draw(); });
    $('#ls').addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return; const id = b.closest('tr').dataset.id;
      if (b.classList.contains('pd')) { await api('POST', '/payroll/pay', { staff_id: id, month: $('#mo').value }); draw(); return; }
      const r = el._rows.find((x) => String(x.id) === id); openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Payslip for ' + mlabel($('#mo').value) + '</p><p>Name: <b>' + esc(r.name) + '</b>, ' + esc(r.role) + '</p><p>Salary ' + money(r.salary) + ' | Leave days ' + r.leave_days + ' | Deduction ' + money(r.salary - r.net) + '</p><p>Net pay: <b>' + money(r.net) + '</b> (' + (r.paid ? 'Paid' : 'Pending') + ')</p></div><p><button type="button" onclick="window.print()">Print</button></p>');
    });
    draw();
  };

  V.library = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Library</h1>' + hint('<b>Issuing:</b> pick the book (only books with a free copy are listed), then the class and student. Books are due in 14 days. <b>Returning:</b> press Return on the row; a fine of 2 rupees a day is shown if it is late.') + '<div class="grid2"><div class="panel"><h2>Issue a book</h2><div class="bar"><label>Book<select id="bk"></select></label>' + picker(classes, 'c', 's') + '<button id="is" type="button">Issue</button></div></div>' + (me.role === 'admin' ? '<div class="panel"><h2>Add a book</h2><div class="bar"><label>Title<input id="nt"></label><label>Copies<input type="number" id="nc" value="1" min="1"></label><button id="nb" type="button">Add</button></div></div>' : '') + '</div><div class="panel"><h2>Currently issued</h2><div id="out"></div></div><div class="panel"><h2>Books</h2><div id="bks"></div></div>';
    const draw = async () => {
      const d = await api('GET', '/library'); $('#bk').innerHTML = d.books.filter((b) => b.available > 0).map((b) => '<option value="' + b.id + '">' + esc(b.title) + ' (' + b.available + ' left)</option>').join('');
      $('#out').innerHTML = table(['Book', 'Student', 'Issued', 'Due', ''], d.issued.map((i) => '<tr data-id="' + i.id + '"><td>' + esc(i.title) + '</td><td>' + esc(i.name) + ' (' + esc(i.class) + ')</td><td>' + i.issued_on + '</td><td>' + i.due_on + (i.late_days ? ' <span class="tag bad">' + i.late_days + ' day(s) late, fine ' + money(i.late_days * 2) + '</span>' : '') + '</td><td><button type="button">Return</button></td></tr>'));
      $('#bks').innerHTML = table(['Title', 'Copies', 'Available'], d.books.map((b) => '<tr><td>' + esc(b.title) + '</td><td>' + b.copies + '</td><td>' + b.available + '</td></tr>'));
    };
    await wirePicker('c', 's');
    $('#is').addEventListener('click', async () => { await api('POST', '/library/issue', { book_id: $('#bk').value, student_id: $('#s').value }); toast('Book issued for 14 days.'); draw(); });
    const pwLink = document.createElement('a'); pwLink.href = '#'; pwLink.textContent = 'Change password'; $('#out').before(pwLink);
  pwLink.addEventListener('click', async (e) => { e.preventDefault(); const cur = prompt('Current password'); if (cur === null) return; const nx = prompt('New password (at least 8 characters)'); if (nx === null) return; try { await api('POST', '/auth/password', { current: cur, next: nx }); alert('Password changed.'); } catch (er) { alert(er.message); } });
  $('#out').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; const r = await api('POST', '/library/return/' + b.closest('tr').dataset.id); toast(r.fine ? 'Returned late. Fine: ' + money(r.fine) : 'Returned.'); draw(); });
    const nb = $('#nb'); if (nb) nb.addEventListener('click', async () => { await api('POST', '/library/books', { title: $('#nt').value, copies: $('#nc').value }); $('#nt').value = ''; draw(); });
    draw();
  };

  V.transport = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Transport</h1>' + hint('<b>Once:</b> add each bus route with its bus, driver and stops. <b>Then</b> assign each student who rides. Moving a student to another route replaces the old one. The route fee is not added to monthly fees yet.') + '<div id="rt"></div><div class="grid2"><div class="panel"><h2>Assign a student</h2><div class="bar">' + picker(classes, 'c', 's') + '<label>Route<select id="r"></select></label><button id="a" type="button">Assign</button></div></div><div class="panel"><h2>Add a route</h2><div class="bar"><label>Name<input id="rn"></label><label>Bus<input id="rb"></label><label>Driver<input id="rd"></label><label>Stops<input id="rs" placeholder="comma separated"></label><button id="ra" type="button">Add route</button></div></div></div><div class="panel"><h2>Students on routes</h2><div id="ls"></div></div>';
    const draw = async () => {
      const d = await api('GET', '/transport'); $('#r').innerHTML = opts(d.routes);
      $('#rt').innerHTML = table(['Route', 'Bus', 'Driver', 'Stops', 'Students'], d.routes.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.bus) + '</td><td>' + esc(r.driver) + '</td><td>' + esc(r.stops) + '</td><td>' + r.students + '</td></tr>'));
      $('#ls').innerHTML = table(['Student', 'Class', 'Route', ''], d.riders.map((s) => '<tr data-id="' + s.id + '"><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + esc(s.route) + '</td><td><button type="button" class="sec">Remove</button></td></tr>'));
    };
    await wirePicker('c', 's');
    $('#a').addEventListener('click', async () => { await api('PUT', '/transport/assign', { student_id: $('#s').value, route_id: $('#r').value }); draw(); });
    $('#ra').addEventListener('click', async () => { await api('POST', '/transport/routes', { name: $('#rn').value, bus: $('#rb').value, driver: $('#rd').value, stops: $('#rs').value }); ['rn', 'rb', 'rd', 'rs'].forEach((i) => { $('#' + i).value = ''; }); draw(); });
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; await api('DELETE', '/transport/assign/' + b.closest('tr').dataset.id); draw(); });
    draw();
  };

  V.hostel = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Hostel</h1>' + hint('<b>Once:</b> add the rooms and their capacity. <b>Then</b> allot a student to a room; full rooms are refused. Vacate a student when they leave.') + '<div id="rm"></div><div class="grid2"><div class="panel"><h2>Allot a room</h2><div class="bar">' + picker(classes, 'c', 's') + '<label>Room<select id="r"></select></label><button id="a" type="button">Allot</button></div></div><div class="panel"><h2>Add a room</h2><div class="bar"><label>Room no.<input id="rn" size="6"></label><label>Capacity<input type="number" id="rc" value="3" min="1"></label><button id="ra" type="button">Add room</button></div></div></div><div class="panel"><h2>Residents</h2><div id="ls"></div></div>';
    const draw = async () => {
      const d = await api('GET', '/hostel');
      $('#rm').innerHTML = table(['Room', 'Capacity', 'Occupied', 'Free'], d.rooms.map((r) => '<tr><td>' + esc(r.no) + '</td><td>' + r.cap + '</td><td>' + r.occupied + '</td><td>' + (r.cap - r.occupied) + '</td></tr>'));
      $('#r').innerHTML = d.rooms.filter((r) => r.occupied < r.cap).map((r) => '<option value="' + r.id + '">' + esc(r.no) + '</option>').join('');
      $('#ls').innerHTML = table(['Student', 'Class', 'Room', ''], d.residents.map((s) => '<tr data-id="' + s.id + '"><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + esc(s.room) + '</td><td><button type="button" class="sec">Vacate</button></td></tr>'));
    };
    await wirePicker('c', 's');
    $('#a').addEventListener('click', async () => { await api('PUT', '/hostel/allot', { student_id: $('#s').value, room_id: $('#r').value }); draw(); });
    $('#ra').addEventListener('click', async () => { await api('POST', '/hostel/rooms', { no: $('#rn').value, cap: $('#rc').value }); $('#rn').value = ''; draw(); });
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; await api('DELETE', '/hostel/alloc/' + b.closest('tr').dataset.id); draw(); });
    draw();
  };

  V.certificates = async function (el) {
    const classes = await api('GET', '/classes');
    el.innerHTML = '<h1>Certificates</h1>' + hint('<b>On request:</b> pick the student and the certificate type, then Generate. The certificate opens to print and is saved in the list below with a number. Check the student\'s details first; the certificate uses what is in Students.') + '<div class="panel"><h2>Issue a certificate</h2><div class="bar">' + picker(classes, 'c', 's') + '<label>Type<select id="t"><option>Bonafide certificate</option><option>Character certificate</option><option>Transfer certificate</option></select></label><button id="a" type="button">Generate</button></div></div><div class="panel"><h2>Issued</h2><div id="ls"></div></div>';
    const show = async (id) => {
      const c = await api('GET', '/certificates/' + id);
      const body = c.type.startsWith('Bonafide') ? 'This is to certify that <b>' + esc(c.name) + '</b> (ID ' + esc(c.code) + ') is a bonafide student of this school, studying in <b>' + esc(c.class) + '</b>.' : c.type.startsWith('Character') ? 'This is to certify that <b>' + esc(c.name) + '</b> (ID ' + esc(c.code) + ') of <b>' + esc(c.class) + '</b> has shown good conduct and character.' : 'This is to certify that <b>' + esc(c.name) + '</b> (ID ' + esc(c.code) + '), date of birth ' + esc(c.dob || '-') + ', last studied in <b>' + esc(c.class) + '</b> and is leaving the school with this transfer certificate.';
      openModal('<div class="cert"><h3>' + esc(c.school) + '</h3><h2>' + esc(c.type) + '</h2><p>No. <b>' + esc(c.no) + '</b> | Date: ' + esc(c.issued_on) + '</p><p>' + body + '</p><p>Principal</p></div><p><button type="button" onclick="window.print()">Print</button></p>');
    };
    const draw = async () => { const l = await api('GET', '/certificates'); $('#ls').innerHTML = l.length ? table(['No.', 'Student', 'Type', 'Date'], l.map((c) => '<tr data-id="' + c.id + '" style="cursor:pointer"><td>' + esc(c.no) + '</td><td>' + esc(c.name) + '</td><td>' + esc(c.type) + '</td><td>' + esc(c.issued_on) + '</td></tr>')) : '<p class="muted">None yet.</p>'; };
    await wirePicker('c', 's');
    $('#a').addEventListener('click', async () => { const r = await api('POST', '/certificates', { student_id: $('#s').value, type: $('#t').value }); draw(); show(r.id); });
    $('#ls').addEventListener('click', (e) => { const tr = e.target.closest('tr[data-id]'); if (tr) show(tr.dataset.id); });
    draw();
  };

  V.inventory = async function (el) {
    el.innerHTML = '<h1>Inventory</h1>' + hint('<b>Weekly:</b> press Issue 1 when something is handed out, Add 10 when stock arrives. Items at or below their alert level show Low stock; reorder those.') + '<div class="panel"><h2>Add an item</h2><div class="bar"><label>Name<input id="n"></label><label>Quantity<input type="number" id="q" value="10" min="0"></label><label>Unit<input id="u" value="pcs" size="6"></label><label>Alert at<input type="number" id="m" value="5" min="0"></label><button id="a" type="button">Add</button></div></div><div id="ls"></div>';
    const draw = async () => { const l = await api('GET', '/inventory'); $('#ls').innerHTML = table(['Item', 'In stock', 'Alert at', 'Status', ''], l.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + x.qty + ' ' + esc(x.unit) + '</td><td>' + x.min_qty + '</td><td><span class="tag ' + (x.qty <= x.min_qty ? 'bad' : 'ok') + '">' + (x.qty <= x.min_qty ? 'Low stock' : 'OK') + '</span></td><td><button type="button" class="sec" data-d="-1">Issue 1</button> <button type="button" data-d="10">Add 10</button></td></tr>')); };
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; await api('POST', '/inventory/' + b.closest('tr').dataset.id + '/adjust', { delta: Number(b.dataset.d) }); draw(); });
    $('#a').addEventListener('click', async () => { await api('POST', '/inventory', { name: $('#n').value, qty: $('#q').value, unit: $('#u').value, min_qty: $('#m').value }); $('#n').value = ''; draw(); });
    draw();
  };

  V.reports = async function (el) {
    el.innerHTML = '<h1>Reports</h1>' + hint('Each link downloads a spreadsheet (CSV) of the current data. Open it in Excel or Google Sheets.') + '<div class="panel">' + [['students', 'Student list'], ['receipts', 'Fee receipts'], ['attendance', 'Attendance today'], ['staff', 'Staff list']].map((r) => '<p><a href="/api/reports/' + r[0] + '" download>Download ' + r[1] + '</a></p>').join('') + '</div>';
  };

  V.guide = async function (el) {
    const g = window.GUIDE[me.role === 'admin' ? 'admin' : 'teacher'];
    const sect = (t, l) => '<h2>' + t + '</h2><ol>' + l.map((s) => '<li><b>' + esc(s[0]) + ':</b> ' + esc(s[1]) + ' <a href="#' + s[2] + '">Open</a></li>').join('') + '</ol>';
    el.innerHTML = '<div class="guide"><h1>' + esc(g.title) + '</h1><p>' + esc(g.intro) + '</p>' + sect('Once, when you start', g.setup) + sect('Every day', g.daily) + sect('Weekly, monthly or yearly', g.periodic) + '</div>';
  };


  V.platform = async function (el) {
    const feats = await api('GET', '/platform/features');
    el.innerHTML = '<h1>Schools on this platform</h1>' + hint('<b>Onboard a school:</b> enter its name and the first admin\'s email. You get a one-time temporary password to hand over. Then click <b>Manage</b> to switch features on or off, add custom fields and change the admission stages for that school. The school\'s admin does the rest (classes, fees, staff, students).') +
      '<div class="panel"><h2>Onboard a new school</h2><div class="bar"><label>School name<input id="pn"></label><label>City<input id="pc"></label><label>Admin name<input id="pan"></label><label>Admin email<input id="pae"></label><button id="pa" type="button">Create school</button></div></div><div id="ls"></div>';
    const draw = async () => {
      const l = await api('GET', '/platform/schools');
      $('#ls').innerHTML = table(['School', 'City', 'Students', 'Staff logins', 'Parent logins', 'Status', ''], l.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.city) + '</td><td>' + x.students + '</td><td>' + x.staff_logins + '</td><td>' + x.parent_logins + '</td><td><span class="tag ' + (x.active ? 'ok' : 'bad') + '">' + (x.active ? 'Active' : 'Switched off') + '</span></td><td><button type="button" class="mg">Manage</button></td></tr>'));
      $('#ls').dataset.rows = JSON.stringify(l);
    };
    $('#pa').addEventListener('click', async () => {
      const r = await api('POST', '/platform/schools', { name: $('#pn').value, city: $('#pc').value, admin_name: $('#pan').value, admin_email: $('#pae').value });
      openModal('<h2>School created</h2><p>Give these to the school admin. The password is shown only now.</p><p>Sign-in email: <b>' + esc(r.admin_email) + '</b><br>Temporary password: <b>' + esc(r.temp_password) + '</b></p>'); ['pn', 'pc', 'pan', 'pae'].forEach((i) => { $('#' + i).value = ''; }); draw();
    });
    $('#ls').addEventListener('click', async (e) => {
      const b = e.target.closest('.mg'); if (!b) return; const id = b.closest('tr').dataset.id, sch = JSON.parse($('#ls').dataset.rows).find((x) => String(x.id) === id);
      const render = async () => {
        const [fields, users] = await Promise.all([api('GET', '/platform/schools/' + id + '/fields'), api('GET', '/platform/schools/' + id + '/users')]);
        $('#modal-body').innerHTML = '<h2>' + esc(sch.name) + '</h2>' +
          '<h3>Features</h3><div class="bar" style="flex-direction:column;align-items:flex-start">' + feats.map((f) => '<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" data-f="' + f.key + '"' + (sch.features[f.key] === false ? '' : ' checked') + '> ' + esc(f.label) + '</label>').join('') + '</div>' +
          '<h3>Periods and working days</h3><div id="mpe">' + periodsEditor(sch.timetable_cfg) + '</div>' +
          '<h3>Admission stages</h3><div class="bar"><label>In order, comma separated. Last must be Admitted<input id="mst" size="40" value="' + esc(sch.admission_stages.join(', ')) + '"></label></div>' +
          '<div class="bar"><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="mact"' + (sch.active ? ' checked' : '') + '> School is active (untick to switch the whole school off)</label><button type="button" id="msv">Save</button></div>' +
          '<h3>Custom fields</h3>' + (fields.length ? table(['Applies to', 'Label', 'Type', 'Options', ''], fields.map((f) => '<tr><td>' + f.entity + '</td><td>' + esc(f.label) + '</td><td>' + f.type + '</td><td>' + esc(f.options) + '</td><td><button type="button" class="fd" data-id="' + f.id + '">Remove</button></td></tr>')) : '<p class="muted">None yet.</p>') +
          '<div class="bar"><label>Applies to<select id="fe"><option value="students">Students</option><option value="staff">Staff</option><option value="admissions">Admissions</option></select></label><label>Label<input id="fl"></label><label>Type<select id="ft"><option value="text">Text</option><option value="number">Number</option><option value="date">Date</option><option value="choice">Choice</option></select></label><label>Options (choice)<input id="fo" placeholder="A+,B+,O+"></label><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="fr"> Required</label><button type="button" id="fa">Add field</button></div>' +
          '<h3>Staff logins</h3>' + table(['Name', 'Email', 'Role', ''], users.map((u) => '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td><td>' + u.role + '</td><td><button type="button" class="rs" data-id="' + u.id + '">Reset password</button></td></tr>')) + '<p class="muted">Passwords are never stored in readable form, so they cannot be looked up. Reset gives a new temporary one.</p>';
      };
      openModal(''); await render();
      periodsWire($('#modal-body'));
      $('#modal-body').onclick = async (ev) => {
        const t = ev.target; if (t.tagName !== 'BUTTON') return;
        if (t.id === 'msv') { const f = {}; $('#modal-body').querySelectorAll('[data-f]').forEach((c) => { f[c.dataset.f] = c.checked; }); await api('PUT', '/platform/schools/' + id, { features: f, active: $('#mact').checked, timetable_cfg: periodsRead($('#mpe')), admission_stages: $('#mst').value.split(',').map((x) => x.trim()).filter(Boolean) }); toast('Saved.'); $('#modal').hidden = true; draw(); }
        else if (t.id === 'fa') { await api('POST', '/platform/schools/' + id + '/fields', { entity: $('#fe').value, label: $('#fl').value, type: $('#ft').value, options: $('#fo').value, required: $('#fr').checked }); await render(); }
        else if (t.classList.contains('fd')) { await api('DELETE', '/platform/schools/' + id + '/fields/' + t.dataset.id); await render(); }
        else if (t.classList.contains('rs')) { const r = await api('POST', '/platform/schools/' + id + '/reset-login', { user_id: t.dataset.id }); toast('New temporary password for ' + r.email + ': ' + r.temp_password); }
      };
    });
    draw();
  };

  V.diary = async function (el) {
    const [cl, subs] = await Promise.all([api('GET', '/classes'), api('GET', '/subjects')]);
    const mine = cl.filter((c) => me.role !== 'teacher' || myCls(c.id));
    el.innerHTML = '<h1>Class diary</h1>' + hint('Post a <b>summary of what was taught today</b> or a <b>note to parents</b>. Parents see it in the app. A subject teacher must choose their subject.') +
      '<div class="panel"><div class="bar"><label>Class<select id="dc">' + opts(mine) + '</select></label><label>Type<select id="dk"><option value="summary">Class summary</option><option value="note">Note to parents</option></select></label><label>To<select id="ds"></select></label><label>Subject<select id="du"></select></label></div><label>Message<textarea id="db" maxlength="600" rows="3"></textarea></label><div class="bar"><button id="dp">Post</button></div></div><div id="dl"></div>';
    const fill = async () => {
      const c = $('#dc').value, st = c ? await api('GET', '/students?class_id=' + c) : [];
      $('#ds').innerHTML = '<option value="">Whole class</option>' + st.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
      const sj = me.role === 'teacher' ? subjFor(c, subs) : subs, req = me.role === 'teacher' && !(myCls(c) || {}).ct;
      $('#du').innerHTML = (req ? '' : '<option value="">(none)</option>') + sj.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
      draw();
    };
    const draw = async () => { const c = $('#dc').value; if (!c) return; const l = await api('GET', '/diary?class_id=' + c); $('#dl').innerHTML = l.length ? table(['Date', 'Type', 'To', 'Subject', 'By', 'Message', ''], l.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.day) + '</td><td>' + (r.kind === 'note' ? 'Note' : 'Summary') + '</td><td>' + esc(r.student || 'Whole class') + '</td><td>' + esc(r.subject || '-') + '</td><td>' + esc(r.author) + '</td><td>' + esc(r.body) + '</td><td>' + (r.mine || me.role === 'admin' ? '<button class="sec rm">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">Nothing posted yet.</p>'; };
    $('#dc').addEventListener('change', fill);
    $('#dp').addEventListener('click', async () => { await api('POST', '/diary', { class_id: $('#dc').value, kind: $('#dk').value, student_id: $('#ds').value, subject_id: $('#du').value, body: $('#db').value }); $('#db').value = ''; toast('Posted. Parents can see it.'); draw(); });
    $('#dl').addEventListener('click', async (e) => { const b = e.target.closest('.rm'); if (!b) return; await api('DELETE', '/diary/' + b.closest('tr').dataset.id); draw(); });
    fill();
  };

  V.logins = async function (el) {
    el.innerHTML = '<h1>Logins</h1>' + hint('<b>Who can sign in:</b> add teachers, other admins or parents. A parent login must be linked to the child\'s Admission ID (for two children write S1001, S1002). You get a one-time temporary password to give them. To add many parents at once use <a href="#data">Upload and download</a> &gt; Parent logins.') +
      '<div class="panel"><h2>Add a login</h2><div class="bar"><label>Name<input id="un"></label><label>Email<input id="ue"></label><label>Role<select id="ur"><option value="teacher">Teacher</option><option value="admin">Admin</option><option value="parent">Parent</option></select></label><label>Children (parents only)<input id="uc" placeholder="S1001, S1002"></label><button id="ua" type="button">Add login</button></div></div><div id="ls"></div>';
    const stf = (await api('GET', '/staff')).filter((x) => x.role === 'Teacher');
    $('#ur').parentElement.insertAdjacentHTML('afterend', '<label id="usw">Staff record<select id="us"><option value="">(none)</option>' + opts(stf) + '</select></label>');
    const tog = () => { $('#usw').style.display = $('#ur').value === 'teacher' ? '' : 'none'; }; $('#ur').addEventListener('change', tog); tog();
    const draw = async () => { const l = await api('GET', '/users'); $('#ls').innerHTML = table(['Name', 'Email', 'Role', 'Children', 'Status', ''], l.map((u) => '<tr data-id="' + u.id + '"><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td><td>' + u.role + '</td><td>' + esc(u.children) + '</td><td><span class="tag ' + (u.active ? 'ok' : 'bad') + '">' + (u.active ? 'Active' : 'Off') + '</span></td><td><button type="button" class="rs">Reset password</button> <button type="button" class="tg" data-a="' + (u.active ? 0 : 1) + '">' + (u.active ? 'Switch off' : 'Switch on') + '</button></td></tr>')); };
    $('#ua').addEventListener('click', async () => { const r = await api('POST', '/users', { name: $('#un').value, email: $('#ue').value, role: $('#ur').value, children: $('#uc').value, staff_id: $('#ur').value === 'teacher' ? $('#us').value || null : null }); openModal('<h2>Login created</h2><p>Email: <b>' + esc(r.email) + '</b><br>Temporary password: <b>' + esc(r.temp_password) + '</b></p><p class="muted">Shown only now.</p>'); ['un', 'ue', 'uc'].forEach((i) => { $('#' + i).value = ''; }); draw(); });
    $('#ls').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.closest('tr').dataset.id;
      if (b.classList.contains('rs')) { const r = await api('POST', '/users/' + id + '/reset'); openModal('<h2>Password reset</h2><p>Email: <b>' + esc(r.email) + '</b><br>New temporary password: <b>' + esc(r.temp_password) + '</b></p>'); }
      else { await api('PUT', '/users/' + id + '/active', { active: b.dataset.a === '1' }); draw(); } });
    draw();
  };

  V.data = async function (el) {
    const lists = await api('GET', '/data');
    el.innerHTML = '<h1>Upload and download</h1>' + hint('<b>To upload:</b> 1) Click <b>Template</b> and open it in Excel or Google Sheets. 2) Fill the rows under the first line (columns marked * are required). 3) Save as CSV. 4) Choose the file here and click <b>Check</b> to see problems without saving, then <b>Upload</b>. If any row has a problem nothing is saved. <b>To download:</b> click <b>Download data</b>.') +
      table(['List', 'What it does', 'Template', 'Download', 'Upload (CSV file)'], lists.map((l) => '<tr data-k="' + l.key + '"><td><b>' + esc(l.label) + '</b></td><td>' + esc(l.note) + '<br><small class="muted">' + l.cols.map((c) => esc(c.name) + (c.required ? '*' : '')).join(', ') + '</small></td><td>' + (l.exportOnly ? '-' : '<button type="button" class="tp">Template</button>') + '</td><td><button type="button" class="ex">Download data</button></td><td>' + (l.exportOnly ? 'Download only' : '<input type="file" accept=".csv,text/csv"> <button type="button" class="ck">Check</button> <button type="button" class="up">Upload</button>') + '</td></tr>')) + '<div id="res"></div>';
    const send = async (tr, dry) => {
      const f = tr.querySelector('input[type=file]').files[0]; if (!f) { toast('Choose a CSV file first.'); return; }
      const text = await f.text(), r = await fetch('/api/data/' + tr.dataset.k + '/import' + (dry ? '?dry=1' : ''), { method: 'POST', headers: { 'content-type': 'text/csv', 'x-requested-with': 'school-app' }, body: text, credentials: 'same-origin' }), j = await r.json();
      if (!r.ok) { toast(j.error || 'Upload failed.'); return; }
      const sum = Object.entries(j.counts || {}).map(([k, v]) => v + ' ' + k).join(', ') || 'nothing';
      let h = '<div class="panel"><h2>' + (j.errors.length ? 'Not saved: ' + (j.errors.length + (j.more || 0)) + ' problem row(s)' : j.applied ? 'Saved: ' + sum : 'Check passed: ' + sum + ' would be saved') + '</h2>';
      if (j.errors.length) h += table(['Line in file', 'Problem'], j.errors.map((x) => '<tr><td>' + x.line + '</td><td>' + esc(x.error) + '</td></tr>')) + '<p class="muted">Fix these lines and upload again.</p>';
      if (j.created_logins && j.created_logins.length) { h += '<p><b>Temporary passwords (shown only now):</b></p>' + table(['Parent', 'Email', 'Password'], j.created_logins.map((x) => '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>')); }
      $('#res').innerHTML = h + '</div>';
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const tr = b.closest('tr'); if (!tr) return;
      if (b.classList.contains('tp')) dl('/data/' + tr.dataset.k + '/template'); else if (b.classList.contains('ex')) dl('/data/' + tr.dataset.k + '/export'); else if (b.classList.contains('ck')) send(tr, true); else if (b.classList.contains('up')) send(tr, false); });
  };

  // ---- photos ----
  const shrink = async (file) => { const bmp = await createImageBitmap(file), k = Math.min(1, 360 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85)); };
  const putPhoto = async (ent, id, file) => { const blob = await shrink(file), r = await fetch('/api/photo/' + ent + '/' + id, { method: 'PUT', headers: { 'content-type': 'image/jpeg', 'x-requested-with': 'school-app' }, body: blob, credentials: 'same-origin' }); if (!r.ok) { const j = await r.json().catch(() => ({})); toast(j.error || 'Photo not saved.'); return false; } return true; };
  const thumb = (ent, id, size) => '<img class="ph" width="' + size + '" height="' + size + '" src="/api/photo/' + ent + '/' + id + '?v=' + Date.now() + '" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'ph0\',textContent:\'No photo\'}))">';
  const photoBox = (ent, id, canEdit) => '<div class="pbx" data-ent="' + ent + '" data-id="' + id + '">' + thumb(ent, id, 96) + (canEdit ? '<label class="sec" style="cursor:pointer;display:inline-block;margin-left:10px">Change photo<input type="file" accept="image/*" class="pbf" hidden></label>' : '') + '</div>';
  document.addEventListener('change', async (e) => { const f = e.target.closest && e.target.closest('.pbf'); if (!f || !f.files[0]) return; const bx = f.closest('[data-ent]'); if (await putPhoto(bx.dataset.ent, bx.dataset.id, f.files[0])) { toast('Photo saved.'); bx.querySelector('.ph, .ph0').replaceWith(Object.assign(document.createElement('span'), { innerHTML: thumb(bx.dataset.ent, bx.dataset.id, bx.dataset.sz || 96) }).firstChild); } });
  V.photos = async function (el) {
    el.innerHTML = '<h1>Photos</h1>' + hint('Add a passport-size photo for each student, teacher and bus driver. Click <b>Choose photo</b> on a row and pick a picture from your computer or phone. It is shrunk automatically. Parents see their child and the bus driver in the app.') +
      '<div class="bar"><label>Show<select id="k"><option value="students">Students</option><option value="staff">Teachers and staff</option><option value="drivers">Bus drivers</option></select></label><label id="cw">Class<select id="c"></select></label></div><div id="ls"></div>';
    const classes = await api('GET', '/classes'); $('#c').innerHTML = opts(classes, '', 'All classes');
    const draw = async () => {
      const k = $('#k').value; $('#cw').style.display = k === 'students' ? '' : 'none';
      const rows = k === 'students' ? await api('GET', '/students?class_id=' + encodeURIComponent($('#c').value)) : k === 'staff' ? await api('GET', '/staff') : await api('GET', '/drivers'), have = new Set(await api('GET', '/photos/' + k));
      $('#ls').innerHTML = table(['Photo', 'Name', k === 'students' ? 'Class' : 'Role / route', ''], rows.map((r) => '<tr><td>' + thumb(k, r.id, 48) + '</td><td>' + esc(r.name) + '</td><td>' + esc(k === 'students' ? r.class : k === 'staff' ? r.role : r.route || '-') + '</td><td><div data-ent="' + k + '" data-id="' + r.id + '" data-sz="48"><label class="sec" style="cursor:pointer;display:inline-block">' + (have.has(r.id) ? 'Replace' : 'Choose photo') + '<input type="file" accept="image/*" class="pbf" hidden></label></div></td></tr>'));
    };
    $('#k').addEventListener('change', draw); $('#c').addEventListener('change', draw); draw();
  };
  V.devices = async function (el) {
    const [drivers, d, tr, pays] = await Promise.all([api('GET', '/drivers'), api('GET', '/bio/devices').catch(() => ({ devices: [], punches: [] })), api('GET', '/transport'), api('GET', '/payments').catch(() => [])]), base = location.origin;
    el.innerHTML = '<h1>Drivers, bus tracking, devices</h1>' + hint('<b>Bus tracking:</b> add the driver and choose the route. Send the driver the <b>tracking link</b> by WhatsApp. The driver opens it on their phone once, taps Start, and keeps the page open while driving; parents then see the bus on the app. <b>Biometric / RFID:</b> add a device (for example Main gate); give its key to your device vendor or installer. A punch marks the student (by Admission ID) or teacher (T plus staff number) present for the day.') +
      '<div class="panel"><h2>Bus drivers</h2>' + (drivers.length ? table(['Driver', 'Phone', 'Licence', 'Route', 'Last seen', 'Tracking link', ''], drivers.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.phone) + '</td><td>' + esc(x.licence) + '</td><td>' + esc(x.route || '-') + '</td><td>' + (x.seen ? esc(x.seen) : 'never') + '</td><td><input readonly size="22" value="' + base + '/driver.html?key=' + esc(x.track_key) + '" onclick="this.select()"></td><td><button type="button" class="sec dd">Remove</button></td></tr>')) : '<p class="muted">No drivers yet.</p>') +
      '<div class="bar"><label>Name<input id="dn"></label><label>Phone<input id="dp"></label><label>Licence<input id="dl"></label><label>Route<select id="dr">' + opts(tr.routes, '', '-') + '</select></label><button type="button" id="da">Add driver</button></div></div>' +
      '<div class="panel"><h2>Biometric / RFID devices</h2>' + (d.devices.length ? table(['Device', 'Last punch', 'Key (give to installer)', ''], d.devices.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.seen || 'never') + '</td><td><input readonly size="30" value="' + esc(x.api_key) + '" onclick="this.select()"></td><td><button type="button" class="sec bd">Remove</button></td></tr>')) : '<p class="muted">No devices yet.</p>') +
      '<div class="bar"><label>Device name<input id="bn"></label><button type="button" id="ba">Add device</button></div><p class="muted">Device sends: POST ' + base + '/api/bio/punch with header x-device-key and JSON {"person":"S1001"}.</p>' + (d.punches.length ? table(['When', 'Person', 'Type', 'Result', 'Device'], d.punches.map((x) => '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.person) + '</td><td>' + esc(x.kind) + '</td><td>' + esc(x.result) + '</td><td>' + esc(x.device) + '</td></tr>')) : '') + '</div>' +
      '<div class="panel"><h2>Online fee payments by parents</h2>' + (pays.length ? table(['When', 'Student', 'Amount', 'Months', 'Via', 'Status'], pays.map((x) => '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.student) + '</td><td>Rs ' + x.amount + '</td><td>' + x.months + '</td><td>' + esc(x.provider) + '</td><td>' + esc(x.status) + '</td></tr>')) : '<p class="muted">None yet. Turn the feature on per school in the Platform portal; add a payment provider in the .env file (see README).</p>') + '</div>';
    $('#da').addEventListener('click', async () => { await api('POST', '/drivers', { name: $('#dn').value, phone: $('#dp').value, licence: $('#dl').value, route_id: $('#dr').value }); V.devices(el); });
    $('#ba').addEventListener('click', async () => { await api('POST', '/bio/devices', { name: $('#bn').value }); V.devices(el); });
    el.addEventListener('click', async (e) => { const b = e.target.closest('button.dd,button.bd'); if (!b || !confirm('Remove?')) return; await api('DELETE', (b.classList.contains('dd') ? '/drivers/' : '/bio/devices/') + b.closest('tr').dataset.id); V.devices(el); });
  };

  V.reminders = async function (el) {
    const n = await api('GET', '/notifications'), pr = n.providers;
    el.innerHTML = '<h1>Fee reminders</h1>' + hint('<b>How it works:</b> pick email or SMS and click <b>Preview</b> to see who would be messaged (students with fees due, who have not been reminded in the last 3 days). Then <b>Send</b>. Email goes to the parent logins linked to the child; SMS goes to the mobile number on the student. ' + (pr.email ? '' : '<b>Email is not connected yet</b> (needs SMTP settings in the server .env), so messages are saved as "logged" and not sent. ') + (pr.sms ? '' : '<b>SMS is not connected yet</b> (add a provider such as Twilio in .env). ') + 'Until then you can still preview and the outbox shows what would go out.') +
      '<div class="panel"><div class="bar"><label>Send by<select id="ch"><option value="email">Email</option><option value="sms">SMS</option><option value="whatsapp">WhatsApp</option></select></label><label>Fees due for at least (months)<input id="mm" type="number" min="1" value="1" style="width:80px"></label><button id="pv" type="button">Preview</button><button id="sd" type="button">Send</button></div><div id="out2"></div></div>' +
      '<div class="panel"><h2>Send a test</h2><div class="bar"><label>Email or mobile<input id="tt"></label><button id="ts" type="button">Send test email</button></div></div><h2>Outbox</h2><div id="ob"></div>';
    const ob = (items) => { $('#ob').innerHTML = items.length ? table(['When', 'Type', 'To', 'Message', 'Status'], items.map((x) => '<tr><td>' + x.at + '</td><td>' + x.channel + '</td><td>' + esc(x.to_addr) + '</td><td>' + esc(x.body).slice(0, 90) + '</td><td><span class="tag ' + (x.status === 'sent' ? 'ok' : x.status === 'failed' ? 'bad' : '') + '">' + x.status + '</span>' + (x.error ? ' ' + esc(x.error) : '') + '</td></tr>')) : '<p class="muted">Nothing sent yet.</p>'; };
    ob(n.items);
    const run = async (dry) => { const r = await api('POST', '/notifications/fee-reminders', { channel: $('#ch').value, min_months: $('#mm').value, dry }); $('#out2').innerHTML = '<p>' + (dry ? 'Would message' : 'Messaged') + ' <b>' + r.will_send_or_sent + '</b> of ' + r.students_due + ' students with fees due. Skipped (reminded recently): ' + r.skipped_recent + '. No contact on file: ' + r.no_contact + (r.failed ? '. Failed: ' + r.failed : '') + '.</p>' + r.preview.map((x) => '<p class="muted">' + esc(x.to) + ': ' + esc(x.body) + '</p>').join(''); if (!dry) ob((await api('GET', '/notifications')).items); };
    $('#pv').addEventListener('click', () => run(true)); $('#sd').addEventListener('click', () => { if (confirm('Send reminders now?')) run(false); });
    $('#ts').addEventListener('click', async () => { const r = await api('POST', '/notifications/test', { channel: $('#tt').value.includes('@') ? 'email' : 'sms', to: $('#tt').value }); toast('Test: ' + r.status); ob((await api('GET', '/notifications')).items); });
  };

  // ---------- shell ----------
  // Feature plug-ins (public/feat_*.js) register screens here.
  (window.SCHOOL_PLUGINS || []).forEach((p) => {
    NAV.push([p.id, p.label, p.roles, p.group, p.feature]);
    V[p.id] = (el) => Promise.resolve(p.view(el, { api, esc, toast, table, opts, hint, openModal, money, mlabel, todayIso, me, $, $$, dl, myCls }));
  });
  function route() {
    if (!me) return; let name = (location.hash || '#dashboard').slice(1); if (!V[name] || !allowed(name)) name = me.role === 'owner' ? 'platform' : me.role === 'parent' ? 'ptoday' : 'dashboard';
    $$('.side a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + name)); $('#modal').hidden = true;
    const old = $('#view'); const el = old.cloneNode(false); old.replaceWith(el); el.innerHTML = '<p class="muted">Loading...</p>';
    V[name](el).catch((e) => { if (e && e.message !== 'Please sign in.') el.innerHTML = '<p class="err">Could not load this page. ' + esc(e.message) + '</p>'; });
  }
  function showLogin() { me = null; $('#shell').classList.add('hidden'); $('#login').classList.remove('hidden'); }
  async function showApp() {
    if (me.role === 'parent') { try { me.children = await api('GET', '/parent/children'); } catch (e) { me.children = []; } let c = null; try { c = localStorage.getItem('srm.child'); } catch (e) { /* none */ } me.child_id = me.children.some((k) => String(k.id) === String(c)) ? c : (me.children[0] ? String(me.children[0].id) : null); }
    $('#login').classList.add('hidden'); $('#shell').classList.remove('hidden'); buildNav(); route(); }
  $('#lf').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#le').textContent = '';
    try { await api('POST', '/auth/login', { email: $('#em').value, password: $('#pw').value }); $('#pw').value = ''; me = await api('GET', '/auth/me'); showApp(); } catch (err) { $('#le').textContent = err.message; }
  });
  $('#out').addEventListener('click', async (e) => { e.preventDefault(); await api('POST', '/auth/logout').catch(() => {}); showLogin(); });
  window.addEventListener('hashchange', route);
  fetch('/api/auth/me', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) { me = j; showApp(); } else showLogin(); });
})();
