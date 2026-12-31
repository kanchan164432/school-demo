/* Extra modules for the demo. All data is invented and kept in the browser (localStorage). */
window.DEMOMODS = function (A) {
  const { V, S, save, D, $, $$, esc, money, toast, openModal, byId, clsOptions, iso, TODAY, CM, today, monthLabel } = A;
  const rnd = D.rnd;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const days = (n) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + n); return iso(d); };
  const F = ['Anita', 'Rahul', 'Sheetal', 'Vikram', 'Pallavi', 'Arvind', 'Mamta', 'Sandeep', 'Rashmi', 'Kunal', 'Divya', 'Pankaj', 'Swati', 'Mohit', 'Bhavna', 'Tarun'];
  const L = ['Dubey', 'Malhotra', 'Kapoor', 'Srivastava', 'Pillai', 'Desai', 'Bose', 'Naidu', 'Rathore', 'Sinha'];
  const table = (head, rows, id) => '<div class="tw"><table' + (id ? ' id="' + id + '"' : '') + '><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  const printBtn = '<p><button type="button" onclick="window.print()">Print</button></p>';
  const studentPicker = (cid, sid) => '<label>Class<select id="' + cid + '">' + clsOptions(D.CLASSES[0]) + '</select></label><label>Student<select id="' + sid + '"></select></label>';
  function wirePicker(cid, sid, after) {
    const fill = () => { $('#' + sid).innerHTML = D.students.filter((s) => s.cls === $('#' + cid).value).map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (' + s.roll + ')</option>').join(''); if (after) after(); };
    $('#' + cid).addEventListener('change', fill); fill();
  }

  // ---------- restore things added in earlier visits ----------
  S.extraClasses = S.extraClasses || []; S.extraClasses.forEach((c) => { if (!D.CLASSES.includes(c)) D.CLASSES.push(c); });
  S.extraSubjects = S.extraSubjects || []; S.extraSubjects.forEach((c) => { if (!D.SUBJECTS.includes(c)) D.SUBJECTS.push(c); });
  S.extraStudents = S.extraStudents || []; S.extraStudents.forEach((s) => { if (!byId(s.id)) D.students.push(s); });
  if (!S.homework) S.homework = JSON.parse(JSON.stringify(D.homework));
  D.homework = S.homework;

  // ---------- staff (also used by setup and timetable) ----------
  if (!S.staff) {
    const subs = D.SUBJECTS.slice(); S.staff = [];
    for (let i = 0; i < 12; i++) S.staff.push({ id: 'T' + String(i + 1).padStart(2, '0'), name: pick(F) + ' ' + pick(L), role: 'Teacher', subject: subs[i % subs.length], mobile: '00000 ' + String(20000 + i * 53).slice(-5), salary: 22000 + (i % 5) * 2500 });
    ['Accountant', 'Librarian', 'Office assistant', 'Driver'].forEach((r, i) => S.staff.push({ id: 'T' + String(13 + i), name: pick(F) + ' ' + pick(L), role: r, subject: '', mobile: '00000 ' + String(30000 + i * 41).slice(-5), salary: 15000 + i * 1500 }));
    S.staffAtt = {}; S.staffAtt[TODAY] = {}; S.staff.forEach((t) => { S.staffAtt[TODAY][t.id] = rnd() < 0.92 ? 'P' : 'L'; });
    S.classTeacher = {}; D.CLASSES.forEach((c, i) => { S.classTeacher[c] = S.staff[i % 12].id; });
  }
  const teachers = () => S.staff.filter((t) => t.role === 'Teacher');
  const staffName = (id) => (S.staff.find((t) => t.id === id) || { name: '-' }).name;

  // ---------- fee structure ----------
  if (!S.fs) {
    const amt = (f) => { const o = {}; D.CLASSES.forEach((c) => { o[c] = f(c); }); return o; };
    S.fs = { dueDay: 7, heads: [
      { name: 'Tuition fee', monthly: true, amt: amt((c) => D.MONTHLY_FEE[c]) },
      { name: 'Admission fee', monthly: false, amt: amt(() => 2500) },
      { name: 'Annual charges', monthly: false, amt: amt(() => 1800) } ] };
  }
  const syncFees = () => D.CLASSES.forEach((c) => { D.MONTHLY_FEE[c] = S.fs.heads.filter((h) => h.monthly).reduce((a, h) => a + (Number(h.amt[c]) || 0), 0); });
  syncFees();

  V.feestructure = function (el) {
    const cols = D.CLASSES;
    el.innerHTML = '<h1>Fee structure</h1><p class="muted">Set each fee head per class. Heads marked monthly add up to the monthly fee used in Fees and in the parent app. One-time heads (admission, annual) are shown at admission.</p><div class="bar"><label>Fee due day of month<input type="number" id="dd" min="1" max="28" value="' + S.fs.dueDay + '"></label></div><div class="tw"><table><thead><tr><th>Fee head</th><th>Monthly</th>' + cols.map((c) => '<th>' + esc(c) + '</th>').join('') + '<th></th></tr></thead><tbody id="tb"></tbody><tfoot><tr><th colspan="2">Monthly total</th>' + cols.map((c, i) => '<th class="mt" data-c="' + esc(c) + '"></th>').join('') + '<th></th></tr></tfoot></table></div><div class="panel"><h2>Add a fee head</h2><div class="bar"><label>Name<input id="nn"></label><label>Amount for every class<input type="number" id="na" min="0" value="0"></label><label><span>Monthly?</span><input type="checkbox" id="nm"></label><button id="add" type="button">Add head</button></div></div>';
    const totals = () => $$('.mt', el).forEach((t) => { t.textContent = money(D.MONTHLY_FEE[t.dataset.c]); });
    const draw = () => {
      $('#tb').innerHTML = S.fs.heads.map((h, i) => '<tr data-i="' + i + '"><td>' + esc(h.name) + '</td><td><input type="checkbox" class="m"' + (h.monthly ? ' checked' : '') + '></td>' + cols.map((c) => '<td><input type="number" min="0" data-c="' + esc(c) + '" value="' + (Number(h.amt[c]) || 0) + '"></td>').join('') + '<td><button type="button" class="sec del">Remove</button></td></tr>').join('');
      totals();
    };
    $('#tb').addEventListener('input', (e) => { const tr = e.target.closest('tr'); if (!tr || !e.target.dataset.c) return; S.fs.heads[tr.dataset.i].amt[e.target.dataset.c] = Math.max(0, Number(e.target.value) || 0); syncFees(); save(); totals(); });
    $('#tb').addEventListener('change', (e) => { if (!e.target.classList.contains('m')) return; S.fs.heads[e.target.closest('tr').dataset.i].monthly = e.target.checked; syncFees(); save(); totals(); });
    $('#tb').addEventListener('click', (e) => { const b = e.target.closest('.del'); if (!b) return; const i = b.closest('tr').dataset.i; if (S.fs.heads[i].name === 'Tuition fee') { toast('Tuition fee cannot be removed in the demo.'); return; } S.fs.heads.splice(i, 1); syncFees(); save(); draw(); });
    $('#dd').addEventListener('change', (e) => { S.fs.dueDay = Math.max(1, Math.min(28, Number(e.target.value) || 7)); save(); });
    $('#add').addEventListener('click', () => { const n = $('#nn').value.trim(); if (!n) { toast('Enter a name for the fee head.'); return; } const a = Math.max(0, Number($('#na').value) || 0), o = {}; D.CLASSES.forEach((c) => { o[c] = a; }); S.fs.heads.push({ name: n, monthly: $('#nm').checked, amt: o }); syncFees(); save(); $('#nn').value = ''; draw(); });
    draw();
  };

  // ---------- school setup ----------
  V.setup = function (el) {
    el.innerHTML = '<h1>School setup</h1><div class="grid2"><div class="panel"><h2>Classes</h2><div id="cl"></div><h3>Add a class</h3><div class="bar"><label>Name<input id="cn" placeholder="e.g. Grade 6"></label><button id="ca" type="button">Add class</button></div></div><div class="panel"><h2>Subjects</h2><p id="sb"></p><div class="bar"><label>Name<input id="sn"></label><button id="sa" type="button">Add subject</button></div><h2>Academic year</h2><p>Session <b>' + $('#sess').textContent + '</b> (April to March). Current fee due day: <b>' + S.fs.dueDay + '</b>.</p></div></div>';
    const drawC = () => { $('#cl').innerHTML = table(['Class', 'Students', 'Class teacher'], D.CLASSES.map((c) => '<tr><td>' + esc(c) + '</td><td>' + D.students.filter((s) => s.cls === c).length + '</td><td><select data-c="' + esc(c) + '">' + teachers().map((t) => '<option value="' + t.id + '"' + (S.classTeacher[c] === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>').join('') + '</select></td></tr>')); };
    $('#cl').addEventListener('change', (e) => { if (e.target.dataset.c) { S.classTeacher[e.target.dataset.c] = e.target.value; save(); toast('Class teacher updated.'); } });
    $('#ca').addEventListener('click', () => {
      const n = $('#cn').value.trim().slice(0, 20); if (!n) { toast('Enter a class name.'); return; }
      if (D.CLASSES.includes(n)) { toast('That class already exists.'); return; }
      const last = D.CLASSES[D.CLASSES.length - 1];
      D.CLASSES.push(n); S.extraClasses.push(n); S.classTeacher[n] = teachers()[0].id; S.homework[n] = [];
      S.fs.heads.forEach((h) => { h.amt[n] = h.amt[last] || 0; }); syncFees(); save(); $('#cn').value = ''; drawC(); toast('Class added with the same fees as ' + last + '. Adjust them in Fee structure.');
    });
    const drawS = () => { $('#sb').innerHTML = D.SUBJECTS.map((s) => '<span class="tag ok">' + esc(s) + '</span> ').join(''); };
    $('#sa').addEventListener('click', () => { const n = $('#sn').value.trim().slice(0, 30); if (!n || D.SUBJECTS.includes(n)) { toast('Enter a new subject name.'); return; } D.SUBJECTS.push(n); S.extraSubjects.push(n); save(); $('#sn').value = ''; drawS(); });
    drawC(); drawS();
  };

  // ---------- admissions ----------
  if (!S.adm) {
    S.adm = [];
    [['Ayush Rawat', 'Boy', 'Pre-KG', 'Hemant Rawat'], ['Mishti Arora', 'Girl', 'KG-1', 'Sonal Arora'], ['Zaid Ansari', 'Boy', 'Grade 1', 'Imran Ansari'], ['Tanvi Kohli', 'Girl', 'Grade 3', 'Rohit Kohli'], ['Advik Menon', 'Boy', 'Grade 2A', 'Sunil Menon'], ['Navya Rastogi', 'Girl', 'KG-2', 'Preeti Rastogi']].map((r, i) => (D.CLASSES.includes(r[2]) ? r : [r[0], r[1], D.CLASSES[i % D.CLASSES.length], r[3]])).forEach((r, i) => {
      S.adm.push({ id: 'E' + (101 + i), name: r[0], gender: r[1], cls: r[2], guardian: r[3], mobile: '00000 ' + (40000 + i * 17), dob: '2020-0' + (i + 1) + '-15', stage: ['Enquiry', 'Applied', 'Approved', 'Enquiry', 'Applied', 'Approved'][i] });
    });
  }
  const STAGES = ['Enquiry', 'Applied', 'Approved', 'Admitted'];
  V.admissions = function (el) {
    el.innerHTML = '<h1>Admissions</h1><p class="muted">Flow: Enquiry, Applied, Approved, Admitted. Admitting a child creates the student record, assigns the next roll number in the class and starts the fee account.</p><div class="panel"><h2>New enquiry</h2><div class="bar"><label>Child name<input id="an"></label><label>Gender<select id="ag"><option>Girl</option><option>Boy</option></select></label><label>Date of birth<input type="date" id="ad"></label><label>Class applied for<select id="ac">' + clsOptions(D.CLASSES[0]) + '</select></label><label>Guardian<input id="aq"></label><label>Mobile (sample)<input id="am"></label><button id="aa" type="button">Add enquiry</button></div></div><div id="al"></div>';
    const draw = () => {
      const cnt = STAGES.map((s) => s + ': <b>' + S.adm.filter((a) => a.stage === s).length + '</b>').join(' | ');
      $('#al').innerHTML = '<p>' + cnt + '</p>' + table(['Child', 'Class', 'Guardian', 'Stage', ''], S.adm.map((a, i) => '<tr data-i="' + i + '"><td>' + esc(a.name) + '</td><td>' + esc(a.cls) + '</td><td>' + esc(a.guardian) + '</td><td><span class="tag ' + (a.stage === 'Admitted' ? 'ok' : 'bad') + '">' + a.stage + '</span></td><td>' + (a.stage === 'Admitted' ? '' : '<button type="button" class="go">' + (a.stage === 'Approved' ? 'Admit now' : 'Move to ' + STAGES[STAGES.indexOf(a.stage) + 1]) + '</button>') + '</td></tr>'));
    };
    $('#aa').addEventListener('click', () => {
      const n = $('#an').value.trim(), g = $('#aq').value.trim(); if (!n || !g) { toast('Enter the child and guardian names.'); return; }
      S.adm.unshift({ id: 'E' + (Date.now() % 100000), name: n.slice(0, 60), gender: $('#ag').value, cls: $('#ac').value, guardian: g.slice(0, 60), mobile: $('#am').value.trim().slice(0, 20), dob: $('#ad').value || '2020-01-01', stage: 'Enquiry' });
      save(); ['an', 'aq', 'am'].forEach((x) => { $('#' + x).value = ''; }); draw();
    });
    $('#al').addEventListener('click', (e) => {
      const b = e.target.closest('.go'); if (!b) return; const a = S.adm[b.closest('tr').dataset.i];
      if (a.stage !== 'Approved') { a.stage = STAGES[STAGES.indexOf(a.stage) + 1]; save(); draw(); return; }
      const ids = D.students.map((s) => Number(s.id.slice(1)) || 0), id = 'S' + (Math.max(1000, ...ids) + 1);
      const s = { id, name: a.name, cls: a.cls, roll: D.students.filter((x) => x.cls === a.cls).length + 1, guardian: a.guardian, mobile: a.mobile || '00000 00000', dob: a.dob, gender: a.gender };
      D.students.push(s); S.extraStudents.push(s); S.paid[id] = CM - 1; a.stage = 'Admitted'; save(); draw();
      const once = S.fs.heads.filter((h) => !h.monthly).reduce((x, h) => x + (Number(h.amt[a.cls]) || 0), 0);
      toast(a.name + ' admitted to ' + a.cls + ' as ' + id + '. One-time fees to collect: ' + money(once) + '.');
    });
    draw();
  };

  // ---------- homework entry ----------
  V.homework = function (el) {
    el.innerHTML = '<h1>Homework</h1><div class="bar"><label>Class<select id="c">' + clsOptions(D.CLASSES[0]) + '</select></label></div><div class="grid2"><div class="panel"><h2>Assign homework</h2><div class="bar" style="flex-direction:column;align-items:stretch"><label>Subject<select id="s">' + D.SUBJECTS.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select></label><label>Task<input id="t" maxlength="120"></label><label>Due<input id="d" maxlength="20" placeholder="e.g. Friday"></label><button id="a" type="button">Assign</button></div><p class="muted">Parents see this in the Parent app, Homework tab.</p></div><div class="panel"><h2>Assigned</h2><div id="ls"></div></div></div>';
    const draw = () => { const c = $('#c').value; S.homework[c] = S.homework[c] || []; $('#ls').innerHTML = S.homework[c].map((h, i) => '<div class="note"><b>' + esc(h.sub) + '</b><br>' + esc(h.text) + '<br><span class="muted">Due ' + esc(h.due) + '</span> <button type="button" class="sec" data-i="' + i + '">Delete</button></div>').join('') || '<p class="muted">Nothing assigned.</p>'; };
    $('#c').addEventListener('change', draw);
    $('#a').addEventListener('click', () => { const t = $('#t').value.trim(); if (!t) { toast('Enter the task.'); return; } const c = $('#c').value; S.homework[c] = S.homework[c] || []; S.homework[c].unshift({ sub: $('#s').value, text: t, due: $('#d').value.trim() || 'Tomorrow' }); save(); $('#t').value = ''; draw(); });
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.homework[$('#c').value].splice(b.dataset.i, 1); save(); draw(); });
    draw();
  };

  // ---------- timetable ----------
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], PER = 6;
  if (!S.tt) S.tt = {};
  const ttFor = (c) => {
    if (!S.tt[c]) { const ci = D.CLASSES.indexOf(c); S.tt[c] = DAYS.map((d, di) => Array.from({ length: PER }, (x, p) => D.SUBJECTS[(di + p + ci) % D.SUBJECTS.length])); }
    return S.tt[c];
  };
  V.timetable = function (el) {
    el.innerHTML = '<h1>Timetable</h1><div class="bar"><label>Class<select id="c">' + clsOptions(D.CLASSES[0]) + '</select></label></div><p class="muted">Pick a subject for each period. The teacher is the staff member who teaches that subject. A warning shows if one teacher would be in two classes in the same period.</p><div id="g"></div>';
    const teacherOf = (sub) => (teachers().find((t) => t.subject === sub) || { name: '-' }).name;
    const clash = (c, di, p) => { const sub = ttFor(c)[di][p], t = teacherOf(sub); return D.CLASSES.some((o) => o !== c && ttFor(o)[di][p] && teacherOf(ttFor(o)[di][p]) === t && t !== '-'); };
    const draw = () => {
      const c = $('#c').value, tt = ttFor(c);
      $('#g').innerHTML = table(['Day'].concat(Array.from({ length: PER }, (x, i) => 'Period ' + (i + 1))), DAYS.map((d, di) => '<tr><td><b>' + d + '</b></td>' + tt[di].map((sub, p) => '<td><select data-d="' + di + '" data-p="' + p + '">' + D.SUBJECTS.map((x) => '<option' + (x === sub ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select><br><span class="muted">' + esc(teacherOf(sub)) + '</span>' + (clash(c, di, p) ? '<br><span class="tag bad">Teacher clash</span>' : '') + '</td>').join('') + '</tr>'));
    };
    $('#c').addEventListener('change', draw);
    $('#g').addEventListener('change', (e) => { const s = e.target; if (s.dataset.d == null) return; ttFor($('#c').value)[s.dataset.d][s.dataset.p] = s.value; save(); draw(); });
    draw();
  };

  // ---------- staff ----------
  V.staff = function (el) {
    el.innerHTML = '<h1>Staff</h1><div class="panel"><h2>Add a staff member</h2><div class="bar"><label>Name<input id="n"></label><label>Role<select id="r"><option>Teacher</option><option>Accountant</option><option>Librarian</option><option>Office assistant</option><option>Driver</option><option>Other</option></select></label><label>Subject (teachers)<select id="s"><option value="">-</option>' + D.SUBJECTS.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select></label><label>Monthly salary<input type="number" id="m" value="20000" min="0"></label><button id="a" type="button">Add</button></div></div><p class="muted">Staff attendance for today: P present, L leave, A absent.</p><div id="ls"></div>';
    const draw = () => { const m = (S.staffAtt[TODAY] = S.staffAtt[TODAY] || {}); $('#ls').innerHTML = table(['ID', 'Name', 'Role', 'Subject', 'Mobile', 'Salary', 'Today'], S.staff.map((t) => '<tr data-id="' + t.id + '"><td>' + t.id + '</td><td>' + esc(t.name) + '</td><td>' + esc(t.role) + '</td><td>' + esc(t.subject) + '</td><td>' + esc(t.mobile) + '</td><td>' + money(t.salary) + '</td><td class="pa">' + ['P', 'L', 'A'].map((v) => '<button type="button" class="' + (v === 'P' ? 'p' : 'a') + (m[t.id] === v ? ' on' : '') + '" data-v="' + v + '">' + v + '</button>').join('') + '</td></tr>')); };
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.staffAtt[TODAY][b.closest('tr').dataset.id] = b.dataset.v; save(); draw(); });
    $('#a').addEventListener('click', () => { const n = $('#n').value.trim(); if (!n) { toast('Enter a name.'); return; } const id = 'T' + (S.staff.length + 1 + (Date.now() % 1000)); S.staff.push({ id, name: n.slice(0, 60), role: $('#r').value, subject: $('#s').value, mobile: '00000 00000', salary: Math.max(0, Number($('#m').value) || 0) }); save(); $('#n').value = ''; draw(); });
    draw();
  };

  // ---------- payroll ----------
  if (!S.pay) S.pay = {};
  V.payroll = function (el) {
    const keys = [CM, CM - 1, CM - 2].filter((k) => k >= 0);
    el.innerHTML = '<h1>Payroll</h1><div class="bar"><label>Month<select id="mo">' + keys.map((k) => '<option value="' + k + '">' + monthLabel(k) + '</option>').join('') + '</select></label></div><p class="muted">Net pay = salary minus one day of pay (salary / 26) for each leave day. Enter leave days, then mark paid.</p><div id="ls"></div><p id="tot"></p>';
    const rec = (k, id) => { S.pay[k] = S.pay[k] || {}; return (S.pay[k][id] = S.pay[k][id] || { leaves: 0, paid: k < CM }); };
    const net = (t, r) => Math.max(0, t.salary - Math.round((t.salary / 26) * r.leaves));
    const draw = () => {
      const k = Number($('#mo').value); let due = 0;
      $('#ls').innerHTML = table(['Name', 'Role', 'Salary', 'Leave days', 'Net pay', 'Status', ''], S.staff.map((t) => { const r = rec(k, t.id); if (!r.paid) due += net(t, r); return '<tr data-id="' + t.id + '"><td>' + esc(t.name) + '</td><td>' + esc(t.role) + '</td><td>' + money(t.salary) + '</td><td><input type="number" min="0" max="31" value="' + r.leaves + '"' + (r.paid ? ' disabled' : '') + '></td><td>' + money(net(t, r)) + '</td><td><span class="tag ' + (r.paid ? 'ok' : 'bad') + '">' + (r.paid ? 'Paid' : 'Pending') + '</span></td><td>' + (r.paid ? '' : '<button type="button" class="pd">Mark paid</button> ') + '<button type="button" class="sec sl">Payslip</button></td></tr>'; }));
      $('#tot').innerHTML = 'Still to pay for ' + monthLabel(k) + ': <b>' + money(due) + '</b>';
    };
    $('#mo').addEventListener('change', draw);
    $('#ls').addEventListener('change', (e) => { if (e.target.type !== 'number') return; rec(Number($('#mo').value), e.target.closest('tr').dataset.id).leaves = Math.max(0, Math.min(31, Number(e.target.value) || 0)); save(); draw(); });
    $('#ls').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const k = Number($('#mo').value), t = S.staff.find((x) => x.id === b.closest('tr').dataset.id), r = rec(k, t.id);
      if (b.classList.contains('pd')) { r.paid = true; save(); draw(); return; }
      openModal('<div class="receipt"><h3>' + esc(window.DEMO.name) + '</h3><p style="text-align:center;margin:2px 0 10px">Payslip for ' + monthLabel(k) + ' (sample)</p><p>Name: <b>' + esc(t.name) + '</b> (' + t.id + '), ' + esc(t.role) + '</p><p>Salary ' + money(t.salary) + ' | Leave days ' + r.leaves + ' | Deduction ' + money(t.salary - net(t, r)) + '</p><p>Net pay: <b>' + money(net(t, r)) + '</b> (' + (r.paid ? 'Paid' : 'Pending') + ')</p><p class="muted">Sample payslip for demonstration.</p></div>' + printBtn);
    });
    draw();
  };

  // ---------- library ----------
  if (!S.lib) {
    const t = ['Panchatantra Stories', 'My First Atlas', 'Wings of Fire (junior)', 'Tales of Akbar and Birbal', 'Science Experiments at Home', 'Fun with Numbers', 'English Grammar Made Easy', 'Hindi Kahaniyan', 'The Jungle Book', 'Story of the Solar System', 'Poems for Little Ones', 'Draw and Colour', 'General Knowledge 2026', 'Mythology for Kids', 'Our Earth'];
    S.lib = { books: t.map((x, i) => ({ id: 'B' + (i + 1), title: x, copies: 2 + (i % 3) })), issues: [] };
    [[0, 3, 6], [3, 20, 6], [5, 9, -2], [8, 4, -9]].forEach((r, i) => { const s = D.students[10 + i * 7]; S.lib.issues.push({ id: 'L' + (i + 1), book: 'B' + (r[0] + 1), sid: s.id, out: days(-r[1]), due: days(-r[1] + 14), ret: null }); });
  }
  V.library = function (el) {
    el.innerHTML = '<h1>Library</h1><div class="grid2"><div class="panel"><h2>Issue a book</h2><div class="bar"><label>Book<select id="bk"></select></label>' + studentPicker('c', 's') + '<button id="is" type="button">Issue for 14 days</button></div></div><div class="panel"><h2>Add a book</h2><div class="bar"><label>Title<input id="nt"></label><label>Copies<input type="number" id="nc" value="1" min="1"></label><button id="nb" type="button">Add</button></div></div></div><div class="panel"><h2>Currently issued</h2><div id="out"></div><p class="muted">Late fine in this demo: 2 rupees per day after the due date.</p></div><div class="panel"><h2>Books</h2><div id="bks"></div></div>';
    const avail = (b) => b.copies - S.lib.issues.filter((i) => i.book === b.id && !i.ret).length;
    const draw = () => {
      $('#bk').innerHTML = S.lib.books.filter((b) => avail(b) > 0).map((b) => '<option value="' + b.id + '">' + esc(b.title) + ' (' + avail(b) + ' left)</option>').join('');
      const o = S.lib.issues.filter((i) => !i.ret);
      $('#out').innerHTML = table(['Book', 'Student', 'Issued', 'Due', ''], o.map((i) => { const late = Math.max(0, Math.round((new Date(TODAY) - new Date(i.due)) / 864e5)); return '<tr data-id="' + i.id + '"><td>' + esc(S.lib.books.find((b) => b.id === i.book).title) + '</td><td>' + esc(byId(i.sid).name) + ' (' + esc(byId(i.sid).cls) + ')</td><td>' + i.out + '</td><td>' + i.due + (late ? ' <span class="tag bad">' + late + ' day(s) late, fine ' + money(late * 2) + '</span>' : '') + '</td><td><button type="button">Return</button></td></tr>'; })) ;
      $('#bks').innerHTML = table(['ID', 'Title', 'Copies', 'Available'], S.lib.books.map((b) => '<tr><td>' + b.id + '</td><td>' + esc(b.title) + '</td><td>' + b.copies + '</td><td>' + avail(b) + '</td></tr>'));
    };
    wirePicker('c', 's');
    $('#is').addEventListener('click', () => { const b = $('#bk').value, s = $('#s').value; if (!b || !s) { toast('Pick a book and a student.'); return; } S.lib.issues.push({ id: 'L' + (Date.now() % 1e6), book: b, sid: s, out: TODAY, due: days(14), ret: null }); save(); draw(); toast('Book issued.'); });
    $('#out').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.lib.issues.find((i) => i.id === b.closest('tr').dataset.id).ret = TODAY; save(); draw(); toast('Book returned.'); });
    $('#nb').addEventListener('click', () => { const t = $('#nt').value.trim(); if (!t) { toast('Enter a title.'); return; } S.lib.books.push({ id: 'B' + (S.lib.books.length + 1 + (Date.now() % 100)), title: t.slice(0, 80), copies: Math.max(1, Number($('#nc').value) || 1) }); save(); $('#nt').value = ''; draw(); });
    draw();
  };

  // ---------- transport ----------
  if (!S.tr) {
    S.tr = { routes: [
      { id: 'R1', name: 'Route 1: North colony', bus: 'Bus 1', driver: 'Ramesh (sample)', stops: ['Green Park', 'Lake View', 'Market Road'] },
      { id: 'R2', name: 'Route 2: Station side', bus: 'Bus 2', driver: 'Suresh (sample)', stops: ['Station Gate', 'Civil Lines', 'Temple Square'] },
      { id: 'R3', name: 'Route 3: Highway', bus: 'Bus 3', driver: 'Mahesh (sample)', stops: ['Toll Plaza', 'Industrial Area', 'New Township'] } ], assign: {} };
    D.students.forEach((s, i) => { if (i % 4 === 0) S.tr.assign[s.id] = S.tr.routes[i % 3].id; });
  }
  V.transport = function (el) {
    el.innerHTML = '<h1>Transport</h1><div id="rt"></div><div class="panel"><h2>Assign a student to a route</h2><div class="bar">' + studentPicker('c', 's') + '<label>Route<select id="r">' + S.tr.routes.map((r) => '<option value="' + r.id + '">' + esc(r.name) + '</option>').join('') + '</select></label><button id="a" type="button">Assign</button></div><p class="muted">In the full system the transport fee for the route is added to the student\'s monthly fee. In this demo the route is only recorded.</p></div><div class="panel"><h2>Students on routes</h2><div id="ls"></div></div>';
    const draw = () => {
      $('#rt').innerHTML = table(['Route', 'Bus', 'Driver', 'Stops', 'Students'], S.tr.routes.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.bus) + '</td><td>' + esc(r.driver) + '</td><td>' + r.stops.map(esc).join(' &rarr; ') + '</td><td>' + Object.values(S.tr.assign).filter((x) => x === r.id).length + '</td></tr>'));
      $('#ls').innerHTML = table(['Student', 'Class', 'Route', ''], Object.keys(S.tr.assign).map((id) => byId(id)).filter(Boolean).map((s) => '<tr data-id="' + s.id + '"><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + esc(S.tr.routes.find((r) => r.id === S.tr.assign[s.id]).name) + '</td><td><button type="button" class="sec">Remove</button></td></tr>'));
    };
    wirePicker('c', 's');
    $('#a').addEventListener('click', () => { if (!$('#s').value) return; S.tr.assign[$('#s').value] = $('#r').value; save(); draw(); });
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; delete S.tr.assign[b.closest('tr').dataset.id]; save(); draw(); });
    draw();
  };

  // ---------- hostel ----------
  if (!S.hs) {
    S.hs = { rooms: ['101', '102', '103', '104', '201', '202', '203', '204'].map((n) => ({ no: n, cap: 3 })), alloc: {} };
    D.students.filter((s) => ['Grade 3', 'Grade 4', 'Grade 5'].includes(s.cls)).slice(0, 7).forEach((s, i) => { S.hs.alloc[s.id] = S.hs.rooms[Math.floor(i / 2)].no; });
  }
  V.hostel = function (el) {
    el.innerHTML = '<h1>Hostel</h1><div id="rm"></div><div class="panel"><h2>Allot a room</h2><div class="bar">' + studentPicker('c', 's') + '<label>Room<select id="r"></select></label><button id="a" type="button">Allot</button></div></div><div class="panel"><h2>Residents</h2><div id="ls"></div></div>';
    const occ = (n) => Object.values(S.hs.alloc).filter((x) => x === n).length;
    const draw = () => {
      $('#rm').innerHTML = table(['Room', 'Capacity', 'Occupied', 'Free'], S.hs.rooms.map((r) => '<tr><td>' + r.no + '</td><td>' + r.cap + '</td><td>' + occ(r.no) + '</td><td>' + (r.cap - occ(r.no)) + '</td></tr>'));
      $('#r').innerHTML = S.hs.rooms.filter((r) => occ(r.no) < r.cap).map((r) => '<option>' + r.no + '</option>').join('');
      $('#ls').innerHTML = table(['Student', 'Class', 'Room', ''], Object.keys(S.hs.alloc).map((id) => byId(id)).filter(Boolean).map((s) => '<tr data-id="' + s.id + '"><td>' + esc(s.name) + '</td><td>' + esc(s.cls) + '</td><td>' + S.hs.alloc[s.id] + '</td><td><button type="button" class="sec">Vacate</button></td></tr>'));
    };
    wirePicker('c', 's');
    $('#a').addEventListener('click', () => { if (!$('#s').value || !$('#r').value) { toast('No free room, or no student selected.'); return; } S.hs.alloc[$('#s').value] = $('#r').value; save(); draw(); });
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; delete S.hs.alloc[b.closest('tr').dataset.id]; save(); draw(); });
    draw();
  };

  // ---------- certificates ----------
  if (!S.certs) S.certs = [];
  V.certificates = function (el) {
    el.innerHTML = '<h1>Certificates</h1><div class="panel"><h2>Issue a certificate</h2><div class="bar">' + studentPicker('c', 's') + '<label>Type<select id="t"><option>Bonafide certificate</option><option>Character certificate</option><option>Transfer certificate</option></select></label><button id="a" type="button">Generate</button></div></div><div class="panel"><h2>Issued</h2><div id="ls"></div></div>';
    const show = (c) => { const s = byId(c.sid), sess = $('#sess').textContent; const body = c.type.startsWith('Bonafide') ? 'This is to certify that <b>' + esc(s.name) + '</b> (ID ' + s.id + ') is a bonafide student of this school, studying in <b>' + esc(s.cls) + '</b> in the session ' + sess + '.' : c.type.startsWith('Character') ? 'This is to certify that <b>' + esc(s.name) + '</b> (ID ' + s.id + ') of <b>' + esc(s.cls) + '</b> has shown good conduct and character during the session ' + sess + '.' : 'This is to certify that <b>' + esc(s.name) + '</b> (ID ' + s.id + '), date of birth ' + esc(s.dob) + ', last studied in <b>' + esc(s.cls) + '</b> and is leaving the school with this transfer certificate.'; openModal('<div class="cert"><h3>' + esc(window.DEMO.name) + '</h3><h2>' + esc(c.type) + '</h2><p>No. <b>' + c.no + '</b> | Date: ' + c.date + '</p><p>' + body + '</p><p class="muted">Sample certificate for demonstration.</p><p>Principal (sample)</p></div>' + printBtn); };
    const draw = () => { $('#ls').innerHTML = S.certs.length ? table(['No.', 'Student', 'Type', 'Date'], S.certs.map((c, i) => '<tr data-i="' + i + '" style="cursor:pointer"><td>' + c.no + '</td><td>' + esc(byId(c.sid).name) + '</td><td>' + esc(c.type) + '</td><td>' + c.date + '</td></tr>')) : '<p class="muted">None yet.</p>'; };
    wirePicker('c', 's');
    $('#a').addEventListener('click', () => { if (!$('#s').value) return; const c = { no: 'C' + (101 + S.certs.length), sid: $('#s').value, type: $('#t').value, date: TODAY }; S.certs.unshift(c); save(); draw(); show(c); });
    $('#ls').addEventListener('click', (e) => { const tr = e.target.closest('tr'); if (tr && tr.dataset.i) show(S.certs[tr.dataset.i]); });
    draw();
  };

  // ---------- inventory ----------
  if (!S.inv) S.inv = [['Chalk boxes', 40, 'box', 10], ['Whiteboard markers', 25, 'pcs', 10], ['Notebooks', 300, 'pcs', 100], ['Sports balls', 12, 'pcs', 4], ['First aid kits', 3, 'kit', 2], ['Printer paper', 15, 'ream', 5]].map((r) => ({ name: r[0], qty: r[1], unit: r[2], min: r[3] }));
  V.inventory = function (el) {
    el.innerHTML = '<h1>Inventory</h1><div class="panel"><h2>Add an item</h2><div class="bar"><label>Name<input id="n"></label><label>Quantity<input type="number" id="q" value="10" min="0"></label><label>Unit<input id="u" value="pcs" size="6"></label><label>Alert at<input type="number" id="m" value="5" min="0"></label><button id="a" type="button">Add</button></div></div><div id="ls"></div>';
    const draw = () => { $('#ls').innerHTML = table(['Item', 'In stock', 'Alert at', 'Status', ''], S.inv.map((x, i) => '<tr data-i="' + i + '"><td>' + esc(x.name) + '</td><td>' + x.qty + ' ' + esc(x.unit) + '</td><td>' + x.min + '</td><td><span class="tag ' + (x.qty <= x.min ? 'bad' : 'ok') + '">' + (x.qty <= x.min ? 'Low stock' : 'OK') + '</span></td><td><button type="button" class="sec" data-d="-1">Issue 1</button> <button type="button" data-d="10">Add 10</button></td></tr>')); };
    $('#ls').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const x = S.inv[b.closest('tr').dataset.i]; x.qty = Math.max(0, x.qty + Number(b.dataset.d)); save(); draw(); });
    $('#a').addEventListener('click', () => { const n = $('#n').value.trim(); if (!n) { toast('Enter an item name.'); return; } S.inv.push({ name: n.slice(0, 60), qty: Math.max(0, Number($('#q').value) || 0), unit: $('#u').value.trim().slice(0, 10) || 'pcs', min: Math.max(0, Number($('#m').value) || 0) }); save(); $('#n').value = ''; draw(); });
    draw();
  };

  // ---------- reports (downloads made in your browser) ----------
  const csvCell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
  function download(name, rows) {
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  V.reports = function (el) {
    const R = {
      students: ['students.csv', () => [['ID', 'Name', 'Class', 'Roll', 'Guardian']].concat(D.students.map((s) => [s.id, s.name, s.cls, s.roll, s.guardian]))],
      defaulters: ['fee-defaulters.csv', () => [['Student', 'Class', 'Months due', 'Amount due']].concat(D.students.filter((s) => A.dueMonths(s).length >= 1).map((s) => [s.name, s.cls, A.dueMonths(s).length, A.dueMonths(s).length * D.MONTHLY_FEE[s.cls]]))],
      receipts: ['fee-receipts.csv', () => [['Receipt', 'Student', 'Amount', 'Mode', 'Date']].concat(S.receipts.map((r) => [r.no, byId(r.sid).name, r.amount, r.mode, r.date]))],
      attendance: ['attendance-today.csv', () => [['Class', 'Student', 'Status']].concat(Object.keys(S.att).filter((k) => k.startsWith(TODAY + '|')).flatMap((k) => Object.keys(S.att[k]).map((id) => [k.split('|')[1], byId(id).name, S.att[k][id] === 'P' ? 'Present' : 'Absent'])))],
      staff: ['staff.csv', () => [['ID', 'Name', 'Role', 'Subject', 'Salary']].concat(S.staff.map((t) => [t.id, t.name, t.role, t.subject, t.salary]))],
    };
    el.innerHTML = '<h1>Reports</h1><p class="muted">Each button creates a spreadsheet (CSV) file on your computer from the sample data. Nothing is uploaded.</p><div class="panel">' + [['students', 'Student list'], ['defaulters', 'Fee defaulters'], ['receipts', 'Fee receipts'], ['attendance', 'Attendance today'], ['staff', 'Staff list']].map((r) => '<p><button type="button" data-k="' + r[0] + '">Download ' + r[1] + '</button></p>').join('') + '</div>';
    el.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b) download(R[b.dataset.k][0], R[b.dataset.k][1]()); });
  };


  // ---------- guidance: a hint under each title, and a Guide page ----------
  V.guide = function (el) {
    const g = window.GUIDE[role === 'p' ? 'parent' : role === 't' ? 'teacher' : 'admin'];
    const sect = (t, l) => '<h2>' + t + '</h2><ol>' + l.map((s) => '<li><b>' + esc(s[0]) + ':</b> ' + esc(s[1]) + ' <a href="#' + (role === 'p' ? 'app' : s[2]) + '">Open</a></li>').join('') + '</ol>';
    el.innerHTML = '<div class="guide"><h1>' + esc(g.title) + '</h1><p>' + esc(g.intro) + '</p>' + sect('Once, when you start', g.setup) + sect('Every day', g.daily) + sect('Weekly, monthly or yearly', g.periodic) + '</div>';
  };
  const HINTS = {
    dashboard: 'Start here each morning. <b>Needs attention</b> shows classes without attendance and students with fees overdue. New to the app? Open the <a href="#guide">Guide</a> for a day-in-the-life checklist.',
    students: '<b>Find a student:</b> type part of a name, ID or guardian, or pick a class. Click a row for the profile.',
    attendance: '<b>Daily, first period:</b> pick the class, press <b>Mark all present</b>, then tap <b>Absent</b> for children who are away. A child left unmarked is never counted as absent.',
    fees: '<b>At the counter:</b> pick the class and student, check the months due, choose the payment mode and collect. A receipt opens to print.',
    feestructure: '<b>One-time setup, then yearly:</b> each row is a fee head, each column a class. Tick <b>Monthly</b> only for fees charged every month. The Monthly total row is what parents are billed. Zero means free.',
    exams: '<b>After each test:</b> pick the exam and class, type marks out of 100. Totals and grades fill in themselves. Click a name for the report card.',
    homework: '<b>After class:</b> pick the class, subject and task, and say when it is due. Parents see it in the Parent app.',
    notices: '<b>When to send:</b> holidays, events, fee due dates. Tick Urgent only for closures and safety alerts.',
    staff: '<b>Add teachers first</b>, then pick class teachers in School setup. Mark staff attendance each morning.',
    setup: '<b>Once, at the start of the year:</b> add classes, pick a class teacher for each, and list your subjects.',
    payroll: '<b>Monthly:</b> enter leave days for each person, then mark paid. Open a payslip to print it.',
    timetable: '<b>Once per term:</b> pick a subject for each period. A warning shows if one teacher is in two classes at once.',
  };
  Object.keys(HINTS).forEach((k) => {
    const f = V[k]; if (!f) return;
    V[k] = function (el) { f(el); const h1 = el.querySelector('h1'); if (h1 && !el.querySelector('.hint')) h1.insertAdjacentHTML('afterend', '<div class="hint">' + HINTS[k] + '</div>'); };
  });

  // ---------- roles ----------
  const sel = $('#role'); let role = 'a';
  try { role = localStorage.getItem('sdemo.role') || 'a'; } catch (e) { role = 'a'; }
  if (!['a', 't', 'p'].includes(role)) role = 'a';
  sel.value = role;
  const allowed = (name) => { const a = $('.side a[href="#' + name + '"]'); return !!a && a.dataset.r.split(' ').includes(role); };
  function applyRole() {
    $$('.side a').forEach((a) => { a.hidden = !a.dataset.r.split(' ').includes(role); });
    $$('.side h4').forEach((h) => { let n = h.nextElementSibling, any = false; while (n && n.tagName === 'A') { if (!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; });
  }
  A.guard = (name) => (allowed(name) ? name : role === 'p' ? 'app' : 'dashboard');
  sel.addEventListener('change', () => { role = sel.value; try { localStorage.setItem('sdemo.role', role); } catch (e) { /* ignore */ } applyRole(); location.hash = '#' + (role === 'p' ? 'app' : 'dashboard'); location.reload(); });
  applyRole();
};
