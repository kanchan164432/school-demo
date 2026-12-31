window.SCHOOL_PLUGINS = window.SCHOOL_PLUGINS || [];
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.acc-over{background:#fde8e8}.acc-bar{fill:#2f6fb0}.acc-bar2{fill:#c0504d}.acc-bar3{fill:#4a9a5a}';
  document.head.appendChild(st);
  const MODES = ['Cash', 'UPI', 'Card', 'Cheque', 'Bank'];
  const modeOpts = (extra) => MODES.concat(extra || []).map((m) => '<option>' + m + '</option>').join('');
  const thisMonth = () => new Date().toISOString().slice(0, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const G = 'Money and reports';

  window.SCHOOL_PLUGINS.push({ id: 'acc_expenses', label: 'Expenses', roles: 'a', group: G, feature: 'accounts',
    view: async (el, { api, esc, toast, table, hint, money, $ }) => {
      el.innerHTML = '<h1>Expenses</h1>' + hint('<b>What this is for:</b> record what the school spends (rent, electricity, repairs and so on), keep the vendor list and petty cash. Salaries are not entered here: they come from Payroll.') +
        '<div class="panel"><h2>New expense</h2><div class="bar"><label>Date<input id="ed" type="date"></label><label>Head<select id="eh"></select></label><label>Amount Rs<input id="ea" type="number" min="1" style="width:100px"></label><label>Paid to<input id="ep" maxlength="80" list="vl"></label><datalist id="vl"></datalist><label>Mode<select id="exm">' + modeOpts(['Petty cash']) + '</select></label></div><div class="bar"><label>Bill number<input id="eb" maxlength="40" style="width:110px"></label><label>Note<input id="en" maxlength="200" style="width:220px"></label><label>Approved by<input id="eo" maxlength="60" style="width:130px"></label><button id="eg" type="button">Save expense</button></div></div>' +
        '<div class="panel"><div class="bar"><label>Month<input id="fm" type="month"></label></div><div id="el"></div></div>' +
        '<div class="grid2"><div class="panel"><h2>Petty cash</h2><div id="pc"></div></div><div class="panel"><h2>Other income</h2><div class="bar"><label>Date<input id="id" type="date"></label><label>Source<input id="is" maxlength="80" style="width:150px"></label><label>Amount Rs<input id="ia" type="number" min="1" style="width:90px"></label><label>Mode<select id="im">' + modeOpts() + '</select></label><button id="ig" type="button">Add</button></div><div id="il"></div></div></div>' +
        '<div class="grid2"><div class="panel"><h2>Expense heads</h2><div class="bar"><input id="hn" maxlength="60" placeholder="New head"><button id="hg" type="button">Add head</button></div><div id="hl"></div></div><div class="panel"><h2>Vendors</h2><div class="bar"><input id="vn" maxlength="80" placeholder="Name"><input id="vm" maxlength="20" placeholder="Mobile" style="width:110px"><button id="vg" type="button">Add vendor</button></div><div id="vs"></div></div></div>';
      $('#ed').value = today(); $('#id').value = today(); $('#fm').value = thisMonth();
      async function heads() { const h = await api('GET', '/accounts/heads'); $('#eh').innerHTML = h.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join(''); $('#hl').innerHTML = h.map((x) => '<span class="tag" data-id="' + x.id + '">' + esc(x.name) + ' <a href="#" class="hx">x</a></span> ').join(''); }
      async function vendors() { const v = await api('GET', '/accounts/vendors'); $('#vl').innerHTML = v.map((x) => '<option value="' + esc(x.name) + '">').join(''); $('#vs').innerHTML = v.length ? table(['Vendor', 'Mobile', 'Paid so far', ''], v.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.mobile || '-') + '</td><td>' + money(x.paid) + '</td><td><button class="sec vx" type="button">Delete</button></td></tr>')) : '<p class="muted">No vendors yet.</p>'; }
      async function exps() { const l = await api('GET', '/accounts/expenses?month=' + $('#fm').value); $('#el').innerHTML = l.length ? '<p class="muted">Total ' + money(l.reduce((a, r) => a + r.amount, 0)) + '</p>' + table(['Date', 'Head', 'Paid to', 'Amount', 'Mode', 'Bill', 'Approved by', 'Note', ''], l.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.day) + '</td><td>' + esc(r.head) + '</td><td>' + esc(r.paid_to) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.mode) + '</td><td>' + esc(r.bill_no || '-') + '</td><td>' + esc(r.approved_by || '-') + '</td><td>' + esc(r.note || '') + '</td><td><button class="sec ex" type="button">Delete</button></td></tr>')) : '<p class="muted">No expenses in this month.</p>'; }
      async function pet() { const p = await api('GET', '/accounts/petty'); $('#pc').innerHTML = '<p>Petty cash in hand: <b>' + money(p.balance) + '</b></p><div class="bar"><label>Date<input id="pd" type="date" value="' + today() + '"></label><label>Type<select id="pk"><option value="topup">Top-up from cash</option><option value="spend">Spent</option></select></label><label>Rs<input id="pa" type="number" min="1" style="width:80px"></label><label>Note<input id="pn" maxlength="120" style="width:130px"></label><button id="pg" type="button">Save</button></div>' + (p.entries.length ? table(['Date', 'Type', 'Amount', 'Note'], p.entries.slice(0, 8).map((r) => '<tr><td>' + esc(r.day) + '</td><td>' + (r.kind === 'topup' ? 'Top-up' : 'Spent') + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.note || '') + '</td></tr>')) : ''); }
      async function inc() { const l = await api('GET', '/accounts/income'); $('#il').innerHTML = l.length ? table(['Date', 'Source', 'Amount', 'Mode', ''], l.slice(0, 8).map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.day) + '</td><td>' + esc(r.source) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.mode) + '</td><td><button class="sec ix" type="button">Delete</button></td></tr>')) : '<p class="muted">No other income yet.</p>'; }
      const run = async (fn) => { try { await fn(); } catch (e) { /* api shows the message */ } };
      $('#eg').addEventListener('click', () => run(async () => { await api('POST', '/accounts/expenses', { day: $('#ed').value, head_id: $('#eh').value, amount: $('#ea').value, paid_to: $('#ep').value, mode: $('#exm').value, bill_no: $('#eb').value, note: $('#en').value, approved_by: $('#eo').value }); toast('Expense saved'); ['#ea', '#ep', '#eb', '#en'].forEach((i) => ($(i).value = '')); exps(); vendors(); }));
      $('#fm').addEventListener('change', exps);
      $('#el').addEventListener('click', (e) => run(async () => { const b = e.target.closest('.ex'); if (!b || !confirm('Delete this expense?')) return; await api('DELETE', '/accounts/expenses/' + b.closest('tr').dataset.id); exps(); }));
      $('#ig').addEventListener('click', () => run(async () => { await api('POST', '/accounts/income', { day: $('#id').value, source: $('#is').value, amount: $('#ia').value, mode: $('#im').value }); toast('Income added'); $('#is').value = ''; $('#ia').value = ''; inc(); }));
      $('#il').addEventListener('click', (e) => run(async () => { const b = e.target.closest('.ix'); if (!b) return; await api('DELETE', '/accounts/income/' + b.closest('tr').dataset.id); inc(); }));
      $('#pc').addEventListener('click', (e) => run(async () => { if (!e.target.closest('#pg')) return; await api('POST', '/accounts/petty', { day: $('#pd').value, kind: $('#pk').value, amount: $('#pa').value, note: $('#pn').value }); toast('Petty cash saved'); pet(); }));
      $('#hg').addEventListener('click', () => run(async () => { await api('POST', '/accounts/heads', { name: $('#hn').value }); $('#hn').value = ''; heads(); }));
      $('#hl').addEventListener('click', (e) => run(async () => { const a = e.target.closest('.hx'); if (!a) return; e.preventDefault(); await api('DELETE', '/accounts/heads/' + a.closest('.tag').dataset.id); heads(); }));
      $('#vg').addEventListener('click', () => run(async () => { await api('POST', '/accounts/vendors', { name: $('#vn').value, mobile: $('#vm').value }); $('#vn').value = ''; $('#vm').value = ''; vendors(); }));
      $('#vs').addEventListener('click', (e) => run(async () => { const b = e.target.closest('.vx'); if (!b) return; await api('DELETE', '/accounts/vendors/' + b.closest('tr').dataset.id); vendors(); }));
      heads(); vendors(); exps(); pet(); inc();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'acc_cashbook', label: 'Cash book', roles: 'a', group: G, feature: 'accounts',
    view: async (el, { api, esc, toast, table, hint, money, $ }) => {
      el.innerHTML = '<h1>Cash book</h1>' + hint('<b>What this is for:</b> one day of money. Fees received (from receipts) and other income come in, expenses go out. Cash opening and closing balance are worked out for you. Close the day to lock it: nothing can be added or deleted for a closed day.') +
        '<div class="panel"><div class="bar"><label>Day<input id="cd" type="date"></label><label>School opening cash Rs<input id="co" type="number" min="0" style="width:100px"></label><button id="cs" class="sec" type="button">Save opening cash</button></div><div id="cb"></div></div>';
      $('#cd').value = today();
      async function draw() {
        const b = await api('GET', '/accounts/cashbook?day=' + $('#cd').value); $('#co').value = b.base_opening;
        const rows = [];
        b.fees_by_mode.forEach((r) => rows.push('<tr><td>Fees received</td><td>' + esc(r.mode) + '</td><td>' + money(r.t) + '</td><td></td></tr>'));
        b.income.forEach((r) => rows.push('<tr><td>' + esc(r.source) + '</td><td>' + esc(r.mode) + '</td><td>' + money(r.amount) + '</td><td></td></tr>'));
        b.expenses.forEach((r) => rows.push('<tr><td>' + esc(r.head) + ' to ' + esc(r.paid_to) + '</td><td>' + esc(r.mode) + '</td><td></td><td>' + money(r.amount) + '</td></tr>'));
        b.petty_topups.forEach((r) => rows.push('<tr><td>Petty cash top-up</td><td>Cash</td><td></td><td>' + money(r.amount) + '</td></tr>'));
        $('#cb').innerHTML = '<p>Opening cash <b>' + money(b.opening) + '</b> &nbsp; Cash in <b>' + money(b.cash_in) + '</b> &nbsp; Cash out <b>' + money(b.cash_out) + '</b> &nbsp; Closing cash <b>' + money(b.closing) + '</b> ' + (b.closed ? '<span class="tag ok">Day closed by ' + esc(b.closed_by || '') + '</span>' : '<button id="cc" type="button">Close the day</button>') + '</p>' +
          (rows.length ? table(['Item', 'Mode', 'Received', 'Paid'], rows) : '<p class="muted">Nothing happened on this day.</p>') + '<p class="muted">Cash opening and closing count only cash. UPI, card, cheque and bank amounts are listed but go to the bank.</p>';
      }
      $('#cd').addEventListener('change', draw);
      $('#cs').addEventListener('click', async () => { try { await api('PUT', '/accounts/opening', { opening_cash: $('#co').value }); toast('Saved'); draw(); } catch (e) { /* shown */ } });
      $('#cb').addEventListener('click', async (e) => { if (!e.target.closest('#cc') || !confirm('Close this day? It cannot be reopened.')) return; try { await api('POST', '/accounts/cashbook/close', { day: $('#cd').value }); toast('Day closed'); draw(); } catch (er) { /* shown */ } });
      draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'acc_statement', label: 'Income and expense statement', roles: 'a', group: G, feature: 'accounts',
    view: async (el, { api, esc, table, hint, money, $, dl }) => {
      el.innerHTML = '<h1>Income and expense statement</h1>' + hint('<b>What this is for:</b> a month at a glance: fees collected, other income, salaries paid and other expenses, with the surplus or deficit. Download it as a CSV file for the auditor.') +
        '<div class="panel"><div class="bar"><label>Month<input id="sm" type="month"></label><button id="sd" class="sec" type="button">Download CSV</button></div><div id="so"></div></div>';
      $('#sm').value = thisMonth();
      const bars = (items) => { const mx = Math.max.apply(null, items.map((i) => i.v).concat([1])); return '<svg viewBox="0 0 520 ' + (items.length * 26 + 6) + '" width="100%" role="img" aria-label="Bar chart">' + items.map((i, k) => '<text x="0" y="' + (k * 26 + 17) + '" font-size="12">' + esc(i.l) + '</text><rect class="' + i.c + '" x="170" y="' + (k * 26 + 5) + '" width="' + Math.round(i.v / mx * 250) + '" height="16"></rect><text x="' + (176 + Math.round(i.v / mx * 250)) + '" y="' + (k * 26 + 17) + '" font-size="12">' + money(i.v) + '</text>').join('') + '</svg>'; };
      async function draw() {
        const s = await api('GET', '/accounts/statement?month=' + $('#sm').value);
        const inc = s.fees.map((r) => ({ l: 'Fees (' + r.mode + ')', v: r.t, c: 'acc-bar3' })).concat(s.other.map((r) => ({ l: r.source, v: r.t, c: 'acc-bar3' })));
        const exp = [{ l: 'Payroll paid', v: s.payroll, c: 'acc-bar2' }].concat(s.expenses.map((r) => ({ l: r.name, v: r.t, c: 'acc-bar2' })));
        $('#so').innerHTML = '<p>Income <b>' + money(s.income_total) + '</b> &nbsp; Expense <b>' + money(s.expense_total) + '</b> &nbsp; ' + (s.surplus >= 0 ? 'Surplus' : 'Deficit') + ' <b>' + money(Math.abs(s.surplus)) + '</b></p>' +
          '<div class="grid2"><div><h2>Income</h2>' + (inc.length ? bars(inc) : '<p class="muted">No income.</p>') + '</div><div><h2>Expense</h2>' + bars(exp) + '</div></div>' +
          '<h2>Summary</h2>' + table(['Item', 'Amount'], inc.map((r) => '<tr><td>' + esc(r.l) + '</td><td>' + money(r.v) + '</td></tr>').concat(['<tr><td><b>Total income</b></td><td><b>' + money(s.income_total) + '</b></td></tr>'], exp.map((r) => '<tr><td>' + esc(r.l) + '</td><td>' + money(r.v) + '</td></tr>'), ['<tr><td><b>Total expense</b></td><td><b>' + money(s.expense_total) + '</b></td></tr>']));
      }
      $('#sm').addEventListener('change', draw); $('#sd').addEventListener('click', () => dl('/accounts/statement.csv?month=' + $('#sm').value)); draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'acc_budgets', label: 'Budgets', roles: 'a', group: G, feature: 'accounts',
    view: async (el, { api, esc, toast, table, hint, money, $ }) => {
      el.innerHTML = '<h1>Budgets</h1>' + hint('<b>What this is for:</b> set how much each expense head may spend in a month. Heads that spent more than the budget are marked in red.') + '<div class="panel"><div class="bar"><label>Month<input id="bm" type="month"></label></div><div id="bl"></div></div>';
      $('#bm').value = thisMonth();
      async function draw() {
        const l = await api('GET', '/accounts/budgets?month=' + $('#bm').value);
        $('#bl').innerHTML = table(['Head', 'Budget Rs', 'Spent', 'Left', 'Status', ''], l.map((r) => '<tr data-id="' + r.head_id + '"' + (r.over ? ' class="acc-over"' : '') + '><td>' + esc(r.name) + '</td><td><input class="bv" type="number" min="0" value="' + (r.has_budget ? r.budget : '') + '" style="width:100px"></td><td>' + money(r.spent) + '</td><td>' + (r.has_budget ? money(r.budget - r.spent) : '-') + '</td><td>' + (!r.has_budget ? '<span class="muted">No budget</span>' : r.over ? '<span class="tag bad">Over by ' + money(r.spent - r.budget) + '</span>' : '<span class="tag ok">Within budget</span>') + '</td><td><button class="sec bs" type="button">Save</button></td></tr>'));
      }
      $('#bm').addEventListener('change', draw);
      $('#bl').addEventListener('click', async (e) => { const b = e.target.closest('.bs'); if (!b) return; const tr = b.closest('tr'); try { await api('PUT', '/accounts/budgets', { month: $('#bm').value, head_id: tr.dataset.id, amount: tr.querySelector('.bv').value }); toast('Budget saved'); draw(); } catch (er) { /* shown */ } });
      draw();
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  P.push({ id: 'activities', label: 'Clubs and sports', roles: 'at', group: 'Academics', feature: 'activities',
    view: async (el, { api, esc, toast, hint, todayIso, me, dl }) => {
      let tab = 'clubs', staff = [], studs = [];
      const stuOpts = (list) => '<option value="">Student</option>' + list.map((s) => '<option value="' + s.id + '">' + esc(s.class + ' - ' + s.roll + '. ' + s.name) + '</option>').join('');
      const pct = (p, m) => (m ? Math.round(100 * p / m) + '%' : '-');
      const fail = (e) => toast(e.message || 'Something went wrong');
      async function init() {
        studs = await api('GET', '/activities/students');
        if (me.role === 'admin') staff = await api('GET', '/activities/staff');
      }
      function shell() {
        el.innerHTML = '<h1>Clubs and sports</h1>' + hint('Run school clubs and sports teams, mark who came to each session, and record competition results.') +
          '<div class="card">' + [['clubs', 'Clubs and sports'], ['events', 'Competitions'], ['history', 'Student history'], ['summary', 'Summary']].map((t) => '<button data-tab="' + t[0] + '"' + (t[0] === tab ? '' : ' class="sec"') + '>' + t[1] + '</button> ').join('') + '</div><div id="body"></div>';
        el.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; shell(); draw(); });
      }
      const body = () => el.querySelector('#body');
      const draw = () => ({ clubs: drawClubs, events: drawEvents, history: drawHistory, summary: drawSummary })[tab]().catch(fail);

      async function drawClubs() {
        const clubs = await api('GET', '/activities/clubs');
        body().innerHTML = (me.role === 'admin' ? '<div class="card"><h3>New club or sport</h3><div class="row"><input id="cn" placeholder="Name" maxlength="80"><select id="ck"><option value="club">Club</option><option value="sport">Sport</option></select><select id="cs"><option value="">In-charge staff</option>' + staff.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select><input id="csch" placeholder="Schedule, e.g. Mon 3:30 pm" maxlength="120"><input id="cc" type="number" min="1" max="500" value="30" style="width:80px" title="Capacity"><button id="cadd">Add</button></div></div>' : '') +
          '<div class="card"><table><tr><th>Name</th><th>Type</th><th>In-charge</th><th>Schedule</th><th>Enrolled</th><th>Sessions</th><th></th></tr>' + (clubs.length ? clubs.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.kind) + '</td><td>' + esc(c.in_charge || '-') + '</td><td>' + esc(c.schedule || '-') + '</td><td>' + c.members + ' / ' + c.capacity + '</td><td>' + c.sessions + '</td><td><button data-open="' + c.id + '">' + (c.can_manage ? 'Manage' : 'View') + '</button>' + (me.role === 'admin' ? ' <button class="sec" data-del="' + c.id + '">Delete</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="7">No clubs yet.</td></tr>') + '</table></div><div id="detail"></div>';
        const add = el.querySelector('#cadd');
        if (add) add.onclick = async () => { try { await api('POST', '/activities/clubs', { name: el.querySelector('#cn').value, kind: el.querySelector('#ck').value, staff_id: +el.querySelector('#cs').value || null, schedule: el.querySelector('#csch').value, capacity: el.querySelector('#cc').value }); toast('Club added'); drawClubs(); } catch (e) { fail(e); } };
        el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this club with its members and sessions?')) return; try { await api('DELETE', '/activities/clubs/' + b.dataset.del); drawClubs(); } catch (e) { fail(e); } });
        el.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => openClub(clubs.find((c) => c.id === +b.dataset.open)));
      }
      async function openClub(c) {
        const [mem, ses] = await Promise.all([api('GET', '/activities/clubs/' + c.id + '/members'), api('GET', '/activities/clubs/' + c.id + '/sessions')]);
        const free = studs.filter((s) => !mem.some((m) => m.id === s.id));
        const d = el.querySelector('#detail');
        d.innerHTML = '<div class="card"><h3>' + esc(c.name) + '</h3><p>' + mem.length + ' of ' + c.capacity + ' places taken.</p>' +
          (c.can_manage ? '<div class="row"><select id="es">' + stuOpts(free) + '</select><button id="eadd">Enrol</button></div>' : '') +
          '<table><tr><th>Student</th><th>Class</th><th>Joined</th><th>Attendance</th><th></th></tr>' + (mem.length ? mem.map((m) => '<tr><td>' + esc(m.roll + '. ' + m.name) + '</td><td>' + esc(m.class) + '</td><td>' + esc(m.joined_on) + '</td><td>' + pct(m.present, m.marked) + ' (' + m.present + '/' + m.marked + ')</td><td>' + (c.can_manage ? '<button class="sec" data-wd="' + m.id + '">Withdraw</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="5">Nobody enrolled yet.</td></tr>') + '</table></div>' +
          '<div class="card"><h3>Sessions and attendance</h3>' + (c.can_manage ? '<div class="row"><input id="sd" type="date" value="' + todayIso() + '"><input id="st" placeholder="Topic or activity" maxlength="200"><button id="sadd">Add session</button></div>' : '') +
          '<table><tr><th>Date</th><th>Topic</th><th>Present</th><th></th></tr>' + (ses.length ? ses.map((s) => '<tr><td>' + esc(s.day) + '</td><td>' + esc(s.topic || '-') + '</td><td>' + (s.marked ? s.present + ' / ' + s.marked : 'not marked') + '</td><td><button data-ses="' + s.id + '">' + (c.can_manage ? 'Mark attendance' : 'View') + '</button></td></tr>').join('') : '<tr><td colspan="4">No sessions yet.</td></tr>') + '</table><div id="roster"></div></div>';
        const re = () => openClub(c);
        const ea = d.querySelector('#eadd');
        if (ea) ea.onclick = async () => { try { await api('POST', '/activities/clubs/' + c.id + '/enrol', { student_id: +d.querySelector('#es').value || null }); c.members++; re(); } catch (e) { fail(e); } };
        d.querySelectorAll('[data-wd]').forEach((b) => b.onclick = async () => { if (!confirm('Withdraw this student?')) return; try { await api('DELETE', '/activities/clubs/' + c.id + '/members/' + b.dataset.wd); re(); } catch (e) { fail(e); } });
        const sa = d.querySelector('#sadd');
        if (sa) sa.onclick = async () => { try { await api('POST', '/activities/clubs/' + c.id + '/sessions', { day: d.querySelector('#sd').value, topic: d.querySelector('#st').value }); re(); } catch (e) { fail(e); } };
        d.querySelectorAll('[data-ses]').forEach((b) => b.onclick = async () => {
          try {
            const s = await api('GET', '/activities/sessions/' + b.dataset.ses);
            const r = d.querySelector('#roster');
            r.innerHTML = '<h4>' + esc(s.day) + (s.topic ? ' - ' + esc(s.topic) : '') + '</h4>' + (s.roster.length ? '<table>' + s.roster.map((m) => '<tr><td>' + esc(m.class + ' - ' + m.roll + '. ' + m.name) + '</td><td><label><input type="checkbox" data-pr="' + m.id + '"' + (m.present ? ' checked' : '') + (s.can_manage ? '' : ' disabled') + '> Present</label></td></tr>').join('') + '</table>' + (s.can_manage ? '<button id="asave">Save attendance</button> <button class="sec" id="adel">Delete session</button>' : '') : '<p>Enrol students first.</p>');
            const sv = r.querySelector('#asave');
            if (sv) sv.onclick = async () => { try { await api('PUT', '/activities/sessions/' + s.id + '/attendance', { marks: [...r.querySelectorAll('[data-pr]')].map((x) => ({ student_id: +x.dataset.pr, present: x.checked })) }); toast('Attendance saved'); re(); } catch (e) { fail(e); } };
            const dd = r.querySelector('#adel');
            if (dd) dd.onclick = async () => { if (!confirm('Delete this session?')) return; try { await api('DELETE', '/activities/sessions/' + s.id); re(); } catch (e) { fail(e); } };
          } catch (e) { fail(e); }
        });
      }

      async function drawEvents() {
        const [evs, clubs] = await Promise.all([api('GET', '/activities/events'), api('GET', '/activities/clubs')]);
        const mine = clubs.filter((c) => c.can_manage);
        body().innerHTML = (me.role === 'admin' || mine.length ? '<div class="card"><h3>New competition</h3><div class="row"><input id="vn" placeholder="Event name" maxlength="120"><input id="vd" type="date" value="' + todayIso() + '"><select id="vl"><option value="inter-house">Inter-house</option><option value="school">School</option><option value="district">District</option></select><select id="vc"><option value="">' + (me.role === 'admin' ? 'No club' : 'Club') + '</option>' + mine.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select><button id="vadd">Add</button></div></div>' : '') +
          '<div class="card"><table><tr><th>Date</th><th>Event</th><th>Level</th><th>Club</th><th>Participants</th><th>Certificates</th><th></th></tr>' + (evs.length ? evs.map((v) => '<tr><td>' + esc(v.day) + '</td><td>' + esc(v.name) + '</td><td>' + esc(v.level) + '</td><td>' + esc(v.club || '-') + '</td><td>' + v.participants + '</td><td>' + v.certificates + '</td><td><button data-ev="' + v.id + '">' + (v.can_manage ? 'Manage' : 'View') + '</button>' + (v.can_manage ? ' <button class="sec" data-vd="' + v.id + '">Delete</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="7">No competitions yet.</td></tr>') + '</table></div><div id="detail"></div>';
        const a = el.querySelector('#vadd');
        if (a) a.onclick = async () => { try { await api('POST', '/activities/events', { name: el.querySelector('#vn').value, day: el.querySelector('#vd').value, level: el.querySelector('#vl').value, club_id: +el.querySelector('#vc').value || null }); toast('Competition added'); drawEvents(); } catch (e) { fail(e); } };
        el.querySelectorAll('[data-vd]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this competition and its results?')) return; try { await api('DELETE', '/activities/events/' + b.dataset.vd); drawEvents(); } catch (e) { fail(e); } });
        el.querySelectorAll('[data-ev]').forEach((b) => b.onclick = () => openEvent(evs.find((v) => v.id === +b.dataset.ev)));
      }
      async function openEvent(v) {
        const ps = await api('GET', '/activities/events/' + v.id + '/participants');
        const free = studs.filter((s) => !ps.some((p) => p.id === s.id));
        const d = el.querySelector('#detail'), ro = v.can_manage ? '' : ' disabled';
        d.innerHTML = '<div class="card"><h3>' + esc(v.name) + ' (' + esc(v.level) + ', ' + esc(v.day) + ')</h3>' + (v.can_manage ? '<div class="row"><select id="ps">' + stuOpts(free) + '</select><button id="padd">Add participant</button></div>' : '') +
          '<table><tr><th>Student</th><th>Class</th><th>Position</th><th>Result</th><th>Certificate issued</th><th></th></tr>' + (ps.length ? ps.map((p) => '<tr data-s="' + p.id + '"><td>' + esc(p.roll + '. ' + p.name) + '</td><td>' + esc(p.class) + '</td><td><input class="pp" type="number" min="1" max="999" style="width:70px" value="' + (p.position || '') + '"' + ro + '></td><td><input class="pr" maxlength="200" value="' + esc(p.result || '') + '"' + ro + '></td><td><input class="pc" type="checkbox"' + (p.certificate ? ' checked' : '') + ro + '></td><td>' + (v.can_manage ? '<button class="sv">Save</button> <button class="sec rm">Remove</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="6">No participants yet.</td></tr>') + '</table></div>';
        const pa = d.querySelector('#padd');
        if (pa) pa.onclick = async () => { try { await api('POST', '/activities/events/' + v.id + '/participants', { student_id: +d.querySelector('#ps').value || null }); openEvent(v); } catch (e) { fail(e); } };
        d.querySelectorAll('tr[data-s]').forEach((tr) => {
          const sv = tr.querySelector('.sv'); if (!sv) return;
          sv.onclick = async () => { try { await api('PUT', '/activities/events/' + v.id + '/participants/' + tr.dataset.s, { position: tr.querySelector('.pp').value === '' ? null : +tr.querySelector('.pp').value, result: tr.querySelector('.pr').value, certificate: tr.querySelector('.pc').checked }); toast('Saved'); } catch (e) { fail(e); } };
          tr.querySelector('.rm').onclick = async () => { try { await api('DELETE', '/activities/events/' + v.id + '/participants/' + tr.dataset.s); openEvent(v); } catch (e) { fail(e); } };
        });
      }

      async function drawHistory() {
        body().innerHTML = '<div class="card"><div class="row"><select id="hs">' + stuOpts(studs) + '</select></div></div><div id="detail"></div>';
        el.querySelector('#hs').onchange = async (e) => {
          const d = el.querySelector('#detail'); if (!e.target.value) { d.innerHTML = ''; return; }
          try {
            const r = await api('GET', '/activities/student/' + e.target.value);
            d.innerHTML = '<div class="card"><h3>' + esc(r.student.name) + ' (' + esc(r.student.class) + ')</h3><h4>Clubs and sports</h4><table><tr><th>Name</th><th>Type</th><th>Joined</th><th>Attendance</th></tr>' + (r.clubs.length ? r.clubs.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.kind) + '</td><td>' + esc(c.joined_on) + '</td><td>' + pct(c.present, c.marked) + '</td></tr>').join('') : '<tr><td colspan="4">None.</td></tr>') + '</table><h4>Competitions</h4><table><tr><th>Date</th><th>Event</th><th>Level</th><th>Position</th><th>Result</th><th>Certificate</th></tr>' + (r.events.length ? r.events.map((x) => '<tr><td>' + esc(x.day) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.level) + '</td><td>' + esc(x.position || '-') + '</td><td>' + esc(x.result || '-') + '</td><td>' + (x.certificate ? 'Issued' : 'No') + '</td></tr>').join('') : '<tr><td colspan="6">None.</td></tr>') + '</table></div>';
          } catch (er) { fail(er); }
        };
      }

      async function drawSummary() {
        const s = await api('GET', '/activities/summary'), t = s.totals;
        body().innerHTML = '<div class="card"><button id="csv">Download CSV</button></div><div class="card"><table><tr><th>Clubs and sports</th><th>Enrolments</th><th>Students involved</th><th>Competitions</th><th>Participations</th><th>First places</th><th>Podium finishes</th><th>Certificates</th></tr><tr><td>' + t.clubs + '</td><td>' + t.enrolments + '</td><td>' + t.students + '</td><td>' + t.events + '</td><td>' + t.participations + '</td><td>' + t.firsts + '</td><td>' + t.podiums + '</td><td>' + t.certificates + '</td></tr></table></div>' +
          '<div class="card"><h3>By club</h3><table><tr><th>Name</th><th>In-charge</th><th>Enrolled</th><th>Capacity</th><th>Sessions</th></tr>' + s.clubs.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.in_charge || '-') + '</td><td>' + c.members + '</td><td>' + c.capacity + '</td><td>' + c.sessions + '</td></tr>').join('') + '</table></div>' +
          '<div class="card"><h3>By level</h3><table><tr><th>Level</th><th>Events</th><th>Participants</th><th>Podiums</th></tr>' + s.levels.map((l) => '<tr><td>' + esc(l.level) + '</td><td>' + l.events + '</td><td>' + l.participants + '</td><td>' + l.podiums + '</td></tr>').join('') + '</table></div>';
        el.querySelector('#csv').onclick = () => dl('/activities/summary.csv');
      }
      await init(); shell(); draw();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.al-row{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:8px 0}.al-prev{background:#f6f8fb;border:1px solid #dde3ec;border-radius:6px;padding:8px 10px;margin:6px 0}.al-ta{width:100%;min-height:70px}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'alerts', label: 'Send centre', roles: 'a', group: 'Daily work', feature: 'alerts',
    view: async (el, { api, esc, toast, table, hint, $ }) => {
      const tpl = await api('GET', '/alerts/templates'), classes = await api('GET', '/alerts/classes');
      el.innerHTML = '<h1>Send centre</h1>' + hint('<b>Message parents in bulk:</b> pick a template, choose who gets it, check the preview, then send. Messages go to the parents\' app inbox and the log below; no SMS or WhatsApp is sent. Use <b>{student}</b>, <b>{class}</b>, <b>{amount}</b>, <b>{date}</b> in the text.') +
        '<p><button type="button" id="at">Send absent alert to parents of students absent today</button></p>' +
        '<div class="al-row"><label>Template<br><select id="tk">' + tpl.map((t) => '<option value="' + esc(t.kind) + '">' + esc(t.name) + '</option>').join('') + '</select></label>' +
        '<label>Send to<br><select id="au"><option value="school">Whole school</option><option value="class">A class</option><option value="defaulters">Fee defaulters</option><option value="absent">Absent today</option></select></label>' +
        '<label id="clw" style="display:none">Class<br><select id="cl">' + classes.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
        '<label>Date in message<br><input id="dt" placeholder="today" maxlength="30"></label></div>' +
        '<label>Message text<br><textarea id="bd" class="al-ta" maxlength="500"></textarea></label>' +
        '<p><button type="button" id="sv" class="secondary">Save as template</button> <button type="button" id="pv">Preview</button> <button type="button" id="sd">Send</button></p>' +
        '<div id="pr"></div><h2>Send log</h2><div id="lg"></div>';
      const body = () => tpl.find((t) => t.kind === $('#tk').value);
      const fill = () => { $('#bd').value = body().body; };
      const pl = () => ({ kind: $('#tk').value, audience: $('#au').value, class_id: Number($('#cl').value) || null, date: $('#dt').value.trim(), body: $('#bd').value });
      $('#tk').onchange = fill; fill();
      $('#au').onchange = () => { $('#clw').style.display = $('#au').value === 'class' ? '' : 'none'; };
      const log = async () => {
        const r = await api('GET', '/alerts/log');
        $('#lg').innerHTML = r.length ? table(['When', 'Template', 'To', 'Students', 'Messages', 'Skipped', 'By', 'Sample'], r.map((x) => '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.kind) + '</td><td>' + esc(x.audience_label) + '</td><td>' + x.students + '</td><td>' + x.sent + '</td><td>' + x.skipped + '</td><td>' + esc(x.sent_by) + '</td><td>' + esc(x.sample) + '</td></tr>')) : '<p class="muted">Nothing sent yet.</p>';
      };
      const run = async (f) => { try { await f(); } catch (e) { toast(e.message || 'Failed'); } };
      $('#sv').onclick = () => run(async () => { await api('PUT', '/alerts/templates/' + $('#tk').value, { body: $('#bd').value }); body().body = $('#bd').value; toast('Template saved'); });
      $('#pv').onclick = () => run(async () => {
        const r = await api('POST', '/alerts/preview', pl());
        $('#pr').innerHTML = '<p><b>' + r.students + '</b> student(s), <b>' + r.recipients + '</b> parent message(s), ' + r.skipped + ' student(s) with no parent login.</p>' + (r.samples.map((s) => '<div class="al-prev"><b>' + esc(s.to) + '</b> (parent of ' + esc(s.student) + ')<br>' + esc(s.text) + '</div>').join('') || '<p class="muted">No one to send to.</p>');
      });
      $('#sd').onclick = () => run(async () => {
        if (!confirm('Send this message now?')) return;
        const r = await api('POST', '/alerts/send', pl()); toast('Sent ' + r.sent + ' message(s)'); log();
      });
      $('#at').onclick = () => run(async () => {
        if (!confirm('Send the absent alert to parents of every student marked absent today?')) return;
        const r = await api('POST', '/alerts/absent-today', {}); toast('Sent ' + r.sent + ' message(s); ' + r.already_sent + ' already alerted today'); log();
      });
      log();
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  const KINDS = { reunion: 'Reunion', parent_day: 'Parent day', sports_day: 'Sports day', other: 'Other' };
  const kindOpts = (esc, sel) => Object.keys(KINDS).map((k) => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(KINDS[k]) + '</option>').join('');

  P.push({ id: 'alumninet', label: 'Alumni network', roles: 'a', group: 'People', feature: 'alumni',
    view: async (el, { api, esc, toast, hint, dl }) => {
      let tab = 'dir';
      const fail = (e) => toast(e.message || 'Something went wrong');
      const shell = () => {
        el.innerHTML = '<h1>Alumni network</h1>' + hint('Keep in touch with former students and run reunions, parent days and sports days with RSVPs.') +
          '<div class="card"><button id="al_tdir"' + (tab === 'dir' ? '' : ' class="sec"') + '>Alumni directory</button> <button id="al_tev"' + (tab === 'ev' ? '' : ' class="sec"') + '>Events and RSVP</button></div><div id="al_body"></div>';
        el.querySelector('#al_tdir').onclick = () => { tab = 'dir'; shell(); draw(); };
        el.querySelector('#al_tev').onclick = () => { tab = 'ev'; shell(); draw(); };
      };
      const body = () => el.querySelector('#al_body');
      const draw = () => (tab === 'dir' ? drawDir() : drawEv()).catch(fail);

      async function drawDir() {
        const f = { batch: '', city: '', q: '' };
        const qs = () => '?' + Object.keys(f).map((k) => k + '=' + encodeURIComponent(f[k])).join('&');
        body().innerHTML = '<div class="card"><div class="row"><input id="al_fq" placeholder="Name or occupation" maxlength="80"><input id="al_fb" type="number" placeholder="Batch year" style="width:110px"><input id="al_fc" placeholder="City" maxlength="80"><button id="al_fgo">Search</button> <button id="al_fcsv" class="sec">Download CSV (consented only)</button> <button id="al_new">Add alumnus</button> <span id="al_imp"></span></div></div><div class="card" id="al_list"></div>';
        const list = body().querySelector('#al_list');
        async function load() {
          f.q = body().querySelector('#al_fq').value; f.batch = body().querySelector('#al_fb').value; f.city = body().querySelector('#al_fc').value;
          const r = await api('GET', '/alumni' + qs());
          list.innerHTML = '<table><tr><th>Name</th><th>Batch</th><th>City</th><th>Occupation or college</th><th>Contact</th><th>Consent</th><th></th></tr>' + (r.length ? r.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + a.batch_year + '</td><td>' + esc(a.city || '-') + '</td><td>' + esc(a.occupation || '-') + '</td><td>' + esc(a.contact || '-') + '</td><td>' + (a.consent ? 'Yes' : 'No') + '</td><td><button data-al-e="' + a.id + '">Edit</button> <button class="sec" data-al-d="' + a.id + '">Delete</button></td></tr>').join('') : '<tr><td colspan="7">No alumni found.</td></tr>') + '</table>';
          list.querySelectorAll('[data-al-e]').forEach((b) => b.onclick = () => form(r.find((x) => x.id === +b.dataset.alE)));
          list.querySelectorAll('[data-al-d]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this alumnus?')) return; try { await api('DELETE', '/alumni/' + b.dataset.alD); load(); } catch (e) { fail(e); } });
        }
        function form(a) {
          a = a || { name: '', batch_year: new Date().getFullYear(), city: '', occupation: '', contact: '', consent: false, notes: '' };
          const m = document.getElementById('modal'); m.hidden = false;
          document.getElementById('modal-body').innerHTML = '<div class="box"><h2>' + (a.id ? 'Edit' : 'Add') + ' alumnus</h2><label>Name<input id="al_n" maxlength="100" value="' + esc(a.name) + '"></label><label>Batch year<input id="al_y" type="number" value="' + esc(a.batch_year) + '"></label><label>Current city<input id="al_c" maxlength="80" value="' + esc(a.city) + '"></label><label>Occupation or college<input id="al_o" maxlength="120" value="' + esc(a.occupation) + '"></label><label>Contact (phone or email)<input id="al_p" maxlength="100" value="' + esc(a.contact) + '"></label><label><input id="al_k" type="checkbox"' + (a.consent ? ' checked' : '') + '> Agreed to share contact details</label><label>Notes<textarea id="al_t" maxlength="400" rows="2">' + esc(a.notes) + '</textarea></label><div class="bar"><button id="al_s">Save</button> <button id="al_x" class="sec">Cancel</button></div></div>';
          const g = (i) => m.querySelector('#' + i);
          g('al_x').onclick = () => { m.hidden = true; };
          g('al_s').onclick = async () => {
            const body = { name: g('al_n').value, batch_year: +g('al_y').value, city: g('al_c').value, occupation: g('al_o').value, contact: g('al_p').value, consent: g('al_k').checked, notes: g('al_t').value };
            try { await (a.id ? api('PUT', '/alumni/' + a.id, body) : api('POST', '/alumni', body)); m.hidden = true; toast('Saved'); load(); } catch (e) { fail(e); }
          };
        }
        body().querySelector('#al_fgo').onclick = () => load().catch(fail);
        body().querySelector('#al_new').onclick = () => form();
        body().querySelector('#al_fcsv').onclick = () => { f.q = body().querySelector('#al_fq').value; f.batch = body().querySelector('#al_fb').value; f.city = body().querySelector('#al_fc').value; dl('/alumni/csv' + qs()); };
        try {
          const lv = await api('GET', '/alumni/leavers');
          if (lv.pending) { const s = body().querySelector('#al_imp'); s.innerHTML = '<button id="al_imb" class="sec">Add ' + lv.pending + ' leaver(s) from promotion</button>'; s.querySelector('#al_imb').onclick = async () => { try { const r = await api('POST', '/alumni/import-leavers', {}); toast(r.added + ' added'); drawDir(); } catch (e) { fail(e); } }; }
        } catch (e) { /* optional */ }
        await load();
      }

      async function drawEv() {
        const evs = await api('GET', '/alumni-events');
        body().innerHTML = '<div class="card"><h3>New event</h3><div class="row"><input id="al_et" placeholder="Title" maxlength="100"><select id="al_ek">' + kindOpts(esc, 'reunion') + '</select><input id="al_ed" type="date"><input id="al_ev" placeholder="Venue" maxlength="120"><input id="al_ec" type="number" min="1" placeholder="Capacity" style="width:100px"><input id="al_es" type="number" min="0" placeholder="Staff coming" style="width:110px"><button id="al_eadd">Create</button></div></div>' +
          '<div class="card"><table><tr><th>Event</th><th>Type</th><th>Date</th><th>Venue</th><th>Seats</th><th>Parents yes / no</th><th>Staff</th><th></th></tr>' + (evs.length ? evs.map((e) => '<tr><td>' + esc(e.title) + '</td><td>' + esc(KINDS[e.kind]) + '</td><td>' + esc(e.day) + '</td><td>' + esc(e.venue || '-') + '</td><td>' + e.seats_taken + ' / ' + e.capacity + '</td><td>' + e.yes + ' / ' + e.no + '</td><td>' + e.staff_count + '</td><td><button data-al-a="' + e.id + '">Attendees</button> <button class="sec" data-al-m="' + e.id + '">Edit</button> <button class="sec" data-al-x="' + e.id + '">Delete</button></td></tr>').join('') : '<tr><td colspan="8">No events yet.</td></tr>') + '</table></div><div id="al_det"></div>';
        const g = (i) => body().querySelector('#' + i);
        g('al_eadd').onclick = async () => { try { await api('POST', '/alumni-events', { title: g('al_et').value, kind: g('al_ek').value, day: g('al_ed').value, venue: g('al_ev').value, capacity: g('al_ec').value, staff_count: g('al_es').value }); toast('Event created'); drawEv(); } catch (e) { fail(e); } };
        body().querySelectorAll('[data-al-x]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this event and its RSVPs?')) return; try { await api('DELETE', '/alumni-events/' + b.dataset.alX); drawEv(); } catch (e) { fail(e); } });
        body().querySelectorAll('[data-al-a]').forEach((b) => b.onclick = () => attendees(+b.dataset.alA).catch(fail));
        body().querySelectorAll('[data-al-m]').forEach((b) => b.onclick = () => edit(evs.find((x) => x.id === +b.dataset.alM)));
      }
      function edit(e) {
        const m = document.getElementById('modal'); m.hidden = false;
        document.getElementById('modal-body').innerHTML = '<div class="box"><h2>Edit event</h2><label>Title<input id="al_mt" maxlength="100" value="' + esc(e.title) + '"></label><label>Type<select id="al_mk">' + kindOpts(esc, e.kind) + '</select></label><label>Date<input id="al_md" type="date" value="' + esc(e.day) + '"></label><label>Venue<input id="al_mv" maxlength="120" value="' + esc(e.venue) + '"></label><label>Capacity<input id="al_mc" type="number" min="1" value="' + e.capacity + '"></label><label>Staff coming<input id="al_ms" type="number" min="0" value="' + e.staff_count + '"></label><div class="bar"><button id="al_msave">Save</button> <button id="al_mx" class="sec">Cancel</button></div></div>';
        const g = (i) => m.querySelector('#' + i);
        g('al_mx').onclick = () => { m.hidden = true; };
        g('al_msave').onclick = async () => { try { await api('PUT', '/alumni-events/' + e.id, { title: g('al_mt').value, kind: g('al_mk').value, day: g('al_md').value, venue: g('al_mv').value, capacity: g('al_mc').value, staff_count: g('al_ms').value }); m.hidden = true; drawEv(); } catch (er) { fail(er); } };
      }
      async function attendees(id) {
        const r = await api('GET', '/alumni-events/' + id + '/attendees'), e = r.event;
        const d = body().querySelector('#al_det');
        d.innerHTML = '<div class="card"><h3>' + esc(e.title) + '</h3><p>Seats taken ' + e.seats_taken + ' of ' + e.capacity + ' (' + e.seats_left + ' left). Parents saying yes: ' + e.yes + ', no: ' + e.no + ', staff: ' + e.staff_count + ', marked attended: ' + e.attended + '.</p>' +
          '<table><tr><th>Parent</th><th>Child</th><th>Reply</th><th>Guests</th><th>Attended</th></tr>' + (r.rsvps.length ? r.rsvps.map((x) => '<tr><td>' + esc(x.parent) + '</td><td>' + esc(x.student || '-') + '</td><td>' + (x.attending ? 'Yes' : 'No') + '</td><td>' + (x.attending ? x.guests : '-') + '</td><td>' + (x.attending ? '<input type="checkbox" data-al-r="' + x.id + '"' + (x.attended ? ' checked' : '') + '>' : '-') + '</td></tr>').join('') : '<tr><td colspan="5">No replies yet.</td></tr>') + '</table></div>';
        d.querySelectorAll('[data-al-r]').forEach((c) => c.onchange = async () => { try { await api('PUT', '/alumni-events/' + id + '/attended', { rsvp_id: +c.dataset.alR, attended: c.checked }); } catch (er) { c.checked = !c.checked; fail(er); } });
      }
      shell(); await draw();
    } });

  P.push({ id: 'palumni', label: 'School events', roles: 'p', group: 'School', feature: 'alumni',
    view: async (el, { api, esc, toast, hint, me }) => {
      const fail = (e) => toast(e.message || 'Something went wrong');
      async function draw() {
        const r = await api('GET', '/parent/alumni-events');
        el.innerHTML = '<h1>School events</h1>' + hint('Reunions, parent days and sports days. Tell the school if you are coming and how many guests you bring.') +
          (r.length ? r.map((e) => '<div class="panel"><h2>' + esc(e.title) + '</h2><p>' + esc(KINDS[e.kind]) + ', ' + esc(e.day) + (e.venue ? ', ' + esc(e.venue) : '') + '. Seats left: ' + e.seats_left + '.</p>' +
            (e.mine ? '<p>Your reply: <b>' + (e.mine.attending ? 'Yes, with ' + e.mine.guests + ' guest(s)' : 'No') + '</b></p>' : '') +
            '<div class="bar"><label>Guests<input type="number" min="0" max="10" value="' + (e.mine && e.mine.attending ? e.mine.guests : 0) + '" id="al_g' + e.id + '" style="width:70px"></label><button id="al_y' + e.id + '">Yes, we will come</button> <button class="sec" id="al_n' + e.id + '">No</button></div></div>').join('') : '<p class="muted">No upcoming events.</p>');
        r.forEach((e) => {
          const send = async (att) => { try { await api('POST', '/parent/alumni-events/' + e.id + '/rsvp', { attending: att, guests: +el.querySelector('#al_g' + e.id).value || 0, student_id: me.child_id || null }); toast('Reply saved'); draw(); } catch (er) { fail(er); } };
          el.querySelector('#al_y' + e.id).onclick = () => send(true);
          el.querySelector('#al_n' + e.id).onclick = () => send(false);
        });
      }
      await draw();
    } });
})();

})();
;(function(){
(function () {
  const KINDS = [['purchase', 'Purchase'], ['maintenance', 'Repair / maintenance'], ['event', 'Event permission'], ['budget', 'Budget'], ['other', 'Other']];
  const PRIOS = ['low', 'normal', 'high', 'urgent'];
  const KL = Object.fromEntries(KINDS);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const st = document.createElement('style');
  st.textContent = '.ap_cards{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.ap_card{border:1px solid #d0d7de;border-radius:6px;padding:8px 14px;min-width:130px;background:#fff}.ap_card b{display:block;font-size:20px}.ap_pill{padding:1px 8px;border-radius:10px;font-size:12px;background:#eee}.ap_pending{background:#fff3cd}.ap_approved,.ap_done{background:#d4edda}.ap_rejected{background:#f8d7da}.ap_old{color:#b00020;font-weight:bold}';
  document.head.appendChild(st);

  window.SCHOOL_PLUGINS.push({ id: 'approvals', label: 'Requests and approvals', roles: 'at', group: 'Daily work', feature: 'approvals',
    view: async (el, { api, esc, toast, table, hint, openModal, money, $, dl, me }) => {
      const isA = me && me.role === 'admin';
      el.innerHTML = '<h1>Requests and approvals</h1>' + hint(isA ? 'Staff raise requests for purchases, repairs, events and budgets. Approve or reject each one with a remark, and give small tasks to staff.' : 'Raise a request for the office (purchase, repair, event, budget) and follow its status here. You can also see tasks given to you.') +
        (isA ? '<div class="panel"><h2>Waiting for a decision</h2><div id="ap_sum"></div></div>' : '') +
        '<div class="panel"><h2>Raise a request</h2><div class="bar"><label>Type<select id="ap_kind">' + KINDS.map((k) => '<option value="' + k[0] + '">' + esc(k[1]) + '</option>').join('') + '</select></label><label>Title<input id="ap_title" maxlength="100"></label><label>Amount (Rs)<input type="number" id="ap_amt" min="0" value="0" style="width:100px"></label></div>' +
        '<div class="bar" id="ap_mrow" hidden><label>Priority<select id="ap_prio">' + PRIOS.map((p) => '<option value="' + p + '"' + (p === 'normal' ? ' selected' : '') + '>' + cap(p) + '</option>').join('') + '</select></label><label>Location<input id="ap_loc" maxlength="80" placeholder="e.g. Class 6 room"></label></div>' +
        '<div class="bar"><label>Reason<input id="ap_reason" maxlength="500" size="60"></label><button type="button" id="ap_go">Submit request</button></div></div>' +
        '<div class="panel"><h2>' + (isA ? 'All requests' : 'My requests') + '</h2><div class="bar"><label>Status<select id="ap_fs"><option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="done">Done</option><option value="withdrawn">Withdrawn</option></select></label><label>Type<select id="ap_fk"><option value="">All</option>' + KINDS.map((k) => '<option value="' + k[0] + '">' + esc(k[1]) + '</option>').join('') + '</select></label><button type="button" class="sec" id="ap_csv">Download CSV</button></div><div id="ap_list"></div></div>' +
        '<div class="panel"><h2>' + (isA ? 'Tasks for staff' : 'My tasks') + '</h2>' +
        (isA ? '<div class="bar"><label>Task<input id="ap_tt" maxlength="100"></label><label>Give to<select id="ap_tw"></select></label><label>Due<input type="date" id="ap_td"></label><label>Details<input id="ap_tdd" maxlength="300"></label><button type="button" id="ap_tadd">Assign task</button></div>' : '') + '<div id="ap_tl"></div></div>';
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      const pill = (s) => '<span class="ap_pill ap_' + esc(s) + '">' + esc(cap(s)) + '</span>';
      const kindUi = () => { $('#ap_mrow').hidden = $('#ap_kind').value !== 'maintenance'; };
      $('#ap_kind').onchange = kindUi; kindUi();

      const summary = async () => {
        if (!isA) return;
        const s = await api('GET', '/approvals/summary');
        $('#ap_sum').innerHTML = '<div class="ap_cards"><div class="ap_card"><b>' + s.pending + '</b>Pending (' + money(s.pending_amount) + ')</div><div class="ap_card"><b class="' + (s.stale ? 'ap_old' : '') + '">' + s.oldest_days + ' days</b>Oldest waiting' + (s.stale ? ' (' + s.stale + ' over 7 days)' : '') + '</div><div class="ap_card"><b>' + money(s.approved_month_amount) + '</b>Approved this month (' + s.approved_month + ')</div><div class="ap_card"><b>' + s.maintenance_open + '</b>Repairs approved, not done</div></div>' +
          (s.by_kind.length ? '<p class="muted">Pending by type: ' + s.by_kind.map((k) => esc(KL[k.kind] || k.kind) + ' ' + k.n).join(', ') + '</p>' : '<p class="muted">Nothing is waiting.</p>');
      };
      const list = async () => {
        const qs = []; if ($('#ap_fs').value) qs.push('status=' + $('#ap_fs').value); if ($('#ap_fk').value) qs.push('kind=' + $('#ap_fk').value);
        const rows = await api('GET', '/approvals/requests' + (qs.length ? '?' + qs.join('&') : ''));
        $('#ap_list').innerHTML = rows.length ? table(['No', 'Date', isA ? 'By' : '', 'Type', 'Title', 'Amount', 'Status', 'Waiting', ''], rows.map((r) => '<tr><td>' + r.id + '</td><td>' + esc(r.created) + '</td><td>' + (isA ? esc(r.requester) : '') + '</td><td>' + esc(KL[r.kind] || r.kind) + (r.priority ? ' <small>(' + esc(r.priority) + ', ' + esc(r.location || '') + ')</small>' : '') + '</td><td>' + esc(r.title) + '</td><td>' + (r.amount ? money(r.amount) : '-') + '</td><td>' + pill(r.status) + '</td><td>' + (r.status === 'pending' ? '<span class="' + (r.age_days >= 7 ? 'ap_old' : '') + '">' + r.age_days + ' d</span>' : '') + '</td><td><button type="button" class="sec ap_open" data-id="' + r.id + '">Open</button></td></tr>')) : '<p class="muted">No requests.</p>';
        el._apRows = rows;
      };
      const open = async (id) => {
        const r = (el._apRows || []).find((x) => String(x.id) === String(id)); if (!r) return;
        const h = await api('GET', '/approvals/requests/' + id + '/history');
        const mine = me && r.user_id === me.id;
        let act = '';
        if (isA && r.status === 'pending') act = '<div class="bar"><label>Remark<input id="ap_rm" maxlength="300" size="40"></label><button type="button" id="ap_ok">Approve</button><button type="button" class="sec" id="ap_no">Reject</button></div>';
        if (isA && r.kind === 'maintenance' && r.status === 'approved') act += '<p><button type="button" id="ap_dn">Mark work done</button></p>';
        if (mine && r.status === 'pending') act += '<p><button type="button" class="sec" id="ap_wd">Withdraw request</button></p>';
        openModal('<h2>Request ' + r.id + ': ' + esc(r.title) + '</h2><p>' + esc(KL[r.kind] || r.kind) + ' | raised by ' + esc(r.requester) + ' on ' + esc(r.created) + ' | Amount ' + (r.amount ? money(r.amount) : '-') + (r.priority ? ' | Priority ' + esc(r.priority) + ' | Location ' + esc(r.location || '') : '') + '</p><p>' + esc(r.reason) + '</p><p>Status: ' + pill(r.status) + (r.remark ? ' | Remark: ' + esc(r.remark) : '') + '</p><h3>History</h3>' + table(['When', 'Status', 'By', 'Remark'], h.map((x) => '<tr><td>' + esc(x.at) + '</td><td>' + esc(x.status) + '</td><td>' + esc(x.by_name) + '</td><td>' + esc(x.remark || '') + '</td></tr>')) + act);
        const after = async () => { document.getElementById('modal').hidden = true; await list(); await summary(); };
        const dec = (d) => run(async () => { await api('POST', '/approvals/requests/' + id + '/decide', { decision: d, remark: $('#ap_rm').value }); toast(d === 'approve' ? 'Approved' : 'Rejected'); await after(); });
        if ($('#ap_ok')) { $('#ap_ok').onclick = () => dec('approve'); $('#ap_no').onclick = () => dec('reject'); }
        if ($('#ap_dn')) $('#ap_dn').onclick = () => run(async () => { await api('POST', '/approvals/requests/' + id + '/done', {}); toast('Marked done'); await after(); });
        if ($('#ap_wd')) $('#ap_wd').onclick = () => run(async () => { await api('POST', '/approvals/requests/' + id + '/withdraw', {}); toast('Withdrawn'); await after(); });
      };
      const tasks = async () => {
        const t = await api('GET', '/approvals/tasks');
        $('#ap_tl').innerHTML = t.length ? table(['Task', isA ? 'Given to' : 'Given by', 'Due', 'Status', ''], t.map((x) => '<tr><td>' + esc(x.title) + (x.detail ? '<br><small>' + esc(x.detail) + '</small>' : '') + '</td><td>' + esc(isA ? x.assignee : x.created_by) + '</td><td' + (x.overdue ? ' class="ap_old"' : '') + '>' + esc(x.due || '-') + (x.overdue ? ' (overdue)' : '') + '</td><td>' + (x.done ? 'Done ' + esc(x.done_on || '') : 'Not done') + '</td><td><button type="button" class="sec ap_td" data-id="' + x.id + '" data-done="' + (x.done ? '0' : '1') + '">' + (x.done ? 'Mark not done' : 'Mark done') + '</button>' + (isA ? ' <button type="button" class="sec ap_tx" data-id="' + x.id + '">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No tasks.</p>';
      };

      $('#ap_go').onclick = () => run(async () => {
        const k = $('#ap_kind').value, b = { kind: k, title: $('#ap_title').value, reason: $('#ap_reason').value, amount: $('#ap_amt').value === '' ? 0 : Number($('#ap_amt').value) };
        if (k === 'maintenance') { b.priority = $('#ap_prio').value; b.location = $('#ap_loc').value; }
        await api('POST', '/approvals/requests', b); $('#ap_title').value = ''; $('#ap_reason').value = ''; $('#ap_amt').value = '0'; toast('Request submitted'); await list(); await summary();
      });
      $('#ap_fs').onchange = () => run(list); $('#ap_fk').onchange = () => run(list);
      $('#ap_csv').onclick = () => dl('/approvals/requests.csv');
      $('#ap_list').onclick = (e) => run(async () => { const b = e.target.closest('.ap_open'); if (b) await open(b.dataset.id); });
      $('#ap_tl').onclick = (e) => run(async () => {
        const d = e.target.closest('.ap_td'), x = e.target.closest('.ap_tx');
        if (d) { await api('POST', '/approvals/tasks/' + d.dataset.id + '/done', { done: d.dataset.done === '1' }); await tasks(); }
        if (x && confirm('Delete this task?')) { await api('DELETE', '/approvals/tasks/' + x.dataset.id); await tasks(); }
      });
      if (isA) {
        const ppl = await api('GET', '/approvals/people');
        $('#ap_tw').innerHTML = ppl.map((p) => '<option value="' + p.id + '">' + esc(p.name) + ' (' + esc(p.role) + ')</option>').join('');
        $('#ap_tadd').onclick = () => run(async () => { await api('POST', '/approvals/tasks', { title: $('#ap_tt').value, assignee_id: Number($('#ap_tw').value), due: $('#ap_td').value, detail: $('#ap_tdd').value }); $('#ap_tt').value = ''; $('#ap_tdd').value = ''; toast('Task assigned'); await tasks(); });
      }
      await summary(); await list(); await tasks();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.aa-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.aa-h h2{margin:0}.aa-f{display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin:10px 0}.aa-w{overflow-x:auto}.aa-t{border-collapse:collapse;font-size:12px}.aa-t td,.aa-t th{border:1px solid #e3e6ee;padding:2px 4px;text-align:center}.aa-t td.aa-n{text-align:left;white-space:nowrap}.aa-P{background:#cdeedb;color:#146c3f}.aa-A{background:#f8d0cb;color:#b03022}.aa-0{background:#f3f4f7;color:#aab}.aa-lo{color:#c0392b;font-weight:600}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'attanalytics', label: 'Attendance analytics', roles: 'a', group: 'Money and reports', feature: 'attanalytics',
    view: async (el, { api, esc, table, hint, $, dl }) => {
      el.innerHTML = '<h1>Attendance analytics</h1>' + hint('<b>What this is for:</b> see attendance for a month: the percentage for each class, a day-by-day grid for one class (green present, red absent, grey no register), students below 75% with the parent mobile so you can call, and students absent 3 or more register days in a row. Every table has a CSV button.') +
        '<div class="aa-f"><label>Month<br><input type="month" id="aa_m"></label><label>Class<br><select id="aa_c"></select></label><button type="button" id="aa_go">Show</button></div><div id="aa_out"><p class="muted">Loading...</p></div>';
      const panel = (title, k, body) => '<div class="panel"><div class="aa-h"><h2>' + title + '</h2><button type="button" class="sec aa_csv" data-t="' + k + '">Download CSV</button></div>' + body + '</div>';
      let cur = { month: '', cid: '' };
      const qs = () => '?month=' + encodeURIComponent(cur.month) + '&class_id=' + encodeURIComponent(cur.cid);
      async function load(month, cid) {
        let d;
        try { d = await api('GET', '/attanalytics' + (month ? '?month=' + encodeURIComponent(month) + '&class_id=' + encodeURIComponent(cid || '') : '')); } catch (e) { $('#aa_out').innerHTML = '<p class="muted">' + esc(e.message || 'Could not load.') + '</p>'; return; }
        cur = { month: d.month, cid: d.class_id == null ? '' : d.class_id };
        $('#aa_m').value = d.month;
        $('#aa_c').innerHTML = d.classes.map((c) => '<option value="' + c.id + '"' + (c.id === d.class_id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
        const pc = (v) => (v == null ? '-' : v + '%');
        const head = '<tr><th>Roll</th><th>Student</th>' + d.days.map((x) => '<th>' + Number(x.slice(8)) + '</th>').join('') + '<th>P</th><th>A</th><th>%</th></tr>';
        const gridRows = d.grid.map((r) => '<tr><td>' + r.roll + '</td><td class="aa-n">' + esc(r.name) + '</td>' + r.cells.map((c) => '<td class="' + (c ? 'aa-' + c : 'aa-0') + '">' + (c || '') + '</td>').join('') + '<td>' + r.p + '</td><td>' + r.a + '</td><td>' + pc(r.pct) + '</td></tr>').join('');
        $('#aa_out').innerHTML =
          panel('Attendance by class, ' + esc(d.month), 'classes', table(['Class', 'Students', 'Register days', 'Present', 'Absent', 'Attendance %'], d.by_class.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + r.students + '</td><td>' + r.register_days + '</td><td>' + r.present + '</td><td>' + r.absent + '</td><td>' + (r.pct != null && r.pct < 75 ? '<span class="aa-lo">' + pc(r.pct) + '</span>' : pc(r.pct)) + '</td></tr>'))) +
          panel('Day-by-day grid', 'grid', '<div class="aa-w"><table class="aa-t">' + head + gridRows + '</table></div>' + (d.grid.length ? '' : '<p class="muted">No students in this class.</p>')) +
          panel('Students below 75%', 'below', table(['ID', 'Student', 'Class', 'Guardian', 'Parent mobile', 'Present', 'Absent', 'Attendance %'], d.below.map((r) => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.guardian) + '</td><td>' + esc(r.mobile) + '</td><td>' + r.present + '</td><td>' + r.absent + '</td><td><span class="aa-lo">' + pc(r.pct) + '</span></td></tr>')) + (d.below.length ? '' : '<p class="muted">Nobody is below 75% this month.</p>')) +
          panel('Chronic absentees (3 or more register days in a row)', 'chronic', table(['ID', 'Student', 'Class', 'Guardian', 'Parent mobile', 'Longest run (days)', 'From', 'To', 'Absent this month'], d.chronic.map((r) => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.guardian) + '</td><td>' + esc(r.mobile) + '</td><td>' + r.days + '</td><td>' + esc(r.from) + '</td><td>' + esc(r.to) + '</td><td>' + r.absent + '</td></tr>')) + (d.chronic.length ? '' : '<p class="muted">No long runs of absence this month.</p>'));
        Array.from(el.querySelectorAll('.aa_csv')).forEach((b) => { b.onclick = () => dl('/attanalytics/csv/' + b.dataset.t + qs()); });
      }
      $('#aa_go').onclick = () => load($('#aa_m').value, $('#aa_c').value);
      $('#aa_c').onchange = () => load($('#aa_m').value, $('#aa_c').value);
      await load('', '');
    } });
})();

})();
;(function(){
window.SCHOOL_PLUGINS.push({ id: 'audit', label: 'Change log', roles: 'a', group: 'Set up',
  view: async (el, { api, esc, table, hint }) => {
    const rows = await api('GET', '/audit');
    el.innerHTML = '<h1>Change log</h1>' + hint('Every change made by a logged-in person: who, what and when. Only changes are listed, not what was typed.') +
      (rows.length ? table(['When', 'Who', 'Role', 'Action', 'Where', 'Result'], rows.map((r) => '<tr><td>' + esc(r.at) + '</td><td>' + esc(r.user_name) + '</td><td>' + esc(r.role) + '</td><td>' + esc(r.method) + '</td><td>' + esc(r.path) + '</td><td>' + (r.status < 400 ? 'ok' : '<span class="tag bad">refused ' + r.status + '</span>') + '</td></tr>')) : '<p class="muted">No changes yet.</p>');
  } });

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.at-tabs{display:flex;gap:6px;margin:8px 0}.at-tabs button.on{background:#1d4ed8;color:#fff}.at-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:900px){.at-two{grid-template-columns:1fr}}.at-cell{font-size:12px;line-height:1.25}.at-cell small{display:block;color:#666}.at-un{cursor:pointer;text-align:center;user-select:none}.at-un.x{background:#fecaca}.at-dbl{background:#e0f2fe}';
  document.head.appendChild(st);
  const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  window.SCHOOL_PLUGINS.push({ id: 'autottable', label: 'Timetable generator', roles: 'a', group: 'Academics', feature: 'timetable',
    view: async (el, { api, esc, toast, table, hint, openModal, $, $$ }) => {
      let setup, tab = 'req';
      el.innerHTML = '<h1>Timetable generator</h1>' + hint('Tell the system how many periods each class needs per subject and when teachers are not free, press Generate, check the draft and the conflict list, then Publish to replace the live timetable. The old timetable is kept so you can restore it.') +
        '<div class="at-tabs"><button type="button" data-t="req">1. Periods per week</button><button type="button" data-t="un">2. Teacher availability</button><button type="button" data-t="gen">3. Draft and publish</button></div><div id="atb"></div>';
      const tabs = () => $$('.at-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
      const lessonIdx = () => setup.cfg.periods.map((p, i) => (p.break ? -1 : i)).filter((i) => i >= 0);
      async function reload() { setup = await api('GET', '/autottable/setup'); }

      function viewReq() {
        const body = $('#atb');
        body.innerHTML = '<div class="bar"><label>Class<select id="rc">' + setup.classes.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label><label>Max periods per teacher per day<input type="number" id="rmx" min="1" max="16" value="' + setup.max_per_day + '" style="width:70px"></label><button type="button" class="sec" id="rmxs">Save max</button></div><div id="rg"></div><p><button type="button" id="rs">Save this class</button> <button type="button" class="sec" id="rall">Save and copy to all classes</button> <span id="rt" class="muted"></span></p>';
        const cap = setup.cfg.days.length * lessonIdx().length;
        const draw = () => {
          const cid = Number($('#rc').value), cur = {}; setup.requirements.filter((r) => r.class_id === cid).forEach((r) => { cur[r.subject_id] = r; });
          $('#rg').innerHTML = table(['Subject', 'Periods per week', 'Double period (two in a row)'], setup.subjects.map((s) => '<tr data-s="' + s.id + '"><td>' + esc(s.name) + '</td><td><input type="number" min="0" max="' + cap + '" value="' + (cur[s.id] ? cur[s.id].periods_per_week : 0) + '" style="width:70px"></td><td><input type="checkbox"' + (cur[s.id] && cur[s.id].double_period ? ' checked' : '') + '></td></tr>'));
          total();
        };
        const items = () => $$('#rg tr[data-s]').map((tr) => ({ subject_id: Number(tr.dataset.s), periods: Number(tr.querySelector('input[type=number]').value) || 0, double: tr.querySelector('input[type=checkbox]').checked })).filter((x) => x.periods > 0);
        const total = () => { const n = items().reduce((a, x) => a + x.periods, 0); $('#rt').textContent = 'Total ' + n + ' of ' + cap + ' lesson periods in the week.'; };
        $('#rc').addEventListener('change', draw); $('#rg').addEventListener('input', total);
        $('#rs').addEventListener('click', async () => { try { await api('PUT', '/autottable/requirements', { class_id: Number($('#rc').value), items: items() }); await reload(); toast('Saved.'); } catch (e) { toast(e.message); } });
        $('#rall').addEventListener('click', async () => { try { const it = items(); for (const c of setup.classes) await api('PUT', '/autottable/requirements', { class_id: c.id, items: it }); await reload(); toast('Copied to all classes.'); } catch (e) { toast(e.message); } });
        $('#rmxs').addEventListener('click', async () => { try { await api('PUT', '/autottable/settings', { max_per_day: Number($('#rmx').value) }); await reload(); toast('Saved.'); } catch (e) { toast(e.message); } });
        draw();
      }

      function viewUn() {
        const body = $('#atb'), L = lessonIdx();
        body.innerHTML = '<div class="bar"><label>Teacher<select id="ut">' + setup.teachers.map((t) => '<option value="' + t.id + '">' + esc(t.name) + (t.subject ? ' (' + esc(t.subject) + ')' : '') + '</option>').join('') + '</select></label></div><p class="muted">Click a period to mark the teacher as not available (red). Click again to clear.</p><div id="ug"></div><p><button type="button" id="us">Save availability</button></p>';
        const draw = () => {
          const tid = Number($('#ut').value), bad = new Set(setup.unavail.filter((u) => u.staff_id === tid).map((u) => u.day + ':' + u.period));
          $('#ug').innerHTML = table(['Day'].concat(L.map((p) => esc(setup.cfg.periods[p].name))), setup.cfg.days.map((d) => '<tr><td><b>' + DN[d] + '</b></td>' + L.map((p) => '<td class="at-un' + (bad.has(d + ':' + p) ? ' x' : '') + '" data-d="' + d + '" data-p="' + p + '">' + (bad.has(d + ':' + p) ? 'Not free' : 'Free') + '</td>').join('') + '</tr>'));
        };
        $('#ut').addEventListener('change', draw);
        $('#ug').addEventListener('click', (e) => { const c = e.target.closest('.at-un'); if (!c) return; c.classList.toggle('x'); c.textContent = c.classList.contains('x') ? 'Not free' : 'Free'; });
        $('#us').addEventListener('click', async () => {
          const slots = $$('#ug .at-un.x').map((c) => ({ day: Number(c.dataset.d), period: Number(c.dataset.p) }));
          try { await api('PUT', '/autottable/unavail', { staff_id: Number($('#ut').value), slots }); await reload(); toast('Saved.'); } catch (e) { toast(e.message); }
        });
        draw();
      }

      async function viewGen() {
        const body = $('#atb'), d = await api('GET', '/autottable/draft'), pubs = await api('GET', '/autottable/publishes');
        const cn = (id) => (setup.classes.find((c) => c.id === id) || {}).name || id;
        let h = '<div class="bar"><label>Variation<input type="number" id="gs" min="1" value="' + (d.draft ? d.draft.seed : 1) + '" style="width:80px"></label><button type="button" id="gg">Generate draft</button>' + (d.draft ? '<button type="button" id="gp">Publish this draft</button><button type="button" class="sec" id="gd">Discard draft</button>' : '') + '</div>';
        if (!d.draft) h += '<p class="muted">No draft yet. Use a different Variation number to get a different arrangement.</p>';
        else {
          const r = d.draft.report;
          h += '<div class="panel"><h2>Result</h2><p>Placed <b>' + r.placed + '</b> of <b>' + r.requested + '</b> periods in ' + r.ms + ' ms.' + (r.unplaced.length ? ' <span class="tag bad">' + r.unplaced.length + ' subject(s) not fully placed</span>' : ' <span class="tag ok">No clashes, everything placed</span>') + '</p>' +
            (r.unplaced.length ? table(['Class', 'Subject', 'Periods missing', 'Why'], r.unplaced.map((u) => '<tr><td>' + esc(cn(u.class_id)) + '</td><td>' + esc(u.subject) + '</td><td>' + u.missing + '</td><td>' + esc(u.reason) + '</td></tr>')) : '') +
            (r.warnings.length ? '<p class="muted">' + r.warnings.length + ' subject(s) have no teacher set up, so they were placed without clash checks.</p>' : '') + '</div>';
          const cls = setup.classes.filter((c) => d.draft.class_ids.includes(c.id)), tch = [...new Map(d.rows.filter((x) => x.staff_id).map((x) => [x.staff_id, x.teacher])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
          h += '<div class="at-two"><div class="panel"><h2>Class view</h2><label>Class<select id="vc">' + cls.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label><div id="vcg"></div></div><div class="panel"><h2>Teacher view</h2><label>Teacher<select id="vt">' + tch.map((t) => '<option value="' + t[0] + '">' + esc(t[1]) + '</option>').join('') + '</select></label><div id="vtg"></div></div></div>';
        }
        h += '<div class="panel"><h2>Published history</h2>' + (pubs.length ? table(['When', 'By', 'Classes', 'Status', ''], pubs.map((p, ix) => '<tr><td>' + esc(p.at) + '</td><td>' + esc(p.published_by || '') + '</td><td>' + p.classes + '</td><td>' + (p.restored ? 'Restored' : ix === 0 ? 'Live' : 'Replaced later') + '</td><td>' + (p.restored ? '' : '<button type="button" class="sec rs" data-id="' + p.id + '">Restore the replaced timetable</button>') + '</td></tr>')) : '<p class="muted">Nothing published yet.</p>') + '</div>';
        body.innerHTML = h;
        const L = lessonIdx();
        const grid = (cells, label) => table(['Day'].concat(L.map((p) => esc(setup.cfg.periods[p].name))), setup.cfg.days.map((dd) => '<tr><td><b>' + DN[dd] + '</b></td>' + L.map((p) => { const c = cells[dd + ':' + p]; return '<td class="at-cell">' + (c ? esc(c[0]) + '<small>' + esc(c[1] || '') + '</small>' : '-') + '</td>'; }).join('') + '</tr>'));
        if (d.draft) {
          const drawC = () => { const id = Number($('#vc').value), m = {}; d.rows.filter((x) => x.class_id === id).forEach((x) => { m[x.day + ':' + x.period] = [x.subject, x.teacher || 'no teacher']; }); $('#vcg').innerHTML = grid(m); };
          const drawT = () => { const id = Number($('#vt').value), m = {}; d.rows.filter((x) => x.staff_id === id).forEach((x) => { m[x.day + ':' + x.period] = [x.subject, cn(x.class_id)]; }); $('#vtg').innerHTML = $('#vt').value ? grid(m) : ''; };
          $('#vc').addEventListener('change', drawC); $('#vt').addEventListener('change', drawT); drawC(); drawT();
          $('#gd').addEventListener('click', async () => { await api('DELETE', '/autottable/draft'); viewGen(); });
          $('#gp').addEventListener('click', () => {
            openModal('<h2>Publish this timetable?</h2><p>This replaces the live timetable of ' + d.draft.class_ids.length + ' class(es). The current one is saved so you can restore it later.</p><p><button type="button" id="pc">Yes, publish</button> <button type="button" class="sec" onclick="document.getElementById(\'modal\').hidden=true">Cancel</button></p>');
            $('#pc').addEventListener('click', async () => { try { await api('POST', '/autottable/publish', { confirm: true }); $('#modal').hidden = true; toast('Published.'); viewGen(); } catch (e) { toast(e.message); } });
          });
        }
        $('#gg').addEventListener('click', async () => { $('#gg').disabled = true; try { await api('POST', '/autottable/generate', { seed: Number($('#gs').value) || 1 }); } catch (e) { toast(e.message); } viewGen(); });
        $$('.rs').forEach((b) => b.addEventListener('click', () => {
          openModal('<h2>Restore the old timetable?</h2><p>The classes in this publish go back to the timetable they had before.</p><p><button type="button" id="rc2">Yes, restore</button> <button type="button" class="sec" onclick="document.getElementById(\'modal\').hidden=true">Cancel</button></p>');
          $('#rc2').addEventListener('click', async () => { try { await api('POST', '/autottable/restore/' + b.dataset.id, { confirm: true }); $('#modal').hidden = true; toast('Restored.'); viewGen(); } catch (e) { toast(e.message); } });
        }));
      }

      const show = async () => { tabs(); if (tab === 'req') viewReq(); else if (tab === 'un') viewUn(); else await viewGen(); };
      $$('.at-tabs button').forEach((b) => b.addEventListener('click', async () => { tab = b.dataset.t; await reload(); show(); }));
      await reload(); show();
    } });
})();

})();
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
  const PS = 'body{font-family:Arial,sans-serif;margin:8mm}h2,h3{margin:2px 0}table{border-collapse:collapse;width:100%}td,th{border:1px solid #333;padding:4px 6px;font-size:12px;text-align:left}.card{border:1px solid #333;border-radius:6px;padding:6px;box-sizing:border-box;font-size:11px}.pg{page-break-after:always}';
  const code39 = (txt) => {
    const P = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw', 'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn', 'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn', 'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww', 'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn', 'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw', 'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' };
    const s = '*' + String(txt).toUpperCase().replace(/[^0-9A-Z-]/g, '') + '*'; let x = 0, out = '';
    for (const ch of s) { const p = P[ch]; for (let i = 0; i < 9; i++) { const w = p[i] === 'w' ? 3 : 1; if (i % 2 === 0) out += '<rect x="' + x + '" y="0" width="' + w + '" height="26" fill="#000"/>'; x += w; } x += 1; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + x + ' 26" width="120" height="26" preserveAspectRatio="none">' + out + '</svg>';
  };
  const win = (title, body) => { const w = window.open('', '_blank'); if (!w) return false; w.document.write('<!doctype html><title>' + title + '</title><style>' + PS + '</style>' + body); w.document.close(); setTimeout(() => w.print(), 400); return true; };
  window.SCHOOL_PLUGINS.push({ id: 'cards_id', label: 'ID cards', roles: 'a', group: 'Academics', feature: 'cards',
    view: async (el, { api, esc, toast, opts, hint, $ }) => {
      const classes = await api('GET', '/classes');
      el.innerHTML = '<h1>ID cards</h1>' + hint('Print ID cards for one class or for all staff, eight to an A4 page.') +
        '<div class="bar"><label>Cards for<select id="ck"><option value="students">Students of a class</option><option value="staff">All staff</option></select></label><label id="ccl">Class<select id="cc">' + opts(classes) + '</select></label><button type="button" id="cp">Print cards</button></div>';
      $('#ck').onchange = () => { $('#ccl').style.display = $('#ck').value === 'staff' ? 'none' : ''; };
      $('#cp').onclick = async () => { try {
        const kind = $('#ck').value, d = await api('GET', '/cards/people?kind=' + kind + (kind === 'students' ? '&class_id=' + $('#cc').value : ''));
        if (!d.rows.length) return toast('Nobody to print.');
        const card = (r) => '<div class="card" style="width:92mm;height:62mm;display:inline-block;vertical-align:top;margin:1mm"><div style="text-align:center;font-weight:bold;font-size:13px;border-bottom:1px solid #333;padding-bottom:2px">' + esc(d.school) + '</div><div style="display:flex;gap:8px;margin-top:4px"><img src="/api/photo/' + d.kind + '/' + r.id + '" width="70" height="86" style="object-fit:cover;border:1px solid #999" onerror="this.style.visibility=\'hidden\'"><div><div style="font-size:14px;font-weight:bold">' + esc(r.name) + '</div><div>' + esc(r.line) + '</div>' + (r.guardian ? '<div>Guardian: ' + esc(r.guardian) + '</div>' : '') + '<div>Mobile: ' + esc(r.mobile || '-') + '</div>' + (r.blood ? '<div>Blood group: ' + esc(r.blood) + '</div>' : '') + '<div>Valid: ' + esc(d.valid) + '</div></div></div><div style="text-align:center;margin-top:4px">' + code39(r.code) + '<div style="font-size:10px">' + esc(r.code) + '</div></div></div>';
        let body = ''; for (let i = 0; i < d.rows.length; i += 8) body += '<div class="pg">' + d.rows.slice(i, i + 8).map(card).join('') + '</div>';
        if (!win('ID cards', body)) toast('Allow pop-ups to print.');
      } catch (e) { toast(e.message || 'Failed'); } };
    } });

  window.SCHOOL_PLUGINS.push({ id: 'cards_sheet', label: 'Exam datesheet', roles: 'a', group: 'Academics', feature: 'cards',
    view: async (el, { api, esc, toast, table, opts, hint, todayIso, $ }) => {
      const [classes, exams] = await Promise.all([api('GET', '/classes'), api('GET', '/exams')]);
      el.innerHTML = '<h1>Exam datesheet</h1>' + hint('For each exam and class, list the papers with date, time and room. Print the datesheet to display on the notice board.') +
        '<div class="bar"><label>Exam<select id="de">' + opts(exams) + '</select></label><label>Class<select id="dc">' + opts(classes, '', 'All classes') + '</select></label><button type="button" id="dprint" class="sec">Print</button></div>' +
        '<div class="panel"><h2>Add a paper</h2><div class="bar"><label>Class<select id="ac">' + opts(classes) + '</select></label><label>Subject<input id="as" maxlength="60"></label><label>Date<input type="date" id="ad" value="' + todayIso() + '"></label><label>Start<input type="time" id="at" value="09:00"></label><label>End<input type="time" id="an" value="12:00"></label><label>Room<input id="ar" maxlength="40"></label><button type="button" id="aadd">Add</button></div></div><div id="dl"></div>';
      let cur = null;
      const draw = async () => { if (!$('#de').value) { $('#dl').innerHTML = '<p class="muted">No exams yet.</p>'; return; }
        cur = await api('GET', '/cards/datesheet?exam_id=' + $('#de').value + ($('#dc').value ? '&class_id=' + $('#dc').value : ''));
        $('#dl').innerHTML = cur.rows.length ? table(['Class', 'Subject', 'Date', 'Start', 'End', 'Room', ''], cur.rows.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + esc(r.subject) + '</td><td>' + esc(r.exam_date) + '</td><td>' + esc(r.start_time) + '</td><td>' + esc(r.end_time) + '</td><td>' + esc(r.room || '-') + '</td><td><button type="button" class="sec rm" data-id="' + r.id + '">Delete</button></td></tr>')) : '<p class="muted">No papers entered.</p>'; };
      $('#de').onchange = draw; $('#dc').onchange = draw;
      $('#aadd').onclick = async () => { try { await api('POST', '/cards/datesheet', { exam_id: +$('#de').value, class_id: +$('#ac').value, subject: $('#as').value, exam_date: $('#ad').value, start_time: $('#at').value, end_time: $('#an').value, room: $('#ar').value }); $('#as').value = ''; toast('Added'); draw(); } catch (e) { toast(e.message || 'Failed'); } };
      $('#dl').addEventListener('click', async (e) => { const b = e.target.closest('.rm'); if (!b) return; try { await api('DELETE', '/cards/datesheet/' + b.dataset.id); draw(); } catch (x) { toast(x.message); } });
      $('#dprint').onclick = () => { if (!cur || !cur.rows.length) return toast('Nothing to print.');
        const body = '<h2 style="text-align:center">' + esc(cur.school) + '</h2><h3 style="text-align:center">Datesheet: ' + esc(cur.exam) + '</h3><table><tr><th>Class</th><th>Subject</th><th>Date</th><th>Time</th><th>Room</th></tr>' + cur.rows.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + esc(r.subject) + '</td><td>' + esc(r.exam_date) + '</td><td>' + esc(r.start_time) + ' - ' + esc(r.end_time) + '</td><td>' + esc(r.room || '') + '</td></tr>').join('') + '</table>';
        if (!win('Datesheet', body)) toast('Allow pop-ups to print.'); };
      draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'cards_admit', label: 'Admit cards and seating', roles: 'a', group: 'Academics', feature: 'cards',
    view: async (el, { api, esc, toast, table, opts, hint, $, $$ }) => {
      const [classes, exams] = await Promise.all([api('GET', '/classes'), api('GET', '/exams')]);
      el.innerHTML = '<h1>Admit cards and seating</h1>' + hint('Print hall tickets for a class from its datesheet, set up exam rooms, and seat students automatically with different classes side by side.') +
        '<div class="bar"><label>Exam<select id="xe">' + opts(exams) + '</select></label></div>' +
        '<div class="panel"><h2>Admit cards</h2><div class="bar"><label>Class<select id="xc">' + opts(classes) + '</select></label><button type="button" id="xp">Print admit cards</button></div></div>' +
        '<div class="panel"><h2>Rooms</h2><div id="rl"></div><div class="bar"><label>Room name<input id="rn" maxlength="40"></label><label>Seats<input type="number" id="rc" value="30" min="1" max="500"></label><button type="button" id="ra">Add room</button></div></div>' +
        '<div class="panel"><h2>Seating plan</h2><div class="bar" id="sc">' + classes.map((c) => '<label><input type="checkbox" value="' + c.id + '"> ' + esc(c.name) + '</label>').join(' ') + '</div><div class="bar"><button type="button" id="sa">Allocate seats</button><button type="button" id="sp" class="sec">Print room sheets</button></div></div>';
      const run = async (f) => { try { await f(); } catch (e) { toast(e.message || 'Failed'); } };
      const rooms = () => run(async () => { const r = await api('GET', '/cards/rooms'); $('#rl').innerHTML = r.length ? table(['Room', 'Seats', ''], r.map((x) => '<tr><td>' + esc(x.name) + '</td><td>' + x.capacity + '</td><td><button type="button" class="sec rx" data-id="' + x.id + '">Delete</button></td></tr>')) : '<p class="muted">No rooms yet.</p>'; });
      $('#rl').addEventListener('click', (e) => { const b = e.target.closest('.rx'); if (b) run(async () => { await api('DELETE', '/cards/rooms/' + b.dataset.id); rooms(); }); });
      $('#ra').onclick = () => run(async () => { await api('POST', '/cards/rooms', { name: $('#rn').value, capacity: +$('#rc').value }); $('#rn').value = ''; rooms(); });
      $('#sa').onclick = () => run(async () => { const ids = $$('#sc input:checked').map((x) => +x.value); const r = await api('POST', '/cards/seating', { exam_id: +$('#xe').value, class_ids: ids }); toast(r.seated + ' students seated'); });
      $('#xp').onclick = () => run(async () => { const d = await api('GET', '/cards/admit?exam_id=' + $('#xe').value + '&class_id=' + $('#xc').value);
        const pap = '<table><tr><th>Subject</th><th>Date</th><th>Time</th><th>Room</th></tr>' + d.papers.map((p) => '<tr><td>' + esc(p.subject) + '</td><td>' + esc(p.exam_date) + '</td><td>' + esc(p.start_time) + '-' + esc(p.end_time) + '</td><td>' + esc(p.room || '') + '</td></tr>').join('') + '</table>';
        const body = d.rows.map((r, i) => '<div class="card" style="margin-bottom:6mm;' + (i % 2 === 1 ? 'page-break-after:always' : '') + '"><h2 style="text-align:center">' + esc(d.school) + '</h2><div style="text-align:center"><b>Admit card: ' + esc(d.exam) + '</b></div><p><b>' + esc(r.name) + '</b> | Class ' + esc(d.class) + ' | Roll ' + r.roll + ' | Admission ' + esc(r.code) + '<br>Hall ticket no: <b>' + esc(r.ticket_no) + '</b>' + (r.room ? ' | Room ' + esc(r.room) + ', bench ' + r.bench + ' seat ' + r.seat : '') + '</p>' + pap + '<p style="margin-top:14mm">Class teacher signature ________ &nbsp; Principal signature ________</p></div>').join('');
        if (!win('Admit cards', body)) toast('Allow pop-ups to print.'); });
      $('#sp').onclick = () => run(async () => { const d = await api('GET', '/cards/seating?exam_id=' + $('#xe').value); if (!d.rows.length) return toast('Allocate seats first.');
        const by = {}; d.rows.forEach((r) => (by[r.room] = by[r.room] || []).push(r));
        const body = Object.keys(by).map((n) => '<div class="pg"><h2>' + esc(d.school) + '</h2><h3>' + esc(d.exam) + ': Room ' + esc(n) + ' (' + by[n].length + ' students)</h3><table><tr><th>Bench</th><th>Seat</th><th>Student</th><th>Class</th><th>Roll</th></tr>' + by[n].map((r) => '<tr><td>' + r.bench + '</td><td>' + r.seat + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + r.roll + '</td></tr>').join('') + '</table></div>').join('');
        if (!win('Room sheets', body)) toast('Allow pop-ups to print.'); });
      rooms();
    } });
})();

})();
;(function(){
(function () {
  const TYPES = { bonafide: 'Bonafide', character: 'Character', transfer: 'Transfer (TC)', feepaid: 'Fee paid', birthdate: 'Birth date', merit: 'Sports / merit' };
  window.SCHOOL_PLUGINS.push({ id: 'certs', label: 'Certificates', roles: 'a', group: 'People', feature: 'certs',
    view: async (el, { api, esc, toast, table, opts, hint, $, dl }) => {
      el.innerHTML = '<h1>Certificates</h1>' + hint('<b>What this is for:</b> issue a bonafide, character, transfer, fee paid, birth date or merit certificate to a student. Each one gets a serial number and is kept in the register. Reprints are marked DUPLICATE.') +
        '<div class="panel"><h2>Issue a certificate</h2><div class="bar"><label>Type<select id="ct">' + Object.keys(TYPES).map((k) => '<option value="' + k + '">' + TYPES[k] + '</option>').join('') + '</select></label><label>Class<select id="cc"></select></label><label>Student<select id="cs"></select></label><label>Remarks<input id="cr" maxlength="200" style="width:200px"></label><button id="ci" type="button">Issue and print</button></div></div>' +
        '<div class="panel"><h2>Wording</h2><div class="bar"><label>Certificate<select id="tt">' + Object.keys(TYPES).map((k) => '<option value="' + k + '">' + TYPES[k] + '</option>').join('') + '</select></label></div><label>Title<input id="tl" maxlength="80" style="width:320px"></label><label>Text<textarea id="tb" rows="5" maxlength="2000" style="width:100%"></textarea></label><p class="muted">Placeholders: {name} {class} {father} {dob} {admno} {year}. Changes affect new certificates only.</p><div class="bar"><button id="ts" type="button">Save wording</button></div></div>' +
        '<div class="panel"><h2>Register</h2><div class="bar"><label>Search<input id="rq" placeholder="name, class or serial" style="width:200px"></label><label>Type<select id="rt"><option value="">All</option>' + Object.keys(TYPES).map((k) => '<option value="' + k + '">' + TYPES[k] + '</option>').join('') + '</select></label><button id="rg" class="sec" type="button">Search</button><button id="rc" class="sec" type="button">Download CSV</button></div><div id="rl"></div></div>';
      let tpl = [];
      const fillStu = async () => { const r = await api('GET', '/students?class_id=' + $('#cc').value); $('#cs').innerHTML = r.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); };
      const showT = () => { const t = tpl.find((x) => x.type === $('#tt').value) || {}; $('#tl').value = t.title || ''; $('#tb').value = t.body || ''; };
      function printCert(d) {
        const w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to print'); return; }
        w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(d.serial_no) + '</title><style>@page{size:A4;margin:20mm}body{font-family:Georgia,serif;margin:0;color:#111}.pg{border:3px double #333;padding:30mm 18mm;min-height:230mm;position:relative}h1{text-align:center;margin:0 0 4mm;font-size:26pt}h2{text-align:center;margin:0 0 14mm;font-size:18pt;text-decoration:underline}.no{display:flex;justify-content:space-between;margin-bottom:14mm}.b{font-size:14pt;line-height:2;text-align:justify}.sg{position:absolute;bottom:25mm;right:18mm;left:18mm;display:flex;justify-content:space-between}.dup{position:absolute;top:80mm;left:0;right:0;text-align:center;font-size:70pt;color:rgba(200,0,0,.18);transform:rotate(-25deg);font-weight:bold}</style></head><body><div class="pg">' + (d.duplicate ? '<div class="dup">DUPLICATE</div>' : '') + '<h1>' + esc(d.school) + '</h1><h2>' + esc(d.title) + '</h2><div class="no"><span>Serial No: <b>' + esc(d.serial_no) + '</b></span><span>Date: ' + esc(d.issued_on) + '</span></div><div class="b">' + esc(d.body) + '</div><div class="sg"><span>Class teacher</span><span>Principal</span></div></div><script>window.onload=function(){window.print()}<\/script></body></html>');
        w.document.close();
      }
      async function draw() {
        const l = await api('GET', '/certs/register?q=' + encodeURIComponent($('#rq').value) + '&type=' + $('#rt').value);
        $('#rl').innerHTML = l.length ? table(['Serial', 'Certificate', 'Student', 'Class', 'Issued', 'By', 'Reprints', 'Remarks', ''], l.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.serial_no) + '</td><td>' + esc(r.title) + '</td><td>' + esc(r.student_name) + '</td><td>' + esc(r.class_name) + '</td><td>' + esc(r.issued_on) + '</td><td>' + esc(r.issued_by) + '</td><td>' + r.prints + '</td><td>' + esc(r.remarks) + '</td><td><button class="sec pr" type="button">Reprint (duplicate)</button></td></tr>')) : '<p class="muted">No certificates found.</p>';
      }
      $('#cc').innerHTML = opts(await api('GET', '/classes')); await fillStu();
      tpl = await api('GET', '/certs/templates'); showT();
      $('#cc').addEventListener('change', fillStu); $('#tt').addEventListener('change', showT);
      $('#ts').addEventListener('click', async () => { await api('PUT', '/certs/templates/' + $('#tt').value, { title: $('#tl').value, body: $('#tb').value }); tpl = await api('GET', '/certs/templates'); toast('Wording saved'); });
      $('#ci').addEventListener('click', async () => { const r = await api('POST', '/certs/issue', { type: $('#ct').value, student_id: $('#cs').value, remarks: $('#cr').value }); toast('Issued ' + r.serial_no); $('#cr').value = ''; printCert(await api('GET', '/certs/register/' + r.id + '/print')); draw(); });
      $('#rg').addEventListener('click', draw); $('#rc').addEventListener('click', () => dl('/certs/register.csv'));
      $('#rl').addEventListener('click', async (e) => { const b = e.target.closest('.pr'); if (!b) return; const id = b.closest('tr').dataset.id; const first = await api('GET', '/certs/register/' + id + '/print?mark=1'); first.duplicate = true; printCert(first); draw(); });
      draw();
    } });
})();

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
      el.innerHTML = '<h1>Fee defaulters</h1>' + hint('<b>What this is for:</b> students with unpaid months, after concessions and late fines, with the guardian mobile for follow-up. Download the list as a CSV file.') + '<div class="panel"><div class="bar"><label>Months due at least<input id="mn" type="number" min="1" max="24" value="2" style="width:70px"></label><button id="go" type="button">Show</button><button id="cv" class="sec" type="button">Download CSV</button></div><div id="dfo"></div></div>';
      async function draw() { const l = await api('GET', '/concessions/defaulters?min=' + $('#mn').value); $('#dfo').innerHTML = l.length ? '<p class="muted">' + l.length + ' student(s), total due ' + money(l.reduce((a, s) => a + s.net, 0)) + '</p>' + table(['Student', 'Class', 'Months', 'Fee', 'Concession', 'Late fine', 'Amount due', 'Guardian', 'Mobile'], l.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td>' + s.months + '</td><td>' + money(s.gross) + '</td><td>- ' + money(s.concession) + '</td><td>+ ' + money(s.fine) + '</td><td><b>' + money(s.net) + '</b></td><td>' + esc(s.guardian) + '</td><td>' + esc(s.mobile) + '</td></tr>')) : '<p class="muted">No defaulters.</p>'; }
      $('#go').addEventListener('click', draw); $('#cv').addEventListener('click', () => dl('/concessions/defaulters.csv?min=' + $('#mn').value)); draw();
    } });
})();

})();
;(function(){
// Counselling notes (admin only) and Homework submissions (teacher review, parent page).
(function () {
  const st = document.createElement('style');
  st.textContent = '.cn_due{color:#a32;font-weight:600}.cn_img{max-width:100%;max-height:360px;border-radius:6px;border:1px solid #d6dce8}.cn_rm{background:#eef2f8;padding:6px 10px;border-radius:8px;margin:6px 0}';
  document.head.appendChild(st);
  const hdr = { 'x-requested-with': 'school-app' };
  const putPhoto = async (url, file) => {
    const r = await fetch('/api' + url, { method: 'PUT', headers: { 'content-type': file.type || 'application/octet-stream', ...hdr }, body: file, credentials: 'same-origin' });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'Photo upload failed'); }
  };
  const SL = { pending: 'Not submitted', submitted: 'Submitted', seen: 'Seen', complete: 'Complete' };

  window.SCHOOL_PLUGINS.push({ id: 'counsel', label: 'Counselling notes', roles: 'a', group: 'People', feature: 'counsel',
    view: async (el, { api, esc, toast, hint, table, openModal, todayIso, $ }) => {
      const meta = await api('GET', '/counsel/meta');
      const catSel = (id, v) => '<select id="' + id + '">' + meta.categories.map((c) => '<option' + (c === v ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>';
      const tbl = (r, withName) => table((withName ? ['Student'] : []).concat(['Session', 'Concern', 'Notes', 'Follow-up', 'Status', '']),
        r.map((n) => '<tr>' + (withName ? '<td><a href="#" class="cn_hist" data-id="' + n.student_id + '" data-n="' + esc(n.student) + '">' + esc(n.student) + '</a><br><span class="muted">' + esc(n.class) + '</span></td>' : '') + '<td>' + esc(n.day) + '</td><td>' + esc(n.category) + '</td><td>' + esc(n.notes) + '</td><td' + (n.due ? ' class="cn_due"' : '') + '>' + esc(n.follow_up || '-') + (n.due ? ' (due)' : '') + '</td><td>' + esc(n.status) + '</td><td><button type="button" class="sec cn_ed" data-id="' + n.id + '">Edit</button></td></tr>'));
      const form = (n, sname) => '<h2>' + (n.id ? 'Edit note' : 'New note') + ' - ' + esc(sname) + '</h2><div class="bar"><label>Session date<input id="cn_day" type="date" value="' + esc(n.day || todayIso()) + '"></label><label>Concern' + catSel('cn_cat', n.category) + '</label><label>Follow-up date<input id="cn_fu" type="date" value="' + esc(n.follow_up || '') + '"></label><label>Status<select id="cn_stt"><option value="open"' + (n.status !== 'closed' ? ' selected' : '') + '>Open</option><option value="closed"' + (n.status === 'closed' ? ' selected' : '') + '>Closed</option></select></label></div><label>Notes<textarea id="cn_nt" rows="6" maxlength="4000">' + esc(n.notes || '') + '</textarea></label><div class="bar"><button type="button" id="cn_save">Save</button>' + (n.id ? '<button type="button" class="sec" id="cn_del">Delete</button>' : '') + '</div>';
      let cache = [];
      const openForm = (n, sid, sname, after) => {
        openModal(form(n, sname));
        document.getElementById('cn_save').onclick = async () => {
          const body = { student_id: sid, day: $('#cn_day').value, category: $('#cn_cat').value, follow_up: $('#cn_fu').value || null, status: $('#cn_stt').value, notes: $('#cn_nt').value };
          try { if (n.id) await api('PUT', '/counsel/notes/' + n.id, body); else await api('POST', '/counsel/notes', body); document.getElementById('modal').hidden = true; toast('Saved.'); after(); } catch (e) { /* toast shown */ }
        };
        const d = document.getElementById('cn_del');
        if (d) d.onclick = async () => { if (!confirm('Delete this note permanently?')) return; try { await api('DELETE', '/counsel/notes/' + n.id); document.getElementById('modal').hidden = true; after(); } catch (e) { /* toast */ } };
      };
      const wire = (after) => {
        el.querySelectorAll('.cn_ed').forEach((b) => { b.onclick = () => { const n = cache.find((x) => String(x.id) === b.dataset.id); if (n) openForm(n, n.student_id, n.student, after); }; });
        el.querySelectorAll('.cn_hist').forEach((a) => { a.onclick = (ev) => { ev.preventDefault(); history_(a.dataset.id, a.dataset.n); }; });
      };
      const history_ = async (id, name) => {
        cache = await api('GET', '/counsel/notes?student_id=' + id);
        el.innerHTML = '<h1>Counselling history - ' + esc(name) + '</h1>' + hint('All confidential sessions for this student, newest first.') + '<div class="bar"><button type="button" class="sec" id="cn_back">Back</button><button type="button" id="cn_add">New note</button></div>' + (cache.length ? tbl(cache, false) : '<p class="muted">No notes yet.</p>');
        document.getElementById('cn_back').onclick = main; document.getElementById('cn_add').onclick = () => openForm({}, id, name, () => history_(id, name)); wire(() => history_(id, name));
      };
      const main = async () => {
        const [due, all] = await Promise.all([api('GET', '/counsel/due'), api('GET', '/counsel/notes?status=open')]);
        cache = due.concat(all.filter((a) => !due.some((d) => d.id === a.id)));
        el.innerHTML = '<h1>Counselling notes</h1>' + hint('Confidential counselling sessions. Only the school admin can see this page; teachers and parents cannot. Every change is recorded in the audit log.') +
          '<div class="panel"><h2>New note</h2><div class="bar"><label>Find student<input id="cn_q" maxlength="40" placeholder="Type a name"></label><button type="button" id="cn_find">Search</button></div><div id="cn_res"></div></div>' +
          '<div class="panel"><h2>Follow-ups due in 7 days</h2>' + (due.length ? tbl(due, true) : '<p class="muted">None.</p>') + '</div>' +
          '<div class="panel"><h2>All open cases</h2>' + (all.length ? tbl(all, true) : '<p class="muted">No open cases.</p>') + '</div>';
        document.getElementById('cn_find').onclick = async () => {
          const r = await api('GET', '/counsel/students?q=' + encodeURIComponent($('#cn_q').value));
          $('#cn_res').innerHTML = r.length ? table(['Student', 'Class', ''], r.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.class) + '</td><td><button type="button" class="sec cn_new" data-id="' + s.id + '" data-n="' + esc(s.name) + '">New note</button> <button type="button" class="sec cn_h" data-id="' + s.id + '" data-n="' + esc(s.name) + '">History</button></td></tr>')) : '<p class="muted">No student found.</p>';
          el.querySelectorAll('.cn_new').forEach((b) => { b.onclick = () => openForm({}, b.dataset.id, b.dataset.n, main); });
          el.querySelectorAll('.cn_h').forEach((b) => { b.onclick = () => history_(b.dataset.id, b.dataset.n); });
        };
        wire(main);
      };
      await main();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'hwsub', label: 'Homework submissions', roles: 'at', group: 'Academics', feature: 'homework',
    view: async (el, { api, esc, toast, hint, table, openModal, $ }) => {
      const list = async () => {
        const r = await api('GET', '/hwsub/homework');
        el.innerHTML = '<h1>Homework submissions</h1>' + hint('Homework you can review. Open an item to see which children have sent their answer, check the notebook photo and mark it seen or complete with a remark the parent can read.') +
          (r.length ? table(['Class', 'Subject', 'Task', 'Due', 'Submitted', 'To review', ''], r.map((w) => '<tr><td>' + esc(w.class) + '</td><td>' + esc(w.subject) + '</td><td>' + esc(w.task) + '</td><td>' + esc(w.due) + '</td><td>' + w.submitted + ' / ' + w.pupils + '</td><td>' + w.to_review + '</td><td><button type="button" class="sec hs_open" data-id="' + w.id + '">Open</button></td></tr>')) : '<p class="muted">No homework yet.</p>');
        el.querySelectorAll('.hs_open').forEach((b) => { b.onclick = () => open(b.dataset.id); });
      };
      const open = async (id) => {
        const r = await api('GET', '/hwsub/homework/' + id), w = r.homework;
        el.innerHTML = '<h1>' + esc(w.subject) + ' - class ' + esc(w.class) + '</h1>' + hint(esc(w.task) + ' (due ' + esc(w.due) + ')') + '<div class="bar"><button type="button" class="sec" id="hs_back">Back</button></div>' +
          table(['Roll', 'Child', 'Status', 'Answer', 'Remark', ''], r.rows.map((x) => '<tr><td>' + esc(x.roll) + '</td><td>' + esc(x.name) + '</td><td>' + esc(SL[x.status]) + (x.at ? '<br><span class="muted">' + esc(x.at) + '</span>' : '') + '</td><td>' + esc(x.answer || '') + (x.has_photo ? ' (photo)' : '') + '</td><td>' + esc(x.remark || '') + '</td><td>' + (x.sub_id ? '<button type="button" class="sec hs_rv" data-i="' + x.sub_id + '">Review</button>' : '') + '</td></tr>'));
        document.getElementById('hs_back').onclick = list;
        el.querySelectorAll('.hs_rv').forEach((b) => { b.onclick = () => {
          const x = r.rows.find((y) => String(y.sub_id) === b.dataset.i);
          openModal('<h2>' + esc(x.name) + '</h2><p>' + esc(x.answer) + '</p>' + (x.has_photo ? '<img class="cn_img" alt="Notebook photo" src="/api/hwsub/photo/' + x.sub_id + '">' : '<p class="muted">No photo.</p>') + '<label>Remark for the parent<input id="hs_rk" maxlength="300" value="' + esc(x.remark || '') + '"></label><div class="bar"><button type="button" id="hs_seen" class="sec">Mark seen</button><button type="button" id="hs_done">Mark complete</button></div>');
          const go = (s) => async () => { try { await api('PUT', '/hwsub/sub/' + x.sub_id, { status: s, remark: $('#hs_rk').value }); document.getElementById('modal').hidden = true; toast('Saved.'); open(id); } catch (e) { /* toast */ } };
          document.getElementById('hs_seen').onclick = go('seen'); document.getElementById('hs_done').onclick = go('complete');
        }; });
      };
      await list();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'phwsub', label: 'Submit homework', roles: 'p', group: 'My child', feature: 'homework',
    view: async (el, { api, esc, toast, hint, table, me }) => {
      if (!me.child_id) { el.innerHTML = '<p class="muted">No child is linked to this login. Please ask the school office.</p>'; return; }
      const k = me.child_id, draw = async () => {
        const r = await api('GET', '/parent/hwsub/' + k);
        el.innerHTML = '<h1>Submit homework</h1>' + hint('Type a short answer and, if you like, add a photo of the notebook page (JPG, PNG or WebP, up to 300 KB). You can send again until the teacher marks it complete.') +
          (r.length ? r.map((w) => '<div class="panel"><h2>' + esc(w.subject) + ' - due ' + esc(String(w.due).slice(0, 10)) + '</h2><p>' + esc(w.task) + '</p><p><b>' + esc(SL[w.status]) + '</b>' + (w.at ? ' <span class="muted">' + esc(w.at) + '</span>' : '') + '</p>' +
            (w.remark ? '<div class="cn_rm">Teacher: ' + esc(w.remark) + '</div>' : '') + (w.has_photo ? '<img class="cn_img" alt="Notebook photo" src="/api/parent/hwsub/' + k + '/' + w.id + '/photo?t=' + Date.now() + '">' : '') +
            (w.status === 'complete' ? '' : '<label>Answer<textarea id="cn_a' + w.id + '" rows="3" maxlength="1000">' + esc(w.answer || '') + '</textarea></label><div class="bar"><input type="file" id="cn_f' + w.id + '" accept="image/jpeg,image/png,image/webp"><button type="button" class="cn_send" data-id="' + w.id + '">Send</button></div>') + '</div>').join('') : '<p class="muted">No homework.</p>');
        el.querySelectorAll('.cn_send').forEach((b) => { b.onclick = async () => {
          const id = b.dataset.id, a = document.getElementById('cn_a' + id).value.trim(), f = document.getElementById('cn_f' + id).files[0];
          if (!a) return toast('Write a short answer.');
          if (f && f.size > 300 * 1024) return toast('Photo is too large. Maximum 300 KB.');
          b.disabled = true;
          try { await api('POST', '/parent/hwsub/' + k + '/' + id, { answer: a }); if (f) await putPhoto('/parent/hwsub/' + k + '/' + id + '/photo', f); toast('Sent to the teacher.'); draw(); } catch (e) { if (e && e.message) toast(e.message); b.disabled = false; }
        }; });
      };
      await draw();
    } });
})();

})();
;(function(){
// Data export: CSV downloads, full backup and data health report (admin).
window.SCHOOL_PLUGINS.push({ id: 'dataexport', label: 'Data export', roles: 'a', group: 'Set up', feature: 'dataexport',
  view: async (el, { api, esc, table, hint, dl }) => {
    const info = await api('GET', '/dataexport/datasets');
    const first = info.datasets[0];
    el.innerHTML = '<h1>Data export</h1>' + hint('Download your school\'s records as a spreadsheet (CSV), take a full backup of everything in one file, or check the data for gaps. Passwords and photo or document files are never included.') +
      '<div class="panel"><h2>Download a spreadsheet</h2><div class="bar"><label>Data<select id="dxd">' + info.datasets.map((d) => '<option value="' + esc(d.key) + '">' + esc(d.label) + '</option>').join('') + '</select></label><label id="dxfl" hidden></label></div><div id="dxc" class="bar" style="flex-wrap:wrap"></div><div class="bar"><button type="button" id="dxgo">Download CSV</button></div></div>' +
      '<div class="panel"><h2>Full backup</h2><p class="muted">One JSON file with all of this school\'s main tables (students, staff, fees, marks, attendance and more).</p><div class="bar"><button type="button" id="dxbk">Download full backup</button></div></div>' +
      '<div class="panel"><h2>Data health</h2><div id="dxh"><p class="muted">Checking...</p></div></div>' +
      '<div class="panel"><h2>Recent downloads</h2><div id="dxl"></div></div>';
    const $ = (s) => el.querySelector(s);
    const draw = () => {
      const d = info.datasets.find((x) => x.key === $('#dxd').value) || first;
      $('#dxc').innerHTML = d.columns.map((c) => '<label style="flex-direction:row;align-items:center;gap:4px"><input type="checkbox" class="dxcol" value="' + esc(c.key) + '" checked> ' + esc(c.label) + '</label>').join('');
      const fl = $('#dxfl'); fl.hidden = !d.filter;
      fl.innerHTML = d.filter === 'month' ? 'Month (blank = all)<input id="dxf" type="month">' : d.filter === 'exam' ? 'Exam<select id="dxf"><option value="">All exams</option>' + info.exams.map((e) => '<option value="' + e.id + '">' + esc(e.name) + '</option>').join('') + '</select>' : '';
    };
    $('#dxd').addEventListener('change', draw); draw();
    $('#dxgo').addEventListener('click', () => {
      const cols = [...el.querySelectorAll('.dxcol:checked')].map((c) => c.value);
      if (!cols.length) return alert('Choose at least one column.');
      const f = $('#dxfl').hidden ? '' : ($('#dxf').value || '');
      dl('/dataexport/csv?dataset=' + encodeURIComponent($('#dxd').value) + '&cols=' + encodeURIComponent(cols.join(',')) + (f ? '&filter=' + encodeURIComponent(f) : ''));
      setTimeout(loadLog, 1500);
    });
    $('#dxbk').addEventListener('click', () => { dl('/dataexport/backup'); setTimeout(loadLog, 2500); });
    const loadLog = async () => { const l = await api('GET', '/dataexport/log'); $('#dxl').innerHTML = l.length ? table(['When', 'By', 'What', 'Detail', 'Rows'], l.map((r) => '<tr><td>' + esc(r.at) + '</td><td>' + esc(r.by || '-') + '</td><td>' + esc(r.what) + '</td><td>' + esc(r.detail || '') + '</td><td>' + r.rows_out + '</td></tr>')) : '<p class="muted">Nothing downloaded yet.</p>'; };
    const sect = (title, rows, heads, cell) => '<h3>' + esc(title) + ' (' + rows.length + (rows.length >= 200 ? '+' : '') + ')</h3>' + (rows.length ? table(heads, rows.map((r) => '<tr>' + cell(r).map((x) => '<td>' + esc(x == null ? '' : x) + '</td>').join('') + '</tr>')) : '<p class="muted">None. All good.</p>');
    const h = await api('GET', '/dataexport/health');
    $('#dxh').innerHTML = sect('Students with no class', h.students_no_class, ['Admission no', 'Name'], (r) => [r.code, r.name]) +
      sect('Students with no guardian mobile', h.students_no_mobile, ['Admission no', 'Name', 'Class'], (r) => [r.code, r.name, r.class]) +
      sect('Duplicate admission numbers', h.duplicate_admission_numbers, ['Admission no', 'Times', 'Students'], (r) => [r.code, r.times, r.students]) +
      sect('Classes with no class teacher', h.classes_no_teacher, ['Class', 'Students'], (r) => [r.name, r.students]) +
      '<h3>Rows per table</h3>' + table(['Table', 'Rows'], h.tables.filter((t) => t.rows).map((t) => '<tr><td>' + esc(t.table) + '</td><td>' + t.rows + '</td></tr>'));
    loadLog();
  } });

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.dg_tiles{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.dg_tile{border:1px solid #d0d7de;border-radius:6px;padding:8px 14px;min-width:150px;background:#fff;text-decoration:none;color:inherit;display:block}.dg_tile b{display:block;font-size:22px}.dg_tile small{color:#666}a.dg_tile:hover{background:#f3f7ff}';
  document.head.appendChild(st);

  window.SCHOOL_PLUGINS.push({ id: 'digest', label: "Principal's digest", roles: 'a', group: 'Home', feature: 'digest',
    view: async (el, { api, esc, toast, table, hint, openModal, money, todayIso, $ }) => {
      const iso = typeof todayIso === 'function' ? todayIso() : new Date().toISOString().slice(0, 10);
      el.innerHTML = '<h1>Principal\'s digest</h1>' + hint('One page with the day\'s numbers: attendance, staff, fees, requests, events and alerts. Click any number to open its screen.') +
        '<div class="panel"><div class="bar"><label>Date<input type="date" id="dg_date" value="' + esc(iso) + '"></label><button type="button" id="dg_go">Show</button><button type="button" class="sec" id="dg_print">Print A4 view</button></div></div><div id="dg_body"></div>';
      let last = null;
      const tile = (t, m) => {
        const n = m ? money(t.n) : String(t.n);
        return '<a class="dg_tile" href="#' + esc(t.route) + '"><b>' + esc(n) + '</b>' + esc(t.label) + (t.sub ? '<br><small>' + esc(t.sub) + '</small>' : '') + '</a>';
      };
      const build = (d, forPrint) => {
        let h = '';
        d.sections.forEach((s) => {
          h += '<div class="panel"><h2>' + esc(s.title) + '</h2><div class="dg_tiles">' + s.tiles.map((t) => forPrint ? '<div class="dg_tile"><b>' + esc(s.money ? money(t.n) : t.n) + '</b>' + esc(t.label) + (t.sub ? '<br><small>' + esc(t.sub) + '</small>' : '') + '</div>' : tile(t, s.money)).join('') + '</div>';
          if (s.classes) h += table(['Class', 'Students', 'Present', 'Absent', 'Attendance'], s.classes.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + c.total + '</td><td>' + c.present + '</td><td>' + c.absent + '</td><td>' + (c.taken ? c.pct + '%' : '<span class="tag bad">Register not taken</span>') + '</td></tr>'));
          if (s.events && s.events.length) h += table(['Date', 'What', 'Type'], s.events.map((e) => '<tr><td>' + esc(e.start_day) + (e.end_day && e.end_day !== e.start_day ? ' to ' + esc(e.end_day) : '') + '</td><td>' + esc(e.title) + '</td><td>' + esc(e.kind) + '</td></tr>'));
          if (s.students && s.students.length) h += '<p>Students: ' + s.students.map(esc).join(', ') + '</p>';
          if (s.staff && s.staff.length) h += '<p>Staff: ' + s.staff.map(esc).join(', ') + '</p>';
          h += '</div>';
        });
        return h || '<p class="muted">Nothing to show for this date.</p>';
      };
      const load = async () => {
        const dt = $('#dg_date').value || iso;
        try { last = await api('GET', '/digest?date=' + encodeURIComponent(dt)); $('#dg_body').innerHTML = '<h2>' + esc(last.date) + '</h2>' + build(last, false); } catch (e) { toast(e.message || 'Failed'); }
      };
      $('#dg_go').onclick = load;
      $('#dg_date').onchange = load;
      $('#dg_print').onclick = async () => {
        if (!last) await load();
        if (!last) return;
        const css = '@page{size:A4;margin:12mm}body{font:12px Arial,sans-serif;color:#000}h1{font-size:18px}h2{font-size:14px;margin:10px 0 4px}.dg_tiles{display:flex;flex-wrap:wrap;gap:6px}.dg_tile{border:1px solid #999;padding:4px 8px;min-width:120px}.dg_tile b{display:block;font-size:16px}table{border-collapse:collapse;width:100%;margin:4px 0}td,th{border:1px solid #999;padding:2px 5px;text-align:left}.panel{break-inside:avoid}.hint{display:none}';
        const body = '<h1>Principal\'s digest - ' + esc(last.date) + '</h1>' + build(last, true);
        let w = null;
        try { w = window.open('', '_blank'); } catch (e) { w = null; }
        if (w && w.document) {
          w.document.open(); w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Principal\'s digest</title><style>' + css + '</style></head><body>' + body + '</body></html>'); w.document.close();
          w.focus(); setTimeout(() => { try { w.print(); } catch (e) { /* user prints manually */ } }, 300);
        } else openModal('<style>' + css + '</style>' + body + '<p><button type="button" id="dg_mprint">Print</button></p>'), ($('#dg_mprint').onclick = () => window.print());
      };
      load();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.dc-exp{color:#b45309;font-weight:600}.dc-late{color:#b91c1c;font-weight:600}.dc-ok{color:#15803d}.dc-no{color:#b91c1c}';
  document.head.appendChild(st);
  const MAXB = 600 * 1024;
  async function fetchBlob(url) { const r = await fetch('/api' + url, { credentials: 'same-origin', headers: { 'x-requested-with': 'school-app' } }); if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'Download failed.'); } return r.blob(); }
  async function download(url, name) { const b = await fetchBlob(url), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  async function upload(pid, ent, id, tid, file, exp, toast) {
    if (file.size > MAXB) { toast('File is too large. Maximum 600 KB.'); return false; }
    const blob = new Blob([await file.arrayBuffer()], { type: file.type || 'application/octet-stream' });
    const r = await fetch('/api/documents/person/' + ent + '/' + id + '/' + tid + '?filename=' + encodeURIComponent(file.name) + (exp ? '&expires_on=' + exp : ''), { method: 'PUT', headers: { 'content-type': file.type || 'application/octet-stream', 'x-requested-with': 'school-app' }, body: blob, credentials: 'same-origin' });
    if (!r.ok) { const j = await r.json().catch(() => ({})); toast(j.error || 'Document not saved.'); return false; }
    return true;
  }
  window.SCHOOL_PLUGINS.push({ id: 'documents', label: 'Documents', roles: 'at', group: 'People', feature: 'documents',
    view: async (el, { api, esc, toast, table, opts, hint, openModal, me, $ }) => {
      const isAdmin = !me || me.role === 'admin';
      el.innerHTML = '<h1>Documents</h1>' + hint('Keep scanned documents (birth certificate, Aadhaar copy, transfer certificate, certificates) for each student and staff member. PDF, JPG, PNG or WebP, up to 600 KB each.' + (isAdmin ? '' : ' You can view documents of your own class students.')) +
        '<div class="bar"><label>Show<select id="dk"><option value="student">Students</option>' + (isAdmin ? '<option value="staff">Staff</option>' : '') + '</select></label><label id="dcw">Class<select id="dc"></select></label>' +
        (isAdmin ? '<button type="button" class="sec" id="dtypes">Document types</button><button type="button" class="sec" id="dmiss">Missing documents</button><button type="button" class="sec" id="dexp">Expiring soon</button>' : '') + '</div><div id="dl"></div>';
      const classes = await api('GET', '/classes'); $('#dc').innerHTML = opts(classes, '', 'All classes');
      const draw = async () => {
        const k = $('#dk').value; $('#dcw').style.display = k === 'student' ? '' : 'none';
        const r = await api('GET', '/documents/people/' + k + ($('#dc').value && k === 'student' ? '?class_id=' + $('#dc').value : ''));
        $('#dl').innerHTML = r.people.length ? table(['Name', k === 'student' ? 'Class' : 'Role', 'Required documents held', ''], r.people.map((p) => '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.detail) + '</td><td class="' + (p.have >= r.required ? 'dc-ok' : 'dc-no') + '">' + p.have + ' of ' + r.required + '</td><td><button type="button" class="sec dop" data-id="' + p.id + '" data-n="' + esc(p.name) + '">Open</button></td></tr>')) : '<p class="muted">Nobody to show.</p>';
      };
      const person = async (ent, id, name) => {
        const d = await api('GET', '/documents/person/' + ent + '/' + id), by = new Map(d.docs.map((x) => [x.doc_type_id, x]));
        const body = () => '<h2>' + esc(name) + '</h2>' + (d.types.length ? table(['Document', 'File', 'Expires', ''], d.types.map((t) => { const x = by.get(t.id); return '<tr><td>' + esc(t.name) + (t.required ? ' *' : '') + '</td><td>' + (x ? esc(x.filename) + ' (' + Math.ceil(x.size / 1024) + ' KB)' : '<span class="dc-no">Missing</span>') + '</td><td>' + (x && x.expires_on ? esc(x.expires_on) : '-') + '</td><td>' + (x ? '<button type="button" class="sec dget" data-id="' + x.id + '" data-f="' + esc(x.filename) + '">Download</button>' : '') + (isAdmin ? ' <label class="sec" style="cursor:pointer;display:inline-block">' + (x ? 'Replace' : 'Upload') + '<input type="file" class="dup" hidden accept="application/pdf,image/jpeg,image/png,image/webp" data-t="' + t.id + '" data-x="' + (t.has_expiry ? 1 : 0) + '"></label>' + (x ? ' <button type="button" class="sec ddel" data-id="' + x.id + '">Delete</button>' : '') : '') + '</td></tr>'; })) + '<p class="muted">* required</p>' : '<p class="muted">No document types yet.</p>');
        openModal(body());
        const root = document.getElementById('modal-body') || document;
        root.onclick = async (e) => {
          const g = e.target.closest('.dget'), x = e.target.closest('.ddel');
          if (g) { try { await download('/documents/file/' + g.dataset.id, g.dataset.f); } catch (er) { toast(er.message); } }
          if (x && confirm('Delete this document?')) { await api('DELETE', '/documents/file/' + x.dataset.id); toast('Deleted.'); person(ent, id, name); draw(); }
        };
        root.onchange = async (e) => {
          const f = e.target.closest('.dup'); if (!f || !f.files[0]) return;
          let exp = ''; if (f.dataset.x === '1') { exp = prompt('Expiry date (YYYY-MM-DD), or leave blank:') || ''; if (exp && !/^\d{4}-\d{2}-\d{2}$/.test(exp)) { toast('Date must look like 2027-03-31.'); return; } }
          if (await upload(null, ent, id, f.dataset.t, f.files[0], exp, toast)) { toast('Document saved.'); person(ent, id, name); draw(); }
        };
      };
      $('#dl').addEventListener('click', (e) => { const b = e.target.closest('.dop'); if (b) person($('#dk').value, b.dataset.id, b.dataset.n); });
      $('#dk').addEventListener('change', draw); $('#dc').addEventListener('change', draw);
      if (isAdmin) {
        $('#dmiss').addEventListener('click', async () => {
          const k = $('#dk').value, rows = await api('GET', '/documents/missing?entity=' + k);
          openModal('<h2>Missing documents (' + (k === 'student' ? 'students' : 'staff') + ')</h2><div class="bar"><button type="button" id="dcsv">Download CSV</button></div>' + (rows.length ? table(['Name', 'Class or role', 'Missing'], rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.detail) + '</td><td>' + esc(r.missing.join(', ')) + '</td></tr>')) : '<p class="muted">Nothing is missing.</p>'));
          document.getElementById('dcsv').addEventListener('click', () => download('/documents/missing.csv?entity=' + k, 'missing-documents.csv').catch((er) => toast(er.message)));
        });
        $('#dexp').addEventListener('click', async () => {
          const rows = await api('GET', '/documents/expiring?days=60');
          openModal('<h2>Expiring within 60 days</h2>' + (rows.length ? table(['Person', 'Document', 'Expires', 'Days left'], rows.map((r) => '<tr><td>' + esc(r.person) + ' (' + esc(r.entity) + ')</td><td>' + esc(r.type) + '</td><td>' + esc(r.expires_on) + '</td><td class="' + (r.days_left < 0 ? 'dc-late' : 'dc-exp') + '">' + (r.days_left < 0 ? 'Expired' : r.days_left) + '</td></tr>')) : '<p class="muted">No documents are expiring soon.</p>'));
        });
        $('#dtypes').addEventListener('click', async () => {
          const show = async () => {
            const ts = await api('GET', '/documents/types');
            openModal('<h2>Document types</h2>' + table(['For', 'Name', 'Required', 'Has expiry', ''], ts.map((t) => '<tr><td>' + esc(t.applies) + '</td><td>' + esc(t.name) + '</td><td>' + (t.required ? 'Yes' : 'No') + '</td><td>' + (t.has_expiry ? 'Yes' : 'No') + '</td><td><button type="button" class="sec dtd" data-id="' + t.id + '">Remove</button></td></tr>')) +
              '<div class="bar"><label>For<select id="tn1"><option value="student">Student</option><option value="staff">Staff</option></select></label><label>Name<input id="tn2" maxlength="60"></label><label><input type="checkbox" id="tn3" checked> Required</label><label><input type="checkbox" id="tn4"> Has expiry</label><button type="button" id="tnadd">Add type</button></div>');
            document.getElementById('tnadd').addEventListener('click', async () => { try { await api('POST', '/documents/types', { applies: $('#tn1').value, name: $('#tn2').value, required: $('#tn3').checked, has_expiry: $('#tn4').checked }); show(); } catch (er) { toast(er.message); } });
            document.querySelectorAll('.dtd').forEach((b) => b.addEventListener('click', async () => { if (confirm('Remove this type and all documents of this type?')) { await api('DELETE', '/documents/types/' + b.dataset.id); show(); draw(); } }));
          };
          show();
        });
      }
      draw();
    } });
})();

})();
;(function(){
(function () {
  const PL = { none: ['', ''], upcoming: ['Promise pending', ''], today: ['Promised today', 'warn'], broken: ['Promise broken', 'bad'] };
  window.SCHOOL_PLUGINS.push({ id: 'duesfollow', label: 'Fee follow-up', roles: 'a', group: 'Money and reports', feature: 'duesfollow',
    view: async (el, { api, esc, toast, table, hint, openModal, money, $, dl }) => {
      const run = (fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || 'Failed'); } };
      const close = () => { document.getElementById('modal').hidden = true; };
      const m = (v) => (money ? money(v) : String(v));
      let rows = [];
      el.innerHTML = '<h1>Fee follow-up</h1>' + hint('<b>What this is for:</b> see every student with unpaid fees, note each call, visit or message, and record the date a parent promised to pay. Promises that pass without payment show as broken.') +
        '<div id="df_tiles" class="bar"></div><div class="panel"><div class="bar"><label>Class<select id="df_cls"><option value="">All classes</option></select></label><label><input type="checkbox" id="df_brk"> Promise broken only</label><button type="button" id="df_csv">Download CSV</button></div><div id="df_list"></div></div>';
      let loaded = false;
      const qs = () => { const p = []; if ($('#df_cls').value) p.push('class_id=' + encodeURIComponent($('#df_cls').value)); if ($('#df_brk').checked) p.push('broken=1'); return p.length ? '?' + p.join('&') : ''; };
      async function load() {
        const d = await api('GET', '/duesfollow/students' + qs());
        if (!loaded) { $('#df_cls').innerHTML += d.classes.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join(''); loaded = true; }
        rows = d.rows;
        const t = d.tiles;
        $('#df_tiles').innerHTML = [['Students with dues', t.with_dues], ['Total outstanding', m(t.total_due)], ['Promised for today', t.due_today], ['Promise broken', t.broken]].map((x) => '<div class="panel" style="min-width:140px"><div class="muted">' + x[0] + '</div><h2 style="margin:4px 0">' + esc(String(x[1])) + '</h2></div>').join('');
        $('#df_list').innerHTML = rows.length ? table(['Student', 'Class', 'Guardian', 'Months due', 'Amount due', 'Contacts', 'Last contact', 'Promise', ''], rows.map((r) => '<tr><td>' + esc(r.name) + '<br><span class="muted">' + esc(r.code || '') + '</span></td><td>' + esc(r.class) + '</td><td>' + esc(r.guardian || '') + '<br><span class="muted">' + esc(r.mobile || '') + '</span></td><td>' + r.months + '</td><td>' + m(r.amount) + '</td><td>' + r.contacts + '</td><td>' + esc(r.last_contact || '') + '</td><td>' + (r.promised_on ? esc(r.promised_on) + ' <span class="tag ' + PL[r.promise][1] + '">' + PL[r.promise][0] + '</span>' : '') + '</td><td><button type="button" class="df_open" data-id="' + r.id + '">Follow-up log</button></td></tr>')) : '<p class="muted">No students match.</p>';
      }
      async function log(id) {
        const r = rows.find((x) => x.id === id) || {};
        const cs = await api('GET', '/duesfollow/calls/' + id);
        openModal('<h3>Follow-up: ' + esc(r.name || '') + '</h3><p>Due: <b>' + m(r.amount || 0) + '</b> for ' + (r.months || 0) + ' month(s)</p>' +
          '<div class="bar"><label>Date<input type="date" id="df_d"></label><label>Mode<select id="df_m"><option value="call">Call</option><option value="visit">Visit</option><option value="message">Message</option></select></label><label>Outcome<input id="df_o" maxlength="120"></label><label>Promised date<input type="date" id="df_p"></label><label>Note<input id="df_n" maxlength="300"></label></div>' +
          '<p><button type="button" id="df_add">Add entry</button> <button type="button" id="df_x">Close</button></p>' +
          (cs.length ? table(['Date', 'Mode', 'Outcome', 'Promised', 'Note', ''], cs.map((c) => '<tr><td>' + esc(c.called_on) + '</td><td>' + esc(c.mode) + '</td><td>' + esc(c.outcome || '') + '</td><td>' + esc(c.promised_on || '') + '</td><td>' + esc(c.note || '') + '</td><td><button type="button" class="df_del" data-id="' + c.id + '">Delete</button></td></tr>')) : '<p class="muted">No follow-up recorded yet.</p>'));
        $('#df_x').onclick = close;
        $('#df_add').onclick = run(async () => { await api('POST', '/duesfollow/calls', { student_id: id, called_on: $('#df_d').value, mode: $('#df_m').value, outcome: $('#df_o').value, promised_on: $('#df_p').value, note: $('#df_n').value }); toast('Saved'); await load(); await log(id); });
        document.querySelectorAll('.df_del').forEach((b) => { b.onclick = run(async () => { if (!confirm('Delete this entry?')) return; await api('DELETE', '/duesfollow/calls/' + b.dataset.id); await load(); await log(id); }); });
      }
      $('#df_cls').onchange = run(load);
      $('#df_brk').onchange = run(load);
      $('#df_csv').onclick = () => dl('/duesfollow/students.csv' + qs());
      el.onclick = run(async (e) => { const o = e.target.closest('.df_open'); if (o) await log(Number(o.dataset.id)); });
      await load();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.eq-od{color:#b91c1c;font-weight:600}.eq-f{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.eq-f>div{background:#f1f5f9;border-radius:6px;padding:6px 12px;min-width:90px;text-align:center}.eq-f b{display:block;font-size:20px}';
  document.head.appendChild(st);
  const LBL = { new: 'New', contacted: 'Contacted', visit: 'Visit scheduled', applied: 'Applied', admitted: 'Admitted', lost: 'Lost' };
  window.SCHOOL_PLUGINS.push({ id: 'enquiry', label: 'Enquiries', roles: 'a', group: 'People', feature: 'enquiry',
    view: async (el, { api, esc, toast, table, hint, openModal, $, $$ }) => {
      const meta = await api('GET', '/enquiry/meta'), classes = await api('GET', '/classes');
      const so = (v) => meta.sources.map((x) => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
      const sg = (v, all) => (all ? '<option value="">All stages</option>' : '') + meta.stages.map((x) => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + LBL[x] + '</option>').join('');
      el.innerHTML = '<h1>Enquiries</h1>' + hint('Track parents who ask about admission. Set a follow-up date, move the enquiry through the stages, and convert it to an admission when they apply. Online enquiries arrive here by themselves.') +
        '<div id="eqs"></div><div class="bar"><input id="eqq" placeholder="Search child, parent or mobile"><select id="eqst">' + sg('', true) + '</select><select id="eqso"><option value="">All sources</option>' + so('') + '</select><label><input type="checkbox" id="eqod"> Overdue only</label><button type="button" id="eqnew">Add enquiry</button><button type="button" class="sec" id="eqcsv">Download CSV</button></div><div id="eql"></div>';
      const qs = () => { const p = new URLSearchParams(); if ($('#eqq').value.trim()) p.set('q', $('#eqq').value.trim()); if ($('#eqst').value) p.set('stage', $('#eqst').value); if ($('#eqso').value) p.set('source', $('#eqso').value); if ($('#eqod').checked) p.set('overdue', '1'); const s = p.toString(); return s ? '?' + s : ''; };
      const sum = async () => {
        const s = await api('GET', '/enquiry/summary');
        $('#eqs').innerHTML = '<div class="eq-f">' + s.funnel.map((f) => '<div><b>' + f.n + '</b>' + LBL[f.stage] + '</div>').join('') + '<div><b>' + s.conversion_pct + '%</b>Admitted</div></div>' +
          (s.overdue.length ? '<h3 class="eq-od">Follow-ups overdue (' + s.overdue.length + ')</h3>' + table(['Child', 'Parent', 'Mobile', 'Due', 'Stage'], s.overdue.map((x) => '<tr><td>' + esc(x.child) + '</td><td>' + esc(x.guardian) + '</td><td>' + esc(x.mobile) + '</td><td class="eq-od">' + esc(x.followup_on) + '</td><td>' + LBL[x.stage] + '</td></tr>')) : '<p class="muted">No overdue follow-ups.</p>');
      };
      const draw = async () => {
        const r = await api('GET', '/enquiry' + qs());
        $('#eql').innerHTML = r.length ? table(['Child', 'Parent', 'Mobile', 'Class wanted', 'Source', 'Stage', 'Follow-up', ''], r.map((x) => '<tr><td>' + esc(x.child) + '</td><td>' + esc(x.guardian) + '</td><td>' + esc(x.mobile) + '</td><td>' + esc(x.class_wanted || '') + '</td><td>' + esc(x.source) + '</td><td>' + LBL[x.stage] + '</td><td class="' + (x.overdue ? 'eq-od' : '') + '">' + esc(x.followup_on || '-') + '</td><td><button type="button" class="sec eqed" data-id="' + x.id + '">Open</button></td></tr>')) : '<p class="muted">No enquiries found.</p>';
        $$('.eqed').forEach((b) => { b.onclick = () => form(r.find((x) => String(x.id) === b.dataset.id)); });
      };
      const refresh = () => Promise.all([sum(), draw()]);
      const form = (x) => {
        const n = !x; x = x || { stage: 'new', source: 'Walk-in', notes: '' };
        openModal('<h2>' + (n ? 'New enquiry' : esc(x.child)) + '</h2><form id="eqf"><label>Child<input name="child" value="' + esc(x.child || '') + '" maxlength="60" required></label><label>Parent / guardian<input name="guardian" value="' + esc(x.guardian || '') + '" maxlength="60" required></label><label>Mobile<input name="mobile" value="' + esc(x.mobile || '') + '" maxlength="20" required></label><label>Email<input name="email" value="' + esc(x.email || '') + '" maxlength="120"></label><label>Class wanted<input name="class_wanted" value="' + esc(x.class_wanted || '') + '" maxlength="40"></label><label>Source<select name="source">' + so(x.source) + '</select></label><label>Stage<select name="stage">' + sg(x.stage) + '</select></label><label>Follow-up date<input type="date" name="followup_on" value="' + esc(x.followup_on || '') + '"></label><label>Notes<textarea name="notes" rows="3" maxlength="2000">' + esc(x.notes || '') + '</textarea></label><div class="bar"><button>Save</button>' + (n ? '' : (x.admission_id ? '<span class="muted">Converted to admission</span>' : '<button type="button" class="sec" id="eqcv">Convert to admission</button>') + '<button type="button" class="sec" id="eqdel">Delete</button>') + '</div></form>');
        const f = document.getElementById('eqf');
        f.onsubmit = async (e) => { e.preventDefault(); const b = Object.fromEntries(new FormData(f)); if (!b.followup_on) b.followup_on = null; try { await api(n ? 'POST' : 'PUT', '/enquiry' + (n ? '' : '/' + x.id), b); toast('Saved.'); document.getElementById('modal') && (document.getElementById('modal').hidden = true); refresh(); } catch (er) { toast(er.message); } };
        if (!n) {
          const d = document.getElementById('eqdel'); if (d) d.onclick = async () => { if (!confirm('Delete this enquiry?')) return; try { await api('DELETE', '/enquiry/' + x.id); toast('Deleted.'); refresh(); } catch (er) { toast(er.message); } };
          const c = document.getElementById('eqcv'); if (c) c.onclick = async () => {
            let cid = x.class_id; if (!cid) { const nm = prompt('Class for the admission (type exactly: ' + classes.map((k) => k.name).join(', ') + ')'); const k = classes.find((y) => y.name.toLowerCase() === (nm || '').trim().toLowerCase()); if (!k) { toast('Class not recognised.'); return; } cid = k.id; }
            try { await api('POST', '/enquiry/' + x.id + '/convert', { class_id: cid }); toast('Added to Admissions. Complete it there.'); refresh(); } catch (er) { toast(er.message); }
          };
        }
      };
      ['#eqst', '#eqso', '#eqod'].forEach((s) => { $(s).onchange = draw; }); $('#eqq').oninput = draw; $('#eqnew').onclick = () => form(null);
      $('#eqcsv').onclick = async () => { const r = await fetch('/api/enquiry/export.csv' + qs(), { credentials: 'same-origin', headers: { 'x-requested-with': 'school-app' } }); if (!r.ok) { toast('Download failed.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = 'enquiries.csv'; document.body.appendChild(a); a.click(); a.remove(); };
      refresh();
    } });
})();

})();
;(function(){
(function () {
  const CATS = ['Safety', 'Transport', 'Insurance', 'Affiliation', 'Staff verification', 'Legal', 'Other'];
  const LBL = { expired: ['Expired', 'bad'], due30: ['Due in 30 days', 'warn'], due90: ['Due in 90 days', ''], ok: ['OK', 'ok'] };
  window.SCHOOL_PLUGINS.push({ id: 'expiry', label: 'Renewals and expiries', roles: 'a', group: 'Facilities', feature: 'expiry',
    view: async (el, { api, esc, toast, table, hint, openModal, $, dl }) => {
      const run = (fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || 'Failed'); } };
      const close = () => { document.getElementById('modal').hidden = true; };
      let items = [];
      el.innerHTML = '<h1>Renewals and expiries</h1>' + hint('<b>What this is for:</b> keep every certificate and licence (fire safety, bus fitness, insurance, affiliation, police verification) in one list so nothing lapses. Press Mark renewed when you get the new paper.') +
        '<div id="xp_tiles" class="bar"></div><div class="panel"><div class="bar"><button type="button" id="xp_add">Add document</button><button type="button" id="xp_csv">Download CSV</button></div><div id="xp_list"></div></div>';
      const tag = (s) => '<span class="tag ' + LBL[s][1] + '">' + LBL[s][0] + '</span>';
      async function load() {
        items = await api('GET', '/expiry/items');
        const n = (s) => items.filter((i) => i.status === s).length;
        $('#xp_tiles').innerHTML = ['expired', 'due30', 'due90', 'ok'].map((s) => '<div class="panel" style="min-width:140px"><div class="muted">' + LBL[s][0] + '</div><h2 style="margin:4px 0">' + n(s) + '</h2></div>').join('');
        $('#xp_list').innerHTML = items.length ? table(['Document', 'Category', 'Reference', 'Owner', 'Expires', 'Days left', 'Status', ''], items.map((i) => '<tr><td>' + esc(i.title) + (i.note ? '<br><span class="muted">' + esc(i.note) + '</span>' : '') + '</td><td>' + esc(i.category) + '</td><td>' + esc(i.ref_no || '') + '</td><td>' + esc(i.owner || '') + '</td><td>' + esc(i.expires_on) + '</td><td>' + i.days_left + '</td><td>' + tag(i.status) + '</td><td><button type="button" class="xp_ren" data-id="' + i.id + '">Mark renewed</button> <button type="button" class="xp_edit" data-id="' + i.id + '">Edit</button> <button type="button" class="xp_del" data-id="' + i.id + '">Delete</button></td></tr>')) : '<p class="muted">Nothing tracked yet. Press Add document.</p>';
      }
      function form(i) {
        i = i || {};
        openModal('<h3>' + (i.id ? 'Edit document' : 'Add document') + '</h3><div class="bar"><label>Title<input id="xp_t" maxlength="120" value="' + esc(i.title || '') + '"></label><label>Category<select id="xp_c">' + CATS.map((c) => '<option' + (c === i.category ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></label><label>Reference no<input id="xp_r" maxlength="60" value="' + esc(i.ref_no || '') + '"></label><label>Owner<input id="xp_o" maxlength="80" value="' + esc(i.owner || '') + '"></label><label>Issued<input type="date" id="xp_i" value="' + esc(i.issued_on || '') + '"></label><label>Expires<input type="date" id="xp_e" value="' + esc(i.expires_on || '') + '"></label><label>Note<input id="xp_n" maxlength="300" value="' + esc(i.note || '') + '"></label></div><p><button type="button" id="xp_save">Save</button> <button type="button" id="xp_x">Cancel</button></p>');
        $('#xp_x').onclick = close;
        $('#xp_save').onclick = run(async () => { const b = { title: $('#xp_t').value, category: $('#xp_c').value, ref_no: $('#xp_r').value, owner: $('#xp_o').value, issued_on: $('#xp_i').value, expires_on: $('#xp_e').value, note: $('#xp_n').value }; await api(i.id ? 'PUT' : 'POST', '/expiry/items' + (i.id ? '/' + i.id : ''), b); close(); toast('Saved'); await load(); });
      }
      async function renew(i) {
        const hs = await api('GET', '/expiry/items/' + i.id + '/history');
        openModal('<h3>Mark renewed: ' + esc(i.title) + '</h3><p>Current expiry: <b>' + esc(i.expires_on) + '</b></p><div class="bar"><label>New expiry<input type="date" id="xp_ne"></label><label>Note<input id="xp_rn" maxlength="200"></label></div><p><button type="button" id="xp_rok">Mark renewed</button> <button type="button" id="xp_x">Cancel</button></p>' +
          '<h4>Renewal history</h4>' + (hs.length ? table(['Renewed on', 'Old expiry', 'New expiry', 'Note'], hs.map((x) => '<tr><td>' + esc(x.renewed_on) + '</td><td>' + esc(x.old_expiry || '') + '</td><td>' + esc(x.new_expiry) + '</td><td>' + esc(x.note || '') + '</td></tr>')) : '<p class="muted">No renewals recorded yet.</p>'));
        $('#xp_x').onclick = close;
        $('#xp_rok').onclick = run(async () => { await api('POST', '/expiry/items/' + i.id + '/renew', { new_expiry: $('#xp_ne').value, note: $('#xp_rn').value }); close(); toast('Renewed'); await load(); });
      }
      $('#xp_add').onclick = () => form();
      $('#xp_csv').onclick = () => dl('/expiry/items.csv');
      el.onclick = run(async (e) => {
        const r = e.target.closest('.xp_ren'), ed = e.target.closest('.xp_edit'), d = e.target.closest('.xp_del');
        const f = (b) => items.find((i) => String(i.id) === b.dataset.id);
        if (r) await renew(f(r)); if (ed) form(f(ed));
        if (d && confirm('Delete this document from the tracker?')) { await api('DELETE', '/expiry/items/' + d.dataset.id); await load(); }
      });
      await load();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.fa-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px}.fa-k{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0}.fa-k div{background:#fff;border:1px solid #e3e6ee;border-radius:10px;padding:10px 14px;min-width:140px}.fa-k b{display:block;font-size:20px}.fa-k span{font-size:12px;color:#667}.fa-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.fa-h h2{margin:0}.fa-lg i{display:inline-block;width:10px;height:10px;margin:0 4px 0 10px;border-radius:2px}.fa-up{color:#1d7a4f}.fa-dn{color:#c0392b}';
  document.head.appendChild(st);
  const tx = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="10" fill="#556" ' + (o || '') + '>' + s + '</text>';
  window.SCHOOL_PLUGINS.push({ id: 'feeanalytics', label: 'Fee analytics', roles: 'a', group: 'Money and reports', feature: 'feeanalytics',
    view: async (el, { api, esc, table, hint, money, $, dl }) => {
      el.innerHTML = '<h1>Fee analytics</h1>' + hint('<b>What this is for:</b> see how fees are coming in this session: money collected each month against what was due, which classes and payment modes bring it in, who owes the most, how old the dues are and what to expect over the next three months. Dues are at the standard class fee, before any concession or late fine. Every table has a CSV button.') + '<div id="fa_out"><p class="muted">Loading...</p></div>';
      const d = await api('GET', '/feeanalytics');
      const panel = (title, k, body) => '<div class="panel"><div class="fa-h"><h2>' + title + '</h2><button type="button" class="sec fa_csv" data-t="' + k + '">Download CSV</button></div>' + body + '</div>';
      const num = (v) => (v == null ? '-' : v);
      const m$ = (v) => esc(money(v));
      function chart() {
        const W = 640, H = 230, L = 56, B = 26, T = 10, w = W - L - 8, h = H - B - T, m = d.months;
        const max = Math.max(1, ...m.map((x) => Math.max(x.collected, x.due))), gw = w / m.length, bw = Math.max(4, gw * 0.38);
        let o = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:760px" role="img" aria-label="Collected and due by month">';
        for (let i = 0; i <= 4; i++) { const y = T + h - (h * i) / 4; o += '<line x1="' + L + '" x2="' + (W - 6) + '" y1="' + y + '" y2="' + y + '" stroke="#eef0f5"/>' + tx(L - 4, y + 3, m$(Math.round((max * i) / 4)), 'text-anchor="end"'); }
        m.forEach((x, i) => {
          const hd = (h * x.due) / max, hc = (h * x.collected) / max, x0 = L + i * gw + gw * 0.08;
          o += '<rect x="' + x0 + '" y="' + (T + h - hd) + '" width="' + bw + '" height="' + hd + '" fill="#f0a030"><title>' + esc(x.label) + ' due ' + m$(x.due) + '</title></rect>';
          o += '<rect x="' + (x0 + bw + 1) + '" y="' + (T + h - hc) + '" width="' + bw + '" height="' + hc + '" fill="#2f6fd6"><title>' + esc(x.label) + ' collected ' + m$(x.collected) + '</title></rect>';
          o += tx(L + i * gw + gw / 2, H - 9, esc(x.label), 'text-anchor="middle"');
        });
        return o + '</svg><div class="fa-lg"><i style="background:#2f6fd6"></i>Collected<i style="background:#f0a030"></i>Due (billed that month)</div>';
      }
      const t = d.totals;
      const sg = (n) => (n > 0 ? '<span class="fa-up">+' : n < 0 ? '<span class="fa-dn">' : '<span>') + n + '</span>';
      const cmp = d.compare.map((r) => { const mny = r.metric === 'Fees collected'; return '<tr><td>' + esc(r.metric) + '</td><td>' + (mny ? m$(r.this_month) : r.this_month) + '</td><td>' + (mny ? m$(r.last_month) : r.last_month) + '</td><td>' + sg(r.change) + '</td><td>' + (r.change_pct == null ? '-' : r.change_pct + '%') + '</td></tr>'; });
      $('#fa_out').innerHTML =
        '<div class="fa-k"><div><b>' + m$(t.collected) + '</b><span>Collected this session</span></div><div><b>' + m$(t.billed) + '</b><span>Billed so far</span></div><div><b>' + m$(t.outstanding) + '</b><span>Outstanding dues</span></div><div><b>' + (t.efficiency == null ? '-' : t.efficiency + '%') + '</b><span>Collection efficiency</span></div></div>' +
        panel('Collection per month (session from ' + esc(d.session.from.slice(0, 7)) + ')', 'monthly', chart() + table(['Month', 'Collected', 'Due (billed)'], d.months.map((x) => '<tr><td>' + esc(x.label) + '</td><td>' + m$(x.collected) + '</td><td>' + m$(x.due) + '</td></tr>'))) +
        '<div class="fa-g">' +
        panel('Compare with last month', 'compare', table(['Measure', 'This month', 'Last month', 'Change', 'Change %'], cmp)) +
        panel('Projected collection, next 3 months', 'projection', '<p class="muted">Trend = average fees collected in the last 3 complete months. A month cannot collect more than what is still owed.</p>' + table(['Month', 'New billing', 'Trend', 'Projected', 'Outstanding after'], d.projection.map((r) => '<tr><td>' + esc(r.month) + '</td><td>' + m$(r.billed) + '</td><td>' + m$(r.trend) + '</td><td><b>' + m$(r.projected) + '</b></td><td>' + m$(r.outstanding_after) + '</td></tr>'))) +
        panel('Collection and efficiency by class', 'classes', table(['Class', 'Students', 'Collected', 'Billed so far', 'Outstanding', 'Efficiency'], d.classes.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + r.students + '</td><td>' + m$(r.collected) + '</td><td>' + m$(r.billed) + '</td><td>' + m$(r.outstanding) + '</td><td>' + num(r.efficiency == null ? null : r.efficiency + '%') + '</td></tr>'))) +
        panel('By payment mode', 'modes', table(['Mode', 'Receipts', 'Amount'], d.modes.map((r) => '<tr><td>' + esc(r.mode) + '</td><td>' + r.receipts + '</td><td>' + m$(r.amount) + '</td></tr>')) + (d.modes.length ? '' : '<p class="muted">No receipts yet.</p>')) +
        panel('By fee head', 'heads', '<p class="muted">Each receipt is split by the class fee structure.</p>' + table(['Fee head', 'Collected'], d.heads.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + m$(r.amount) + '</td></tr>'))) +
        panel('Age of dues', 'aging', table(['Months overdue', 'Students', 'Amount'], d.aging.map((r) => '<tr><td>' + esc(r.bucket) + '</td><td>' + r.students + '</td><td>' + m$(r.amount) + '</td></tr>'))) +
        panel('Other fee streams this session', 'streams', '<p class="muted">Shown apart from school fees above.</p>' + table(['Stream', 'Receipts', 'Amount'], d.streams.map((r) => '<tr><td>' + esc(r.stream) + '</td><td>' + r.receipts + '</td><td>' + m$(r.amount) + '</td></tr>'))) +
        '</div>' +
        panel('Top 10 defaulters', 'defaulters', table(['ID', 'Student', 'Class', 'Guardian', 'Mobile', 'Months due', 'Oldest', 'Amount due'], d.defaulters.map((r) => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.guardian) + '</td><td>' + esc(r.mobile) + '</td><td>' + r.months + '</td><td>' + esc(r.since) + '</td><td>' + m$(r.amount) + '</td></tr>')) + (d.defaulters.length ? '' : '<p class="muted">Nobody has dues.</p>'));
      Array.from(el.querySelectorAll('.fa_csv')).forEach((b) => { b.onclick = () => dl('/feeanalytics/csv/' + b.dataset.t); });
    } });
})();

})();
;(function(){
// Gallery (albums of photos) and Circulars: staff screens and parent pages.
(function () {
  const st = document.createElement('style');
  st.textContent = '.gal{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0}.gal .gi{width:150px}.gal img{width:150px;height:110px;object-fit:cover;border-radius:6px;background:#e6eaf2;display:block}.gal .gc{font-size:12px;margin:3px 0}.gal .gi .gb{display:flex;gap:4px}.galc{width:190px;border:1px solid #d6dce8;border-radius:8px;padding:8px;background:#fff;cursor:pointer}.galc img{width:174px;height:120px;object-fit:cover;border-radius:6px;background:#e6eaf2}.galc b{display:block;margin-top:4px}.cirb{white-space:pre-wrap}';
  document.head.appendChild(st);
  const classSel = (id, cs, all) => '<select id="' + id + '"><option value="">' + all + '</option>' + cs.map((c) => '<option value="' + c.id + '">' + c.name.replace(/[&<>"]/g, '') + '</option>').join('') + '</select>';
  const hdr = { 'x-requested-with': 'school-app' };
  const upload = async (aid, file, caption) => {
    const r = await fetch('/api/gallery/albums/' + aid + '/photos' + (caption ? '?caption=' + encodeURIComponent(caption) : ''), { method: 'PUT', headers: { 'content-type': file.type || 'application/octet-stream', ...hdr }, body: file, credentials: 'same-origin' });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(file.name + ': ' + (j.error || 'upload failed')); }
  };

  window.SCHOOL_PLUGINS.push({ id: 'gallery', label: 'Gallery', roles: 'at', group: 'Daily work', feature: 'gallery',
    view: async (el, { api, esc, toast, hint, todayIso }) => {
      const classes = await api('GET', '/classes');
      const list = async () => {
        const r = await api('GET', '/gallery/albums');
        el.innerHTML = '<h1>Gallery</h1>' + hint('Photo albums for the whole school or one class. Parents see the albums of their child\'s class. JPG, PNG or WebP, up to 400 KB each, 40 per album.') +
          '<div class="panel"><h2>New album</h2><div class="bar"><label>Title<input id="gt" maxlength="80"></label><label>Date<input id="gd" type="date" value="' + esc(todayIso()) + '"></label><label>For ' + classSel('gc', classes, 'Whole school') + '</label><button type="button" id="gadd">Create album</button></div></div>' +
          '<div class="gal">' + (r.length ? r.map((a) => '<div class="galc" data-id="' + a.id + '">' + (a.cover ? '<img alt="" src="/api/gallery/photo/' + a.cover + '">' : '<div style="height:120px"></div>') + '<b>' + esc(a.title) + '</b><span class="muted">' + esc(a.day) + ' - ' + esc(a.class || 'Whole school') + ' - ' + a.photos + ' photo(s)</span></div>').join('') : '<p class="muted">No albums yet.</p>') + '</div>';
        el.querySelector('#gadd').addEventListener('click', async () => {
          try { const t = el.querySelector('#gt').value.trim(); if (!t) return toast('Give the album a title.'); const a = await api('POST', '/gallery/albums', { title: t, day: el.querySelector('#gd').value, class_id: el.querySelector('#gc').value || null }); open(a.id); } catch (e) { /* toast shown */ }
        });
        el.querySelectorAll('.galc').forEach((c) => c.addEventListener('click', () => open(c.dataset.id)));
      };
      const open = async (id) => {
        const r = await api('GET', '/gallery/albums/' + id), a = r.album;
        el.innerHTML = '<h1>' + esc(a.title) + '</h1>' + hint('Add photos, edit captions or delete. ' + (a.class ? 'Visible to class ' + esc(a.class) + '.' : 'Visible to the whole school.')) +
          '<div class="bar"><button type="button" class="sec" id="gback">Back to albums</button>' + (r.can_edit ? '<input type="file" id="gf" accept="image/jpeg,image/png,image/webp" multiple><button type="button" id="gup">Upload</button><button type="button" class="sec" id="gdel">Delete album</button>' : '') + '</div>' +
          '<div class="gal">' + (r.photos.length ? r.photos.map((p) => '<div class="gi"><img alt="' + esc(p.caption || '') + '" src="/api/gallery/photo/' + p.id + '"><div class="gc">' + esc(p.caption || '') + '</div>' + (r.can_edit ? '<div class="gb"><button type="button" class="sec gcap" data-id="' + p.id + '" data-c="' + esc(p.caption || '') + '">Caption</button><button type="button" class="sec gx" data-id="' + p.id + '">Delete</button></div>' : '') + '</div>').join('') : '<p class="muted">No photos yet.</p>') + '</div>';
        el.querySelector('#gback').addEventListener('click', list);
        if (!r.can_edit) return;
        el.querySelector('#gup').addEventListener('click', async () => {
          const fs = [...el.querySelector('#gf').files]; if (!fs.length) return toast('Choose one or more photos.');
          let ok = 0; for (const f of fs) { try { await upload(id, f, ''); ok++; } catch (e) { toast(e.message); } }
          if (ok) toast(ok + ' photo(s) added.'); open(id);
        });
        el.querySelector('#gdel').addEventListener('click', async () => { if (!confirm('Delete this album and all its photos?')) return; try { await api('DELETE', '/gallery/albums/' + id); list(); } catch (e) { /* toast */ } });
        el.querySelectorAll('.gx').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this photo?')) return; try { await api('DELETE', '/gallery/photos/' + b.dataset.id); open(id); } catch (e) { /* toast */ } }));
        el.querySelectorAll('.gcap').forEach((b) => b.addEventListener('click', async () => { const c = prompt('Caption', b.dataset.c); if (c == null) return; try { await api('PUT', '/gallery/photos/' + b.dataset.id, { caption: c }); open(id); } catch (e) { /* toast */ } }));
      };
      await list();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'circulars', label: 'Circulars', roles: 'at', group: 'Daily work', feature: 'gallery',
    view: async (el, { api, esc, toast, hint, table, todayIso, me, openModal }) => {
      const isAdmin = me && me.role === 'admin', classes = isAdmin ? await api('GET', '/classes') : [];
      const draw = async () => {
        const r = await api('GET', '/circulars');
        el.innerHTML = '<h1>Circulars</h1>' + hint('Written circulars to parents of the whole school or one class. Parents press Read to acknowledge; the count shows how many have.') +
          (isAdmin ? '<div class="panel"><h2>New circular</h2><div class="bar"><label>Title<input id="ct" maxlength="100"></label><label>Date<input id="cd" type="date" value="' + esc(todayIso()) + '"></label><label>To ' + classSel('cc', classes, 'Whole school') + '</label></div><textarea id="cb" rows="5" maxlength="4000" style="width:100%" placeholder="Circular text"></textarea><div class="bar"><button type="button" id="cadd">Publish</button></div></div>' : '') +
          (r.length ? table(['Date', 'Title', 'To', 'Read by', ''], r.map((c) => '<tr><td>' + esc(c.day) + '</td><td>' + esc(c.title) + '</td><td>' + esc(c.class || 'Whole school') + '</td><td>' + (isAdmin ? '<a href="#" class="crd" data-id="' + c.id + '">' + c.reads + ' of ' + c.audience + '</a>' : c.reads + ' of ' + c.audience) + '</td><td><a href="/api/circulars/' + c.id + '/print" target="_blank" rel="noopener">Print</a>' + (isAdmin ? ' <button type="button" class="sec cdl" data-id="' + c.id + '">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No circulars yet.</p>');
        const add = el.querySelector('#cadd');
        if (add) add.addEventListener('click', async () => {
          try { await api('POST', '/circulars', { title: el.querySelector('#ct').value, body: el.querySelector('#cb').value, day: el.querySelector('#cd').value, class_id: el.querySelector('#cc').value || null }); toast('Circular published.'); draw(); } catch (e) { /* toast */ }
        });
        el.querySelectorAll('.cdl').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this circular?')) return; try { await api('DELETE', '/circulars/' + b.dataset.id); draw(); } catch (e) { /* toast */ } }));
        el.querySelectorAll('.crd').forEach((a) => a.addEventListener('click', async (e) => { e.preventDefault(); const rs = await api('GET', '/circulars/' + a.dataset.id + '/reads'); openModal('<h2>Read by</h2>' + (rs.length ? table(['Parent', 'When'], rs.map((x) => '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.at) + '</td></tr>')) : '<p class="muted">Nobody yet.</p>')); }));
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'pgallery', label: 'Gallery', roles: 'p', group: 'School', feature: 'gallery',
    view: async (el, { api, esc, hint }) => {
      const list = async () => {
        const r = await api('GET', '/parent/gallery');
        el.innerHTML = '<h1>Gallery</h1>' + hint('Photos from school events and your child\'s class.') + '<div class="gal">' + (r.length ? r.map((a) => '<div class="galc" data-id="' + a.id + '">' + (a.cover ? '<img alt="" src="/api/parent/gallery/photo/' + a.cover + '">' : '<div style="height:120px"></div>') + '<b>' + esc(a.title) + '</b><span class="muted">' + esc(a.day) + ' - ' + esc(a.class || 'Whole school') + '</span></div>').join('') : '<p class="muted">No albums yet.</p>') + '</div>';
        el.querySelectorAll('.galc').forEach((c) => c.addEventListener('click', () => open(c.dataset.id)));
      };
      const open = async (id) => {
        const r = await api('GET', '/parent/gallery/albums/' + id);
        el.innerHTML = '<h1>' + esc(r.album.title) + '</h1><div class="bar"><button type="button" class="sec" id="gback">Back to albums</button></div><div class="gal">' + r.photos.map((p) => '<div class="gi"><img alt="' + esc(p.caption || '') + '" src="/api/parent/gallery/photo/' + p.id + '"><div class="gc">' + esc(p.caption || '') + '</div></div>').join('') + '</div>';
        el.querySelector('#gback').addEventListener('click', list);
      };
      await list();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'pcirculars', label: 'Circulars', roles: 'p', group: 'School', feature: 'gallery',
    view: async (el, { api, esc, hint, toast }) => {
      const draw = async () => {
        const r = await api('GET', '/parent/circulars');
        el.innerHTML = '<h1>Circulars</h1>' + hint('Circulars from the school. Press Read to tell the school you have seen it.') +
          (r.length ? r.map((c) => '<div class="panel"><h2>' + esc(c.title) + (c.read ? '' : ' <span class="tag warn">new</span>') + '</h2><p class="cirb">' + esc(c.body) + '</p><small class="muted">' + esc(c.day) + ' - ' + esc(c.class ? 'Class ' + c.class : 'Whole school') + '</small><div class="bar">' + (c.read ? '<span class="tag">Read</span>' : '<button type="button" class="crd" data-id="' + c.id + '">Read</button>') + '<a href="/api/parent/circulars/' + c.id + '/print" target="_blank" rel="noopener">Print</a></div></div>').join('') : '<p class="muted">No circulars.</p>');
        el.querySelectorAll('.crd').forEach((b) => b.addEventListener('click', async () => { try { await api('POST', '/parent/circulars/' + b.dataset.id + '/read', {}); toast('Thank you.'); draw(); } catch (e) { /* toast */ } }));
      };
      await draw();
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
  st.textContent = '.hs_row{display:block;border:1px solid #d8dde6;border-radius:8px;padding:8px 12px;margin:6px 0;background:#fff;color:inherit;text-decoration:none}.hs_row:hover{border-color:#2f6fed}.hs_row b{display:block}.hs_tag{font-size:12px;color:#667}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'helpsearch', label: 'Help search', roles: 'at', group: 'Help',
    view: async (el, { esc, hint, me }) => {
      const G = window.GUIDE || {};
      const g = G[me.role === 'admin' ? 'admin' : 'teacher'] || {};
      const secs = [['setup', 'Set up'], ['daily', 'Every day'], ['periodic', 'Now and then']];
      const help = [];
      secs.forEach((s) => (g[s[0]] || []).forEach((r) => help.push({ title: r[0], text: r[1], route: r[2], sec: s[1] })));
      // Menu entries: read from the menu the shell drew for this user (already filtered by role and switches).
      const menu = [];
      document.querySelectorAll('.side a[href^="#"]').forEach((a) => {
        const d = a.closest('details'), s = d && d.querySelector('summary');
        menu.push({ label: a.textContent.trim(), route: a.getAttribute('href').slice(1), group: s ? s.textContent.trim() : 'Home' });
      });
      el.innerHTML = '<h1>Help search</h1>' + hint('Type a word to find help steps and screens. Click a result to open that screen.') +
        '<input id="hs_q" type="search" placeholder="Search help and menu, for example fees" style="width:100%;max-width:480px"><div id="hs_out"></div>';
      const box = el.querySelector('#hs_q'), out = el.querySelector('#hs_out');
      const draw = () => {
        const t = box.value.trim().toLowerCase();
        const m = menu.filter((x) => !t || (x.label + ' ' + x.group + ' ' + x.route).toLowerCase().includes(t));
        const h = t ? help.filter((x) => (x.title + ' ' + x.text).toLowerCase().includes(t)) : [];
        let s = '<h2>Screens (' + m.length + ')</h2>' + (m.length ? m.map((x) => '<a class="hs_row" href="#' + esc(x.route) + '"><b>' + esc(x.label) + '</b><span class="hs_tag">' + esc(x.group) + '</span></a>').join('') : '<p class="muted">No screen matches.</p>');
        if (t) s += '<h2>Help steps (' + h.length + ')</h2>' + (h.length ? h.map((x) => '<a class="hs_row" href="#' + esc(x.route || 'guide') + '"><b>' + esc(x.title) + '</b>' + esc(x.text) + ' <span class="hs_tag">' + esc(x.sec) + '</span></a>').join('') : '<p class="muted">No help step matches.</p>');
        out.innerHTML = s;
      };
      box.oninput = draw; draw(); box.focus();
    } });
})();

})();
;(function(){
(function () {
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const run = (toast, fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || 'Failed'); } };
  window.SCHOOL_PLUGINS.push({ id: 'hostel-rooms', label: 'Hostel rooms', roles: 'a', group: 'Facilities', feature: 'hostel',
    view: async (el, { api, esc, toast, table, hint, money, $, dl }) => {
      el.innerHTML = '<h1>Hostel rooms</h1>' + hint('<b>What this is for:</b> set up hostel blocks, rooms and beds, give each room a monthly fee, and see how full the hostel is. Students are put in beds on the Hostel residents page.') +
        '<div id="ho"></div><div class="panel"><h2>Blocks</h2><div id="hb"></div><div class="bar"><label>Block<input id="bn" maxlength="40"></label><label>Warden<input id="bw" maxlength="60"></label><label>Warden phone<input id="bp" maxlength="20" placeholder="00000 12345"></label><button type="button" id="bad">Add block</button></div></div>' +
        '<div class="panel"><h2>Rooms and beds</h2><div id="hr"></div><div class="bar"><label>Block<select id="rb"></select></label><label>Room no<input id="rn" maxlength="20"></label><label>Beds<input type="number" id="rbd" min="1" max="20" value="3"></label><label>Monthly fee (Rs)<input type="number" id="rf" min="0" value="3000"></label><button type="button" id="radd">Add room</button> <button type="button" id="rcsv">Download residents CSV</button></div></div>';
      const R = (fn) => run(toast, fn);
      async function draw() {
        const [o, bl, rm] = await Promise.all([api('GET', '/hostelmgmt/occupancy'), api('GET', '/hostelmgmt/blocks'), api('GET', '/hostelmgmt/rooms')]);
        $('#ho').innerHTML = '<div class="panel"><h2>Occupancy</h2><p>' + o.total.occupied + ' of ' + o.total.beds + ' beds used in ' + o.total.rooms + ' rooms.</p>' + (o.blocks.length ? table(['Block', 'Rooms', 'Beds', 'Occupied', 'Vacant', 'Full'], o.blocks.map((b) => '<tr><td>' + esc(b.block) + '</td><td>' + b.rooms + '</td><td>' + b.beds + '</td><td>' + b.occupied + '</td><td>' + b.vacant + '</td><td>' + b.pct + '%</td></tr>')) : '') + '</div>';
        $('#hb').innerHTML = bl.length ? table(['Block', 'Warden', 'Phone', ''], bl.map((b) => '<tr><td>' + esc(b.name) + '</td><td>' + esc(b.warden || '') + '</td><td>' + esc(b.warden_phone || '') + '</td><td><button type="button" class="bdel" data-id="' + b.id + '">Delete</button></td></tr>')) : '<p class="muted">No blocks yet.</p>';
        $('#rb').innerHTML = bl.map((b) => '<option value="' + b.id + '">' + esc(b.name) + '</option>').join('');
        $('#hr').innerHTML = rm.length ? table(['Block', 'Room', 'Beds', 'Occupants', 'Monthly fee', ''], rm.map((r) => '<tr><td>' + esc(r.block) + '</td><td>' + esc(r.no) + '</td><td>' + r.occupied + ' / ' + r.beds + '</td><td>' + r.bedlist.map((b) => 'Bed ' + b.bed_no + ': ' + (b.name ? esc(b.name) : '<span class="muted">vacant</span>')).join('<br>') + '</td><td>' + money(r.monthly_fee) + '</td><td><button type="button" class="rdel" data-id="' + r.id + '">Delete</button></td></tr>')) : '<p class="muted">No rooms yet.</p>';
      }
      $('#bad').onclick = R(async () => { await api('POST', '/hostelmgmt/blocks', { name: $('#bn').value, warden: $('#bw').value, warden_phone: $('#bp').value }); $('#bn').value = ''; await draw(); });
      $('#radd').onclick = R(async () => { await api('POST', '/hostelmgmt/rooms', { block_id: Number($('#rb').value), no: $('#rn').value, beds: Number($('#rbd').value), monthly_fee: Number($('#rf').value) }); $('#rn').value = ''; await draw(); });
      $('#rcsv').onclick = () => dl('/hostelmgmt/residents.csv');
      el.onclick = R(async (e) => { const b = e.target.closest('.bdel'), r = e.target.closest('.rdel'); if (b) { await api('DELETE', '/hostelmgmt/blocks/' + b.dataset.id); await draw(); } if (r) { await api('DELETE', '/hostelmgmt/rooms/' + r.dataset.id); await draw(); } });
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'hostel-residents', label: 'Hostel residents', roles: 'a', group: 'Facilities', feature: 'hostel',
    view: async (el, { api, esc, toast, table, opts, hint, openModal, money, mlabel, me, $, dl }) => {
      el.innerHTML = '<h1>Hostel residents</h1>' + hint('<b>What this is for:</b> put a student in a hostel bed or vacate them, collect the monthly hostel fee and print a receipt, and keep the visitor log, the leave and outing register and the mess menu.') +
        '<div class="panel"><h2>Allocate a bed</h2><div class="bar"><label>Student<select id="as"></select></label><label>Room<select id="ar"></select></label><label>Bed<select id="ab"></select></label><button type="button" id="aok">Allocate</button></div></div>' +
        '<div class="panel"><h2>Residents</h2><div id="rs"></div></div>' +
        '<div class="grid2"><div class="panel"><h2>Collect hostel fee</h2><div class="bar"><label>Student with dues<select id="cs"></select></label></div><div id="cd"></div><p><button type="button" id="dcsv">Download dues CSV</button></p></div><div class="panel"><h2>Recent receipts</h2><div id="rc"></div></div></div>' +
        '<div class="panel"><h2>Visitor log</h2><div class="bar"><label>Student<select id="vs"></select></label><label>Visitor<input id="vn" maxlength="80"></label><label>Relation<input id="vr" maxlength="40"></label><label>Phone<input id="vp" maxlength="20"></label><label>Purpose<input id="vu" maxlength="120"></label><button type="button" id="vadd">Sign in</button></div><div id="vl"></div></div>' +
        '<div class="panel"><h2>Leave and outing register</h2><div class="bar"><label>Student<select id="os"></select></label><label>Reason<input id="or" maxlength="120"></label><label>Going to<input id="od" maxlength="80"></label><label>Guardian<input id="og" maxlength="60"></label><label>Guardian phone<input id="op" maxlength="20"></label><button type="button" id="oadd">Sign out</button> <button type="button" id="ocsv">Download CSV</button></div><div id="ol"></div></div>' +
        '<div class="panel"><h2>Mess menu</h2><div id="ms"></div></div>';
      const R = (fn) => run(toast, fn), rows = (l) => l.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + esc(x.class || '') + ')</option>').join('');
      let rooms = [], res_ = [];
      function beds() { const r = rooms.find((x) => String(x.id) === $('#ar').value); $('#ab').innerHTML = r ? r.bedlist.filter((b) => !b.student_id).map((b) => '<option>' + b.bed_no + '</option>').join('') : ''; }
      async function top() {
        const [un, rm, rs] = await Promise.all([api('GET', '/hostelmgmt/unallocated'), api('GET', '/hostelmgmt/rooms'), api('GET', '/hostelmgmt/residents')]); rooms = rm; res_ = rs;
        $('#as').innerHTML = rows(un);
        $('#ar').innerHTML = rm.filter((r) => r.occupied < r.beds).map((r) => '<option value="' + r.id + '">' + esc(r.block) + ' ' + esc(r.no) + ' (' + (r.beds - r.occupied) + ' free)</option>').join(''); beds();
        $('#rs').innerHTML = rs.length ? table(['Student', 'Class', 'Block', 'Room', 'Bed', 'Since', ''], rs.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.block) + '</td><td>' + esc(r.room) + '</td><td>' + r.bed_no + '</td><td>' + esc(r.since) + '</td><td><button type="button" class="vac" data-id="' + r.id + '">Vacate</button></td></tr>')) : '<p class="muted">Nobody in the hostel yet.</p>';
        const sel = rs.map((r) => '<option value="' + r.id + '">' + esc(r.name) + '</option>').join(''); $('#vs').innerHTML = sel; $('#os').innerHTML = sel;
      }
      let dues = [];
      async function fees() {
        dues = await api('GET', '/hostelmgmt/dues'); $('#cs').innerHTML = dues.length ? dues.map((d) => '<option value="' + d.id + '">' + esc(d.name) + ' (' + d.months.length + ' mo)</option>').join('') : '<option value="">Nobody</option>'; due();
        const l = await api('GET', '/hostelmgmt/receipts'); $('#rc').innerHTML = l.length ? '<table><tbody>' + l.slice(0, 8).map((r) => '<tr data-id="' + r.id + '" style="cursor:pointer"><td>' + esc(r.no) + '</td><td>' + esc(r.name) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.paid_on) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">No receipts yet.</p>';
      }
      function due() {
        const d = dues.find((x) => String(x.id) === $('#cs').value);
        $('#cd').innerHTML = d ? '<p>Due: <b>' + d.months.map(mlabel).map(esc).join(', ') + '</b><br>' + money(d.fee) + ' per month</p><div class="bar"><label>Months to pay<select id="cn">' + d.months.map((m, i) => '<option value="' + (i + 1) + '"' + (i + 1 === d.months.length ? ' selected' : '') + '>' + (i + 1) + ' (' + money(d.fee * (i + 1)) + ')</option>').join('') + '</select></label><label>Mode<select id="cm"><option>Cash</option><option>UPI</option><option>Card</option><option>Cheque</option></select></label><button type="button" id="cg">Collect and issue receipt</button></div>' : '<p class="muted">Nothing due.</p>';
      }
      async function receipt(id) { const r = await api('GET', '/hostelmgmt/receipts/' + id); openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Hostel fee receipt</p><p>Receipt no: <b>' + esc(r.no) + '</b> &nbsp; Date: ' + esc(r.paid_on) + '</p><p>Student: <b>' + esc(r.name) + '</b> (' + esc(r.code) + '), Class ' + esc(r.class) + '</p><p>Months: ' + (r.months || []).map(mlabel).map(esc).join(', ') + '</p><p>Amount: <b>' + money(r.amount) + '</b> by ' + esc(r.mode) + '</p></div><p><button type="button" onclick="window.print()">Print</button></p>'); }
      async function visitors() { const l = await api('GET', '/hostelmgmt/visitors'); $('#vl').innerHTML = l.length ? table(['Student', 'Visitor', 'Relation', 'Phone', 'Purpose', 'In', 'Out'], l.slice(0, 30).map((v) => '<tr><td>' + esc(v.student) + '</td><td>' + esc(v.visitor) + '</td><td>' + esc(v.relation || '') + '</td><td>' + esc(v.phone || '') + '</td><td>' + esc(v.purpose || '') + '</td><td>' + esc(v.in_at) + '</td><td>' + (v.out_at ? esc(v.out_at) : '<button type="button" class="vout" data-id="' + v.id + '">Sign out</button>') + '</td></tr>')) : '<p class="muted">No visitors logged.</p>'; }
      async function outings() { const l = await api('GET', '/hostelmgmt/outings'); $('#ol').innerHTML = l.length ? table(['Student', 'Reason', 'Going to', 'Guardian', 'Out', 'In'], l.slice(0, 30).map((o) => '<tr><td>' + esc(o.student) + '</td><td>' + esc(o.reason) + '</td><td>' + esc(o.destination || '') + '</td><td>' + esc(o.guardian_name || '') + ' ' + esc(o.guardian_phone || '') + '</td><td>' + esc(o.out_at) + '</td><td>' + (o.in_at ? esc(o.in_at) : '<button type="button" class="oin" data-id="' + o.id + '">Mark back</button>') + '</td></tr>')) : '<p class="muted">No outings logged.</p>'; }
      async function mess() { const l = await api('GET', '/hostelmgmt/mess'); $('#ms').innerHTML = '<table><thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Snacks</th><th>Dinner</th><th></th></tr></thead><tbody>' + l.map((d) => '<tr data-d="' + d.weekday + '"><td>' + DAYS[d.weekday - 1] + '</td>' + ['breakfast', 'lunch', 'snacks', 'dinner'].map((k) => '<td><input class="mi" data-k="' + k + '" maxlength="120" value="' + esc(d[k] || '') + '"></td>').join('') + '<td><button type="button" class="msv">Save</button></td></tr>').join('') + '</tbody></table>'; }
      async function all() { await top(); await Promise.all([fees(), visitors(), outings()]); }
      $('#ar').onchange = beds; $('#cs').onchange = due;
      $('#aok').onclick = R(async () => { await api('POST', '/hostelmgmt/allocate', { student_id: Number($('#as').value), room_id: Number($('#ar').value), bed_no: Number($('#ab').value) }); toast('Allocated'); await all(); });
      $('#dcsv').onclick = () => dl('/hostelmgmt/dues.csv');
      $('#ocsv').onclick = () => dl('/hostelmgmt/outings.csv');
      $('#vadd').onclick = R(async () => { await api('POST', '/hostelmgmt/visitors', { student_id: Number($('#vs').value), visitor: $('#vn').value, relation: $('#vr').value, phone: $('#vp').value, purpose: $('#vu').value }); $('#vn').value = ''; await visitors(); });
      $('#oadd').onclick = R(async () => { await api('POST', '/hostelmgmt/outings', { student_id: Number($('#os').value), reason: $('#or').value, destination: $('#od').value, guardian_name: $('#og').value, guardian_phone: $('#op').value }); $('#or').value = ''; await outings(); });
      el.onclick = R(async (e) => {
        const t = e.target, v = t.closest('.vac'), vo = t.closest('.vout'), oi = t.closest('.oin'), ms = t.closest('.msv'), rc = t.closest('#rc tr');
        if (v) { await api('POST', '/hostelmgmt/vacate/' + v.dataset.id); await all(); }
        else if (vo) { await api('POST', '/hostelmgmt/visitors/' + vo.dataset.id + '/out'); await visitors(); }
        else if (oi) { await api('POST', '/hostelmgmt/outings/' + oi.dataset.id + '/in'); await outings(); }
        else if (t.id === 'cg') { const r = await api('POST', '/hostelmgmt/collect', { student_id: Number($('#cs').value), months: Number($('#cn').value), mode: $('#cm').value }); toast('Collected ' + money(r.amount)); await fees(); await receipt(r.receipt_id); }
        else if (ms) { const tr = ms.closest('tr'), b = {}; tr.querySelectorAll('.mi').forEach((i) => { b[i.dataset.k] = i.value; }); await api('PUT', '/hostelmgmt/mess/' + tr.dataset.d, b); toast('Saved'); }
        else if (rc) await receipt(rc.dataset.id);
      });
      await all(); await mess();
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
  const CATS = ['stationery', 'uniform', 'books', 'lab', 'sports', 'furniture'], CONDS = ['new', 'good', 'fair', 'poor', 'condemned'];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const sel = (arr, esc) => arr.map((x) => '<option value="' + esc(x) + '">' + esc(cap(x)) + '</option>').join('');

  window.SCHOOL_PLUGINS.push({ id: 'inventory', label: 'Inventory', roles: 'a', group: 'Facilities', feature: 'inventory',
    view: async (el, { api, esc, toast, table, hint, money, todayIso, $, dl }) => {
      el.innerHTML = '<h1>Inventory</h1>' + hint('Keep track of school stores: what is in hand, what came in from vendors, what was issued, and the asset register. Items at or below their reorder level are flagged LOW.') +
        '<div class="panel"><h2>Current stock</h2><div class="bar"><label>Category<select id="ic"><option value="">All</option>' + sel(CATS, esc) + '</select></label></div><div id="il"></div>' +
        '<div class="bar"><label>New item<input id="nn" maxlength="80"></label><label>Category<select id="nc">' + sel(CATS, esc) + '</select></label><label>Unit<input id="nu" value="piece" size="8"></label><label>Reorder level<input type="number" id="nr" min="0" value="5" style="width:70px"></label><label>Sale price (Rs)<input type="number" id="np" min="0" value="0" style="width:80px"></label><button type="button" id="na">Add item</button></div></div>' +
        '<div class="panel"><h2>Stock in (purchase)</h2><div class="bar"><label>Item<select id="si"></select></label><label>Quantity<input type="number" id="sq" min="1" style="width:70px"></label><label>Vendor<input id="sv" maxlength="80"></label><label>Rate per unit (Rs)<input type="number" id="sr" min="0" style="width:80px"></label><label>Date<input type="date" id="sd"></label><button type="button" id="sb">Add stock</button></div></div>' +
        '<div class="panel"><h2>Stock out (issue)</h2><div class="bar"><label>Item<select id="oi"></select></label><label>Quantity<input type="number" id="oq" min="1" style="width:70px"></label><label>Issue to<select id="ot"><option value="staff">Staff</option><option value="class">Class</option><option value="student">Student</option></select></label><label>Who<select id="ow"></select></label><label>Reason<input id="or" maxlength="120"></label><button type="button" id="ob">Issue</button></div></div>' +
        '<div class="panel"><h2>Movement ledger</h2><div class="bar"><label>Item<select id="li"></select></label></div><div id="ll"></div></div>' +
        '<div class="panel"><h2>Asset register</h2><div id="al"></div><div class="bar"><label>Item<input id="ai" maxlength="80"></label><label>Tag number<input id="at" maxlength="30" size="10"></label><label>Location<input id="alc" maxlength="80"></label><label>Condition<select id="ac">' + sel(CONDS, esc) + '</select></label><label>Purchase date<input type="date" id="ad"></label><label>Value (Rs)<input type="number" id="av" min="0" style="width:90px"></label><button type="button" id="aa">Add asset</button><button type="button" class="sec" id="acsv">Download CSV</button></div></div>';
      $('#sd').value = todayIso();
      let items = [], tg = { staff: [], classes: [], students: [] };
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      const opt = (l) => l.map((i) => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('');
      const stock = async () => {
        items = await api('GET', '/inventory/items' + ($('#ic').value ? '?category=' + $('#ic').value : ''));
        const all = $('#ic').value ? await api('GET', '/inventory/items') : items;
        $('#il').innerHTML = items.length ? table(['Item', 'Category', 'In hand', 'Reorder at', 'Price', 'Status', ''], items.map((i) => '<tr><td>' + esc(i.name) + '</td><td>' + esc(i.category) + '</td><td>' + i.stock + ' ' + esc(i.unit) + '</td><td>' + i.reorder_level + '</td><td>' + (i.sale_price ? money(i.sale_price) : '-') + '</td><td>' + (i.low ? '<b style="color:#b00020">LOW</b>' : 'OK') + '</td><td><button type="button" class="sec dx" data-id="' + i.id + '">Delete</button></td></tr>')) : '<p class="muted">No items.</p>';
        const o = opt(all); $('#si').innerHTML = o; $('#oi').innerHTML = o;
        const lv = $('#li').value; $('#li').innerHTML = '<option value="">All items</option>' + o; $('#li').value = lv;
      };
      const ledger = async () => {
        const l = await api('GET', '/inventory/ledger' + ($('#li').value ? '?item_id=' + $('#li').value : ''));
        $('#ll').innerHTML = l.length ? table(['Date', 'Item', 'Type', 'Qty', 'Rate', 'Vendor / to', 'Reason'], l.map((m) => '<tr><td>' + esc(m.day) + '</td><td>' + esc(m.item) + '</td><td>' + (m.kind === 'in' ? 'In' : m.kind === 'sale' ? 'Sale' : 'Out') + '</td><td>' + (m.kind === 'in' ? '+' : '-') + m.qty + '</td><td>' + (m.rate ? money(m.rate) : '-') + '</td><td>' + esc(m.vendor || (m.target_type ? m.target_type + ': ' + m.target_name : '')) + '</td><td>' + esc(m.reason || '') + '</td></tr>')) : '<p class="muted">No movements yet.</p>';
      };
      const who = () => { const t = $('#ot').value; $('#ow').innerHTML = t === 'staff' ? opt(tg.staff) : t === 'class' ? opt(tg.classes) : tg.students.map((s) => '<option value="' + s.id + '">' + esc(s.name + ' (' + s.class + ')') + '</option>').join(''); };
      const assets = async () => {
        const a = await api('GET', '/inventory/assets');
        $('#al').innerHTML = a.length ? table(['Tag', 'Item', 'Location', 'Condition', 'Purchased', 'Value', ''], a.map((x) => '<tr><td>' + esc(x.tag) + '</td><td>' + esc(x.item) + '</td><td>' + esc(x.location || '') + '</td><td><select class="cd" data-id="' + x.id + '">' + CONDS.map((c) => '<option' + (c === x.condition ? ' selected' : '') + ' value="' + c + '">' + cap(c) + '</option>').join('') + '</select></td><td>' + esc(x.purchase_date || '-') + '</td><td>' + money(x.value) + '</td><td><button type="button" class="sec ad" data-id="' + x.id + '">Delete</button></td></tr>')) : '<p class="muted">No assets yet.</p>';
      };
      const all = async () => { await stock(); await ledger(); };
      $('#ic').onchange = () => run(stock); $('#li').onchange = () => run(ledger); $('#ot').onchange = who;
      $('#na').onclick = () => run(async () => { await api('POST', '/inventory/items', { name: $('#nn').value, category: $('#nc').value, unit: $('#nu').value, reorder_level: Number($('#nr').value), sale_price: Number($('#np').value) }); $('#nn').value = ''; toast('Item added'); await all(); });
      $('#il').onclick = (e) => run(async () => { const d = e.target.closest('.dx'); if (d && confirm('Delete this item and its history?')) { await api('DELETE', '/inventory/items/' + d.dataset.id); await all(); } });
      $('#sb').onclick = () => run(async () => { await api('POST', '/inventory/stock-in', { item_id: Number($('#si').value), qty: Number($('#sq').value), vendor: $('#sv').value, rate: Number($('#sr').value), day: $('#sd').value }); toast('Stock added'); $('#sq').value = ''; await all(); });
      $('#ob').onclick = () => run(async () => { await api('POST', '/inventory/stock-out', { item_id: Number($('#oi').value), qty: Number($('#oq').value), target_type: $('#ot').value, target_id: Number($('#ow').value), reason: $('#or').value }); toast('Issued'); $('#oq').value = ''; $('#or').value = ''; await all(); });
      $('#aa').onclick = () => run(async () => { await api('POST', '/inventory/assets', { item: $('#ai').value, tag: $('#at').value, location: $('#alc').value, condition: $('#ac').value, purchase_date: $('#ad').value, value: $('#av').value === '' ? 0 : Number($('#av').value) }); ['#ai', '#at', '#alc', '#ad', '#av'].forEach((k) => { $(k).value = ''; }); toast('Asset added'); await assets(); });
      $('#al').onclick = (e) => run(async () => { const d = e.target.closest('.ad'); if (d && confirm('Delete this asset?')) { await api('DELETE', '/inventory/assets/' + d.dataset.id); await assets(); } });
      $('#al').onchange = (e) => run(async () => { const c = e.target.closest('.cd'); if (c) { await api('PUT', '/inventory/assets/' + c.dataset.id, { condition: c.value }); toast('Updated'); } });
      $('#acsv').onclick = () => dl('/inventory/assets.csv');
      tg = await api('GET', '/inventory/targets'); who();
      await all(); await assets();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'inventory_shop', label: 'Uniform and book shop', roles: 'a', group: 'Facilities', feature: 'inventory',
    view: async (el, { api, esc, toast, table, hint, money, $ }) => {
      el.innerHTML = '<h1>Uniform and book shop</h1>' + hint('Sell uniform and books to a student. Stock goes down automatically and you can print a receipt. A sale is refused if there is not enough stock.') +
        '<div class="panel"><h2>New sale</h2><div class="bar"><label>Student<select id="ss"></select></label><label>Payment<select id="sm"><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option></select></label></div><div id="sl"></div><p>Total: <b id="st">Rs 0</b> <button type="button" id="sb">Sell and make receipt</button></p></div>' +
        '<div class="panel"><h2>Recent sales</h2><div id="sh"></div></div>';
      let items = [];
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      const qs = () => Array.from(el.querySelectorAll('.q'));
      const tot = () => { $('#st').textContent = money(qs().reduce((a, x) => a + (Number(x.value) || 0) * (items.find((i) => String(i.id) === x.dataset.id) || {}).sale_price, 0)); };
      const hist = async () => { const l = await api('GET', '/inventory/sales'); $('#sh').innerHTML = l.length ? table(['Receipt', 'Date', 'Student', 'Class', 'Total', 'Paid by', ''], l.map((r) => '<tr><td>' + esc(r.receipt_no) + '</td><td>' + esc(r.day) + '</td><td>' + esc(r.student) + '</td><td>' + esc(r.class) + '</td><td>' + money(r.total) + '</td><td>' + esc(r.mode) + '</td><td><button type="button" class="sec pr" data-id="' + r.id + '">Print</button></td></tr>')) : '<p class="muted">No sales yet.</p>'; };
      const stock = async () => {
        items = (await api('GET', '/inventory/items')).filter((i) => i.category === 'uniform' || i.category === 'books');
        $('#sl').innerHTML = items.length ? table(['Item', 'Price', 'In hand', 'Quantity'], items.map((i) => '<tr><td>' + esc(i.name) + '</td><td>' + money(i.sale_price) + '</td><td>' + i.stock + (i.low ? ' <b style="color:#b00020">LOW</b>' : '') + '</td><td><input type="number" class="q" data-id="' + i.id + '" min="0" max="' + i.stock + '" value="0" style="width:60px"></td></tr>')) : '<p class="muted">No uniform or book items yet. Add them under Inventory.</p>';
        qs().forEach((x) => { x.oninput = tot; }); tot();
      };
      const print = async (id) => {
        const r = await api('GET', '/inventory/sales/' + id), w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print');
        w.document.write('<!doctype html><title>' + esc(r.receipt_no) + '</title><body style="font:14px sans-serif;max-width:420px;margin:20px auto"><h2 style="text-align:center;margin:0">' + esc(r.school) + '</h2><p style="text-align:center;margin:2px 0 12px">Shop receipt</p><p>Receipt: <b>' + esc(r.receipt_no) + '</b><br>Date: ' + esc(r.day) + '<br>Student: ' + esc(r.student) + ' (' + esc(r.class) + ', ' + esc(r.code) + ')</p><table style="width:100%;border-collapse:collapse"><tr><th align="left">Item</th><th>Qty</th><th align="right">Rate</th><th align="right">Amount</th></tr>' +
          r.lines.map((l) => '<tr><td>' + esc(l.name) + '</td><td align="center">' + l.qty + '</td><td align="right">' + l.rate + '</td><td align="right">' + l.amount + '</td></tr>').join('') + '</table><hr><p style="text-align:right"><b>Total: Rs ' + r.total + '</b> (' + esc(r.mode) + ')</p><script>window.onload=function(){window.print()}<\/script></body>');
        w.document.close();
      };
      $('#sb').onclick = () => run(async () => {
        const its = qs().map((x) => ({ item_id: Number(x.dataset.id), qty: Number(x.value) })).filter((x) => x.qty > 0);
        const r = await api('POST', '/inventory/sales', { student_id: Number($('#ss').value), items: its, mode: $('#sm').value });
        toast('Sold, receipt ' + r.receipt_no); await stock(); await hist(); await print(r.id);
      });
      $('#sh').onclick = (e) => run(async () => { const b = e.target.closest('.pr'); if (b) await print(b.dataset.id); });
      const tg = await api('GET', '/inventory/targets');
      $('#ss').innerHTML = tg.students.map((s) => '<option value="' + s.id + '">' + esc(s.name + ' (' + s.class + ')') + '</option>').join('');
      await stock(); await hist();
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  const printDoc = (title, body) => {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    const d = f.contentWindow.document; d.open();
    d.write('<!doctype html><title>' + title + '</title><style>body{font-family:Arial,sans-serif;margin:8mm}h2,h3{margin:6px 0}table{border-collapse:collapse;width:100%;margin-bottom:12px}td,th{border:1px solid #333;padding:4px 6px;font-size:12px;text-align:left}.pg{page-break-after:always}</style>' + body);
    d.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 300);
  };
  const fmtLeft = (ms) => { if (ms <= 0) return 'Deadline passed'; const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60); return d + ' d ' + hh + ' h ' + (m % 60) + ' min left'; };
  const localVal = (iso) => { if (!iso) return ''; const d = new Date(iso), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };

  P.push({ id: 'invigil', label: 'Invigilation duty', roles: 'at', group: 'Academics', feature: 'invigil',
    view: async (el, { api, esc, toast, hint, dl, me }) => {
      const fail = (e) => toast(e.message || 'Something went wrong');
      const isAdmin = me.role === 'admin';
      el.innerHTML = '<h1>Invigilation duty</h1>' + hint(isAdmin ? 'Assign teachers to exam rooms for every date and slot of the datesheet. Nobody is put in two rooms at once or on a day of approved leave.' : 'Your exam invigilation duties.');
      if (!isAdmin) {
        const r = await api('GET', '/invigil/mine');
        el.insertAdjacentHTML('beforeend', '<div class="card"><table><tr><th>Exam</th><th>Date</th><th>Time</th><th>Room</th></tr>' + (r.length ? r.map((x) => '<tr><td>' + esc(x.exam) + '</td><td>' + esc(x.day) + '</td><td>' + esc(x.start_time) + ' - ' + esc(x.end_time) + '</td><td>' + esc(x.room) + '</td></tr>').join('') : '<tr><td colspan="4">No duties assigned to you.</td></tr>') + '</table></div>');
        return;
      }
      const exams = await api('GET', '/invigil/exams'), staff = await api('GET', '/invigil/staff');
      if (!exams.length) { el.insertAdjacentHTML('beforeend', '<div class="card">No exams yet.</div>'); return; }
      el.insertAdjacentHTML('beforeend', '<div class="card"><div class="row"><label>Exam <select id="iv_ex">' + exams.map((e) => '<option value="' + e.id + '">' + esc(e.name) + '</option>').join('') + '</select></label> <label>Per room <select id="iv_per"><option>1</option><option>2</option><option>3</option></select></label> <button id="iv_auto">Auto-assign</button> <label><input type="checkbox" id="iv_clr"> start afresh</label> <button class="sec" id="iv_pd">Print chart by day</button> <button class="sec" id="iv_pt">Print chart by teacher</button> <button class="sec" id="iv_csv">Download CSV</button></div></div><div id="iv_body"></div>');
      const g = (i) => el.querySelector('#' + i);
      let data = null;
      const ex = () => +g('iv_ex').value;
      async function load() {
        data = await api('GET', '/invigil/roster?exam_id=' + ex());
        const by = (sl, r) => data.duties.filter((d) => d.day === sl.day && d.start_time === sl.start && d.room_id === r.id);
        g('iv_body').innerHTML = (data.slots.length ? data.slots.map((sl) => '<div class="card"><h3>' + esc(sl.day) + ', ' + esc(sl.start) + ' - ' + esc(sl.end) + ' <span class="muted">(' + sl.papers + ' papers)</span></h3><table><tr><th>Room</th><th>Invigilators</th><th></th></tr>' + sl.rooms.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + (by(sl, r).map((d) => esc(d.staff) + ' <a href="#" data-iv-d="' + d.id + '">remove</a>').join(', ') || '<span class="muted">none</span>') + '</td><td><select data-iv-s="' + esc(sl.day + '|' + sl.start + '|' + sl.end + '|' + r.id) + '"><option value="">Add...</option>' + staff.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></td></tr>').join('') + '</table></div>').join('') : '<div class="card">This exam has no datesheet yet. Enter it under ID cards and datesheet.</div>') +
          '<div class="card"><h3>Duties per teacher</h3><table><tr><th>Teacher</th><th>Duties</th></tr>' + data.load.map((l) => '<tr><td>' + esc(l.name) + '</td><td>' + l.n + '</td></tr>').join('') + '</table></div>';
        g('iv_body').querySelectorAll('[data-iv-d]').forEach((a) => a.onclick = async (ev) => { ev.preventDefault(); try { await api('DELETE', '/invigil/duty/' + a.dataset.ivD); load(); } catch (e) { fail(e); } });
        g('iv_body').querySelectorAll('[data-iv-s]').forEach((s) => s.onchange = async () => {
          if (!s.value) return; const [day, start, end, room] = s.dataset.ivS.split('|');
          try { await api('POST', '/invigil/duty', { exam_id: ex(), day, start, end, room_id: +room, staff_id: +s.value }); toast('Assigned'); } catch (e) { fail(e); }
          load();
        });
      }
      g('iv_ex').onchange = () => load().catch(fail);
      g('iv_auto').onclick = async () => { try { const r = await api('POST', '/invigil/auto', { exam_id: ex(), per_room: +g('iv_per').value, clear: g('iv_clr').checked }); toast(r.made + ' duties assigned' + (r.short.length ? '. Could not fill: ' + r.short.slice(0, 3).join('; ') : '')); load(); } catch (e) { fail(e); } };
      g('iv_csv').onclick = () => dl('/invigil/csv?exam_id=' + ex());
      const title = () => esc(exams.find((e) => e.id === ex()).name);
      g('iv_pd').onclick = () => {
        if (!data || !data.duties.length) return toast('Nothing to print yet');
        const days = [...new Set(data.duties.map((d) => d.day))];
        printDoc('Duty chart', days.map((day) => '<div class="pg"><h2>Invigilation duty chart - ' + title() + '</h2><h3>' + esc(day) + '</h3><table><tr><th>Time</th><th>Room</th><th>Invigilators</th></tr>' + data.slots.filter((s) => s.day === day).map((sl) => sl.rooms.map((r) => '<tr><td>' + esc(sl.start) + ' - ' + esc(sl.end) + '</td><td>' + esc(r.name) + '</td><td>' + esc(data.duties.filter((d) => d.day === day && d.start_time === sl.start && d.room_id === r.id).map((d) => d.staff).join(', ') || '-') + '</td></tr>').join('')).join('') + '</table></div>').join(''));
      };
      g('iv_pt').onclick = () => {
        if (!data || !data.duties.length) return toast('Nothing to print yet');
        const names = [...new Set(data.duties.map((d) => d.staff))];
        printDoc('Duty chart', '<h2>Invigilation duty by teacher - ' + title() + '</h2>' + names.map((n) => '<h3>' + esc(n) + '</h3><table><tr><th>Date</th><th>Time</th><th>Room</th></tr>' + data.duties.filter((d) => d.staff === n).map((d) => '<tr><td>' + esc(d.day) + '</td><td>' + esc(d.start_time) + ' - ' + esc(d.end_time) + '</td><td>' + esc(d.room) + '</td></tr>').join('') + '</table>').join(''));
      };
      load().catch(fail);
    } });

  P.push({ id: 'marks_deadline', label: 'Marks entry deadlines', roles: 'at', group: 'Academics', feature: 'invigil',
    view: async (el, { api, esc, toast, hint, me }) => {
      const fail = (e) => toast(e.message || 'Something went wrong');
      const isAdmin = me.role === 'admin';
      el.innerHTML = '<h1>Marks entry deadlines</h1>' + hint('Shows when marks must be entered for each exam and which class-subjects are done.') +
        '<div class="card"><b>Note:</b> the lock is advisory only. It is a reminder and does not block marks entry.</div><div id="iv_dl"></div><div class="card"><label>Exam status <select id="iv_mx"></select></label><div id="iv_ms"></div></div>';
      let list = await api('GET', '/invigil/deadlines');
      const cd = () => el.querySelectorAll('[data-iv-t]').forEach((s) => { s.textContent = fmtLeft(new Date(s.dataset.ivT) - Date.now()); });
      function draw() {
        el.querySelector('#iv_dl').innerHTML = '<div class="card"><table><tr><th>Exam</th><th>Deadline</th><th>Countdown</th><th>Lock</th>' + (isAdmin ? '<th></th>' : '') + '</tr>' + list.map((d) => '<tr><td>' + esc(d.name) + '</td><td>' + (isAdmin ? '<input type="datetime-local" data-iv-in="' + d.exam_id + '" value="' + localVal(d.deadline) + '">' : (d.deadline ? esc(new Date(d.deadline).toLocaleString()) : 'Not set')) + '</td><td>' + (d.deadline ? '<span data-iv-t="' + esc(d.deadline) + '"></span>' : '-') + '</td><td>' + (isAdmin ? '<input type="checkbox" data-iv-lk="' + d.exam_id + '"' + (d.locked ? ' checked' : '') + '>' : (d.locked ? 'Locked (advisory)' : 'Open')) + '</td>' + (isAdmin ? '<td><button data-iv-sv="' + d.exam_id + '">Save</button></td>' : '') + '</tr>').join('') + '</table></div>';
        cd();
        el.querySelectorAll('[data-iv-sv]').forEach((b) => b.onclick = async () => {
          const id = b.dataset.ivSv, v = el.querySelector('[data-iv-in="' + id + '"]').value;
          try { await api('PUT', '/invigil/deadlines/' + id, { deadline: v || null, locked: el.querySelector('[data-iv-lk="' + id + '"]').checked }); toast('Saved'); list = await api('GET', '/invigil/deadlines'); draw(); } catch (e) { fail(e); }
        });
      }
      draw();
      const tick = setInterval(() => { if (!document.body.contains(el)) clearInterval(tick); else cd(); }, 30000);
      const mx = el.querySelector('#iv_mx'); mx.innerHTML = list.map((d) => '<option value="' + d.exam_id + '">' + esc(d.name) + '</option>').join('');
      async function status() {
        if (!mx.value) return;
        const r = await api('GET', '/invigil/marks-status?exam_id=' + mx.value);
        el.querySelector('#iv_ms').innerHTML = '<table><tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Marks entered</th><th>Status</th></tr>' + (r.length ? r.map((x) => '<tr><td>' + esc(x.class) + '</td><td>' + esc(x.subject) + '</td><td>' + esc(x.teachers || '-') + '</td><td>' + x.entered + ' of ' + x.students + '</td><td>' + (x.students && x.entered >= x.students ? 'Complete' : x.entered ? 'Partly entered' : 'Not started') + '</td></tr>').join('') : '<tr><td colspan="5">Nothing to show.</td></tr>') + '</table>';
      }
      mx.onchange = () => status().catch(fail);
      status().catch(fail);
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
  if (!document.getElementById('lib2-css')) {
    const st = document.createElement('style'); st.id = 'lib2-css';
    st.textContent = '.l2lab{display:inline-block;border:1px dashed #999;padding:6px 8px;margin:4px;width:210px;text-align:center;vertical-align:top;font-size:12px;background:#fff}.l2card{display:inline-block;border:1px solid #444;border-radius:8px;padding:8px 10px;margin:6px;width:260px;vertical-align:top;background:#fff;font-size:12px}.l2card b{font-size:14px}@media print{body *{visibility:hidden}#l2print,#l2print *{visibility:visible}#l2print{position:absolute;left:0;top:0}}';
    document.head.appendChild(st);
  }
  // Code 39 barcode as hand-written SVG (no libraries)
  const C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn' };
  function code39(text, h) {
    const s = '*' + String(text).toUpperCase().replace(/[^0-9A-Z.\- ]/g, '') + '*', n = 1, w = 3; let x = 10, bars = '';
    for (const ch of s) { const p = C39[ch]; for (let i = 0; i < 9; i++) { const wd = p[i] === 'w' ? w : n; if (i % 2 === 0) bars += '<rect x="' + x + '" y="0" width="' + wd + '" height="' + h + '" fill="#000"/>'; x += wd; } x += n; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (x + 10) + ' ' + h + '" width="190" height="' + Math.round(h * 190 / (x + 10)) + '" role="img" aria-label="Barcode ' + s.replace(/\*/g, '') + '">' + bars + '</svg>';
  }
  window.SCHOOL_PLUGINS.push({ id: 'library2', label: 'Library desk', roles: 'at', group: 'Facilities', feature: 'library',
    view: async (el, { api, esc, toast, table, opts, hint, money, $ }) => {
      const classes = await api('GET', '/classes');
      el.innerHTML = '<h1>Library desk</h1>' + hint('Issue and return books here. The loan period, the number of books a child may hold and the fine per day come from the rules below. A child with an unpaid fine cannot borrow. If every copy is out, reserve the book; the next student in the queue is shown as <b>ready</b> when it comes back.') +
        '<div class="panel"><h2>Issue a book</h2><div class="bar"><label>Book<select id="l2b"></select></label><label>Class<select id="l2c">' + opts(classes) + '</select></label><label>Student<select id="l2s"></select></label><button type="button" id="l2i">Issue</button><button type="button" class="sec" id="l2r">Reserve instead</button></div></div>' +
        '<div class="panel"><h2>Books out</h2><div id="l2o"></div></div><div class="panel"><h2>Reservations</h2><div id="l2v"></div></div>' +
        '<div class="panel"><h2>Overdue fines to collect</h2><div id="l2f"></div></div>' +
        '<div class="panel"><h2>Library rules</h2><div class="bar"><label>Loan days<input type="number" id="r1" min="1" max="120"></label><label>Books per student<input type="number" id="r2" min="1" max="20"></label><label>Books per staff<input type="number" id="r3" min="1" max="50"></label><label>Fine per day (Rs)<input type="number" id="r4" min="0" max="1000"></label><button type="button" id="rs">Save rules</button></div><p class="muted">Staff borrowing is not recorded in the library yet, so the staff limit is saved for later.</p></div>';
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      let rules;
      const students = async () => { const l = await api('GET', '/library2/students?class_id=' + $('#l2c').value); $('#l2s').innerHTML = l.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (roll ' + s.roll + ')</option>').join(''); };
      const draw = async () => {
        const d = await api('GET', '/library2/desk'); rules = d.rules;
        $('#l2b').innerHTML = d.books.map((b) => '<option value="' + b.id + '">' + esc(b.title) + ' (' + b.available + ' of ' + b.copies + ' free' + (b.reserved ? ', ' + b.reserved + ' reserved' : '') + ')</option>').join('');
        $('#l2o').innerHTML = d.loans.length ? table(['Book', 'Student', 'Issued', 'Due', ''], d.loans.map((i) => '<tr><td>' + esc(i.title) + '</td><td>' + esc(i.name) + ' (' + esc(i.class) + ')</td><td>' + i.issued_on + '</td><td>' + i.due_on + (i.late_days ? ' <span class="tag bad">' + i.late_days + ' day(s) late, fine ' + money(i.fine) + '</span>' : '') + '</td><td><button type="button" class="rt" data-id="' + i.id + '">Return</button></td></tr>')) : '<p class="muted">No books are out.</p>';
        $('#l2v').innerHTML = d.reservations.length ? table(['Book', 'Student', 'Asked on', 'Place', 'Status', ''], d.reservations.map((v) => '<tr><td>' + esc(v.title) + '</td><td>' + esc(v.name) + ' (' + esc(v.class) + ')</td><td>' + v.asked_on + '</td><td>' + v.place + '</td><td>' + (v.status === 'ready' ? '<span class="tag">Ready, copy is waiting</span>' : 'Waiting') + '</td><td><button type="button" class="sec cx" data-id="' + v.id + '">Cancel</button></td></tr>')) : '<p class="muted">No reservations.</p>';
        $('#r1').value = rules.loan_days; $('#r2').value = rules.max_student; $('#r3').value = rules.max_staff; $('#r4').value = rules.fine_per_day;
        const f = await api('GET', '/library2/fines?status=pending');
        $('#l2f').innerHTML = f.length ? table(['Student', 'Book', 'Days late', 'Fine', ''], f.map((x) => '<tr><td>' + esc(x.name) + ' (' + esc(x.class) + ')</td><td>' + esc(x.title) + '</td><td>' + x.late_days + '</td><td>' + money(x.amount) + '</td><td><button type="button" class="fp" data-id="' + x.id + '" data-a="pay">Collected</button> <button type="button" class="sec fp" data-id="' + x.id + '" data-a="waive">Waive</button></td></tr>')) : '<p class="muted">No unpaid fines.</p>';
      };
      $('#l2c').onchange = () => run(students);
      $('#l2i').onclick = () => run(async () => { const r = await api('POST', '/library2/issue', { book_id: Number($('#l2b').value), student_id: Number($('#l2s').value) }); toast('Issued for ' + r.loan_days + ' days.'); await draw(); });
      $('#l2r').onclick = () => run(async () => { await api('POST', '/library2/reservations', { book_id: Number($('#l2b').value), student_id: Number($('#l2s').value) }); toast('Reserved.'); await draw(); });
      $('#rs').onclick = () => run(async () => { await api('PUT', '/library2/rules', { loan_days: Number($('#r1').value), max_student: Number($('#r2').value), max_staff: Number($('#r3').value), fine_per_day: Number($('#r4').value) }); toast('Rules saved.'); await draw(); });
      el.onclick = (e) => run(async () => {
        const r = e.target.closest('.rt'), c = e.target.closest('.cx'), f = e.target.closest('.fp');
        if (r) { const x = await api('POST', '/library2/return/' + r.dataset.id); toast((x.fine ? 'Returned late. Fine ' + money(x.fine) + '. ' : 'Returned. ') + (x.reserved_for ? 'Held for ' + x.reserved_for + '.' : '')); await draw(); }
        else if (c) { await api('DELETE', '/library2/reservations/' + c.dataset.id); await draw(); }
        else if (f) { await api('POST', '/library2/fines/' + f.dataset.id + '/' + f.dataset.a, {}); toast(f.dataset.a === 'pay' ? 'Fine collected.' : 'Fine waived.'); await draw(); }
      });
      await students(); await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'library2rep', label: 'Library reports', roles: 'at', group: 'Facilities', feature: 'library',
    view: async (el, { api, esc, toast, table, opts, hint, money, $, dl }) => {
      const classes = await api('GET', '/classes');
      el.innerHTML = '<h1>Library reports</h1>' + hint('See what is read most, who reads most, which classes borrow, books nobody has borrowed, overdue loans and fines. Print barcode labels for books and cards for members, and add many books at once from a CSV file.') +
        '<div id="l2s"></div><div class="panel"><h2>Overdue books</h2><div id="l2od"></div></div><div class="panel"><h2>Fine history</h2><div id="l2fh"></div></div>' +
        '<div class="panel"><h2>Add books from a file</h2><div class="bar"><a href="#" id="l2t">Download template</a><input type="file" id="l2file" accept=".csv,text/csv"><button type="button" id="l2chk" class="sec">Check file</button><button type="button" id="l2imp">Import</button></div><div id="l2res"></div></div>' +
        '<div class="panel"><h2>Print labels and cards</h2><div class="bar"><button type="button" id="l2pl">Book barcode labels</button><label>Class<select id="l2mc">' + opts(classes, '', 'All classes') + '</select></label><button type="button" id="l2pm">Member cards</button><button type="button" class="sec" id="l2pp">Print</button></div><div id="l2print"></div></div>';
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      const s = await api('GET', '/library2/stats');
      const mini = (t, h, rows) => '<div class="panel"><h2>' + t + '</h2>' + (rows.length ? table(h, rows) : '<p class="muted">Nothing yet.</p>') + '</div>';
      const fines = Object.fromEntries(s.fines.map((f) => [f.status, f]));
      $('#l2s').innerHTML = '<p>Fines: pending <b>' + money((fines.pending || { amount: 0 }).amount) + '</b>, collected <b>' + money((fines.paid || { amount: 0 }).amount) + '</b>, waived <b>' + money((fines.waived || { amount: 0 }).amount) + '</b>.</p><div class="grid2">' +
        mini('Most borrowed books', ['Book', 'Times'], s.top.map((r) => '<tr><td>' + esc(r.title) + '</td><td>' + r.n + '</td></tr>')) +
        mini('Most active readers', ['Student', 'Class', 'Books'], s.readers.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + r.n + '</td></tr>')) +
        mini('Borrowing by class', ['Class', 'Loans', 'Students'], s.byClass.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + r.n + '</td><td>' + r.students + '</td></tr>')) +
        mini('Never borrowed', ['Book', 'Copies'], s.never.map((r) => '<tr><td>' + esc(r.title) + '</td><td>' + r.copies + '</td></tr>')) + '</div>';
      const od = await api('GET', '/library2/overdue');
      $('#l2od').innerHTML = od.length ? table(['Student', 'Class', 'Book', 'Due', 'Days late', 'Fine so far'], od.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.title) + '</td><td>' + r.due_on + '</td><td>' + r.late_days + '</td><td>' + money(r.fine) + '</td></tr>')) : '<p class="muted">Nothing is overdue.</p>';
      const fh = await api('GET', '/library2/fines');
      $('#l2fh').innerHTML = fh.length ? table(['Student', 'Book', 'Days late', 'Fine', 'Status', 'Settled'], fh.map((r) => '<tr><td>' + esc(r.name) + ' (' + esc(r.class) + ')</td><td>' + esc(r.title) + '</td><td>' + r.late_days + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.status) + '</td><td>' + (r.settled_on || '') + '</td></tr>')) : '<p class="muted">No fines yet.</p>';
      const up = async (dry) => {
        const f = $('#l2file').files[0]; if (!f) return toast('Choose a CSV file first.');
        const r = await fetch('/api/library2/books/import' + (dry ? '?dry=1' : ''), { method: 'POST', headers: { 'content-type': 'text/csv', 'x-requested-with': 'school-app' }, body: await f.text(), credentials: 'same-origin' }), j = await r.json();
        if (!r.ok) return toast(j.error || 'Upload failed');
        $('#l2res').innerHTML = '<p>' + (j.errors.length ? '<b>Nothing saved.</b> Fix these rows:' : dry ? 'File is fine: ' + j.counts.added + ' new, ' + j.counts.updated + ' existing (copies added).' : 'Imported: ' + j.counts.added + ' new, ' + j.counts.updated + ' existing.') + '</p>' + (j.errors.length ? '<ul>' + j.errors.map((e) => '<li>Line ' + e.line + ': ' + esc(e.error) + '</li>').join('') + '</ul>' : '');
      };
      $('#l2t').onclick = (e) => { e.preventDefault(); dl('/library2/books/template'); };
      $('#l2chk').onclick = () => run(() => up(true)); $('#l2imp').onclick = () => run(() => up(false));
      $('#l2pl').onclick = () => run(async () => { const l = await api('GET', '/library2/labels'); $('#l2print').innerHTML = l.map((b) => '<div class="l2lab">' + code39(b.code, 40) + '<br><b>' + esc(b.code) + '</b><br>' + esc(b.title) + (b.shelf ? '<br>Shelf ' + esc(b.shelf) : '') + '</div>').join('') || '<p class="muted">No books.</p>'; });
      $('#l2pm').onclick = () => run(async () => { const l = await api('GET', '/library2/members?class_id=' + $('#l2mc').value); $('#l2print').innerHTML = l.map((m) => '<div class="l2card"><b>Library member</b><br>' + esc(m.name) + '<br>Class ' + esc(m.class) + ', roll ' + m.roll + '<br>' + code39(m.code, 36) + '<br>' + esc(m.code) + '</div>').join('') || '<p class="muted">No students.</p>'; });
      $('#l2pp').onclick = () => window.print();
    } });
})();

})();
;(function(){
(function () {
  const run = (toast, fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || 'Failed'); } };
  window.SCHOOL_PLUGINS.push({ id: 'lostfound', label: 'Lost and found', roles: 'at', group: 'Daily work', feature: 'lostfound',
    view: async (el, { api, esc, toast, table, hint, openModal, me, $, dl }) => {
      const adm = me.role === 'admin';
      el.innerHTML = '<h1>Lost and found</h1>' + hint('<b>What this is for:</b> write down every item found around school and mark it claimed when a student collects it. Items unclaimed for over 30 days are flagged so you can clear them.') +
        '<div class="panel"><h2>Log a found item</h2><div class="bar"><label>Item<input id="lfd_d" maxlength="200"></label><label>Found where<input id="lfd_w" maxlength="120"></label><label>Date found<input type="date" id="lfd_o"></label><button type="button" id="lfd_add">Add</button></div></div>' +
        '<div class="panel"><h2>Items</h2><div class="bar"><label>Show<select id="lfd_v"><option value="">All</option><option value="unclaimed">Unclaimed</option><option value="overdue">Unclaimed over 30 days</option><option value="claimed">Claimed</option></select></label><button type="button" id="lfd_csv">Download CSV</button></div><div id="lfd_l"></div></div>';
      const R = (fn) => run(toast, fn);
      const vq = () => ($('#lfd_v').value ? '?view=' + $('#lfd_v').value : '');
      async function list() {
        const l = await api('GET', '/lostfound/items' + vq());
        $('#lfd_l').innerHTML = l.length ? table(['Item', 'Found where', 'Found on', 'Status', ''], l.map((i) => '<tr><td>' + esc(i.description) + '</td><td>' + esc(i.found_where) + '</td><td>' + esc(i.found_on) + '</td><td>' + (i.claimed ? 'Claimed by ' + esc(i.claimed_by || '-') + ' on ' + esc(i.claimed_on || '') + (i.claim_note ? ' (' + esc(i.claim_note) + ')' : '') : i.overdue ? '<span class="tag bad">Unclaimed over 30 days</span>' : 'Unclaimed') + '</td><td>' + (i.claimed ? '' : '<button type="button" class="lfd_claim" data-id="' + i.id + '">Mark claimed</button> ') + (adm ? '<button type="button" class="lfd_del" data-id="' + i.id + '">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No items.</p>';
      }
      async function claim(id) {
        const st = await api('GET', '/lostfound/students');
        openModal('<h3>Mark claimed</h3><div class="bar"><label>Claimed by<select id="lfd_cs">' + st.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (' + esc(s.class) + ')</option>').join('') + '</select></label><label>Date<input type="date" id="lfd_cd"></label><label>Note<input id="lfd_cn" maxlength="200"></label></div><p><button type="button" id="lfd_cok">Save</button> <button type="button" id="lfd_cx">Cancel</button></p>');
        document.getElementById('lfd_cx').onclick = () => { document.getElementById('modal').hidden = true; };
        document.getElementById('lfd_cok').onclick = R(async () => { await api('POST', '/lostfound/items/' + id + '/claim', { student_id: Number($('#lfd_cs').value), claimed_on: $('#lfd_cd').value || null, note: $('#lfd_cn').value }); document.getElementById('modal').hidden = true; toast('Marked claimed'); await list(); });
      }
      $('#lfd_add').onclick = R(async () => { await api('POST', '/lostfound/items', { description: $('#lfd_d').value, found_where: $('#lfd_w').value, found_on: $('#lfd_o').value || null }); ['d', 'w', 'o'].forEach((k) => { $('#lfd_' + k).value = ''; }); toast('Added'); await list(); });
      $('#lfd_v').onchange = R(list);
      $('#lfd_csv').onclick = () => dl('/lostfound/items.csv' + vq());
      el.onclick = R(async (e) => { const c = e.target.closest('.lfd_claim'), d = e.target.closest('.lfd_del'); if (c) await claim(c.dataset.id); if (d) { await api('DELETE', '/lostfound/items/' + d.dataset.id); await list(); } });
      await list();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'plostfound', label: 'Lost and found', roles: 'p', group: 'School', feature: 'lostfound',
    view: async (el, { api, esc, toast, table, hint }) => {
      try {
        const l = await api('GET', '/parent/lostfound-items');
        el.innerHTML = '<h1>Lost and found</h1>' + hint('Items found at school in the last 60 days that nobody has claimed yet. If something is your child\'s, please visit the school office.') + (l.length ? table(['Item', 'Found where', 'Found on'], l.map((i) => '<tr><td>' + esc(i.description) + '</td><td>' + esc(i.found_where) + '</td><td>' + esc(i.found_on) + '</td></tr>')) : '<p class="muted">Nothing is waiting to be claimed.</p>');
      } catch (e) { toast(e.message || 'Failed'); }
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
  const st = document.createElement('style');
  st.textContent = '.md_grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.md_tile{display:block;border:1px solid #d8dde6;border-radius:8px;padding:12px;background:#fff;color:inherit;text-decoration:none}.md_tile:hover{border-color:#2f6fed}.md_tile h3{margin:0 0 6px;font-size:15px}.md_tile ul{margin:0;padding-left:18px}.md_big{font-size:26px;font-weight:600}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'myday', label: 'My day', roles: 't', group: 'Home', feature: 'myday',
    view: async (el, { api, esc, hint }) => {
      el.innerHTML = '<h1>My day</h1>';
      const r = await api('GET', '/myday');
      const tile = (route, title, body) => '<a class="md_tile" href="#' + route + '"><h3>' + esc(title) + '</h3>' + body + '</a>';
      const ul = (items) => '<ul>' + items.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
      const none = (t) => '<span class="muted">' + esc(t) + '</span>';
      let h = '<h1>My day</h1>' + hint('Everything that needs you today in one place: your periods, duties, attendance, approvals and messages. Click a box to open that screen.') + '<p class="muted">' + esc(r.date) + (r.school_day ? '' : ' (not a school day)') + '</p>';
      if (!r.staff) { el.innerHTML = h + '<p>Your login is not linked to a staff record yet, so your timetable cannot be shown. Ask the school office to link it.</p>' + (r.tasks && r.tasks.length ? '<div class="md_grid">' + tile('approvals', 'Tasks for me', ul(r.tasks.map((t) => esc(t.title)))) + '</div>' : ''); return; }
      const T = [];
      if (r.periods) T.push(tile('timetable', 'My periods today', r.periods.length ? ul(r.periods.map((p) => esc(p.period_name) + ' ' + esc(p.time) + ': ' + esc(p.class) + ', ' + esc(p.subject) + (p.kind === 'sub' ? ' (cover)' : '') + (p.covered_by ? ' (covered by ' + esc(p.covered_by) + ')' : ''))) : none('No periods today.')));
      if (r.duties) T.push(tile('invigil', 'Invigilation today', r.duties.length ? ul(r.duties.map((d) => esc(d.exam) + ' ' + esc(d.start_time) + '-' + esc(d.end_time) + ', room ' + esc(d.room))) : none('No duty today.')));
      if (r.attendance && r.attendance.length) T.push(tile('attendance', 'Attendance to mark', ul(r.attendance.map((a) => esc(a.name) + ': ' + (a.marked >= a.total && a.total ? 'done' : a.marked ? 'partly done (' + a.marked + ' of ' + a.total + ')' : 'not done')))));
      if (r.homework) T.push(tile(r.homework.review ? 'hwsub' : 'homework', 'Homework', (r.homework.review ? '<div class="md_big">' + r.homework.review + '</div><div>answers waiting for review</div>' : '') + (r.homework.recent.length ? ul(r.homework.recent.slice(0, 4).map((w) => esc(w.class) + ' ' + esc(w.subject) + ', due ' + esc(w.due))) : none('Nothing posted in the last 7 days.'))));
      if (r.leaves && r.leaves.length) T.push(tile('leave', 'Leave requests to approve', ul(r.leaves.map((l) => esc(l.student) + ' (' + esc(l.class) + ') ' + esc(l.from_day) + ' to ' + esc(l.to_day)))));
      if (r.requests) T.push(tile('approvals', 'My pending requests', r.requests.length ? ul(r.requests.map((x) => esc(x.title))) : none('None waiting.')));
      if (r.tasks) T.push(tile('approvals', 'Tasks for me', r.tasks.length ? ul(r.tasks.map((x) => esc(x.title) + (x.due ? ', due ' + esc(x.due) : ''))) : none('No open tasks.')));
      if (r.deadlines) T.push(tile('marks_deadline', 'Marks entry deadlines', r.deadlines.length ? ul(r.deadlines.map((d) => esc(d.exam) + ': ' + esc(d.deadline))) : none('None in the next 14 days.')));
      if (r.birthdays) T.push(tile('students', 'Birthdays today', r.birthdays.length ? ul(r.birthdays.map((b) => esc(b.name) + ' (' + esc(b.class) + ')')) : none('None today.')));
      if (r.events) T.push(tile('calendar', 'This week', r.events.length ? ul(r.events.map((e) => esc(e.title) + ' (' + esc(e.kind) + ') ' + esc(e.start_day) + (e.end_day !== e.start_day ? ' to ' + esc(e.end_day) : ''))) : none('No holidays or events this week.')));
      if (r.messages) T.push(tile('messages', 'Messages', '<div class="md_big">' + r.messages.messages + '</div><div>unread in ' + r.messages.threads + ' conversation(s)</div>'));
      el.innerHTML = h + '<div class="md_grid">' + T.join('') + '</div>';
    } });
})();

})();
;(function(){
// Parent portal: pages for role 'p' (parent). Child chosen in the sidebar switcher (me.child_id).
(function () {
  const st = document.createElement('style');
  st.textContent = '.kidsw{display:block;padding:10px 16px;color:#fff;font-size:12px}.kidsw select{width:100%;margin-top:4px}.pkid{display:flex;align-items:center;gap:12px;margin-bottom:12px}.pkid img{border-radius:50%;object-fit:cover;width:64px;height:64px;background:#e6eaf2}.pcal{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0}.pcal i{display:inline-block;width:30px;padding:4px 0;text-align:center;font-style:normal;font-size:12px;border-radius:4px;background:#e6eaf2}.pcal i.P{background:#dff3e5;color:#1b6b34}.pcal i.A{background:#fbe4e2;color:#a32}.pmsg{padding:6px 10px;margin:6px 0;border-radius:8px;background:#eef2f8}.pmsg.me{background:#dff3e5}';
  document.head.appendChild(st);
  const P = (id, label, group, feature, view) => window.SCHOOL_PLUGINS.push({ id, label, roles: 'p', group, feature, view });
  const K = (me) => me.child_id;
  const none = (el, t) => { el.innerHTML += '<p class="muted">' + t + '</p>'; };
  const head = (t, h, hint) => '<h1>' + t + '</h1>' + hint(h);
  const kidTop = (me, esc) => { const k = (me.children || []).find((x) => String(x.id) === String(me.child_id)); return k ? '<div class="pkid"><img alt="" src="/api/parent/children/' + k.id + '/photo?v=1" onerror="this.style.visibility=\'hidden\'"><div><b>' + esc(k.name) + '</b><br><span class="muted">Class ' + esc(k.class) + ', roll ' + esc(k.roll) + '</span></div></div>' : ''; };
  const noKid = (el, me) => { if (K(me)) return false; el.innerHTML = '<p class="muted">No child is linked to this login. Please ask the school office.</p>'; return true; };
  const cp = (k) => '/parent/children/' + k;

  P('ptoday', 'Today', 'Home', null, async (el, { api, esc, money, mlabel, hint, toast, table, me }) => {
    if (noKid(el, me)) return;
    const k = K(me), [s, bus, pays, cfg] = await Promise.all([api('GET', cp(k) + '/summary'), api('GET', cp(k) + '/bus').catch(() => null), api('GET', '/parent/payments').catch(() => []), api('GET', '/parent/pay/config').catch(() => ({}))]);
    const att = s.attendance, pr = att.filter((a) => a.status === 'P').length, ab = att.filter((a) => a.status === 'A').length;
    el.innerHTML = head('Today', 'A quick view of your child: attendance this month, fees due and the school bus.', hint) + kidTop(me, esc) +
      '<div class="cards"><div class="card"><div class="n">' + esc(s.today === 'P' ? 'Present' : s.today === 'A' ? 'Absent' : 'Not marked') + '</div><div class="l">Today</div></div><div class="card"><div class="n">' + pr + ' / ' + (pr + ab) + '</div><div class="l">Days present this month</div></div><div class="card"><div class="n">' + (s.fees.months_due ? money(s.fees.amount) : 'Nil') + '</div><div class="l">Fees due (' + s.fees.months_due + ' month(s))</div></div></div>' +
      '<div class="panel"><h2>Attendance this month</h2><div class="pcal">' + (att.length ? att.map((a) => '<i class="' + esc(a.status) + '" title="' + esc(a.day) + '">' + Number(a.day.slice(8)) + '</i>').join('') : '<span class="muted">Nothing marked yet.</span>') + '</div></div>' +
      '<div class="panel"><h2>Fees</h2>' + (s.fees.months_due ? '<p>Due: ' + s.fees.months.map((m) => esc(mlabel(m))).join(', ') + '</p>' + (cfg.provider ? '<div class="bar"><label>Months to pay<input id="pm" type="number" min="1" max="' + s.fees.months_due + '" value="' + s.fees.months_due + '" style="width:80px"></label><button type="button" id="pb">Pay online</button></div>' : '<p class="muted">Online payment is not on. Please pay at the school office.</p>') : '<p>All fees are paid. Thank you.</p>') +
      (pays.length ? '<h2>Recent payments</h2>' + table(['When', 'Child', 'Amount', 'Months', 'Status'], pays.slice(0, 5).map((p) => '<tr><td>' + esc(p.at) + '</td><td>' + esc(p.student) + '</td><td>' + money(p.amount) + '</td><td>' + p.months + '</td><td>' + esc(p.status) + '</td></tr>')) : '') + '</div>' +
      '<div class="panel"><h2>Bus</h2>' + (bus && bus.route ? '<p>' + esc(bus.route) + ' (' + esc(bus.bus || '') + ')' + (bus.live ? ' - <a href="' + esc(bus.map) + '" target="_blank" rel="noopener">bus is live, open map</a>' : ' - not live now') + '</p>' : '<p class="muted">No bus assigned.</p>') + '</div>';
    const b = el.querySelector('#pb');
    if (b) b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        const r = await api('POST', cp(k) + '/pay', { months: Number(el.querySelector('#pm').value) || 1 });
        if (r.provider === 'mock') { if (!confirm('Demo payment of ' + money(r.amount) + ' for ' + r.months + ' month(s). Pretend to pay?')) { b.disabled = false; return; } await api('POST', '/parent/pay/' + r.payment_id + '/confirm-mock', {}); toast('Payment received.'); el.innerHTML = ''; return window.dispatchEvent(new Event('hashchange')); }
        toast('This school uses an online gateway that works in the mobile app. Please pay there or at the office.');
      } catch (e) { /* toast shown */ }
      b.disabled = false;
    });
  });

  P('phomework', 'Homework', 'My child', 'homework', async (el, { api, esc, table, hint, me }) => {
    if (noKid(el, me)) return; const r = await api('GET', cp(K(me)) + '/homework');
    el.innerHTML = head('Homework', 'Homework set for your child\'s class.', hint) + (r.length ? table(['Subject', 'Task', 'Due'], r.map((x) => '<tr><td>' + esc(x.subject) + '</td><td>' + esc(x.task) + '</td><td>' + esc(String(x.due || '').slice(0, 10)) + '</td></tr>')) : '<p class="muted">No homework.</p>');
  });
  P('pdiary', 'Class diary', 'My child', 'diary', async (el, { api, esc, table, hint, me }) => {
    if (noKid(el, me)) return; const r = await api('GET', cp(K(me)) + '/diary');
    el.innerHTML = head('Class diary', 'What happened in class, plus personal notes from teachers.', hint) + (r.length ? table(['Date', 'Type', 'Subject', 'Note', 'By'], r.map((x) => '<tr><td>' + esc(x.day) + '</td><td>' + esc(x.kind) + (x.personal ? ' <span class="tag warn">personal</span>' : '') + '</td><td>' + esc(x.subject || '-') + '</td><td>' + esc(x.body) + '</td><td>' + esc(x.author) + '</td></tr>')) : '<p class="muted">Nothing yet.</p>');
  });
  P('preport', 'Report card', 'My child', 'exams', async (el, { api, esc, table, hint, me }) => {
    if (noKid(el, me)) return; const r = await api('GET', cp(K(me)) + '/report'), by = {};
    r.forEach((x) => { (by[x.exam] = by[x.exam] || []).push(x); });
    el.innerHTML = head('Report card', 'Marks for each exam.', hint) + (Object.keys(by).length ? Object.keys(by).map((e) => '<div class="panel"><h2>' + esc(e) + '</h2>' + table(['Subject', 'Marks'], by[e].map((x) => '<tr><td>' + esc(x.subject) + '</td><td>' + esc(x.marks == null ? '-' : x.marks) + '</td></tr>')) + '</div>').join('') : '<p class="muted">No marks yet.</p>');
  });
  P('pnotices', 'Notices', 'School', 'notices', async (el, { api, esc, hint }) => {
    const r = await api('GET', '/parent/notices');
    el.innerHTML = head('Notices', 'Announcements from the school.', hint) + (r.length ? r.map((n) => '<div class="panel"><h2>' + esc(n.title) + (n.urgent ? ' <span class="tag bad">urgent</span>' : '') + '</h2><p>' + esc(n.body) + '</p><small class="muted">' + esc(n.at) + '</small></div>').join('') : '<p class="muted">No notices.</p>');
  });
  P('pcalendar', 'Calendar', 'School', 'calendar', async (el, { api, esc, table, hint }) => {
    const r = await api('GET', '/parent/events');
    el.innerHTML = head('Calendar', 'Coming holidays, exams and events.', hint) + (r.length ? table(['From', 'To', 'What', 'Type', 'Note'], r.map((x) => '<tr><td>' + esc(x.start_day) + '</td><td>' + esc(x.end_day) + '</td><td>' + esc(x.title) + '</td><td>' + esc(x.kind) + '</td><td>' + esc(x.note || '') + '</td></tr>')) : '<p class="muted">Nothing coming up.</p>');
  });

  P('pleave', 'Leave', 'My child', 'leave', async (el, { api, esc, table, hint, toast, todayIso, me }) => {
    if (noKid(el, me)) return; const k = K(me);
    const draw = async () => {
      const r = await api('GET', cp(k) + '/leave');
      el.innerHTML = head('Leave', 'Tell the school when your child will be away. The class teacher or office approves it.', hint) + '<div class="panel"><h2>Apply for leave</h2><div class="bar"><label>From<input type="date" id="lf1" value="' + todayIso() + '"></label><label>To<input type="date" id="lf2" value="' + todayIso() + '"></label><label>Reason<input id="lr" maxlength="200" size="30"></label><button type="button" id="la">Apply</button></div></div>' +
        (r.length ? table(['From', 'To', 'Reason', 'Status', 'Remark'], r.map((x) => '<tr><td>' + esc(x.from_day) + '</td><td>' + esc(x.to_day) + '</td><td>' + esc(x.reason) + '</td><td><span class="tag ' + (x.status === 'approved' ? 'ok' : x.status === 'rejected' ? 'bad' : 'warn') + '">' + esc(x.status) + '</span></td><td>' + esc(x.remark || '') + '</td></tr>')) : '<p class="muted">No leave requests.</p>');
      el.querySelector('#la').addEventListener('click', async () => { await api('POST', cp(k) + '/leave', { from_day: el.querySelector('#lf1').value, to_day: el.querySelector('#lf2').value, reason: el.querySelector('#lr').value }); toast('Leave sent.'); draw(); });
    };
    await draw();
  });

  P('pmessages', 'Messages', 'School', 'messages', async (el, { api, esc, table, hint, toast, openModal, me }) => {
    if (noKid(el, me)) return; const k = K(me);
    const draw = async () => {
      const r = await api('GET', cp(k) + '/threads');
      el.innerHTML = head('Messages', 'Write to your child\'s class teacher or to the school office.', hint) + '<div class="panel"><h2>New message</h2><div class="bar"><label>To<select id="mt"><option value="teacher">Class teacher</option><option value="office">Office</option></select></label><label>Subject<input id="ms" maxlength="100"></label><label>Message<input id="mb" maxlength="1000" size="40"></label><button type="button" id="mg">Send</button></div></div>' +
        (r.length ? table(['Subject', 'With', 'Last', 'Status', ''], r.map((t) => '<tr data-id="' + t.id + '"><td>' + esc(t.subject) + (t.parent_unread ? ' <span class="tag bad">new</span>' : '') + '</td><td>' + esc(t.to_office ? 'Office' : t.teacher || '-') + '</td><td>' + esc(t.at) + '</td><td>' + esc(t.status) + '</td><td><button type="button" class="sec op">Open</button></td></tr>')) : '<p class="muted">No conversations yet.</p>');
      el.querySelector('#mg').addEventListener('click', async () => { await api('POST', cp(k) + '/threads', { to: el.querySelector('#mt').value, subject: el.querySelector('#ms').value, body: el.querySelector('#mb').value }); toast('Sent.'); draw(); });
      el.querySelectorAll('.op').forEach((b) => b.addEventListener('click', async () => {
        const id = b.closest('tr').dataset.id, show = async () => {
          const d = await api('GET', cp(k) + '/threads/' + id); await api('POST', cp(k) + '/threads/' + id + '/read', {});
          openModal('<h2>' + esc(d.thread.subject) + '</h2>' + d.messages.map((m) => '<div class="pmsg' + (m.sender_role === 'parent' ? ' me' : '') + '"><b>' + esc(m.sender_name) + '</b> <small class="muted">' + esc(m.at) + '</small><br>' + esc(m.body) + '</div>').join('') + (d.thread.status === 'closed' ? '<p class="muted">Closed.</p>' : '<div class="bar"><input id="rb" maxlength="1000" size="40"><button type="button" id="rs">Reply</button></div>'));
          const rs = document.getElementById('rs'); if (rs) rs.addEventListener('click', async () => { await api('POST', cp(k) + '/threads/' + id + '/messages', { body: document.getElementById('rb').value }); show(); });
        }; show();
      }));
    };
    await draw();
  });

  P('pptm', 'PTM booking', 'School', 'messages', async (el, { api, esc, hint, toast, me }) => {
    if (noKid(el, me)) return;
    const draw = async () => {
      const r = (await api('GET', '/parent/ptm')).filter((x) => String(x.child_id) === String(K(me)));
      el.innerHTML = head('PTM booking', 'Pick a time to meet the class teacher on a parent-teacher meeting day.', hint) + (r.length ? r.map((x, i) => '<div class="panel"><h2>' + esc(x.day.title) + ' - ' + esc(x.day.day) + '</h2><p>With ' + esc(x.teacher) + ' (' + esc(x.day.start_time) + ' to ' + esc(x.day.end_time) + ')</p><div class="bar">' + (x.slots.length ? x.slots.map((s) => '<button type="button" class="' + (s.mine ? '' : 'sec') + '" data-s="' + s.id + '" data-m="' + (s.mine ? 1 : 0) + '">' + esc(s.starts) + (s.mine ? ' (yours - cancel)' : '') + '</button>').join('') : '<span class="muted">No free slots.</span>') + '</div></div>').join('') : '<p class="muted">No meeting days announced.</p>');
      el.querySelectorAll('button[data-s]').forEach((b) => b.addEventListener('click', async () => { await api('POST', cp(K(me)) + '/ptm/' + (b.dataset.m === '1' ? 'cancel' : 'book'), { slot_id: Number(b.dataset.s) }); toast(b.dataset.m === '1' ? 'Cancelled.' : 'Booked.'); draw(); }));
    };
    await draw();
  });

  P('ppickup', 'Pickup authorisation', 'My child', 'gate', async (el, { api, esc, table, hint, toast, me }) => {
    if (noKid(el, me)) return; const k = K(me);
    const draw = async () => {
      const r = await api('GET', cp(k) + '/pickup');
      el.innerHTML = head('Pickup authorisation', 'Only the people listed here, with their 4-digit PIN, may collect your child from the gate.', hint) + '<div class="panel"><h2>Add a person</h2><div class="bar"><label>Name<input id="an"></label><label>Relation<input id="ar"></label><label>Mobile<input id="am"></label><label>4-digit PIN<input id="ap" maxlength="4" size="5"></label><button type="button" id="aa">Add</button></div></div>' +
        (r.authorised.length ? table(['Name', 'Relation', 'Mobile', ''], r.authorised.map((a) => '<tr data-id="' + a.id + '"><td>' + esc(a.name) + '</td><td>' + esc(a.relation) + '</td><td>' + esc(a.mobile || '') + '</td><td><button type="button" class="sec rm">Remove</button></td></tr>')) : '<p class="muted">Nobody added yet.</p>') +
        '<h2>Recent pickups</h2>' + (r.log.length ? table(['When', 'Collected by', 'Verified', 'Note'], r.log.map((l) => '<tr><td>' + esc(String(l.at).replace('T', ' ').slice(0, 16)) + '</td><td>' + esc(l.collected_by) + '</td><td>' + (l.verified ? 'Yes' : 'No') + '</td><td>' + esc(l.note || '') + '</td></tr>')) : '<p class="muted">None.</p>');
      el.querySelector('#aa').addEventListener('click', async () => { await api('POST', cp(k) + '/pickup', { name: el.querySelector('#an').value, relation: el.querySelector('#ar').value, mobile: el.querySelector('#am').value, pin: el.querySelector('#ap').value }); toast('Added.'); draw(); });
      el.querySelectorAll('.rm').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Remove this person?')) return; await api('DELETE', cp(k) + '/pickup/' + b.closest('tr').dataset.id); draw(); }));
    };
    await draw();
  });

  P('pwallet', 'Wallet and health', 'My child', null, async (el, { api, esc, table, money, hint, me }) => {
    if (noKid(el, me)) return; const k = K(me), [w, h] = await Promise.all([api('GET', cp(k) + '/wallet').catch(() => null), api('GET', cp(k) + '/health').catch(() => null)]);
    el.innerHTML = head('Wallet and health', 'Canteen wallet balance and your child\'s health record kept by the school.', hint) +
      '<div class="panel"><h2>Canteen wallet</h2>' + (w ? '<p>Balance: <b>' + money(w.balance) + '</b></p>' + (w.ledger.length ? table(['When', 'Type', 'Amount', 'Balance', 'Note'], w.ledger.map((l) => '<tr><td>' + esc(l.at) + '</td><td>' + esc(l.kind) + '</td><td>' + money(l.amount) + '</td><td>' + money(l.balance_after) + '</td><td>' + esc(l.note || '') + '</td></tr>')) : '') : '<p class="muted">Not available for this school.</p>') + '</div>' +
      '<div class="panel"><h2>Health</h2>' + (h ? (h.record ? '<p>Blood group: ' + esc(h.record.blood_group || '-') + '. Allergies: ' + esc(h.record.allergies || 'none') + '. Conditions: ' + esc(h.record.conditions || 'none') + '. Emergency: ' + esc(h.record.emergency_name || '-') + ' ' + esc(h.record.emergency_phone || '') + '.</p>' : '<p class="muted">No health record yet.</p>') + (h.vaccines.length ? '<h2>Vaccines</h2>' + table(['Vaccine', 'Given on'], h.vaccines.map((v) => '<tr><td>' + esc(v.vaccine) + '</td><td>' + esc(v.given_on) + '</td></tr>')) : '') + (h.visits.length ? '<h2>Medical room visits</h2>' + table(['Date', 'Complaint', 'Action', 'Parent told'], h.visits.map((v) => '<tr><td>' + esc(v.visit_on) + '</td><td>' + esc(v.complaint) + '</td><td>' + esc(v.action || '') + '</td><td>' + (v.parent_informed ? 'Yes' : 'No') + '</td></tr>')) : '') : '<p class="muted">Not available for this school.</p>') + '</div>';
  });
  P('pmaterial', 'Study material', 'My child', 'learning', async (el, { api, esc, table, hint, me }) => {
    if (noKid(el, me)) return; const r = await api('GET', cp(K(me)) + '/material');
    el.innerHTML = head('Study material', 'Notes and links shared by teachers for your child\'s class.', hint) + (r.length ? table(['Subject', 'Title', 'Details', 'By', 'Date'], r.map((m) => '<tr><td>' + esc(m.subject || '-') + '</td><td>' + (/^https?:\/\//i.test(m.url || '') ? '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.title) + '</a>' : esc(m.title)) + '</td><td>' + esc(m.description || m.content || '') + '</td><td>' + esc(m.author || '') + '</td><td>' + esc(m.at) + '</td></tr>')) : '<p class="muted">Nothing shared yet.</p>');
  });
  P('pbehaviour', 'Behaviour and achievements', 'My child', 'learning', async (el, { api, esc, table, hint, me }) => {
    if (noKid(el, me)) return; const r = await api('GET', cp(K(me)) + '/behaviour');
    el.innerHTML = head('Behaviour and achievements', 'Awards, achievements and concerns noted by teachers.', hint) + (r.length ? table(['Date', 'Type', 'Title', 'Note', 'By'], r.map((x) => '<tr><td>' + esc(x.day) + '</td><td><span class="tag ' + (/achiev|award|good|praise/i.test(x.kind) ? 'ok' : 'warn') + '">' + esc(x.kind) + '</span></td><td>' + esc(x.title) + '</td><td>' + esc(x.note || '') + '</td><td>' + esc(x.recorded_by || '') + '</td></tr>')) : '<p class="muted">Nothing recorded.</p>');
  });
  P('pbus', 'Bus', 'My child', 'transport', async (el, { api, esc, hint, me }) => {
    if (noKid(el, me)) return; const k = K(me), b = await api('GET', cp(k) + '/bus');
    el.innerHTML = head('Bus', 'Your child\'s bus route, driver and live location when the driver is on the road.', hint) + (b.route ? '<div class="panel"><h2>' + esc(b.route) + '</h2><p>Bus: ' + esc(b.bus || '-') + '</p><p>Stops: ' + esc(Array.isArray(b.stops) ? b.stops.join(', ') : b.stops || '-') + '</p>' + (b.driver ? '<div class="pkid">' + (b.driver.has_photo ? '<img alt="" src="/api/parent/children/' + k + '/driver-photo">' : '') + '<div>Driver: <b>' + esc(b.driver.name) + '</b><br>' + esc(b.driver.phone || '') + '</div></div>' : '') + '<p>' + (b.live ? '<span class="tag ok">Live</span> <a href="' + esc(b.map) + '" target="_blank" rel="noopener">Open map</a>' : '<span class="tag">Not live now</span>') + '</p></div>' : '<p class="muted">No bus assigned.</p>');
  });
})();

})();
;(function(){
// Parent pages: clubs and activities, absence alerts.
(function () {
  const noKid = (el, me) => { if (me.child_id) return false; el.innerHTML = '<p class="muted">No child is linked to this login. Please ask the school office.</p>'; return true; };
  window.SCHOOL_PLUGINS.push({ id: 'pclubs', label: 'Clubs and activities', roles: 'p', group: 'My child', feature: 'parentclubs',
    view: async (el, { api, esc, table, hint, me }) => {
      if (noKid(el, me)) return;
      const r = await api('GET', '/parent/children/' + me.child_id + '/clubs');
      el.innerHTML = '<h1>Clubs and activities</h1>' + hint('The clubs and sports ' + esc(r.child) + ' has joined, and their coming sessions.') +
        '<div class="panel"><h2>Clubs</h2>' + (r.clubs.length ? table(['Club', 'Type', 'Schedule', 'In charge', 'Joined', 'Attended'], r.clubs.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.kind) + '</td><td>' + esc(c.schedule || '-') + '</td><td>' + esc(c.in_charge || '-') + '</td><td>' + esc(c.joined_on) + '</td><td>' + c.present + ' / ' + c.marked + '</td></tr>')) : '<p class="muted">Not in any club yet.</p>') + '</div>' +
        '<div class="panel"><h2>Upcoming sessions</h2>' + (r.upcoming.length ? table(['Date', 'Club', 'Topic'], r.upcoming.map((s) => '<tr><td>' + esc(s.day) + '</td><td>' + esc(s.club) + '</td><td>' + esc(s.topic || '-') + '</td></tr>')) : '<p class="muted">No sessions planned.</p>') + '</div>';
    } });
  window.SCHOOL_PLUGINS.push({ id: 'pabsence', label: 'Absence alerts', roles: 'p', group: 'My child', feature: 'parentclubs',
    view: async (el, { api, esc, table, hint, me }) => {
      if (noKid(el, me)) return;
      const r = await api('GET', '/parent/children/' + me.child_id + '/absences');
      el.innerHTML = '<h1>Absence alerts</h1>' + hint('Days in the last 60 days when ' + esc(r.child) + ' was marked absent. A reason shows if you sent a leave request for that day.') +
        (r.days.length ? '<p><b>' + r.days.length + '</b> day(s) absent.</p>' + table(['Date', 'Reason'], r.days.map((d) => '<tr><td>' + esc(d.day) + '</td><td>' + esc(d.reason || 'No reason on record') + '</td></tr>')) : '<p class="muted">No absences in the last 60 days.</p>');
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  const STAT = { booked: 'Booked', attended: 'Attended', missed: 'Did not come' };

  P.push({ id: 'ptm2', label: 'Parent-teacher meetings', roles: 'at', group: 'Daily work', feature: 'ptm2',
    view: async (el, { api, esc, toast, hint, me, dl }) => {
      const admin = me.role === 'admin';
      const fail = (e) => toast(e.message || 'Something went wrong');
      const g = (i) => el.querySelector('#' + i);
      let cur = null;
      async function drawDays() {
        const days = await api('GET', '/ptm2/days');
        el.innerHTML = '<h1>Parent-teacher meetings</h1>' + hint('Create a meeting day, add time slots for each teacher, and see which parents have booked. Parents book one slot per teacher.') +
          '<div class="card"><h3>New meeting day</h3><div class="row"><input id="pt_t" placeholder="Title" maxlength="100"><input id="pt_d" type="date"><input id="pt_v" placeholder="Venue" maxlength="120"><button id="pt_add">Create</button></div></div>' +
          '<div class="card"><table><tr><th>Meeting</th><th>Date</th><th>Venue</th><th>Slots</th><th>Booked</th><th></th></tr>' + (days.length ? days.map((d) => '<tr><td>' + esc(d.title) + '</td><td>' + esc(d.day) + '</td><td>' + esc(d.venue || '-') + '</td><td>' + d.slots + '</td><td>' + d.booked + '</td><td><button data-pt-o="' + d.id + '">Open</button>' + (admin ? ' <button class="sec" data-pt-x="' + d.id + '">Delete</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="6">No meeting days yet.</td></tr>') + '</table></div>';
        g('pt_add').onclick = async () => { try { await api('POST', '/ptm2/days', { title: g('pt_t').value, day: g('pt_d').value, venue: g('pt_v').value }); toast('Meeting day created'); drawDays().catch(fail); } catch (e) { fail(e); } };
        el.querySelectorAll('[data-pt-o]').forEach((b) => b.onclick = () => drawDay(+b.dataset.ptO).catch(fail));
        el.querySelectorAll('[data-pt-x]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this meeting day with all slots and bookings?')) return; try { await api('DELETE', '/ptm2/days/' + b.dataset.ptX); drawDays().catch(fail); } catch (e) { fail(e); } });
      }
      async function drawDay(id) {
        cur = id;
        const [r, staff, classes] = await Promise.all([api('GET', '/ptm2/days/' + id + '/slots'), api('GET', '/ptm2/staff'), api('GET', '/classes')]);
        const sum = admin ? await api('GET', '/ptm2/days/' + id + '/summary') : null;
        el.innerHTML = '<h1>' + esc(r.day.title) + '</h1>' + hint(esc(r.day.day) + (r.day.venue ? ' at ' + esc(r.day.venue) : '') + '. Add slots, then mark each meeting as attended with a note.') +
          '<div class="card"><button id="pt_back" class="sec">Back to all meeting days</button>' + (admin ? ' <button id="pt_csv" class="sec">Download CSV</button>' : '') + '</div>' +
          (sum ? '<div class="card"><h3>Summary</h3><p>Slots ' + sum.totals.slots + ', booked ' + sum.totals.booked + ', open ' + sum.totals.open + ', attended ' + sum.totals.attended + ', did not come ' + sum.totals.missed + '.</p><table><tr><th>Teacher</th><th>Slots</th><th>Booked</th><th>Open</th><th>Attended</th><th>Did not come</th></tr>' + (sum.teachers.length ? sum.teachers.map((t) => '<tr><td>' + esc(t.teacher) + '</td><td>' + t.slots + '</td><td>' + t.booked + '</td><td>' + t.open + '</td><td>' + t.attended + '</td><td>' + t.missed + '</td></tr>').join('') : '<tr><td colspan="6">No slots yet.</td></tr>') + '</table></div>' : '') +
          '<div class="card"><h3>Add slots</h3><div class="row">' + (admin ? '<select id="pt_st">' + staff.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select>' : '') +
          '<select id="pt_cl">' + classes.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select><label>Start<input id="pt_a" type="time" value="09:00"></label><label>End<input id="pt_z" type="time" value="11:00"></label><label>Minutes per slot<input id="pt_m" type="number" min="5" max="120" value="15" style="width:80px"></label><button id="pt_mk">Add slots</button></div></div>' +
          '<div class="card"><table><tr><th>Teacher</th><th>Class</th><th>Time</th><th>Parent</th><th>Child</th><th>Status</th><th>Note</th><th></th></tr>' + (r.slots.length ? r.slots.map((s) => '<tr><td>' + esc(s.teacher) + '</td><td>' + esc(s.class) + '</td><td>' + esc(s.starts) + ' to ' + esc(s.ends) + '</td><td>' + esc(s.parent || '-') + '</td><td>' + esc(s.student || '-') + '</td><td>' + (s.booking_id ? esc(STAT[s.status]) : 'Open') + '</td><td>' + esc(s.note || '') + '</td><td>' + (s.booking_id ? '<button data-pt-m="' + s.booking_id + '">Mark</button>' : '<button class="sec" data-pt-r="' + s.id + '">Remove</button>') + '</td></tr>').join('') : '<tr><td colspan="8">No slots yet.</td></tr>') + '</table></div>';
        g('pt_back').onclick = () => drawDays().catch(fail);
        if (admin) g('pt_csv').onclick = () => dl('/ptm2/days/' + id + '/csv');
        g('pt_mk').onclick = async () => {
          try { const o = await api('POST', '/ptm2/days/' + id + '/slots', { staff_id: admin ? +g('pt_st').value : undefined, class_id: +g('pt_cl').value, start: g('pt_a').value, end: g('pt_z').value, slot_minutes: +g('pt_m').value }); toast(o.added + ' slot(s) added' + (o.skipped ? ', ' + o.skipped + ' already existed' : '')); drawDay(id).catch(fail); } catch (e) { fail(e); }
        };
        el.querySelectorAll('[data-pt-r]').forEach((b) => b.onclick = async () => { try { await api('DELETE', '/ptm2/slots/' + b.dataset.ptR); drawDay(id).catch(fail); } catch (e) { fail(e); } });
        el.querySelectorAll('[data-pt-m]').forEach((b) => b.onclick = () => {
          const s = r.slots.find((x) => x.booking_id === +b.dataset.ptM);
          const m = document.getElementById('modal'); m.hidden = false;
          document.getElementById('modal-body').innerHTML = '<div class="box"><h2>' + esc(s.student) + ' with ' + esc(s.teacher) + '</h2><label>Status<select id="pt_ms"><option value="attended">Attended</option><option value="missed">Did not come</option><option value="booked">Still booked</option></select></label><label>Note<textarea id="pt_mn" maxlength="500" rows="3">' + esc(s.note || '') + '</textarea></label><div class="bar"><button id="pt_msv">Save</button> <button id="pt_mx" class="sec">Cancel</button></div></div>';
          m.querySelector('#pt_ms').value = s.status;
          m.querySelector('#pt_mx').onclick = () => { m.hidden = true; };
          m.querySelector('#pt_msv').onclick = async () => { try { await api('PUT', '/ptm2/bookings/' + s.booking_id + '/attend', { status: m.querySelector('#pt_ms').value, note: m.querySelector('#pt_mn').value }); m.hidden = true; toast('Saved'); drawDay(id).catch(fail); } catch (e) { fail(e); } };
        });
      }
      await drawDays();
    } });

  P.push({ id: 'pptm2', label: 'Meet the teachers', roles: 'p', group: 'School', feature: 'ptm2',
    view: async (el, { api, esc, toast, hint }) => {
      const fail = (e) => toast(e.message || 'Something went wrong');
      async function draw() {
        const kids = await api('GET', '/parent/ptm2');
        el.innerHTML = '<h1>Meet the teachers</h1>' + hint('Book one time slot with each of your child\'s teachers on the parent-teacher meeting day. You can cancel and pick another.') +
          (kids.length ? kids.map((k) => '<div class="panel"><h2>' + esc(k.student) + ' (' + esc(k.class) + ')</h2>' +
            '<h3>Your bookings</h3>' + (k.mine.length ? '<table><tr><th>Date</th><th>Teacher</th><th>Time</th><th>Status</th><th></th></tr>' + k.mine.map((m) => '<tr><td>' + esc(m.day) + '</td><td>' + esc(m.teacher) + '</td><td>' + esc(m.starts) + ' to ' + esc(m.ends) + '</td><td>' + esc(m.status) + '</td><td>' + (m.status === 'booked' ? '<button class="sec" data-pt-c="' + m.booking_id + '">Cancel</button>' : '') + '</td></tr>').join('') + '</table>' : '<p class="muted">No bookings yet.</p>') +
            '<h3>Open slots</h3>' + (k.open.length ? '<table><tr><th>Date</th><th>Teacher</th><th>Time</th><th></th></tr>' + k.open.map((o) => '<tr><td>' + esc(o.day) + '</td><td>' + esc(o.teacher) + '</td><td>' + esc(o.starts) + ' to ' + esc(o.ends) + '</td><td>' + (o.teacher_done ? '<span class="muted">Already booked</span>' : '<button data-pt-b="' + o.slot_id + '" data-pt-k="' + k.student_id + '">Book</button>') + '</td></tr>').join('') + '</table>' : '<p class="muted">No open slots.</p>') + '</div>').join('') : '<p class="muted">No meeting days are open.</p>');
        el.querySelectorAll('[data-pt-b]').forEach((b) => b.onclick = async () => { try { await api('POST', '/parent/ptm2/book', { slot_id: +b.dataset.ptB, student_id: +b.dataset.ptK }); toast('Slot booked'); } catch (e) { fail(e); } draw().catch(fail); });
        el.querySelectorAll('[data-pt-c]').forEach((b) => b.onclick = async () => { try { await api('DELETE', '/parent/ptm2/bookings/' + b.dataset.ptC); toast('Booking cancelled'); } catch (e) { fail(e); } draw().catch(fail); });
      }
      await draw();
    } });
})();

})();
;(function(){
(function () {
  const KL = { mcq: 'MCQ', short: 'Short', long: 'Long' }, DL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const st = document.createElement('style');
  st.textContent = '.qb_row{display:flex;gap:6px;align-items:center;margin:4px 0}.qb_q{border:1px solid #ddd;border-radius:6px;padding:6px 10px;margin:6px 0;display:flex;gap:8px;align-items:flex-start}.qb_q>div{flex:1}.qb_warn{color:#b45309}.qb_fb{border:1px solid #ccc;padding:10px;background:#fff}';
  document.head.appendChild(st);
  const sel = (esc, a, v) => a.map((x) => '<option value="' + x.id + '"' + (String(x.id) === String(v) ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('');
  const opt = (m, v) => Object.keys(m).map((k) => '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + m[k] + '</option>').join('');
  const closeModal = () => { const md = document.getElementById('modal'); if (md) md.hidden = true; };

  function paperHtml(esc, p) {
    const L = 'abcdef';
    const qs = p.questions.map((k, i) => '<div class="q"><b>' + (i + 1) + '.</b> ' + esc(k.body) + ' <span class="m">[' + k.marks + ']</span>' +
      (k.kind === 'mcq' ? '<ol class="o">' + k.options.map((o, j) => '<li>(' + L[j] + ') ' + esc(o) + '</li>').join('') + '</ol>' : '<div class="sp' + (k.kind === 'long' ? ' lg' : '') + '"></div>') + '</div>').join('');
    const key = p.questions.map((k, i) => '<tr><td>' + (i + 1) + '</td><td>' + (k.kind === 'mcq' ? '(' + L[Number(k.answer)] + ') ' + esc((k.options || [])[Number(k.answer)] || '') : esc(k.answer || '-')) + '</td><td>' + k.marks + '</td></tr>').join('');
    return '<style>@page{size:A4;margin:15mm}body{font-family:Georgia,serif;font-size:13px;color:#000}h1,h2{text-align:center;margin:2px 0}.mt{display:flex;justify-content:space-between;border-top:1px solid #000;border-bottom:1px solid #000;padding:4px 0;margin:8px 0}.q{margin:12px 0;page-break-inside:avoid}.m{float:right}.o{list-style:none;padding-left:18px;margin:4px 0;display:grid;grid-template-columns:1fr 1fr}.sp{height:34px}.sp.lg{height:110px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px;text-align:left}.pb{page-break-before:always}</style>' +
      '<h1>' + esc(p.school) + '</h1><h2>' + esc(p.title) + '</h2><div class="mt"><span>Class: ' + esc(p.class) + '</span><span>Subject: ' + esc(p.subject) + '</span><span>Time: ' + esc(p.duration || '-') + '</span><span>Maximum marks: ' + p.total_marks + '</span></div>' +
      '<div><b>Instructions</b><div>' + esc(p.instructions || 'Answer all questions. Marks are shown against each question.').replace(/\n/g, '<br>') + '</div></div>' + qs +
      '<div class="pb"><h1>' + esc(p.school) + '</h1><h2>Answer key: ' + esc(p.title) + '</h2><table><tr><th>Q.</th><th>Answer</th><th>Marks</th></tr>' + key + '</table></div>';
  }
  function printPaper(esc, p, openModal, toast) {
    const html = paperHtml(esc, p);
    const fb = document.getElementById('qb_fb'); if (fb) fb.innerHTML = html;
    const w = window.open('', '_blank');
    if (!w) { openModal('<h2>Paper</h2><p class="muted">Your browser blocked the print window. Use this copy and print the page (Ctrl+P).</p><div class="qb_fb">' + html + '</div>'); return; }
    w.document.write('<!doctype html><html><head><title>' + esc(p.title) + '</title></head><body>' + html + '</body></html>'); w.document.close(); w.focus();
    setTimeout(() => { try { w.print(); } catch (e) { toast('Use Ctrl+P in the paper window.'); } }, 300);
  }

  window.SCHOOL_PLUGINS.push({ id: 'qbank', label: 'Question bank', roles: 'at', group: 'Academics', feature: 'qbank',
    view: async (el, { api, esc, toast, table, hint, openModal }) => {
      const [classes, subs] = await Promise.all([api('GET', '/classes'), api('GET', '/subjects')]);
      el.innerHTML = '<h1>Question bank</h1>' + hint('Keep questions for each class and subject here. The Paper builder picks from them to make a question paper.') +
        '<div class="bar"><label>Class<select id="qb_cl">' + sel(esc, classes) + '</select></label><label>Subject<select id="qb_su">' + sel(esc, subs) + '</select></label><button type="button" id="qb_add">Add question</button></div><div id="qb_list"></div>';
      const cl = document.getElementById('qb_cl'), su = document.getElementById('qb_su'), box = document.getElementById('qb_list');
      const edit = (r) => {
        r = r || { kind: 'mcq', difficulty: 'medium', marks: 1, body: '', options: ['', '', '', ''], answer: '0', chapter: '' };
        const o = r.kind === 'mcq' ? r.options : ['', '', '', ''];
        openModal('<h2>' + (r.id ? 'Edit' : 'Add') + ' question</h2><div class="bar"><label>Type<select id="qb_k">' + opt(KL, r.kind) + '</select></label><label>Difficulty<select id="qb_d">' + opt(DL, r.difficulty) + '</select></label><label>Marks<input id="qb_m" type="number" min="1" max="100" value="' + r.marks + '" style="width:70px"></label><label>Chapter<input id="qb_c" maxlength="80" value="' + esc(r.chapter || '') + '"></label></div>' +
          '<label>Question<textarea id="qb_b" rows="3" maxlength="1000" style="width:100%">' + esc(r.body) + '</textarea></label><div id="qb_mc">' + [0, 1, 2, 3].map((i) => '<div class="qb_row"><input type="radio" name="qb_r" value="' + i + '"' + (String(r.answer) === String(i) ? ' checked' : '') + '><input class="qb_o" maxlength="200" placeholder="Option ' + (i + 1) + '" value="' + esc(o[i] || '') + '"></div>').join('') + '<small class="muted">Tick the correct option. Leave unused options empty (at least 2).</small></div>' +
          '<div id="qb_tx"><label>Model answer (for the answer key)<textarea id="qb_a" rows="2" maxlength="1000" style="width:100%">' + esc(r.kind === 'mcq' ? '' : r.answer || '') + '</textarea></label></div><div class="bar"><button type="button" id="qb_sv">Save</button></div>');
        const k = document.getElementById('qb_k'), flip = () => { document.getElementById('qb_mc').hidden = k.value !== 'mcq'; document.getElementById('qb_tx').hidden = k.value === 'mcq'; };
        k.onchange = flip; flip();
        document.getElementById('qb_sv').onclick = async () => {
          const body = { class_id: Number(cl.value), subject_id: Number(su.value), kind: k.value, difficulty: document.getElementById('qb_d').value, marks: Number(document.getElementById('qb_m').value), chapter: document.getElementById('qb_c').value, body: document.getElementById('qb_b').value };
          if (k.value === 'mcq') { const keep = []; let cor = 0; const chk = document.querySelector('input[name=qb_r]:checked'); [...document.querySelectorAll('.qb_o')].forEach((x, i) => { if (x.value.trim()) { if (chk && chk.value === String(i)) cor = keep.length; keep.push(x.value.trim()); } }); body.options = keep; body.correct = cor; } else body.answer = document.getElementById('qb_a').value;
          try { await api(r.id ? 'PUT' : 'POST', '/qbank' + (r.id ? '/' + r.id : ''), body); toast('Saved.'); closeModal(); draw(); } catch (e) { toast(e.message || 'Could not save.'); }
        };
      };
      let rows = [];
      const draw = async () => {
        rows = await api('GET', '/qbank?class_id=' + cl.value + '&subject_id=' + su.value);
        box.innerHTML = rows.length ? table(['Question', 'Type', 'Marks', 'Level', 'Chapter', ''], rows.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.body) + (r.kind === 'mcq' ? '<div class="muted">' + r.options.map((o, i) => (String(i) === r.answer ? '<b>' + esc(o) + '</b>' : esc(o))).join(' | ') + '</div>' : '') + '</td><td>' + KL[r.kind] + '</td><td>' + r.marks + '</td><td>' + DL[r.difficulty] + '</td><td>' + esc(r.chapter || '') + '</td><td><button type="button" class="sec qb_ed">Edit</button> <button type="button" class="sec qb_rm">Delete</button></td></tr>')) : '<p class="muted">No questions for this class and subject yet.</p>';
        box.querySelectorAll('.qb_ed').forEach((b) => { b.onclick = () => edit(rows.find((x) => String(x.id) === b.closest('tr').dataset.id)); });
        box.querySelectorAll('.qb_rm').forEach((b) => { b.onclick = async () => { if (!confirm('Delete this question?')) return; try { await api('DELETE', '/qbank/' + b.closest('tr').dataset.id); toast('Deleted.'); draw(); } catch (e) { toast(e.message); } }; });
      };
      cl.onchange = draw; su.onchange = draw;
      document.getElementById('qb_add').onclick = () => edit(null);
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'qbpaper', label: 'Paper builder', roles: 'at', group: 'Academics', feature: 'qbank',
    view: async (el, { api, esc, toast, table, hint, openModal }) => {
      const [classes, subs] = await Promise.all([api('GET', '/classes'), api('GET', '/subjects')]);
      let qs = [];
      el.innerHTML = '<h1>Paper builder</h1>' + hint('Choose a class and subject, say how many questions of each kind you want, and the system picks them at random from the question bank. Then reorder, save and print.') +
        '<div class="panel"><div class="bar"><label>Class<select id="qb_pc">' + sel(esc, classes) + '</select></label><label>Subject<select id="qb_ps">' + sel(esc, subs) + '</select></label><label>Total marks<input id="qb_pm" type="number" min="1" style="width:80px"></label><label>Chapter (optional)<input id="qb_pch" maxlength="80"></label></div>' +
        '<div id="qb_bp"></div><div class="bar"><button type="button" class="sec" id="qb_ba">Add row</button><button type="button" id="qb_go">Auto-pick questions</button></div></div>' +
        '<div id="qb_cur"></div><h2>Saved papers</h2><div id="qb_saved"></div><div id="qb_fb" hidden></div>';
      const $i = (id) => document.getElementById(id), bp = $i('qb_bp');
      const addRow = (k, d, n) => { const r = document.createElement('div'); r.className = 'qb_row'; r.innerHTML = '<select class="qb_bk">' + opt(KL, k) + '</select><select class="qb_bd"><option value="any">Any difficulty</option>' + opt(DL, d) + '</select><input class="qb_bn" type="number" min="1" max="50" value="' + n + '" style="width:70px"> questions <button type="button" class="sec qb_x">Remove</button>'; r.querySelector('.qb_x').onclick = () => r.remove(); bp.appendChild(r); };
      addRow('mcq', 'easy', 5); addRow('short', 'medium', 3); addRow('long', 'medium', 2);
      $i('qb_ba').onclick = () => addRow('short', 'any', 1);
      const total = () => qs.reduce((t, k) => t + k.marks, 0);
      const drawCur = (notes) => {
        const c = $i('qb_cur'), want = Number($i('qb_pm').value) || 0;
        if (!qs.length) { c.innerHTML = notes || ''; return; }
        c.innerHTML = '<h2>Paper</h2>' + (notes || '') + '<p><b>Total: ' + total() + ' marks</b>' + (want ? (total() === want ? ' <span class="tag ok">matches</span>' : ' <span class="tag warn">target was ' + want + '</span>') : '') + '</p>' +
          qs.map((k, i) => '<div class="qb_q" data-i="' + i + '"><div><b>' + (i + 1) + '.</b> ' + esc(k.body) + ' <span class="muted">(' + KL[k.kind] + ', ' + k.marks + ' marks, ' + DL[k.difficulty] + ')</span></div><button type="button" class="sec qb_up">Up</button><button type="button" class="sec qb_dn">Down</button><button type="button" class="sec qb_del">Remove</button></div>').join('') +
          '<div class="bar"><label>Title<input id="qb_pt" maxlength="120" value="Unit test"></label><label>Time<input id="qb_pd" maxlength="40" value="1 hour"></label></div><label>Instructions<textarea id="qb_pi" rows="3" maxlength="1500" style="width:100%">1. All questions are compulsory.\n2. Marks are shown against each question.\n3. Write neatly.</textarea></label><div class="bar"><button type="button" id="qb_sv">Save paper</button></div>';
        c.querySelectorAll('.qb_q').forEach((d) => { const i = Number(d.dataset.i);
          d.querySelector('.qb_up').onclick = () => { if (i > 0) { [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]]; drawCur(); } };
          d.querySelector('.qb_dn').onclick = () => { if (i < qs.length - 1) { [qs[i + 1], qs[i]] = [qs[i], qs[i + 1]]; drawCur(); } };
          d.querySelector('.qb_del').onclick = () => { qs.splice(i, 1); drawCur(); }; });
        $i('qb_sv').onclick = async () => {
          try { await api('POST', '/qbank/papers', { class_id: Number($i('qb_pc').value), subject_id: Number($i('qb_ps').value), title: $i('qb_pt').value, duration: $i('qb_pd').value, instructions: $i('qb_pi').value, items: qs.map((k) => k.id) }); toast('Paper saved.'); qs = []; drawCur(); saved(); } catch (e) { toast(e.message || 'Could not save.'); }
        };
      };
      $i('qb_go').onclick = async () => {
        const blueprint = [...bp.children].map((r) => ({ kind: r.querySelector('.qb_bk').value, difficulty: r.querySelector('.qb_bd').value, count: Number(r.querySelector('.qb_bn').value) }));
        try {
          const r = await api('POST', '/qbank/pick', { class_id: Number($i('qb_pc').value), subject_id: Number($i('qb_ps').value), chapter: $i('qb_pch').value, total_marks: $i('qb_pm').value, blueprint });
          qs = r.questions;
          drawCur(r.short.length ? '<p class="qb_warn">Not enough questions in the bank for: ' + r.short.map((s) => esc(s.wanted + ' ' + KL[s.kind] + ' (' + s.difficulty + '), found ' + s.found)).join('; ') + '.</p>' : '');
        } catch (e) { toast(e.message || 'Could not pick.'); }
      };
      const saved = async () => {
        const l = await api('GET', '/qbank/papers');
        $i('qb_saved').innerHTML = l.length ? table(['Title', 'Class', 'Subject', 'Questions', 'Marks', 'Date', ''], l.map((p) => '<tr data-id="' + p.id + '"><td>' + esc(p.title) + '</td><td>' + esc(p.class) + '</td><td>' + esc(p.subject) + '</td><td>' + p.questions + '</td><td>' + p.total_marks + '</td><td>' + esc(p.day) + '</td><td><button type="button" class="sec qb_pr">Print</button> <button type="button" class="sec qb_pd2">Delete</button></td></tr>')) : '<p class="muted">No saved papers yet.</p>';
        $i('qb_saved').querySelectorAll('.qb_pr').forEach((b) => { b.onclick = async () => { try { printPaper(esc, await api('GET', '/qbank/papers/' + b.closest('tr').dataset.id), openModal, toast); } catch (e) { toast(e.message); } }; });
        $i('qb_saved').querySelectorAll('.qb_pd2').forEach((b) => { b.onclick = async () => { if (!confirm('Delete this saved paper?')) return; try { await api('DELETE', '/qbank/papers/' + b.closest('tr').dataset.id); saved(); } catch (e) { toast(e.message); } }; });
      };
      await saved();
    } });
})();

})();
;(function(){
(function () {
  const L = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString(); };
  window.SCHOOL_PLUGINS.push({ id: 'quiz', label: 'Quizzes', roles: 'at', group: 'Academics', feature: 'quiz',
    view: async (el, { api, esc, toast, table, hint, openModal }) => {
      const draw = async () => {
        const [list, classes, subs] = await Promise.all([api('GET', '/quiz'), api('GET', '/classes'), api('GET', '/subjects')]);
        el.innerHTML = '<h1>Quizzes</h1>' + hint('Set a multiple-choice quiz for a class. Parents open it from their login; each child gets one attempt and it is marked automatically.') +
          '<div class="bar"><button type="button" id="qn">New quiz</button></div>' +
          (list.length ? table(['Title', 'Class', 'Subject', 'Opens', 'Closes', 'Questions', 'Attempts', ''], list.map((z) => '<tr data-id="' + z.id + '"><td>' + esc(z.title) + '</td><td>' + esc(z.class) + '</td><td>' + esc(z.subject) + '</td><td>' + esc(L(z.opens_at)) + '</td><td>' + esc(L(z.closes_at)) + (z.closed ? ' <span class="tag bad">closed</span>' : z.not_open ? ' <span class="tag warn">not open</span>' : ' <span class="tag ok">open</span>') + '</td><td>' + z.questions + '</td><td>' + z.attempts + '</td><td><button type="button" class="sec rs">Results</button> <button type="button" class="sec dl">Delete</button></td></tr>')) : '<p class="muted">No quizzes yet.</p>');
        el.querySelectorAll('.rs').forEach((b) => b.addEventListener('click', async () => {
          const r = await api('GET', '/quiz/' + b.closest('tr').dataset.id + '/results');
          openModal('<h2>' + esc(r.title) + '</h2><h3>Students</h3>' + (r.students.length ? table(['Roll', 'Student', 'Score', 'When'], r.students.map((s) => '<tr><td>' + esc(s.roll) + '</td><td>' + esc(s.student) + '</td><td>' + s.score + ' / ' + s.total + '</td><td>' + esc(s.at) + '</td></tr>')) : '<p class="muted">No attempts yet.</p>') +
            (r.not_attempted.length ? '<p class="muted">Not attempted: ' + r.not_attempted.map((s) => esc(s.name)).join(', ') + '</p>' : '') +
            '<h3>Questions</h3>' + r.questions.map((k) => '<div class="panel"><b>' + k.pos + '. ' + esc(k.body) + '</b> <span class="muted">(' + k.correct_count + ' of ' + k.attempted + ' correct)</span><ul>' + k.options.map((o) => '<li>' + (o.correct ? '<b>' + esc(o.text) + ' (correct)</b>' : esc(o.text)) + ' - ' + o.picked + ' chose</li>').join('') + '</ul></div>').join(''));
        }));
        el.querySelectorAll('.dl').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this quiz and all its attempts?')) return; await api('DELETE', '/quiz/' + b.closest('tr').dataset.id); toast('Deleted.'); draw(); }));
        el.querySelector('#qn').addEventListener('click', () => {
          const sel = (a) => a.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
          openModal('<h2>New quiz</h2><div class="bar"><label>Title<input id="qt" maxlength="120"></label><label>Class<select id="qc">' + sel(classes) + '</select></label><label>Subject<select id="qs">' + sel(subs) + '</select></label></div><div class="bar"><label>Opens<input type="datetime-local" id="qo"></label><label>Closes<input type="datetime-local" id="qx"></label></div><div id="qq"></div><div class="bar"><button type="button" class="sec" id="qa">Add question</button><button type="button" id="qsv">Save quiz</button></div>');
          const box = document.getElementById('qq'), add = () => { const d = document.createElement('div'); d.className = 'panel qrow'; d.innerHTML = '<label>Question<input class="qb" maxlength="500" size="50"></label> <label>Marks<input class="qm" type="number" min="1" value="1" style="width:60px"></label>' + [0, 1, 2, 3].map((i) => '<div><input type="radio" name="r' + box.children.length + '" value="' + i + '"' + (i === 0 ? ' checked' : '') + '> <input class="qo" maxlength="200" placeholder="Option ' + (i + 1) + '"></div>').join('') + '<small class="muted">Tick the correct option. Leave unused options empty (at least 2).</small>'; box.appendChild(d); };
          add(); document.getElementById('qa').addEventListener('click', add);
          const dt = (id) => { const v = document.getElementById(id).value; return v ? new Date(v).toISOString() : ''; };
          document.getElementById('qsv').addEventListener('click', async () => {
            const questions = [...box.children].map((d) => { const os = [...d.querySelectorAll('.qo')], keep = []; let cor = 0; os.forEach((o, i) => { if (o.value.trim()) { if (d.querySelector('input[type=radio]:checked').value === String(i)) cor = keep.length; keep.push(o.value.trim()); } }); return { body: d.querySelector('.qb').value, marks: Number(d.querySelector('.qm').value) || 1, options: keep, correct: cor }; });
            await api('POST', '/quiz', { title: document.getElementById('qt').value, class_id: Number(document.getElementById('qc').value), subject_id: Number(document.getElementById('qs').value), opens_at: dt('qo'), closes_at: dt('qx'), questions });
            toast('Quiz saved.'); var md = document.getElementById('modal'); if (md) md.hidden = true; draw();
          });
        });
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'pquiz', label: 'Quizzes', roles: 'p', group: 'My child', feature: 'quiz',
    view: async (el, { api, esc, toast, table, hint, me }) => {
      if (!me.child_id) { el.innerHTML = '<p class="muted">No child is linked to this login. Please ask the school office.</p>'; return; }
      const k = me.child_id, base = '/parent/children/' + k + '/quizzes';
      const list = async () => {
        const r = await api('GET', base);
        el.innerHTML = '<h1>Quizzes</h1>' + hint('Quizzes set by your child\'s teachers. Each can be attempted once while it is open. Correct answers show after it closes.') +
          (r.length ? table(['Subject', 'Quiz', 'Closes', 'Status', ''], r.map((z) => '<tr data-id="' + z.id + '"><td>' + esc(z.subject) + '</td><td>' + esc(z.title) + '</td><td>' + esc(L(z.closes_at)) + '</td><td>' + (z.score != null ? 'Scored ' + z.score + ' / ' + z.total : z.closed ? 'Missed' : 'Open') + '</td><td><button type="button" class="sec op">' + (z.score != null || z.closed ? 'View' : 'Attempt') + '</button></td></tr>')) : '<p class="muted">No quizzes yet.</p>');
        el.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => one(b.closest('tr').dataset.id)));
      };
      const one = async (id) => {
        const z = await api('GET', base + '/' + id), open = !z.closed && !z.attempted;
        el.innerHTML = '<h1>' + esc(z.title) + '</h1><p class="muted">' + esc(z.subject) + ', closes ' + esc(L(z.closes_at)) + '</p>' + (z.attempted ? '<p><b>Score: ' + z.score + ' / ' + z.total + '</b>' + (z.closed ? '' : ' - correct answers show after the quiz closes.') + '</p>' : '') +
          z.questions.map((q, i) => '<div class="panel"><b>' + q.pos + '. ' + esc(q.body) + '</b> <span class="muted">(' + q.marks + ' mark' + (q.marks > 1 ? 's' : '') + ')</span>' + q.options.map((o, j) => '<div>' + (open ? '<label><input type="radio" name="a' + i + '" value="' + j + '"> ' + esc(o) + '</label>' : (z.answers && z.answers[i] === j ? '&#9679; ' : '&#9675; ') + esc(o) + (q.correct === j ? ' <span class="tag ok">correct</span>' : '')) + '</div>').join('') + '</div>').join('') +
          '<div class="bar">' + (open ? '<button type="button" id="sb">Submit (only one attempt)</button> ' : '') + '<button type="button" class="sec" id="bk">Back</button></div>';
        el.querySelector('#bk').addEventListener('click', list);
        const sb = el.querySelector('#sb');
        if (sb) sb.addEventListener('click', async () => {
          const ans = z.questions.map((q, i) => { const c = el.querySelector('input[name=a' + i + ']:checked'); return c ? Number(c.value) : null; });
          if (ans.some((a) => a === null) && !confirm('Some questions are unanswered. Submit anyway?')) return;
          if (!confirm('Submit now? You cannot attempt again.')) return;
          sb.disabled = true; try { const r = await api('POST', base + '/' + id + '/attempt', { answers: ans }); toast('Submitted. Score ' + r.score + ' / ' + r.total); one(id); } catch (e) { sb.disabled = false; }
        });
      };
      await list();
    } });
})();

})();
;(function(){
// Payment reconciliation (admin): online payments, bank statement matching, settlement batches, daily collection.
(function () {
  const st = document.createElement('style');
  st.textContent = '.rq_ok{color:#1a7a3a;font-weight:600}.rq_bad{color:#a32;font-weight:600}.rq_ta{width:100%;font-family:monospace;font-size:13px}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'reconcile', label: 'Payment reconciliation', roles: 'a', group: 'Money and reports', feature: 'reconcile',
    view: async (el, { api, esc, toast, hint, table, openModal, money, todayIso, $, dl }) => {
      el.innerHTML = '<h1>Payment reconciliation</h1>' + hint('Check online payments against your bank statement, mark them reconciled, record settlement batches and see daily collections.')
        + '<div class="bar"><button type="button" id="rq_t1">Online payments</button><button type="button" class="sec" id="rq_t2">Bank statement matching</button><button type="button" class="sec" id="rq_t3">Settlement batches</button><button type="button" class="sec" id="rq_t4">Daily collection</button></div><div id="rq_body"></div>';
      const body = () => document.getElementById('rq_body');
      const tabs = ['rq_t1', 'rq_t2', 'rq_t3', 'rq_t4'];
      const pick = (i) => { tabs.forEach((t, k) => { document.getElementById(t).className = k === i ? '' : 'sec'; }); [pays, bank, batches, daily][i](); };
      tabs.forEach((t, i) => { document.getElementById(t).onclick = () => pick(i); });
      const markModal = (p, after) => {
        openModal('<h2>' + (p.reconciled ? 'Edit reconciliation' : 'Mark reconciled') + '</h2><p>' + esc(p.student) + ' - ' + money(p.amount) + ' - ' + esc(p.provider_ref || 'no reference') + '</p><label>Note<input id="rq_note" maxlength="300" value="' + esc(p.note || '') + '"></label><div class="bar"><button type="button" id="rq_ms">Save</button>' + (p.reconciled ? '<button type="button" class="sec" id="rq_mu">Remove mark</button>' : '') + '</div>');
        document.getElementById('rq_ms').onclick = async () => { try { await api('POST', '/reconcile/marks', { payment_id: p.id, note: document.getElementById('rq_note').value }); document.getElementById('modal').hidden = true; toast('Marked reconciled.'); after(); } catch (e) { /* toast */ } };
        const u = document.getElementById('rq_mu');
        if (u) u.onclick = async () => { try { await api('DELETE', '/reconcile/marks/' + p.id); document.getElementById('modal').hidden = true; after(); } catch (e) { /* toast */ } };
      };
      const qs = () => { const f = document.getElementById('rq_from'), t = document.getElementById('rq_to'), s = document.getElementById('rq_st'); const a = []; if (f && f.value) a.push('from=' + f.value); if (t && t.value) a.push('to=' + t.value); if (s && s.value) a.push('status=' + s.value); return a.length ? '?' + a.join('&') : ''; };
      const range = (extra) => '<div class="bar"><label>From<input id="rq_from" type="date"></label><label>To<input id="rq_to" type="date"></label>' + (extra || '') + '<button type="button" id="rq_go">Show</button><button type="button" class="sec" id="rq_csv">Download CSV</button></div>';
      let cache = [];
      const pays = async () => {
        body().innerHTML = range('<label>Status<select id="rq_st"><option value="">All</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option></select></label>') + '<div id="rq_list"></div>';
        const draw = async () => {
          let d; try { d = await api('GET', '/reconcile/payments' + qs()); } catch (e) { return; }
          cache = d.rows;
          document.getElementById('rq_list').innerHTML = '<p>Paid ' + money(d.totals.paid) + ' | Pending ' + money(d.totals.pending) + ' | Failed ' + money(d.totals.failed) + ' | Reconciled ' + money(d.totals.reconciled) + '</p>'
            + (d.rows.length ? table(['Date', 'Student', 'Amount', 'Status', 'Gateway reference', 'Receipt', 'Reconciled', ''], d.rows.map((r) => '<tr><td>' + esc(r.day) + '</td><td>' + esc(r.student) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.status) + '</td><td>' + esc(r.provider_ref || '-') + '</td><td>' + esc(r.receipt_no || '-') + '</td><td>' + (r.reconciled ? '<span class="rq_ok">Yes</span> ' + esc(r.note || '') : 'No') + '</td><td>' + (r.status === 'paid' ? '<button type="button" class="sec rq_mk" data-id="' + r.id + '">' + (r.reconciled ? 'Edit' : 'Mark') + '</button>' : '') + '</td></tr>')) : '<p class="muted">No online payments found.</p>');
          el.querySelectorAll('.rq_mk').forEach((b) => { b.onclick = () => { const p = cache.find((x) => String(x.id) === b.dataset.id); if (p) markModal(p, draw); }; });
        };
        document.getElementById('rq_go').onclick = draw; document.getElementById('rq_csv').onclick = () => dl('/reconcile/payments.csv' + qs()); draw();
      };
      const bank = () => {
        body().innerHTML = '<p class="muted">Paste rows as date, reference, amount (one per line, a heading line is fine). Dates: 2026-12-31 or 31/12/2026.</p><textarea id="rq_txt" class="rq_ta" rows="8" maxlength="60000" placeholder="2026-12-20, PAY-1001, 1500"></textarea><div class="bar"><button type="button" id="rq_run">Match</button><button type="button" class="sec" id="rq_mcsv">Download result CSV</button></div><div id="rq_res"></div>';
        let last = null;
        const run = async () => {
          const out = document.getElementById('rq_res');
          let d; try { d = await api('POST', '/reconcile/match', { text: document.getElementById('rq_txt').value }); } catch (e) { out.innerHTML = ''; return; }
          last = d;
          const sum = '<p><span class="rq_ok">Matched ' + d.matched.length + '</span> | <span class="rq_bad">Unmatched in bank ' + d.bank_only.length + '</span> | <span class="rq_bad">Unmatched in system ' + d.system_only.length + '</span>' + (d.error_count ? ' | Skipped lines ' + d.error_count : '') + '</p>' + (d.error_count ? '<p class="muted">' + d.errors.slice(0, 5).map(esc).join('<br>') + '</p>' : '');
          out.innerHTML = sum + '<h2>Matched</h2>' + (d.matched.length ? table(['Bank date', 'Bank reference', 'Bank amount', 'Student', 'System amount', 'By', 'Reconciled', ''], d.matched.map((m, i) => '<tr><td>' + esc(m.bank.date) + '</td><td>' + esc(m.bank.ref) + '</td><td>' + money(m.bank.amount) + '</td><td>' + esc(m.payment.student) + '</td><td>' + money(m.payment.amount) + (m.amount_ok ? '' : ' <span class="rq_bad">(differs)</span>') + '</td><td>' + esc(m.by) + '</td><td>' + (m.payment.reconciled ? 'Yes' : 'No') + '</td><td>' + (m.payment.reconciled ? '' : '<button type="button" class="sec rq_mm" data-i="' + i + '">Mark reconciled</button>') + '</td></tr>')) : '<p class="muted">None.</p>')
            + '<h2>Unmatched in bank</h2>' + (d.bank_only.length ? table(['Line', 'Date', 'Reference', 'Amount'], d.bank_only.map((b) => '<tr><td>' + b.line + '</td><td>' + esc(b.date) + '</td><td>' + esc(b.ref) + '</td><td>' + money(b.amount) + '</td></tr>')) : '<p class="muted">None.</p>')
            + '<h2>Unmatched in system</h2>' + (d.system_only.length ? table(['Date', 'Student', 'Amount', 'Gateway reference'], d.system_only.map((p) => '<tr><td>' + esc(p.day) + '</td><td>' + esc(p.student) + '</td><td>' + money(p.amount) + '</td><td>' + esc(p.provider_ref || '-') + '</td></tr>')) : '<p class="muted">None.</p>');
          out.querySelectorAll('.rq_mm').forEach((b) => { b.onclick = () => { const p = last.matched[+b.dataset.i].payment; markModal(p, () => { p.reconciled = true; run(); }); }; });
        };
        document.getElementById('rq_run').onclick = run;
        document.getElementById('rq_mcsv').onclick = async () => {
          if (!last) return toast('Run the match first.');
          try { const r = await fetch('/api/reconcile/match.csv', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-requested-with': 'school-app' }, body: JSON.stringify({ text: document.getElementById('rq_txt').value }) }); if (!r.ok) throw new Error(); const u = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = u; a.download = 'bank-matching.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); } catch (e) { toast('Download failed.'); }
        };
      };
      const batches = async () => {
        body().innerHTML = '<div class="bar"><label>Settlement date<input id="rq_bd" type="date" value="' + esc(todayIso()) + '"></label><label>Reference<input id="rq_br" maxlength="60"></label><label>Gross<input id="rq_bg" type="number" min="0"></label><label>Fee<input id="rq_bf" type="number" min="0" value="0"></label><label>Net<input id="rq_bn" type="number" min="0"></label><button type="button" id="rq_ba">Record batch</button><button type="button" class="sec" id="rq_bc">Download CSV</button></div><div id="rq_bl"></div>';
        const draw = async () => {
          let r; try { r = await api('GET', '/reconcile/batches'); } catch (e) { return; }
          document.getElementById('rq_bl').innerHTML = r.length ? table(['Date', 'Reference', 'Gross', 'Fee', 'Net', ''], r.map((b) => '<tr><td>' + esc(b.settled_on) + '</td><td>' + esc(b.reference) + '</td><td>' + money(b.gross) + '</td><td>' + money(b.fee) + '</td><td>' + money(b.net) + '</td><td><button type="button" class="sec rq_bx" data-id="' + b.id + '">Delete</button></td></tr>')) : '<p class="muted">No settlement batches yet.</p>';
          el.querySelectorAll('.rq_bx').forEach((b) => { b.onclick = async () => { if (!confirm('Delete this batch record?')) return; try { await api('DELETE', '/reconcile/batches/' + b.dataset.id); draw(); } catch (e) { /* toast */ } }; });
        };
        const v = (id) => document.getElementById(id).value;
        document.getElementById('rq_bg').oninput = document.getElementById('rq_bf').oninput = () => { document.getElementById('rq_bn').value = String((+v('rq_bg') || 0) - (+v('rq_bf') || 0)); };
        document.getElementById('rq_ba').onclick = async () => { try { await api('POST', '/reconcile/batches', { settled_on: v('rq_bd'), reference: v('rq_br'), gross: v('rq_bg') === '' ? null : +v('rq_bg'), fee: +v('rq_bf') || 0, net: v('rq_bn') === '' ? null : +v('rq_bn') }); toast('Batch recorded.'); document.getElementById('rq_br').value = ''; draw(); } catch (e) { /* toast */ } };
        document.getElementById('rq_bc').onclick = () => dl('/reconcile/batches.csv'); draw();
      };
      const daily = async () => {
        body().innerHTML = range('') + '<div id="rq_list"></div>';
        const draw = async () => {
          let r; try { r = await api('GET', '/reconcile/daily' + qs()); } catch (e) { return; }
          const tot = r.reduce((s, x) => s + x.total, 0);
          document.getElementById('rq_list').innerHTML = r.length ? '<p>Total ' + money(tot) + '</p>' + table(['Date', 'Mode', 'Receipts', 'Amount'], r.map((x) => '<tr><td>' + esc(x.day) + '</td><td>' + esc(x.mode) + '</td><td>' + x.n + '</td><td>' + money(x.total) + '</td></tr>')) : '<p class="muted">No collections in this period.</p>';
        };
        document.getElementById('rq_go').onclick = draw; document.getElementById('rq_csv').onclick = () => dl('/reconcile/daily.csv' + qs()); draw();
      };
      pick(0);
    } });
})();

})();
;(function(){
(function () {
  const P = window.SCHOOL_PLUGINS;
  const ST = { applied: 'Applied', shortlisted: 'Shortlisted', interview: 'Interview scheduled', selected: 'Selected', offered: 'Offered', joined: 'Joined', rejected: 'Rejected' };
  const NEXT = { applied: ['shortlisted', 'rejected'], shortlisted: ['rejected'], interview: ['selected', 'shortlisted', 'rejected'], selected: ['offered', 'rejected'], offered: ['joined', 'rejected'], joined: [], rejected: ['applied'] };
  P.push({ id: 'recruit', label: 'Recruitment', roles: 'a', group: 'People', feature: 'recruit',
    view: async (el, { api, esc, toast, hint, dl }) => {
      const fail = (e) => toast(e.message || 'Something went wrong');
      const modal = (html) => { const m = document.getElementById('modal'); m.hidden = false; document.getElementById('modal-body').innerHTML = '<div class="box">' + html + '</div>'; return m; };
      const close = () => { document.getElementById('modal').hidden = true; };
      let staff = [];

      async function home() {
        const list = await api('GET', '/recruit/vacancies');
        el.innerHTML = '<h1>Recruitment</h1>' + hint('Track job vacancies, who applied, interviews and who joined. Move each applicant through the stages.') +
          '<div class="card"><button id="rc_new">New vacancy</button></div><div class="card" id="rc_list"></div>';
        el.querySelector('#rc_new').onclick = () => vform();
        el.querySelector('#rc_list').innerHTML = '<table><tr><th>Job</th><th>Department</th><th>Openings</th><th>Last date</th><th>Status</th><th>Funnel (applied / shortlisted / interview / selected / offered / joined / rejected)</th><th></th></tr>' +
          (list.length ? list.map((v) => '<tr><td>' + esc(v.title) + '</td><td>' + esc(v.department || '-') + '</td><td>' + v.openings + '</td><td>' + esc(v.last_date) + '</td><td>' + esc(v.status) + '</td><td>' + ['applied', 'shortlisted', 'interview', 'selected', 'offered', 'joined', 'rejected'].map((s) => v['n_' + s]).join(' / ') + ' (total ' + v.total + ')</td><td><button data-o="' + v.id + '">Applicants</button> <button class="sec" data-e="' + v.id + '">Edit</button> <button class="sec" data-d="' + v.id + '">Delete</button></td></tr>').join('') : '<tr><td colspan="7">No vacancies yet.</td></tr>') + '</table>';
        const box = el.querySelector('#rc_list');
        box.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => applicants(list.find((x) => x.id === +b.dataset.o)).catch(fail));
        box.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => vform(list.find((x) => x.id === +b.dataset.e)));
        box.querySelectorAll('[data-d]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this vacancy and its applicants?')) return; try { await api('DELETE', '/recruit/vacancies/' + b.dataset.d); home().catch(fail); } catch (e) { fail(e); } });
      }
      function vform(v) {
        v = v || { title: '', department: '', openings: 1, last_date: '', status: 'open' };
        const m = modal('<h2>' + (v.id ? 'Edit' : 'New') + ' vacancy</h2><label>Job title<input id="rc_t" maxlength="100" value="' + esc(v.title) + '"></label><label>Subject or department<input id="rc_dp" maxlength="80" value="' + esc(v.department) + '"></label><label>Openings<input id="rc_op" type="number" min="1" value="' + esc(v.openings) + '"></label><label>Last date<input id="rc_ld" type="date" value="' + esc(v.last_date) + '"></label><label>Status<select id="rc_stt"><option value="open"' + (v.status === 'open' ? ' selected' : '') + '>Open</option><option value="closed"' + (v.status === 'closed' ? ' selected' : '') + '>Closed</option></select></label><div class="bar"><button id="rc_sv">Save</button> <button id="rc_x" class="sec">Cancel</button></div>');
        const g = (i) => m.querySelector('#' + i);
        g('rc_x').onclick = close;
        g('rc_sv').onclick = async () => {
          const body = { title: g('rc_t').value, department: g('rc_dp').value, openings: +g('rc_op').value, last_date: g('rc_ld').value, status: g('rc_stt').value };
          try { await (v.id ? api('PUT', '/recruit/vacancies/' + v.id, body) : api('POST', '/recruit/vacancies', body)); close(); toast('Saved'); home().catch(fail); } catch (e) { fail(e); }
        };
      }

      async function applicants(v) {
        const list = await api('GET', '/recruit/vacancies/' + v.id + '/applicants');
        const cnt = {}; list.forEach((a) => { cnt[a.stage] = (cnt[a.stage] || 0) + 1; });
        el.innerHTML = '<h1>' + esc(v.title) + '</h1>' + hint('Applicants for this job. Use the stage buttons to move them forward; every change is kept in History.') +
          '<div class="card"><button id="rc_back" class="sec">Back to vacancies</button> <button id="rc_add">Add applicant</button> <button id="rc_csv" class="sec">Download CSV</button></div>' +
          '<div class="card"><b>Funnel:</b> ' + Object.keys(ST).map((s) => esc(ST[s]) + ' ' + (cnt[s] || 0)).join(' &middot; ') + '</div><div class="card" id="rc_al"></div>';
        el.querySelector('#rc_back').onclick = () => home().catch(fail);
        el.querySelector('#rc_add').onclick = () => aform(v);
        el.querySelector('#rc_csv').onclick = () => dl('/recruit/vacancies/' + v.id + '/csv');
        const box = el.querySelector('#rc_al');
        box.innerHTML = '<table><tr><th>Name</th><th>Mobile</th><th>Qualification</th><th>Exp (yrs)</th><th>Expected salary</th><th>Source</th><th>Stage</th><th>Interview</th><th></th></tr>' +
          (list.length ? list.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.mobile) + '</td><td>' + esc(a.qualification || '-') + '</td><td>' + a.exp_years + '</td><td>' + a.expected_salary + '</td><td>' + esc(a.source || '-') + '</td><td>' + esc(ST[a.stage]) + (a.staff_id ? ' (in staff)' : '') + '</td><td>' + (a.last_interview ? esc(a.last_interview.day + ' ' + a.last_interview.time + ' ' + a.last_interview.result + (a.last_interview.score != null ? ' ' + a.last_interview.score + '/10' : '')) : '-') + '</td><td><button data-m="' + a.id + '">Manage</button></td></tr>').join('') : '<tr><td colspan="9">No applicants yet.</td></tr>') + '</table>';
        box.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => manage(v, list.find((x) => x.id === +b.dataset.m)).catch(fail));
      }
      function aform(v, a) {
        a = a || { name: '', mobile: '', email: '', qualification: '', exp_years: 0, expected_salary: 0, source: '', notes: '' };
        const m = modal('<h2>' + (a.id ? 'Edit' : 'Add') + ' applicant</h2><label>Name<input id="rc_n" maxlength="100" value="' + esc(a.name) + '"></label><label>Mobile<input id="rc_m" maxlength="20" value="' + esc(a.mobile) + '"></label><label>Email<input id="rc_em" maxlength="120" value="' + esc(a.email) + '"></label><label>Qualification<input id="rc_q" maxlength="120" value="' + esc(a.qualification) + '"></label><label>Experience (years)<input id="rc_ex" type="number" min="0" step="0.5" value="' + esc(a.exp_years) + '"></label><label>Expected salary (per month)<input id="rc_sa" type="number" min="0" value="' + esc(a.expected_salary) + '"></label><label>Source<input id="rc_so" maxlength="60" value="' + esc(a.source) + '"></label><label>Notes<textarea id="rc_no" maxlength="400" rows="2">' + esc(a.notes) + '</textarea></label><div class="bar"><button id="rc_sv">Save</button> <button id="rc_x" class="sec">Cancel</button></div>');
        const g = (i) => m.querySelector('#' + i);
        g('rc_x').onclick = close;
        g('rc_sv').onclick = async () => {
          const body = { name: g('rc_n').value, mobile: g('rc_m').value, email: g('rc_em').value, qualification: g('rc_q').value, exp_years: g('rc_ex').value, expected_salary: g('rc_sa').value, source: g('rc_so').value, notes: g('rc_no').value };
          try { await (a.id ? api('PUT', '/recruit/applicants/' + a.id, body) : api('POST', '/recruit/vacancies/' + v.id + '/applicants', body)); close(); toast('Saved'); applicants(v).catch(fail); } catch (e) { fail(e); }
        };
      }

      async function manage(v, a) {
        const [hist, ivs] = await Promise.all([api('GET', '/recruit/applicants/' + a.id + '/history'), api('GET', '/recruit/applicants/' + a.id + '/interviews')]);
        const btns = NEXT[a.stage].map((s) => '<button class="sec" data-s="' + s + '">Move to ' + esc(ST[s]) + '</button>').join(' ');
        const m = modal('<h2>' + esc(a.name) + ' - ' + esc(ST[a.stage]) + '</h2><p class="muted">' + esc(a.mobile) + (a.email ? ' &middot; ' + esc(a.email) : '') + (a.notes ? '<br>' + esc(a.notes) : '') + '</p>' +
          '<div class="bar">' + btns + (a.stage === 'shortlisted' || a.stage === 'interview' ? ' <button id="rc_iv">Schedule interview</button>' : '') + ' <button class="sec" id="rc_ed">Edit details</button>' + (a.stage !== 'joined' ? ' <button class="sec" id="rc_del">Delete</button>' : '') + '</div>' +
          (a.stage === 'joined' ? '<div class="card">' + (a.staff_id ? 'Already in the staff list.' : '<button id="rc_cv">Convert to staff</button> <span class="muted">Adds a staff row (name, mobile, subject, expected salary). Role: <input id="rc_role" value="Teacher" maxlength="30" style="width:120px"></span>') + '</div>' : '') +
          '<h3>Interviews</h3>' + (ivs.length ? '<table><tr><th>When</th><th>Panel</th><th>Result</th><th>Score</th><th></th></tr>' + ivs.map((i) => '<tr><td>' + esc(i.day + ' ' + i.at_time) + '</td><td>' + esc(i.panel_names || '-') + '</td><td>' + esc(i.result) + '</td><td>' + (i.score == null ? '-' : i.score + '/10') + '</td><td><button class="sec" data-i="' + i.id + '">Result</button> <button class="sec" data-id="' + i.id + '">Delete</button></td></tr>').join('') + '</table>' : '<p class="muted">None yet.</p>') +
          '<h3>History</h3><table><tr><th>When</th><th>Change</th><th>Note</th><th>By</th></tr>' + hist.map((x) => '<tr><td>' + esc(x.at) + '</td><td>' + esc((x.from_stage ? ST[x.from_stage] + ' to ' : '') + ST[x.to_stage]) + '</td><td>' + esc(x.note || '') + '</td><td>' + esc(x.by_name) + '</td></tr>').join('') + '</table><div class="bar"><button id="rc_x" class="sec">Close</button></div>');
        const g = (i) => m.querySelector('#' + i);
        const done = () => { close(); applicants(v).catch(fail); };
        g('rc_x').onclick = done;
        g('rc_ed').onclick = () => aform(v, a);
        m.querySelectorAll('[data-s]').forEach((b) => b.onclick = async () => {
          let note = '';
          if (b.dataset.s === 'rejected') { note = prompt('Reason for rejecting?') || ''; if (!note.trim()) return; }
          try { await api('POST', '/recruit/applicants/' + a.id + '/stage', { stage: b.dataset.s, note }); toast('Moved'); done(); } catch (e) { fail(e); }
        });
        if (g('rc_del')) g('rc_del').onclick = async () => { if (!confirm('Delete this applicant?')) return; try { await api('DELETE', '/recruit/applicants/' + a.id); done(); } catch (e) { fail(e); } };
        if (g('rc_iv')) g('rc_iv').onclick = () => iform(v, a, null).catch(fail);
        if (g('rc_cv')) g('rc_cv').onclick = async () => { try { const r = await api('POST', '/recruit/applicants/' + a.id + '/convert', { role: g('rc_role').value }); toast('Added to staff'); done(); } catch (e) { fail(e); } };
        m.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => iform(v, a, ivs.find((x) => x.id === +b.dataset.i)).catch(fail));
        m.querySelectorAll('[data-id]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this interview?')) return; try { await api('DELETE', '/recruit/interviews/' + b.dataset.id); manage(v, a).catch(fail); } catch (e) { fail(e); } });
      }
      async function iform(v, a, iv) {
        if (!staff.length) staff = await api('GET', '/recruit/staff');
        iv = iv || { day: '', at_time: '10:00', panel: [], result: 'pending', score: '', feedback: '' };
        const m = modal('<h2>' + (iv.id ? 'Interview result' : 'Schedule interview') + ' - ' + esc(a.name) + '</h2><label>Date<input id="rc_id" type="date" value="' + esc(iv.day) + '"></label><label>Time<input id="rc_it" type="time" value="' + esc(iv.at_time) + '"></label><label>Panel (hold Ctrl/Cmd to pick several)<select id="rc_ip" multiple size="5">' + staff.map((s) => '<option value="' + s.id + '"' + (iv.panel.includes(s.id) ? ' selected' : '') + '>' + esc(s.name + ' (' + s.role + ')') + '</option>').join('') + '</select></label>' +
          (iv.id ? '<label>Result<select id="rc_ir">' + ['pending', 'pass', 'fail', 'hold'].map((r) => '<option' + (r === iv.result ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></label><label>Score (0 to 10)<input id="rc_is" type="number" min="0" max="10" value="' + esc(iv.score == null ? '' : iv.score) + '"></label><label>Feedback<textarea id="rc_if" maxlength="400" rows="2">' + esc(iv.feedback) + '</textarea></label>' : '') +
          '<div class="bar"><button id="rc_sv">Save</button> <button id="rc_x" class="sec">Cancel</button></div>');
        const g = (i) => m.querySelector('#' + i);
        g('rc_x').onclick = () => manage(v, a).catch(fail);
        g('rc_sv').onclick = async () => {
          const body = { day: g('rc_id').value, time: g('rc_it').value, panel: [...g('rc_ip').selectedOptions].map((o) => +o.value) };
          if (iv.id) { body.result = g('rc_ir').value; body.score = g('rc_is').value; body.feedback = g('rc_if').value; }
          try { await (iv.id ? api('PUT', '/recruit/interviews/' + iv.id, body) : api('POST', '/recruit/applicants/' + a.id + '/interviews', body)); toast('Saved'); const fresh = (await api('GET', '/recruit/vacancies/' + v.id + '/applicants')).find((x) => x.id === a.id); manage(v, fresh || a).catch(fail); } catch (e) { fail(e); }
        };
      }
      await home();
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
  st.textContent = '.ra-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.ra-h h2{margin:0}.ra-f{display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin:10px 0}.ra-bar{display:flex;align-items:center;gap:8px;margin:6px 0}.ra-bl{width:70px}.ra-bt{flex:1;background:#eef0f5;border-radius:4px;height:18px}.ra-bf{height:18px;border-radius:4px;background:#3b6fd4}.ra-b0{background:#c0392b}.ra-lo{color:#c0392b;font-weight:600}';
  document.head.appendChild(st);
  window.SCHOOL_PLUGINS.push({ id: 'resultanalysis', label: 'Result analysis', roles: 'a', group: 'Money and reports', feature: 'resultanalysis',
    view: async (el, { api, esc, table, hint, $, dl }) => {
      el.innerHTML = '<h1>Result analysis</h1>' + hint('<b>What this is for:</b> choose an exam and a class to see each subject\'s average, highest, lowest and pass percentage, the top 5 students, students failing any subject, and how many students fall in each marks band. Every table has a CSV button.') +
        '<div class="ra-f"><label>Exam<br><select id="ra_e"></select></label><label>Class<br><select id="ra_c"></select></label><button type="button" id="ra_go">Show</button></div><div id="ra_out"><p class="muted">Loading...</p></div>';
      const panel = (title, k, body) => '<div class="panel"><div class="ra-h"><h2>' + title + '</h2><button type="button" class="sec ra_csv" data-t="' + k + '">Download CSV</button></div>' + body + '</div>';
      let exams = [], classes = [];
      try { exams = await api('GET', '/exams'); classes = await api('GET', '/classes'); } catch (e) { $('#ra_out').innerHTML = '<p class="muted">' + esc(e.message || 'Could not load.') + '</p>'; return; }
      $('#ra_e').innerHTML = exams.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
      $('#ra_c').innerHTML = classes.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
      if (!exams.length || !classes.length) { $('#ra_out').innerHTML = '<p class="muted">Add an exam and a class first.</p>'; return; }
      async function load() {
        const e = $('#ra_e').value, c = $('#ra_c').value, qs = '?exam_id=' + encodeURIComponent(e) + '&class_id=' + encodeURIComponent(c);
        let d;
        try { d = await api('GET', '/resultanalysis' + qs); } catch (x) { $('#ra_out').innerHTML = '<p class="muted">' + esc(x.message || 'Could not load.') + '</p>'; return; }
        if (!d.appeared) { $('#ra_out').innerHTML = '<p class="muted">No marks entered for this exam and class.</p>'; return; }
        const mx = Math.max(1, ...d.distribution.map((b) => b.students));
        const bars = d.distribution.map((b, i) => '<div class="ra-bar"><span class="ra-bl">' + esc(b.label) + '</span><div class="ra-bt"><div class="ra-bf' + (i === 0 ? ' ra-b0' : '') + '" style="width:' + Math.round((100 * b.students) / mx) + '%"></div></div><b>' + b.students + '</b></div>').join('');
        $('#ra_out').innerHTML = '<p>' + esc(d.exam) + ', ' + esc(d.class) + '. Students with marks: <b>' + d.appeared + '</b>. Pass mark: <b>' + d.pass_mark + '</b> in each subject.</p>' +
          panel('Subject-wise results', 'subjects', table(['Subject', 'Students', 'Average', 'Highest', 'Lowest', 'Pass %'], d.subjects.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + r.count + '</td><td>' + r.avg + '</td><td>' + r.highest + '</td><td>' + r.lowest + '</td><td>' + r.pass_pct + '%</td></tr>'))) +
          panel('Top 5 students by total', 'top', table(['Rank', 'ID', 'Student', 'Roll', 'Total', 'Subjects', 'Average %'], d.top.map((r) => '<tr><td>' + r.rank + '</td><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.roll) + '</td><td>' + r.total + '</td><td>' + r.subjects + '</td><td>' + r.pct + '</td></tr>'))) +
          panel('Students failing any subject', 'failing', table(['ID', 'Student', 'Roll', 'Total', 'Average %', 'Failed in'], d.failing.map((r) => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.roll) + '</td><td>' + r.total + '</td><td>' + r.pct + '</td><td><span class="ra-lo">' + esc(r.failed_in) + '</span></td></tr>')) + (d.failing.length ? '' : '<p class="muted">Nobody failed a subject.</p>')) +
          panel('Distribution of student averages', 'distribution', bars);
        Array.from(el.querySelectorAll('.ra_csv')).forEach((b) => { b.onclick = () => dl('/resultanalysis/csv/' + b.dataset.t + qs); });
      }
      $('#ra_go').onclick = load;
      $('#ra_e').onchange = load; $('#ra_c').onchange = load;
      await load();
    } });
})();

})();
;(function(){
(function () {
  const sty = document.createElement('style');
  sty.textContent = '.ro-sel{min-width:110px}.ro-note{color:#666;font-size:.85em}';
  document.head.appendChild(sty);
  const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  window.SCHOOL_PLUGINS.push({ id: 'promotion', label: 'Promotion', roles: 'a', group: 'Set up', feature: 'rollover',
    view: async (el, { api, esc, toast, table, opts, hint, $, $$ }) => {
      const classes = await api('GET', '/classes');
      el.innerHTML = '<h1>Promotion</h1>' + hint('At the end of the year, move students to the next class, keep those who repeat, and mark those who leave. Check the preview, then apply. The latest promotion can be undone.') +
        '<div class="panel"><h2>1. Class order</h2><p class="ro-note">Choose which class follows which. The last class has no next class, so its students leave as alumni.</p><div id="rord"></div><div class="bar"><button type="button" id="rsave">Save class order</button></div></div>' +
        '<div class="panel"><h2>2. Promote a class</h2><div class="bar"><label>Class<select id="rc">' + opts(classes, '', 'Choose a class') + '</select></label><button type="button" id="rload">Show students</button></div><div id="rprev"></div></div>' +
        '<div class="panel"><h2>3. History</h2><div id="rhist"></div></div>' +
        '<div class="panel"><h2>4. Session</h2><div id="rsess"></div></div>';
      const run = async (fn) => { try { await fn(); } catch (e) { toast(e.message || 'Failed'); } };
      let order = [];
      const drawOrder = async () => {
        order = await api('GET', '/rollover/order');
        $('#rord').innerHTML = table(['Class', 'Is followed by'], order.map((o) => '<tr><td>' + esc(o.name) + '</td><td><select class="ro-ord ro-sel" data-id="' + o.id + '"><option value="">None (final class)</option>' +
          order.filter((x) => x.id !== o.id).map((x) => '<option value="' + x.id + '"' + (x.id === o.next_class_id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select></td></tr>'));
      };
      $('#rsave').onclick = () => run(async () => {
        await api('PUT', '/rollover/order', { order: $$('.ro-ord').map((s) => ({ class_id: Number(s.dataset.id), next_class_id: s.value ? Number(s.value) : null })) });
        toast('Class order saved'); await drawOrder();
      });
      let batchId = uid(), cur = null;
      $('#rload').onclick = () => run(async () => {
        const cid = $('#rc').value; if (!cid) return toast('Choose a class');
        cur = await api('GET', '/rollover/preview?class_id=' + cid); batchId = uid();
        if (!cur.students.length) { $('#rprev').innerHTML = '<p>No active students in this class.</p>'; return; }
        const nm = cur.next ? cur.next.name : null;
        $('#rprev').innerHTML = '<p class="ro-note">' + (nm ? 'Promoted students move to ' + esc(nm) + ' with new roll numbers in name order.' : 'This is the final class: "Promote" means the student leaves as alumni.') +
          (cur.pass_mark == null ? ' No pass mark is set, so everyone starts as promote.' : ' Decisions are pre-filled from the latest exam with pass mark ' + cur.pass_mark + '.') + '</p>' +
          table(['Roll', 'Student', 'Result', 'Decision', 'Reason (if leaving)'], cur.students.map((s) => '<tr><td>' + s.roll + '</td><td>' + esc(s.name) + '</td><td class="ro-note">' + esc(s.note) + '</td><td><select class="ro-dec ro-sel" data-id="' + s.id + '">' +
            [['promote', nm ? 'Promote' : 'Promote (leave, final class)'], ['repeat', 'Repeat'], ['leave', 'Leave (transfer certificate)']].map((o) => '<option value="' + o[0] + '"' + (o[0] === s.action ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></td><td><input class="ro-rs" data-id="' + s.id + '" maxlength="200"></td></tr>')) +
          '<div class="bar"><button type="button" id="rprevb">Preview</button><button type="button" id="rapply" disabled>Apply promotion</button></div><div id="rsum"></div>';
        const decisions = () => $$('.ro-dec').map((d) => ({ student_id: Number(d.dataset.id), action: d.value, reason: ($$('.ro-rs').find((x) => x.dataset.id === d.dataset.id) || {}).value || '' }));
        $('#rprevb').onclick = () => {
          const d = decisions(), n = (a) => d.filter((x) => x.action === a).length;
          const lv = n('leave') + (nm ? 0 : n('promote'));
          $('#rsum').innerHTML = '<div class="panel"><b>' + (nm ? n('promote') + ' to ' + esc(nm) + ', ' : '') + n('repeat') + ' repeat in the same class, ' + lv + ' leave the school.</b></div>';
          $('#rapply').disabled = false;
        };
        $$('.ro-dec').forEach((s) => { s.onchange = () => { $('#rapply').disabled = true; $('#rsum').innerHTML = ''; }; });
        $('#rapply').onclick = () => run(async () => {
          const b = $('#rapply'); b.disabled = true; // double click guard; the batch id also protects the server
          try {
            const r = await api('POST', '/rollover/apply', { batch_id: batchId, class_id: Number(cid), decisions: decisions() });
            toast(r.already ? 'This promotion was already applied' : 'Promotion applied');
            $('#rprev').innerHTML = '<p>Done. Reload this class to see who is left.</p>'; await drawHist();
          } catch (e) { b.disabled = false; throw e; }
        });
      });
      const drawHist = async () => {
        const h = await api('GET', '/rollover/history');
        $('#rhist').innerHTML = h.length ? table(['When', 'Class', 'By', 'Promoted', 'Repeat', 'Left', ''], h.map((r) => '<tr><td>' + esc(String(r.created_at).slice(0, 16).replace('T', ' ')) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.created_by) + '</td><td>' + r.promoted + '</td><td>' + r.repeated + '</td><td>' + r.left_count + '</td><td>' +
          (r.undone_at ? 'Undone' : r.can_undo ? '<button type="button" class="ro-undo" data-id="' + r.id + '">Undo</button>' : '') + '</td></tr>')) : '<p>No promotions yet.</p>';
      };
      $('#rhist').onclick = (e) => { const b = e.target.closest('.ro-undo'); if (!b) return; if (!confirm('Undo the latest promotion? Students go back to their old class and roll number.')) return; run(async () => { await api('POST', '/rollover/undo', { batch_id: Number(b.dataset.id) }); toast('Promotion undone'); await drawHist(); }); };
      const drawSess = async () => {
        const s = await api('GET', '/rollover/session');
        $('#rsess').innerHTML = '<p>Current session started on <b>' + esc(s.session_start) + '</b>. Starting a new session only changes this date (fees are counted from it). No data is deleted.</p><div class="bar"><label>New session start<input type="date" id="rns"></label><button type="button" id="rnsb">Start new session</button></div>' +
          (s.log.length ? table(['Changed on', 'From', 'To', 'By'], s.log.map((l) => '<tr><td>' + esc(String(l.changed_at).slice(0, 10)) + '</td><td>' + esc(l.old_start) + '</td><td>' + esc(l.new_start) + '</td><td>' + esc(l.changed_by) + '</td></tr>')) : '');
        $('#rnsb').onclick = () => run(async () => { const d = $('#rns').value; if (!d) return toast('Pick a date'); if (!confirm('Start the new session on ' + d + '?')) return; await api('POST', '/rollover/session', { start_date: d }); toast('New session started'); await drawSess(); });
      };
      await drawOrder(); await drawHist(); await drawSess();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'alumni', label: 'Alumni and leavers', roles: 'a', group: 'Set up', feature: 'rollover',
    view: async (el, { api, esc, toast, table, hint, $ }) => {
      el.innerHTML = '<h1>Alumni and leavers</h1>' + hint('Students who have left the school, with the reason and date. Print a transfer certificate for any of them.') + '<div id="al"></div>';
      const rows = await api('GET', '/rollover/alumni');
      $('#al').innerHTML = rows.length ? table(['Student', 'Admission no.', 'Last class', 'Left on', 'Reason', ''], rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.code) + '</td><td>' + esc(r.class) + '</td><td>' + esc(r.left_on) + '</td><td>' + esc(r.reason) + '</td><td><button type="button" class="al-tc" data-id="' + r.id + '">Transfer certificate</button></td></tr>')) : '<p>No leavers yet.</p>';
      $('#al').onclick = async (e) => {
        const b = e.target.closest('.al-tc'); if (!b) return;
        try {
          const d = await api('GET', '/rollover/certificate/' + b.dataset.id);
          const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print');
          const f = (l, v) => '<tr><td style="padding:6px 12px;color:#555">' + l + '</td><td style="padding:6px 12px"><b>' + esc(v || '-') + '</b></td></tr>';
          w.document.write('<!doctype html><title>Transfer certificate</title><body style="font-family:Georgia,serif;max-width:680px;margin:40px auto;border:3px double #333;padding:30px"><h1 style="text-align:center;margin:0">' + esc(d.school) + '</h1><h2 style="text-align:center">Transfer Certificate</h2>' +
            '<p>This is to certify that the student below was on the rolls of this school and has left on the date shown.</p><table>' + f('Name', d.name) + f('Admission no.', d.code) + f('Gender', d.gender) + f('Date of birth', d.dob) + f('Guardian', d.guardian) + f('Last class', d.class) + f('Date of leaving', d.left_on) + f('Reason', d.reason) + '</table>' +
            '<p style="margin-top:70px;display:flex;justify-content:space-between"><span>Class teacher</span><span>Principal</span></p><script>window.onload=function(){window.print()}<\/script></body>');
          w.document.close();
        } catch (x) { toast(x.message || 'Failed'); }
      };
    } });
})();

})();
;(function(){
(function () {
  const ST = { pending: ['Waiting for approval', 'tag'], approved: ['Approved', 'tag ok'], rejected: ['Rejected', 'tag'] };
  const win = (title, body) => { const w = window.open('', '_blank'); if (!w) return false; w.document.write('<!doctype html><title>' + title + '</title><style>body{font:14px Arial,sans-serif;max-width:720px;margin:30px auto;color:#111}table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border:1px solid #888;padding:6px 8px;text-align:left}</style>' + body); w.document.close(); setTimeout(() => w.print(), 400); return true; };
  window.SCHOOL_PLUGINS.push({ id: 'scholar', label: 'Scholarships', roles: 'a', group: 'Money and reports', feature: 'scholar',
    view: async (el, { api, esc, toast, table, opts, hint, money, $, dl }) => {
      el.innerHTML = '<h1>Scholarships</h1>' + hint('<b>What this is for:</b> define scholarship schemes, award one to a student, approve it, and see who holds a scholarship, its total value and which ones are due for renewal. Receipts at the counter are not changed.') +
        '<div class="panel"><h2>New scheme</h2><div class="bar"><label>Name<input id="schn" maxlength="100"></label><label>Discount<select id="sm"><option value="percent">Percent</option><option value="fixed">Fixed Rs per month</option></select></label><label>Value<input id="sv" type="number" min="1" style="width:80px"></label><label>From<input id="sf" type="date"></label><label>To<input id="st" type="date"></label></div><div class="bar"><label>Criteria<input id="sc" maxlength="500" style="width:380px"></label><button id="sa" type="button">Add scheme</button></div><div id="sl"></div></div>' +
        '<div class="panel"><h2>Award to a student</h2><div class="bar"><label>Scheme<select id="as"></select></label><label>Class<select id="ac"></select></label><label>Student<select id="au"></select></label><label>Valid to<input id="av" type="date"></label></div><div class="bar"><label>Remarks<input id="ar" maxlength="300" style="width:380px"></label><button id="ab" type="button">Submit award</button></div></div>' +
        '<div class="panel"><h2>Renewals due (next 60 days)</h2><div id="rn"></div></div>' +
        '<div class="panel"><h2>Awardees</h2><div class="bar"><span id="tv" class="muted"></span><button id="cv" class="sec" type="button">Download CSV</button></div><div id="al"></div></div>';
      const classes = await api('GET', '/classes'); $('#ac').innerHTML = opts(classes);
      const fill = async () => { const r = await api('GET', '/students?class_id=' + $('#ac').value); $('#au').innerHTML = r.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); };
      async function schemes() {
        const l = await api('GET', '/scholar/schemes');
        $('#as').innerHTML = l.filter((x) => x.active).map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('');
        $('#sl').innerHTML = l.length ? table(['Scheme', 'Criteria', 'Discount', 'Valid', 'Awards', 'Status', ''], l.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.criteria) + '</td><td>' + (x.mode === 'percent' ? x.value + '%' : money(x.value) + ' / month') + '</td><td>' + esc((x.valid_from || 'start') + ' to ' + (x.valid_to || 'open')) + '</td><td>' + x.awards + '</td><td>' + (x.active ? '<span class="tag ok">Active</span>' : '<span class="tag">Stopped</span>') + '</td><td><button class="sec tg" type="button">' + (x.active ? 'Stop' : 'Resume') + '</button> <button class="sec rm" type="button">Delete</button></td></tr>')) : '<p class="muted">No schemes yet.</p>';
      }
      async function awards() {
        const d = await api('GET', '/scholar/awards'), r = await api('GET', '/scholar/renewals?days=60');
        $('#tv').textContent = d.approved + ' approved awardee(s), total value ' + money(d.total_value);
        $('#al').innerHTML = d.rows.length ? table(['Student', 'Class', 'Scheme', 'Per month', 'Total value', 'Valid to', 'Remarks', 'Status', ''], d.rows.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.student) + '</td><td>' + esc(x.class) + '</td><td>' + esc(x.scheme) + '</td><td>' + (x.status === 'approved' ? money(x.per_month) : '-') + '</td><td>' + (x.status === 'approved' ? money(x.total_value) : '-') + '</td><td>' + esc(x.valid_to) + '</td><td>' + esc(x.remarks) + '</td><td><span class="' + ST[x.status][1] + '">' + ST[x.status][0] + '</span></td><td>' + (x.status === 'pending' ? '<button class="ap" type="button">Approve</button> <button class="sec rj" type="button">Reject</button> <button class="sec dx" type="button">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No awards yet.</p>';
        $('#rn').innerHTML = r.length ? table(['Student', 'Scheme', 'Valid to', ''], r.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.student) + ' (' + esc(x.class) + ')</td><td>' + esc(x.scheme) + '</td><td>' + esc(x.valid_to) + (x.overdue ? ' <span class="tag">Expired</span>' : '') + '</td><td><button class="rw" type="button">Renew 1 year</button></td></tr>')) : '<p class="muted">Nothing due for renewal.</p>';
      }
      const run = (fn) => async (e) => { try { await fn(e); } catch (x) { /* api() already shows the message */ } };
      $('#ac').addEventListener('change', fill);
      $('#sa').addEventListener('click', run(async () => { await api('POST', '/scholar/schemes', { name: $('#schn').value, mode: $('#sm').value, value: $('#sv').value, valid_from: $('#sf').value, valid_to: $('#st').value, criteria: $('#sc').value }); toast('Scheme added'); $('#schn').value = ''; $('#sv').value = ''; $('#sc').value = ''; schemes(); }));
      $('#sl').addEventListener('click', run(async (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.closest('tr').dataset.id; if (b.classList.contains('tg')) await api('POST', '/scholar/schemes/' + id + '/toggle'); else if (b.classList.contains('rm')) { if (!confirm('Delete this scheme?')) return; await api('DELETE', '/scholar/schemes/' + id); } schemes(); }));
      $('#ab').addEventListener('click', run(async () => { await api('POST', '/scholar/awards', { scheme_id: $('#as').value, student_id: $('#au').value, valid_to: $('#av').value, remarks: $('#ar').value }); toast('Award submitted for approval'); $('#ar').value = ''; schemes(); awards(); }));
      $('#al').addEventListener('click', run(async (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.closest('tr').dataset.id; if (b.classList.contains('ap')) await api('POST', '/scholar/awards/' + id + '/approve'); else if (b.classList.contains('rj')) await api('POST', '/scholar/awards/' + id + '/reject'); else if (b.classList.contains('dx')) { if (!confirm('Delete this award?')) return; await api('DELETE', '/scholar/awards/' + id); } schemes(); awards(); }));
      $('#rn').addEventListener('click', run(async (e) => { const b = e.target.closest('.rw'); if (!b) return; await api('POST', '/scholar/awards/' + b.closest('tr').dataset.id + '/renew', {}); toast('Renewed for one year'); awards(); }));
      $('#cv').addEventListener('click', () => dl('/scholar/awards.csv'));
      await fill(); schemes(); awards();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'instplans', label: 'Fee installment plans', roles: 'a', group: 'Money and reports', feature: 'scholar',
    view: async (el, { api, esc, toast, table, opts, hint, money, $ }) => {
      el.innerHTML = '<h1>Fee installment plans</h1>' + hint('<b>What this is for:</b> when a family cannot pay all outstanding fees at once, spread the amount over a few dates, tick each payment as it arrives and see which installments are late. The normal fee receipts are not changed; this page only tracks the agreement.') +
        '<div class="panel"><h2>New plan</h2><div class="bar"><label>Class<select id="pc"></select></label><label>Student<select id="ps"></select></label></div><div id="pd"></div><div class="bar"><label>Total to spread Rs<input id="pt" type="number" min="1" style="width:100px"></label><label>Installments<input id="pn" type="number" min="2" max="24" value="3" style="width:60px"></label><label>First due date<input id="pf" type="date"></label><label>Note<input id="po" maxlength="300" style="width:220px"></label><button id="pg" type="button">Create plan</button></div></div>' +
        '<div class="panel"><h2>Overdue installments</h2><div id="od"></div></div><div class="panel"><h2>All plans</h2><div id="pl"></div></div><div id="det"></div>';
      const classes = await api('GET', '/classes'); $('#pc').innerHTML = opts(classes);
      const fill = async () => { const r = await api('GET', '/students?class_id=' + $('#pc').value); $('#ps').innerHTML = r.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); dues(); };
      async function dues() { if (!$('#ps').value) { $('#pd').innerHTML = ''; return; } const d = await api('GET', '/scholar/dues/' + $('#ps').value); $('#pd').innerHTML = d.months ? '<p>Core fees outstanding (read only): <b>' + money(d.gross) + '</b> for ' + d.months + ' month(s) at ' + money(d.monthly) + '. Already in open plans: ' + money(d.planned) + '.</p>' : '<p><span class="tag ok">Fees are paid up</span></p>'; if (d.months) $('#pt').value = d.gross; }
      async function list() {
        const l = await api('GET', '/scholar/plans'), o = await api('GET', '/scholar/overdue');
        $('#pl').innerHTML = l.length ? table(['Student', 'Class', 'Total', 'Paid', 'Balance', 'Installments', 'Overdue', 'Status', ''], l.map((p) => '<tr data-id="' + p.id + '"><td>' + esc(p.student) + '</td><td>' + esc(p.class) + '</td><td>' + money(p.total) + '</td><td>' + money(p.paid) + '</td><td>' + money(p.balance) + '</td><td>' + p.n + '</td><td>' + (p.overdue_count ? '<span class="tag">' + p.overdue_count + ' late, ' + money(p.overdue_amount) + '</span>' : '-') + '</td><td>' + (p.status === 'cancelled' ? '<span class="tag">Cancelled</span>' : p.balance ? '<span class="tag ok">Open</span>' : '<span class="tag ok">Complete</span>') + '</td><td><button class="sec vw" type="button">Open</button></td></tr>')) : '<p class="muted">No plans yet.</p>';
        $('#od').innerHTML = o.length ? table(['Student', 'Installment', 'Due', 'Days late', 'Balance', 'Guardian', 'Mobile'], o.map((x) => '<tr data-id="' + x.plan_id + '"><td>' + esc(x.student) + '</td><td>#' + x.seq + '</td><td>' + esc(x.due_date) + '</td><td>' + x.days_late + '</td><td>' + money(x.balance) + '</td><td>' + esc(x.guardian || '') + '</td><td>' + esc(x.mobile || '') + '</td></tr>')) : '<p class="muted">Nothing is overdue.</p>';
      }
      async function open(id) {
        const p = await api('GET', '/scholar/plans/' + id);
        $('#det').innerHTML = '<div class="panel"><h2>Plan for ' + esc(p.student) + ' (' + esc(p.class) + ')</h2><p>Total ' + money(p.total) + ', paid ' + money(p.paid) + ', balance <b>' + money(p.balance) + '</b>' + (p.status === 'cancelled' ? ' <span class="tag">Cancelled</span>' : '') + '. ' + esc(p.note) + '</p>' +
          table(['#', 'Due', 'Amount', 'Paid', 'Balance', 'Status', 'Record payment'], p.installments.map((i) => '<tr data-id="' + i.id + '"><td>' + i.seq + '</td><td>' + esc(i.due_date) + '</td><td>' + money(i.amount) + '</td><td>' + money(i.paid) + '</td><td>' + money(i.balance) + '</td><td>' + (!i.balance ? '<span class="tag ok">Paid</span>' : i.overdue ? '<span class="tag">Overdue</span>' : '<span class="tag">Due</span>') + '</td><td>' + (i.balance && p.status === 'active' ? '<input class="pa" type="number" min="1" max="' + i.balance + '" value="' + i.balance + '" style="width:90px"> <button class="pp" type="button">Received</button>' : '') + '</td></tr>')) +
          '<div class="bar"><button id="pr" type="button">Print plan letter</button>' + (p.status === 'active' ? '<button id="pc2" class="sec" type="button">Cancel plan</button>' : '') + '</div></div>';
        $('#det').onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; try {
          if (b.classList.contains('pp')) { const tr = b.closest('tr'); await api('POST', '/scholar/installments/' + tr.dataset.id + '/pay', { amount: tr.querySelector('.pa').value }); toast('Payment recorded'); open(id); list(); dues(); }
          else if (b.id === 'pc2') { if (!confirm('Cancel this plan?')) return; await api('POST', '/scholar/plans/' + id + '/cancel'); open(id); list(); }
          else if (b.id === 'pr') { const body = '<h2>' + esc(p.school || 'School') + '</h2><h3>Fee installment plan</h3><p>Student: <b>' + esc(p.student) + '</b> (' + esc(p.code) + '), class ' + esc(p.class) + '<br>Guardian: ' + esc(p.guardian || '-') + '</p><p>Dear Parent, as agreed, the outstanding fee of Rs ' + p.total + ' will be paid in ' + p.n + ' installments as shown below.</p><table><tr><th>#</th><th>Due date</th><th>Amount (Rs)</th><th>Paid (Rs)</th></tr>' + p.installments.map((i) => '<tr><td>' + i.seq + '</td><td>' + esc(i.due_date) + '</td><td>' + i.amount + '</td><td>' + i.paid + '</td></tr>').join('') + '</table><p>Total Rs ' + p.total + '. Balance Rs ' + p.balance + '. A late installment may attract the late fine under the school fee rules.</p><br><br><p>Parent signature ________________ &nbsp;&nbsp;&nbsp; Principal ________________</p>'; if (!win('Installment plan', body)) toast('Allow pop-ups to print.'); }
        } catch (x) { /* api() shows the message */ } };
        $('#det').scrollIntoView();
      }
      $('#pc').addEventListener('change', fill); $('#ps').addEventListener('change', dues);
      $('#pg').addEventListener('click', async () => { try { const r = await api('POST', '/scholar/plans', { student_id: $('#ps').value, total: $('#pt').value, count: $('#pn').value, first_due: $('#pf').value, note: $('#po').value }); toast('Plan created'); list(); dues(); open(r.id); } catch (x) { /* shown by api() */ } });
      const tb = (e) => { const t = e.target.closest('tr'); if (t && t.dataset.id) open(t.dataset.id); };
      $('#pl').addEventListener('click', tb); $('#od').addEventListener('click', tb);
      const d = new Date(); d.setDate(d.getDate() + 7); $('#pf').value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      await fill(); list();
    } });
})();

})();
;(function(){
// Staff birthdays: edit each staff member's date of birth and see who has a birthday soon.
window.SCHOOL_PLUGINS.push({ id: 'staffdob', label: 'Staff birthdays', roles: 'a', group: 'People', feature: 'staffdob',
  view: async (el, { api, esc, toast, hint, table }) => {
    const draw = async () => {
      const r = await api('GET', '/staffdob');
      el.innerHTML = '<h1>Staff birthdays</h1>' + hint('Record each staff member\'s date of birth and see whose birthday is in the next 30 days.') +
        '<div class="panel"><h2>Coming up in 30 days</h2>' + (r.upcoming.length ? table(['Name', 'Role', 'Birthday', 'In'], r.upcoming.map((u) => '<tr><td>' + esc(u.name) + '</td><td>' + esc(u.role) + '</td><td>' + esc(u.next_birthday) + '</td><td>' + (u.days === 0 ? 'Today' : u.days + ' days') + '</td></tr>')) : '<p class="muted">No birthdays in the next 30 days.</p>') + '</div>' +
        '<div class="panel"><h2>Date of birth</h2>' + (r.staff.length ? table(['Name', 'Role', 'Date of birth', ''], r.staff.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(s.role) + '</td><td><input type="date" class="sdbv" value="' + esc(s.dob || '') + '"></td><td><button type="button" class="sdbs" data-id="' + s.id + '">Save</button></td></tr>')) : '<p class="muted">No staff yet.</p>') + '</div>';
      el.querySelectorAll('.sdbs').forEach((b) => { b.onclick = async () => { try { await api('PUT', '/staffdob/' + b.dataset.id, { dob: b.closest('tr').querySelector('.sdbv').value || null }); toast('Saved.'); draw(); } catch (e) { /* toast shown */ } }; });
    };
    await draw();
  } });

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.sh-row{display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin:8px 0}.sh-sheet td,.sh-sheet th{padding:2px 4px;font-size:12px;text-align:center}.sh-P{background:#d4f4dd}.sh-L{background:#fff0c2}.sh-A{background:#f9d6d6}';
  document.head.appendChild(st);
  const thisMonth = (t) => t.slice(0, 7);

  window.SCHOOL_PLUGINS.push({ id: 'staffhr-att', label: 'Staff attendance', roles: 'a', group: 'People', feature: 'staffhr',
    view: async (el, { api, esc, toast, hint, todayIso }) => {
      const today = todayIso();
      el.innerHTML = '<h1>Staff attendance</h1>' + hint('Mark each staff member present, late or absent for a day, tick half day if needed. The monthly sheet shows the whole month. Punch times come from the biometric device when one is used.') +
        '<div class="sh-row"><label>Day<br><input type="date" id="sh-d" max="' + today + '" value="' + today + '"></label><label>Month<br><input type="month" id="sh-m" value="' + thisMonth(today) + '"></label><button id="sh-sheet">Show monthly sheet</button></div><div id="sh-day"></div><div id="sh-month"></div>';
      const day = async () => {
        const d = el.querySelector('#sh-d').value; let rows;
        try { rows = await api('GET', '/staffhr/attendance/day?date=' + d); } catch (e) { return toast(e.message); }
        el.querySelector('#sh-day').innerHTML = '<table><tr><th>Staff</th><th>Role</th><th>Status</th><th>Half day</th><th>Note</th><th>First in</th><th>Last out</th><th></th></tr>' + rows.map((r) =>
          '<tr data-id="' + r.id + '"><td>' + esc(r.name) + '</td><td>' + esc(r.role) + '</td><td><select class="s"><option value="">-</option>' + [['P', 'Present'], ['L', 'Late'], ['A', 'Absent']].map((o) => '<option value="' + o[0] + '"' + (r.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></td><td><input type="checkbox" class="h"' + (r.half_day ? ' checked' : '') + '></td><td><input class="n" maxlength="120" value="' + esc(r.note || '') + '"></td><td>' + (r.first_in || '-') + '</td><td>' + (r.last_out && r.last_out !== r.first_in ? r.last_out : '-') + '</td><td><button class="sv">Save</button></td></tr>').join('') + '</table>';
        el.querySelectorAll('#sh-day .sv').forEach((b) => { b.onclick = async () => {
          const tr = b.closest('tr'), status = tr.querySelector('.s').value; if (!status) return toast('Choose a status first');
          try { await api('PUT', '/staffhr/attendance', { staff_id: Number(tr.dataset.id), date: d, status, half_day: tr.querySelector('.h').checked, note: tr.querySelector('.n').value }); toast('Saved'); } catch (e) { toast(e.message); }
        }; });
      };
      const sheet = async () => {
        let d; try { d = await api('GET', '/staffhr/attendance/month?month=' + el.querySelector('#sh-m').value); } catch (e) { return toast(e.message); }
        const cols = Array.from({ length: d.days }, (_, i) => i + 1);
        el.querySelector('#sh-month').innerHTML = '<h2>Monthly sheet ' + esc(d.month) + '</h2><div style="overflow:auto"><table class="sh-sheet"><tr><th>Staff</th>' + cols.map((c) => '<th>' + c + '</th>').join('') + '<th>P</th><th>L</th><th>A</th><th>Half</th></tr>' +
          d.staff.map((s) => '<tr><td style="text-align:left">' + esc(s.name) + '</td>' + cols.map((c) => { const v = s.days[c]; return '<td class="' + (v ? 'sh-' + v[0] : '') + '">' + (v || '') + '</td>'; }).join('') + '<td>' + s.present + '</td><td>' + s.late + '</td><td>' + s.absent + '</td><td>' + s.half + '</td></tr>').join('') + '</table></div>';
      };
      el.querySelector('#sh-d').onchange = day; el.querySelector('#sh-sheet').onclick = sheet; day(); sheet();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'staffhr-profile', label: 'Staff profile and appraisal', roles: 'a', group: 'People', feature: 'staffhr',
    view: async (el, { api, esc, toast, hint, todayIso, money }) => {
      const today = todayIso(), crit = await api('GET', '/staffhr/criteria');
      const list = async () => {
        const rows = await api('GET', '/staffhr/people');
        el.innerHTML = '<h1>Staff profile and appraisal</h1>' + hint('Open a staff member to keep qualification, joining date, emergency contact, yearly appraisal, increments and to print a salary slip.') +
          '<table><tr><th>Staff</th><th>Role</th><th>Joined</th><th>Documents</th><th></th></tr>' + rows.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.role) + '</td><td>' + (r.joining_date || '-') + '</td><td>' + r.documents + '</td><td><button data-id="' + r.id + '">Open</button></td></tr>').join('') + '</table>';
        el.querySelectorAll('button[data-id]').forEach((b) => { b.onclick = () => one(b.dataset.id); });
      };
      const one = async (id) => {
        const d = await api('GET', '/staffhr/profile/' + id), p = d.profile, s = d.staff, m = (x) => (money ? money(x) : x);
        const go = async (fn, ok) => { try { await fn(); toast(ok); one(id); } catch (e) { toast(e.message); } };
        el.innerHTML = '<p><a href="#" id="sh-back">&larr; All staff</a></p><h1>' + esc(s.name) + ' <small>' + esc(s.role) + '</small></h1>' +
          '<h2>Profile</h2><div class="sh-row"><label>Qualification<br><input id="p-q" maxlength="120" value="' + esc(p.qualification || '') + '"></label><label>Joining date<br><input type="date" id="p-j" value="' + (p.joining_date || '') + '"></label><label>Earlier experience (years)<br><input type="number" id="p-x" min="0" max="60" step="0.5" value="' + (p.prior_experience_years || 0) + '"></label></div>' +
          '<div class="sh-row"><label>Emergency contact<br><input id="p-en" maxlength="60" value="' + esc(p.emergency_name || '') + '"></label><label>Phone<br><input id="p-ep" maxlength="20" value="' + esc(p.emergency_phone || '') + '"></label><label>Relation<br><input id="p-er" maxlength="30" value="' + esc(p.emergency_relation || '') + '"></label><button id="p-save">Save profile</button></div>' +
          '<p>Total experience: <b>' + (d.total_experience_years == null ? '-' : d.total_experience_years + ' years') + '</b>. Documents on file (see Documents page): ' + (d.documents.length ? d.documents.map((x) => esc(x.name)).join(', ') : 'none') + '.</p>' +
          '<h2>Appraisal</h2><div class="sh-row"><label>Year<br><input type="number" id="a-y" min="2000" max="2100" value="' + today.slice(0, 4) + '" style="width:80px"></label>' + crit.map((c, i) => '<label>' + esc(c) + '<br><select class="a-r" data-c="' + esc(c) + '">' + [5, 4, 3, 2, 1].map((n) => '<option' + (n === 3 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>').join('') + '</div><div class="sh-row"><label>Remarks<br><input id="a-m" maxlength="500" size="60"></label><button id="a-save">Save appraisal</button></div>' +
          '<table><tr><th>Year</th>' + crit.map((c) => '<th>' + esc(c) + '</th>').join('') + '<th>Average</th><th>Remarks</th><th></th></tr>' + (d.appraisals.map((a) => '<tr><td>' + a.year + '</td>' + crit.map((c) => '<td>' + (a.ratings[c] || '-') + '</td>').join('') + '<td>' + a.average + '</td><td>' + esc(a.remarks || '') + '</td><td><a href="#" data-da="' + a.id + '">remove</a></td></tr>').join('') || '<tr><td colspan="' + (crit.length + 4) + '">No appraisals yet.</td></tr>') + '</table>' +
          '<h2>Increments</h2><div class="sh-row"><label>Effective<br><input type="date" id="i-e" value="' + today + '"></label><label>Old salary<br><input type="number" id="i-o" min="0" value="' + s.salary + '"></label><label>New salary<br><input type="number" id="i-n" min="0"></label><label>Reason<br><input id="i-r" maxlength="200"></label><button id="i-add">Add</button></div>' +
          '<p class="hint">This list is a record only. Change the salary itself on the Staff page.</p><table><tr><th>Effective</th><th>Old</th><th>New</th><th>Reason</th><th></th></tr>' + (d.increments.map((i) => '<tr><td>' + i.effective + '</td><td>' + m(i.old_salary) + '</td><td>' + m(i.new_salary) + '</td><td>' + esc(i.reason || '') + '</td><td><a href="#" data-di="' + i.id + '">remove</a></td></tr>').join('') || '<tr><td colspan="5">No increments recorded.</td></tr>') + '</table>' +
          '<h2>Salary slip</h2><div class="sh-row"><label>Month<br><input type="month" id="s-m" value="' + today.slice(0, 7) + '"></label><button id="s-go">Open slip</button></div>';
        el.querySelector('#sh-back').onclick = (e) => { e.preventDefault(); list(); };
        el.querySelector('#p-save').onclick = () => go(() => api('PUT', '/staffhr/profile/' + id, { qualification: el.querySelector('#p-q').value, joining_date: el.querySelector('#p-j').value, prior_experience_years: el.querySelector('#p-x').value, emergency_name: el.querySelector('#p-en').value, emergency_phone: el.querySelector('#p-ep').value, emergency_relation: el.querySelector('#p-er').value }), 'Profile saved');
        el.querySelector('#a-save').onclick = () => { const ratings = {}; el.querySelectorAll('.a-r').forEach((x) => { ratings[x.dataset.c] = Number(x.value); }); go(() => api('PUT', '/staffhr/appraisal/' + id, { year: Number(el.querySelector('#a-y').value), ratings, remarks: el.querySelector('#a-m').value }), 'Appraisal saved'); };
        el.querySelectorAll('[data-da]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); go(() => api('DELETE', '/staffhr/appraisal/' + a.dataset.da), 'Removed'); }; });
        el.querySelector('#i-add').onclick = () => go(() => api('POST', '/staffhr/increment/' + id, { effective: el.querySelector('#i-e').value, old_salary: Number(el.querySelector('#i-o').value), new_salary: Number(el.querySelector('#i-n').value), reason: el.querySelector('#i-r').value }), 'Increment recorded');
        el.querySelectorAll('[data-di]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); go(() => api('DELETE', '/staffhr/increment/' + a.dataset.di), 'Removed'); }; });
        el.querySelector('#s-go').onclick = async () => {
          let r; try { r = await api('GET', '/staffhr/slip/' + id + '?month=' + el.querySelector('#s-m').value); } catch (e) { return toast(e.message); }
          const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print the slip');
          w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Salary slip</title><style>body{font-family:Arial,sans-serif;margin:24px}.c{max-width:640px;margin:auto;border:2px solid #222;padding:20px}h1,h2{text-align:center;margin:4px 0}table{width:100%;border-collapse:collapse;margin:12px 0}td,th{border:1px solid #444;padding:6px 8px;text-align:left}.sig{display:flex;justify-content:space-between;margin-top:50px}@media print{.no{display:none}}</style></head><body><div class="c"><h1>' + esc(r.school || '') + '</h1><h2>Salary slip for ' + esc(r.month) + '</h2><p>Name: <b>' + esc(r.name) + '</b> &middot; ' + esc(r.role) + (r.subject ? ' (' + esc(r.subject) + ')' : '') + '<br>Joined: ' + esc(r.joining_date || '-') + '</p><table><tr><th>Item</th><th>Amount (Rs)</th></tr><tr><td>Monthly salary</td><td>' + r.salary + '</td></tr><tr><td>Deduction for ' + r.leave_days + ' leave day(s) (salary / 26 per day)</td><td>' + r.deduction + '</td></tr><tr><th>Net pay</th><th>' + r.net + '</th></tr></table><p>Attendance this month: present ' + r.attendance.present + ', late ' + r.attendance.late + ', absent ' + r.attendance.absent + '. Payment status: <b>' + (r.paid ? 'Paid' : 'Not yet paid') + '</b></p><div class="sig"><span>Accountant</span><span>Principal</span></div></div><p class="no" style="text-align:center"><button onclick="window.print()">Print</button></p></body></html>');
          w.document.close();
        };
      };
      list();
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
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.s3-box{position:relative;max-width:520px}.s3-box input{width:100%}.s3-dd{position:absolute;left:0;right:0;top:100%;background:#fff;border:1px solid #cbd5e1;border-radius:6px;z-index:20;max-height:360px;overflow:auto;box-shadow:0 4px 12px rgba(0,0,0,.12)}.s3-dd div{padding:6px 10px;cursor:pointer;border-bottom:1px solid #f1f5f9}.s3-dd div:hover,.s3-dd div.on{background:#eef2ff}.s3-dd small{color:#64748b}.s3-dd h4{margin:0;padding:4px 10px;background:#f8fafc;font-size:12px;color:#475569}' +
    '.s3-head{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.s3-head img,.s3-ph{width:96px;height:96px;border-radius:8px;object-fit:cover;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:34px;color:#64748b}' +
    '.s3-tabs{display:flex;gap:4px;flex-wrap:wrap;margin:12px 0}.s3-tabs button{background:#e2e8f0;color:#0f172a}.s3-tabs button.on{background:#1e40af;color:#fff}.s3-sec{margin-bottom:14px}.s3-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px 16px}.s3-kv span{color:#64748b;font-size:12px;display:block}' +
    '@media print{body *{visibility:hidden}#s3-page,#s3-page *{visibility:visible}#s3-page{position:absolute;left:0;top:0;width:100%}.noprint{display:none!important}.s3-sec{display:block!important;page-break-inside:avoid}}';
  document.head.appendChild(st);
  const TABS = [['profile', 'Profile'], ['guardians', 'Guardians'], ['attendance', 'Attendance'], ['fees', 'Fees'], ['marks', 'Marks'], ['diary', 'Diary and behaviour'], ['health', 'Health'], ['documents', 'Documents'], ['library', 'Library'], ['transport', 'Transport'], ['hostel', 'Hostel']];
  window.SCHOOL_PLUGINS.push({ id: 'student360', label: 'Student 360', roles: 'at', group: 'People',
    view: async (el, { api, esc, toast, table, hint, money, $, $$ }) => {
      el.innerHTML = '<h1>Student 360</h1>' + hint('Search a student by name, admission number, parent mobile or class to see everything about them on one page. Staff and classes found by the same search are shown too.') +
        '<div class="s3-box noprint"><input id="s3q" type="search" autocomplete="off" placeholder="Type a name, admission no, mobile or class"><div class="s3-dd" id="s3dd" hidden></div></div><div id="s3-page" style="margin-top:14px"></div>';
      const dd = $('#s3dd'), inp = $('#s3q');
      let timer = null, seq = 0, items = [], cur = -1;
      const sub = (s) => esc(s.code) + ' | Class ' + esc(s.class) + (s.mobile ? ' | ' + esc(s.mobile) : '');
      const draw = (d) => {
        items = []; let h = '';
        if (d.students.length) { h += '<h4>Students</h4>'; d.students.forEach((s) => { items.push(s.id); h += '<div data-id="' + s.id + '">' + esc(s.name) + ' <small>' + sub(s) + '</small></div>'; }); }
        if (d.staff.length) { h += '<h4>Staff</h4>'; d.staff.forEach((s) => { h += '<div style="cursor:default">' + esc(s.name) + ' <small>' + esc(s.role) + (s.subject ? ', ' + esc(s.subject) : '') + (s.mobile ? ' | ' + esc(s.mobile) : '') + '</small></div>'; }); }
        if (d.classes.length) { h += '<h4>Classes</h4>'; d.classes.forEach((c) => { h += '<div style="cursor:default">Class ' + esc(c.name) + ' <small>' + c.students + ' students' + (c.teacher ? ' | ' + esc(c.teacher) : '') + '</small></div>'; }); }
        dd.innerHTML = h || '<div style="cursor:default"><small>Nothing found.</small></div>'; dd.hidden = false; cur = -1;
      };
      inp.oninput = () => {
        clearTimeout(timer); const v = inp.value.trim();
        if (!v) { dd.hidden = true; return; }
        timer = setTimeout(async () => { const n = ++seq; try { const d = await api('GET', '/student360/quickfind?q=' + encodeURIComponent(v)); if (n === seq) draw(d); } catch (e) { toast(e.message || 'Search failed'); } }, 200);
      };
      inp.onkeydown = (e) => {
        const rows = $$('#s3dd div[data-id]'); if (!rows.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; rows.forEach((r, i) => r.classList.toggle('on', i === cur)); }
        else if (e.key === 'Enter') { e.preventDefault(); open(rows[cur < 0 ? 0 : cur].dataset.id); }
        else if (e.key === 'Escape') dd.hidden = true;
      };
      dd.onclick = (e) => { const r = e.target.closest('div[data-id]'); if (r) open(r.dataset.id); };
      const chart = (rows, key, label) => {
        const w = 40 * rows.length + 30, hgt = 120;
        return '<svg width="' + w + '" height="' + (hgt + 34) + '" role="img" aria-label="' + esc(label) + '">' + rows.map((r, i) => { const v = r[key] == null ? 0 : r[key], bh = Math.round(v * hgt / 100), x = 20 + i * 40; return '<rect x="' + x + '" y="' + (hgt - bh + 10) + '" width="26" height="' + bh + '" fill="#2563eb"><title>' + esc(r.label) + ': ' + (r[key] == null ? 'n/a' : v + '%') + '</title></rect><text x="' + (x + 13) + '" y="' + (hgt + 26) + '" font-size="10" text-anchor="middle">' + esc(r.label) + '</text><text x="' + (x + 13) + '" y="' + (hgt - bh + 6) + '" font-size="10" text-anchor="middle">' + (r[key] == null ? '' : Math.round(v)) + '</text>'; }).join('') + '</svg>';
      };
      const kv = (pairs) => '<div class="s3-kv">' + pairs.filter((p) => p[1] != null && p[1] !== '').map((p) => '<div><span>' + esc(p[0]) + '</span>' + esc(p[1]) + '</div>').join('') + '</div>';
      const sections = (d) => {
        const S = d.sections, s = d.student, o = {};
        o.profile = kv([['Admission no', s.code], ['Class', s.class], ['Roll', s.roll], ['Gender', s.gender], ['Date of birth', s.dob], ['House', s.house], ['Status', s.status ? s.status.status + (s.status.left_on ? ' (left ' + s.status.left_on + ')' : '') : 'active']]);
        if (S.guardians) { const g = S.guardians; o.guardians = kv([['Guardian', g.name], ['Mobile', g.mobile], ['Emergency contact', g.emergency ? (g.emergency.name || '') + ' ' + (g.emergency.phone || '') : '']]) + (g.accounts.length ? '<h3>Parent logins</h3>' + table(['Name', 'Email'], g.accounts.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.email) + '</td></tr>')) : ''); }
        if (S.attendance) { const a = S.attendance, p = (x) => x.percent == null ? 'no data' : x.percent + '% (' + x.present + ' present, ' + x.absent + ' absent)'; o.attendance = kv([['This month', p(a.month)], ['This session', p(a.year)]]) + '<h3>Attendance % by month</h3>' + chart(a.by_month.map((m) => ({ label: m.month.slice(2), percent: m.percent })), 'percent', 'Monthly attendance percentage'); }
        if (S.fees) { const f = S.fees; o.fees = '<p>' + (f.months_due ? '<span class="tag bad">' + f.months_due + ' month(s) due, ' + money(f.amount_due) + '</span> at ' + money(f.monthly_fee) + ' a month' : '<span class="tag ok">Paid up</span>') + '</p>' + (f.due_months.length ? '<p class="muted">Due months: ' + f.due_months.map((m) => esc(m.slice(0, 7))).join(', ') + '</p>' : '') + '<h3>Payment history</h3>' + (f.receipts.length ? table(['Receipt', 'Date', 'Amount', 'Mode', 'Months'], f.receipts.map((r) => '<tr><td>' + esc(r.no) + '</td><td>' + esc(r.paid_on) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.mode) + '</td><td>' + r.months + '</td></tr>')) : '<p class="muted">No payments yet.</p>'); }
        if (S.marks) { const m = S.marks; o.marks = (d.limited ? '<p class="muted">Only your subjects are shown.</p>' : '') + (m.exams.length > 1 ? '<p>Trend: <b>' + ({ up: 'improving', down: 'falling', flat: 'steady' }[m.trend]) + '</b></p>' : '') + table(['Exam', 'Subjects', 'Total', 'Average', 'Change'], m.exams.map((e) => '<tr><td>' + esc(e.exam) + '</td><td>' + e.subjects.map((x) => esc(x.subject) + ' ' + x.marks).join(', ') + '</td><td>' + e.total + '</td><td>' + e.average + '</td><td>' + (e.change == null ? '-' : (e.change > 0 ? '+' : '') + e.change) + '</td></tr>')) + (m.exams.length > 1 ? '<h3>Average by exam</h3>' + chart(m.exams.map((e) => ({ label: e.exam.slice(0, 6), avg: e.average })), 'avg', 'Average marks by exam') : ''); }
        if (S.diary) { const y = S.diary; o.diary = (y.house_points != null ? '<p>House points: <b>' + y.house_points + '</b></p>' : '') + (y.behaviour.length ? '<h3>Behaviour and achievements</h3>' + table(['Date', 'Type', 'Title', 'Note'], y.behaviour.map((b) => '<tr><td>' + esc(b.on_date) + '</td><td>' + esc(b.kind) + '</td><td>' + esc(b.title) + '</td><td>' + esc(b.note || '') + '</td></tr>')) : '') + (y.notes.length ? '<h3>Diary notes</h3>' + table(['Date', 'By', 'Note'], y.notes.map((n) => '<tr><td>' + esc(n.on_date) + '</td><td>' + esc(n.author) + '</td><td>' + esc(n.body) + '</td></tr>')) : ''); }
        if (S.health) { const x = S.health, r = x.record || {}; o.health = kv([['Blood group', r.blood_group], ['Allergies', r.allergies], ['Conditions', r.conditions], ['Doctor', r.doctor ? r.doctor + ' ' + (r.doctor_phone || '') : '']]) + (x.vaccines.length ? '<h3>Vaccines</h3>' + table(['Vaccine', 'Given on'], x.vaccines.map((v) => '<tr><td>' + esc(v.vaccine) + '</td><td>' + esc(v.given_on) + '</td></tr>')) : '') + (x.visits.length ? '<h3>Medical room visits</h3>' + table(['Date', 'Complaint', 'Action', 'Parent informed'], x.visits.map((v) => '<tr><td>' + esc(v.visit_on) + '</td><td>' + esc(v.complaint) + '</td><td>' + esc(v.action || '') + '</td><td>' + (v.parent_informed ? 'Yes' : 'No') + '</td></tr>')) : ''); }
        if (S.documents) o.documents = table(['Type', 'File', 'Size', 'Uploaded', 'Expires'], S.documents.map((x) => '<tr><td>' + esc(x.type) + '</td><td>' + esc(x.filename) + '</td><td>' + Math.round(x.size / 1024) + ' KB</td><td>' + esc(x.uploaded_on) + '</td><td>' + esc(x.expires_on || '-') + '</td></tr>'));
        if (S.library) o.library = (S.library.pending_fines ? '<p><span class="tag bad">Pending fines ' + money(S.library.pending_fines) + '</span></p>' : '') + table(['Book', 'Issued', 'Due', 'Returned'], S.library.loans.map((l) => '<tr><td>' + esc(l.title) + '</td><td>' + esc(l.issued_on) + '</td><td>' + esc(l.due_on) + '</td><td>' + (l.returned_on ? esc(l.returned_on) : l.overdue ? '<span class="tag bad">Overdue</span>' : 'Out') + '</td></tr>'));
        if (S.transport) o.transport = kv([['Route', S.transport.route], ['Bus', S.transport.bus], ['Driver', S.transport.driver], ['Stop', S.transport.stop], ['Monthly fee', S.transport.monthly_fee != null ? money(S.transport.monthly_fee) : '']]);
        if (S.hostel) o.hostel = kv([['Block', S.hostel.block], ['Room', S.hostel.room], ['Bed', S.hostel.bed_no], ['Since', S.hostel.since], ['Monthly fee', S.hostel.monthly_fee != null ? money(S.hostel.monthly_fee) : '']]);
        return o;
      };
      async function open(id) {
        dd.hidden = true; const pg = $('#s3-page');
        try {
          const d = await api('GET', '/student360/' + encodeURIComponent(id)), s = d.student, o = sections(d);
          const keys = TABS.filter((t) => o[t[0]]);
          pg.innerHTML = '<div class="s3-head">' + (s.has_photo ? '<img src="/api/photo/students/' + s.id + '" alt="">' : '<div class="s3-ph">' + esc((s.name || '?').charAt(0)) + '</div>') + '<div><h2 style="margin:0">' + esc(s.name) + '</h2><div class="muted">' + esc(s.code) + ' | Class ' + esc(s.class) + ' | Roll ' + s.roll + '</div>' + (d.limited ? '<div class="muted">Limited view: you teach a subject in this class.</div>' : '') + '</div><button type="button" class="noprint sec" id="s3pr">Print</button></div>' +
            '<div class="s3-tabs noprint">' + keys.map((t, i) => '<button type="button" data-t="' + t[0] + '" class="' + (i ? '' : 'on') + '">' + t[1] + '</button>').join('') + '<button type="button" data-t="all">Show all</button></div>' +
            keys.map((t, i) => '<div class="s3-sec panel" data-s="' + t[0] + '"' + (i ? ' style="display:none"' : '') + '><h2>' + t[1] + '</h2>' + o[t[0]] + '</div>').join('');
          $('#s3pr').onclick = () => { $$('.s3-sec').forEach((x) => { x.style.display = 'block'; }); window.print(); };
          $$('.s3-tabs button').forEach((b) => { b.onclick = () => { const t = b.dataset.t; $$('.s3-tabs button').forEach((x) => x.classList.toggle('on', x === b)); $$('.s3-sec').forEach((x) => { x.style.display = t === 'all' || x.dataset.s === t ? 'block' : 'none'; }); }; });
        } catch (e) { pg.innerHTML = '<p class="err">' + esc(e.message || 'Could not load this student.') + '</p>'; }
      }
    } });
})();

})();
;(function(){
// Parent surveys and feedback / complaints: admin screens and one parent page.
(function () {
  const st = document.createElement('style');
  st.textContent = '.svq{border:1px solid #d5dbe6;border-radius:8px;padding:8px 10px;margin:6px 0}.svq .bar{margin:4px 0}.svbar{background:#e6eaf2;border-radius:4px;height:12px;min-width:2px;display:inline-block;vertical-align:middle}.svbar i{display:block;height:12px;background:#2f6fd0;border-radius:4px}.svtxt{padding:4px 8px;margin:3px 0;background:#eef2f8;border-radius:6px}.svrate label{margin-right:10px}';
  document.head.appendChild(st);
  const pct = (n, t) => (t ? Math.round(n * 100 / t) : 0);
  const bar = (n, t) => '<span class="svbar" style="width:160px"><i style="width:' + pct(n, t) + '%"></i></span> ' + n;
  const stTag = (s) => '<span class="tag ' + (s === 'resolved' ? '' : s === 'open' ? 'bad' : 'warn') + '">' + s + '</span>';

  window.SCHOOL_PLUGINS.push({ id: 'surveys', label: 'Surveys', roles: 'a', group: 'Daily work', feature: 'survey',
    view: async (el, { api, esc, toast, hint, todayIso, table }) => {
      const classes = await api('GET', '/classes');
      const qrow = () => '<div class="svq"><div class="bar"><label>Type<select class="qk"><option value="rating">Rating 1-5</option><option value="choice">Choice</option><option value="text">Text answer</option></select></label><label>Question<input class="qp" maxlength="200" style="width:340px"></label><button type="button" class="sec qx">Remove</button></div><div class="bar qo" style="display:none"><label>Options, separated by commas<input class="qop" style="width:420px"></label></div></div>';
      const list = async () => {
        const r = await api('GET', '/survey/surveys');
        el.innerHTML = '<h1>Surveys</h1>' + hint('Ask parents questions (rating 1-5, choose one, or free text) and see the answers added up. Each parent can answer once, until the closing date.') +
          '<div class="panel"><h2>New survey</h2><div class="bar"><label>Title<input id="st" maxlength="120"></label><label>For<select id="sc"><option value="">Whole school</option>' + classes.map((c) => '<option value="' + c.id + '">Class ' + esc(c.name) + '</option>').join('') + '</select></label><label>Closes on<input id="sd" type="date"></label></div><div id="sq">' + qrow() + '</div><div class="bar"><button type="button" class="sec" id="sqa">Add question</button><button type="button" id="ssv">Create survey</button></div></div>' +
          '<div class="panel"><h2>All surveys</h2>' + (r.length ? table(['Title', 'For', 'Closes', 'Questions', 'Answers', '', '', ''], r.map((s) => '<tr><td>' + esc(s.title) + '</td><td>' + esc(s.class ? 'Class ' + s.class : 'Whole school') + '</td><td>' + esc(s.closes) + (s.closed ? ' <span class="tag">closed</span>' : ' <span class="tag warn">open</span>') + '</td><td>' + s.questions + '</td><td>' + s.responses + '</td><td><button type="button" class="sec sres" data-id="' + s.id + '">Results</button></td><td><button type="button" class="sec sedt" data-id="' + s.id + '" data-n="' + s.responses + '">Edit</button></td><td><button type="button" class="sec sdel" data-id="' + s.id + '">Delete</button></td></tr>')) : '<p class="muted">No surveys yet.</p>') + '</div>';
        const box = el.querySelector('#sq'), wire = () => { box.querySelectorAll('.svq').forEach((d) => { const k = d.querySelector('.qk'); k.onchange = () => { d.querySelector('.qo').style.display = k.value === 'choice' ? '' : 'none'; }; d.querySelector('.qx').onclick = () => { if (box.children.length > 1) d.remove(); }; }); };
        wire(); el.querySelector('#sqa').addEventListener('click', () => { box.insertAdjacentHTML('beforeend', qrow()); wire(); });
        el.querySelector('#ssv').addEventListener('click', async () => {
          const questions = [...box.querySelectorAll('.svq')].map((d) => ({ kind: d.querySelector('.qk').value, prompt: d.querySelector('.qp').value.trim(), options: d.querySelector('.qop').value.split(',').map((x) => x.trim()).filter(Boolean) }));
          try { await api('POST', '/survey/surveys', { title: el.querySelector('#st').value.trim(), class_id: el.querySelector('#sc').value || null, closes: el.querySelector('#sd').value, questions }); toast('Survey created.'); list(); } catch (e) { /* toast shown */ }
        });
        el.querySelectorAll('.sres').forEach((b) => b.addEventListener('click', () => res(b.dataset.id)));
        el.querySelectorAll('.sedt').forEach((b) => { b.onclick = () => { if (Number(b.dataset.n) > 0) { toast('This survey already has answers, so it can no longer be edited.'); return; } edit(b.dataset.id); }; });
        el.querySelectorAll('.sdel').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this survey and all its answers?')) return; try { await api('DELETE', '/survey/surveys/' + b.dataset.id); list(); } catch (e) { /* toast */ } }));
      };
      const edit = async (id) => {
        const r = await api('GET', '/survey/surveys/' + id), s = r.survey;
        el.innerHTML = '<h1>Edit survey</h1>' + hint('You can change the title, closing date and questions until the first parent answers.') + '<div class="panel"><div class="bar"><label>Title<input id="set" maxlength="120"></label><label>Closes on<input id="sed" type="date"></label></div><div id="seq"></div><div class="bar"><button type="button" class="sec" id="seqa">Add question</button><button type="button" id="sesv">Save changes</button><button type="button" class="sec" id="secx">Cancel</button></div></div>';
        el.querySelector('#set').value = s.title; el.querySelector('#sed').value = s.closes;
        const box = el.querySelector('#seq'), wire = (d) => { const k = d.querySelector('.qk'); k.onchange = () => { d.querySelector('.qo').style.display = k.value === 'choice' ? '' : 'none'; }; d.querySelector('.qx').onclick = () => { if (box.children.length > 1) d.remove(); }; };
        const add = (x) => { box.insertAdjacentHTML('beforeend', qrow()); const d = box.lastElementChild; if (x) { d.querySelector('.qk').value = x.kind; d.querySelector('.qp').value = x.prompt; d.querySelector('.qop').value = x.options.join(', '); d.querySelector('.qo').style.display = x.kind === 'choice' ? '' : 'none'; } wire(d); };
        r.questions.forEach(add);
        el.querySelector('#seqa').onclick = () => add(null);
        el.querySelector('#secx').onclick = list;
        el.querySelector('#sesv').onclick = async () => {
          const questions = [...box.querySelectorAll('.svq')].map((d) => ({ kind: d.querySelector('.qk').value, prompt: d.querySelector('.qp').value.trim(), options: d.querySelector('.qop').value.split(',').map((x) => x.trim()).filter(Boolean) }));
          try { await api('PUT', '/survey/surveys/' + id, { title: el.querySelector('#set').value.trim(), closes: el.querySelector('#sed').value, questions }); toast('Survey updated.'); list(); } catch (e) { /* toast shown */ }
        };
      };
      const res = async (id) => {
        const r = await api('GET', '/survey/surveys/' + id + '/results'), s = r.survey;
        el.innerHTML = '<h1>' + esc(s.title) + '</h1>' + hint('Answers so far. Names of parents are not shown.') + '<div class="bar"><button type="button" class="sec" id="sb">Back to surveys</button></div><p>' + s.responses + ' of ' + r.audience + ' parents have answered. ' + (s.closed ? 'Closed on ' : 'Closes on ') + esc(s.closes) + '.</p>' +
          r.questions.map((x) => '<div class="panel"><h2>' + esc(x.prompt) + '</h2>' + (x.kind === 'rating' ? '<p><b>Average ' + (x.average == null ? '-' : x.average) + '</b> from ' + x.answered + ' answers</p>' + x.counts.map((n, i) => '<div>' + (i + 1) + ' star ' + bar(n, x.answered) + '</div>').join('') : x.kind === 'choice' ? x.options.map((o) => '<div>' + esc(o.option) + ' ' + bar(o.count, x.answered) + '</div>').join('') : (x.texts.length ? x.texts.map((t) => '<div class="svtxt">' + esc(t) + '</div>').join('') : '<p class="muted">No written answers yet.</p>')) + '</div>').join('');
        el.querySelector('#sb').addEventListener('click', list);
      };
      await list();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'feedbackinbox', label: 'Feedback and complaints', roles: 'a', group: 'Daily work', feature: 'survey',
    view: async (el, { api, esc, toast, hint }) => {
      const draw = async () => {
        const r = await api('GET', '/survey/feedback');
        el.innerHTML = '<h1>Feedback and complaints</h1>' + hint('Messages from parents. Set the status and write a reply; the parent sees both. Anonymous messages do not show the parent\'s name.') +
          (r.length ? r.map((f) => '<div class="panel"><h2>' + esc(f.category) + ' - ' + esc(f.kind) + ' ' + stTag(f.status) + '</h2><p>' + esc(f.body) + '</p><small class="muted">' + esc(f.at) + ' - ' + esc(f.anonymous ? 'Anonymous' : f.parent) + '</small><div class="bar"><label>Status<select class="fs"><option>open</option><option>in progress</option><option>resolved</option></select></label><label>Reply<input class="fr" maxlength="1000" style="width:360px" value="' + esc(f.reply || '') + '"></label><button type="button" class="fsv" data-id="' + f.id + '">Save</button></div></div>').join('') : '<p class="muted">No messages yet.</p>');
        el.querySelectorAll('.fsv').forEach((b, i) => { const p = b.closest('.panel'); p.querySelector('.fs').value = r[i].status; b.addEventListener('click', async () => { try { await api('PUT', '/survey/feedback/' + b.dataset.id, { status: p.querySelector('.fs').value, reply: p.querySelector('.fr').value }); toast('Saved.'); draw(); } catch (e) { /* toast */ } }); });
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'psurvey', label: 'Surveys and feedback', roles: 'p', group: 'School', feature: 'survey',
    view: async (el, { api, esc, toast, hint, me }) => {
      if (!me.child_id) { el.innerHTML = '<p class="muted">No child is linked to this login. Please ask the school office.</p>'; return; }
      const draw = async () => {
        const [sv, fb, cats] = await Promise.all([api('GET', '/parent/survey/surveys'), api('GET', '/parent/survey/feedback'), api('GET', '/parent/survey/categories')]);
        el.innerHTML = '<h1>Surveys and feedback</h1>' + hint('Answer the school\'s surveys, or send a complaint or suggestion. The school will reply here.') +
          '<div class="panel"><h2>Surveys</h2>' + (sv.length ? sv.map((s) => '<div class="bar"><b>' + esc(s.title) + '</b><span class="muted">' + esc(s.class ? 'Class ' + s.class : 'Whole school') + ', closes ' + esc(s.closes) + '</span>' + (s.done ? '<span class="tag">Answered</span>' : s.closed ? '<span class="tag">Closed</span>' : '<button type="button" class="sgo" data-id="' + s.id + '">Answer</button>') + '</div>').join('') : '<p class="muted">No surveys right now.</p>') + '</div>' +
          '<div class="panel"><h2>Send a message to the school</h2><div class="bar"><label>Type<select id="fk"><option value="complaint">Complaint</option><option value="suggestion">Suggestion</option></select></label><label>Category<select id="fc">' + cats.map((c) => '<option>' + esc(c) + '</option>').join('') + '</select></label><label><input type="checkbox" id="fa"> Send without my name</label></div><div class="bar"><textarea id="fb" rows="3" maxlength="2000" style="width:100%" placeholder="Write here"></textarea></div><div class="bar"><button type="button" id="fsd">Send</button></div></div>' +
          '<div class="panel"><h2>My messages</h2>' + (fb.length ? fb.map((f) => '<div class="svq"><b>' + esc(f.category) + ' - ' + esc(f.kind) + '</b> ' + stTag(f.status) + (f.anonymous ? ' <span class="tag">anonymous</span>' : '') + '<p>' + esc(f.body) + '</p>' + (f.reply ? '<p><b>School reply:</b> ' + esc(f.reply) + '</p>' : '') + '<small class="muted">' + esc(f.at) + '</small></div>').join('') : '<p class="muted">Nothing sent yet.</p>') + '</div>';
        el.querySelector('#fsd').addEventListener('click', async () => { try { await api('POST', '/parent/survey/feedback', { kind: el.querySelector('#fk').value, category: el.querySelector('#fc').value, body: el.querySelector('#fb').value, anonymous: el.querySelector('#fa').checked }); toast('Sent. Thank you.'); draw(); } catch (e) { /* toast */ } });
        el.querySelectorAll('.sgo').forEach((b) => b.addEventListener('click', () => take(b.dataset.id)));
      };
      const take = async (id) => {
        const r = await api('GET', '/parent/survey/surveys/' + id);
        el.innerHTML = '<h1>' + esc(r.survey.title) + '</h1>' + hint('Answer every question except the written ones, which are optional. You can answer only once.') + '<div class="bar"><button type="button" class="sec" id="sb">Back</button></div>' +
          r.questions.map((x) => '<div class="svq" data-id="' + x.id + '" data-kind="' + x.kind + '"><b>' + esc(x.prompt) + '</b><div class="svrate">' + (x.kind === 'rating' ? [1, 2, 3, 4, 5].map((n) => '<label><input type="radio" name="q' + x.id + '" value="' + n + '"> ' + n + '</label>').join('') : x.kind === 'choice' ? x.options.map((o) => '<label><input type="radio" name="q' + x.id + '" value="' + esc(o) + '"> ' + esc(o) + '</label>').join('') : '<textarea rows="2" maxlength="1000" style="width:100%"></textarea>') + '</div></div>').join('') + '<div class="bar"><button type="button" id="ssub">Submit answers</button></div>';
        el.querySelector('#sb').addEventListener('click', draw);
        el.querySelector('#ssub').addEventListener('click', async () => {
          const answers = {}; el.querySelectorAll('.svq').forEach((d) => { const v = d.dataset.kind === 'text' ? d.querySelector('textarea').value : (d.querySelector('input:checked') || {}).value; if (v !== undefined) answers[d.dataset.id] = v; });
          try { await api('POST', '/parent/survey/surveys/' + id + '/respond', { answers }); toast('Thank you for answering.'); draw(); } catch (e) { /* toast */ }
        });
      };
      await draw();
    } });
})();

})();
;(function(){
(function () {
  const bar = (pct) => '<div style="background:#e5e7eb;border-radius:4px;height:10px;min-width:90px;display:inline-block;width:90px;vertical-align:middle"><div style="background:#16a34a;height:10px;border-radius:4px;width:' + pct + '%"></div></div> ' + pct + '%';
  const pairPicker = (classes, subs, cur) => '<div class="bar"><label>Class<select id="sc">' + classes.map((x) => '<option value="' + x.id + '"' + (cur && cur.c === x.id ? ' selected' : '') + '>' + x.name.replace(/[<>&"]/g, '') + '</option>').join('') + '</select></label><label>Subject<select id="ss">' + subs.map((x) => '<option value="' + x.id + '"' + (cur && cur.s === x.id ? ' selected' : '') + '>' + x.name.replace(/[<>&"]/g, '') + '</option>').join('') + '</select></label></div>';

  window.SCHOOL_PLUGINS.push({ id: 'syllabus', label: 'Syllabus tracker', roles: 'at', group: 'Academics', feature: 'syllabus',
    view: async (el, { api, esc, toast, table, hint, openModal, me }) => {
      let cur = null;
      const draw = async () => {
        const [ov, classes, subs] = await Promise.all([api('GET', '/syllabus/overview'), api('GET', '/classes'), api('GET', '/subjects')]);
        if (!cur && classes.length && subs.length) cur = { c: classes[0].id, s: subs[0].id };
        const t = cur ? await api('GET', '/syllabus/topics?class_id=' + cur.c + '&subject_id=' + cur.s).catch(() => null) : null;
        const sum = ov.length ? Math.round(ov.reduce((a, r) => a + r.pct, 0) / ov.length) : 0;
        el.innerHTML = '<h1>Syllabus tracker</h1>' + hint('Chapters and topics for each class and subject, with the planned month and whether each is done. Teachers update only the subjects they teach.') +
          '<h3>Coverage' + (me.role === 'admin' ? ' (school overview: average ' + sum + '%)' : '') + '</h3>' +
          (ov.length ? table(['Class', 'Subject', 'Topics', 'Done', 'In progress', 'Coverage'], ov.map((r) => '<tr class="ovr" data-c="' + r.class_id + '" data-s="' + r.subject_id + '" style="cursor:pointer"><td>' + esc(r.class) + '</td><td>' + esc(r.subject) + '</td><td>' + r.total + '</td><td>' + r.done + '</td><td>' + r.in_progress + '</td><td>' + bar(r.pct) + '</td></tr>')) : '<p class="muted">No syllabus entered yet.</p>') +
          '<h3>Topics</h3>' + (cur ? pairPicker(classes, subs, cur) : '<p class="muted">No classes or subjects.</p>') +
          (t ? '<p>' + t.done + ' of ' + t.total + ' topics done. ' + bar(t.pct) + '</p><div class="bar"><button type="button" id="ta">Add topic</button></div>' +
            (t.topics.length ? table(['Chapter', 'Topic', 'Planned month', 'Status', 'Done on', ''], t.topics.map((r) => '<tr data-id="' + r.id + '"><td>' + esc(r.chapter) + '</td><td>' + esc(r.topic) + '</td><td>' + esc(r.planned_month || '') + '</td><td><select class="st">' + ['not started', 'in progress', 'done'].map((s) => '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td><td>' + esc(r.done_date || '') + '</td><td><button type="button" class="sec dl">Delete</button></td></tr>')) : '<p class="muted">No topics for this class and subject.</p>') : '<p class="muted">You do not teach this class and subject.</p>');
        const pick = async () => { cur = { c: Number(el.querySelector('#sc').value), s: Number(el.querySelector('#ss').value) }; await draw(); };
        if (cur) { el.querySelector('#sc').addEventListener('change', pick); el.querySelector('#ss').addEventListener('change', pick); }
        el.querySelectorAll('.ovr').forEach((r) => r.addEventListener('click', async () => { cur = { c: Number(r.dataset.c), s: Number(r.dataset.s) }; await draw(); }));
        el.querySelectorAll('.st').forEach((s) => s.addEventListener('change', async () => { try { await api('PUT', '/syllabus/topics/' + s.closest('tr').dataset.id, { status: s.value }); toast('Saved.'); } catch (e) { toast(e.message || 'Not saved'); } draw(); }));
        el.querySelectorAll('.dl').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this topic?')) return; await api('DELETE', '/syllabus/topics/' + b.closest('tr').dataset.id); draw(); }));
        const ta = el.querySelector('#ta');
        if (ta) ta.addEventListener('click', () => {
          openModal('<h2>Add topic</h2><div class="bar"><label>Chapter<input id="tc" maxlength="120"></label><label>Topic<input id="tt" maxlength="160"></label><label>Planned month<input type="month" id="tm"></label><button type="button" id="tsv">Save</button></div>');
          document.getElementById('tsv').addEventListener('click', async () => {
            try { await api('POST', '/syllabus/topics', { class_id: cur.c, subject_id: cur.s, chapter: document.getElementById('tc').value, topic: document.getElementById('tt').value, planned_month: document.getElementById('tm').value || null }); toast('Topic added.'); document.getElementById('modal').hidden = true; draw(); } catch (e) { toast(e.message || 'Not saved'); }
          });
        });
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'lessonplans', label: 'Lesson plans', roles: 'at', group: 'Academics', feature: 'syllabus',
    view: async (el, { api, esc, toast, table, hint, openModal, me, todayIso }) => {
      const draw = async () => {
        const [list, classes, subs] = await Promise.all([api('GET', '/syllabus/plans'), api('GET', '/classes'), api('GET', '/subjects')]);
        const adm = me.role === 'admin';
        el.innerHTML = '<h1>Lesson plans</h1>' + hint(adm ? 'Lesson plans written by teachers. Open the list and mark each one reviewed.' : 'Write a short plan for each topic you will teach: what children should learn, what you will do, and homework.') +
          (adm ? '' : '<div class="bar"><button type="button" id="pn">New lesson plan</button></div>') +
          (list.length ? table(['Date', 'Class', 'Subject', 'Topic', 'Objective', 'Teacher', 'Review', ''], list.map((p) => '<tr data-id="' + p.id + '"><td>' + esc(p.plan_date) + '</td><td>' + esc(p.class) + '</td><td>' + esc(p.subject) + '</td><td>' + esc(p.topic || '') + '</td><td>' + esc(p.objective) + '</td><td>' + esc(p.author || '') + '</td><td>' + (p.reviewed ? '<span class="tag ok">reviewed by ' + esc(p.reviewed_by || '') + '</span>' : '<span class="tag warn">pending</span>') + '</td><td><button type="button" class="sec vw">View</button>' + (adm ? ' <button type="button" class="sec rv">' + (p.reviewed ? 'Unmark' : 'Mark reviewed') + '</button>' : p.mine ? ' <button type="button" class="sec dl">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No lesson plans yet.</p>');
        el.querySelectorAll('.vw').forEach((b) => b.addEventListener('click', () => { const p = list.find((x) => x.id === Number(b.closest('tr').dataset.id)); openModal('<h2>' + esc(p.class) + ' ' + esc(p.subject) + ' - ' + esc(p.plan_date) + '</h2><p><b>Objective:</b> ' + esc(p.objective) + '</p><p><b>Activities:</b> ' + esc(p.activities || '') + '</p><p><b>Homework idea:</b> ' + esc(p.homework || '') + '</p>' + (p.review_note ? '<p class="muted">Review note: ' + esc(p.review_note) + '</p>' : '')); }));
        el.querySelectorAll('.rv').forEach((b) => b.addEventListener('click', async () => { const p = list.find((x) => x.id === Number(b.closest('tr').dataset.id)); await api('POST', '/syllabus/plans/' + p.id + '/review', { reviewed: !p.reviewed }); draw(); }));
        el.querySelectorAll('.dl').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Delete this plan?')) return; await api('DELETE', '/syllabus/plans/' + b.closest('tr').dataset.id); draw(); }));
        const pn = el.querySelector('#pn');
        if (pn) pn.addEventListener('click', () => {
          const sel = (a, id) => '<select id="' + id + '">' + a.map((x) => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('') + '</select>';
          openModal('<h2>New lesson plan</h2><div class="bar"><label>Class' + sel(classes, 'pc') + '</label><label>Subject' + sel(subs, 'ps') + '</label><label>Date<input type="date" id="pd" value="' + esc(todayIso ? todayIso() : '') + '"></label><label>Topic<select id="pt"><option value="">(none)</option></select></label></div><div class="bar"><label>Objective<input id="po" maxlength="500" size="60"></label></div><div class="bar"><label>Activities<textarea id="pa" maxlength="2000" rows="3" cols="60"></textarea></label></div><div class="bar"><label>Homework idea<input id="ph" maxlength="1000" size="60"></label><button type="button" id="psv">Save plan</button></div>');
          const loadT = async () => { try { const r = await api('GET', '/syllabus/topics?class_id=' + document.getElementById('pc').value + '&subject_id=' + document.getElementById('ps').value); document.getElementById('pt').innerHTML = '<option value="">(none)</option>' + r.topics.map((t) => '<option value="' + t.id + '">' + esc(t.topic) + '</option>').join(''); } catch (e) { document.getElementById('pt').innerHTML = '<option value="">(none)</option>'; } };
          document.getElementById('pc').addEventListener('change', loadT); document.getElementById('ps').addEventListener('change', loadT); loadT();
          document.getElementById('psv').addEventListener('click', async () => {
            try { await api('POST', '/syllabus/plans', { class_id: Number(document.getElementById('pc').value), subject_id: Number(document.getElementById('ps').value), topic_id: document.getElementById('pt').value || null, plan_date: document.getElementById('pd').value, objective: document.getElementById('po').value, activities: document.getElementById('pa').value, homework: document.getElementById('ph').value }); toast('Plan saved.'); document.getElementById('modal').hidden = true; draw(); } catch (e) { toast(e.message || 'Not saved'); }
          });
        });
      };
      await draw();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.t2red{background:#fde2e2;color:#a40000;padding:2px 8px;border-radius:10px}.t2amb{background:#fff0cc;color:#8a5a00;padding:2px 8px;border-radius:10px}.t2ok{background:#dff3e3;color:#17612b;padding:2px 8px;border-radius:10px}@media print{.t2noprint,nav,header,.hint{display:none!important}.t2sheet{page-break-after:always}}';
  document.head.appendChild(st);
  const badge = (days, on) => '<span class="' + (days < 0 || days <= 7 ? 't2red' : days <= 30 ? 't2amb' : 't2ok') + '">' + (days < 0 ? 'Expired ' + (-days) + ' d ago' : days + ' days') + '</span> ' + on;

  window.SCHOOL_PLUGINS.push({ id: 'transportfees', label: 'Transport fees', roles: 'a', group: 'Facilities', feature: 'transport',
    view: async (el, { api, esc, toast, table, opts, hint, openModal, money, mlabel, me, $ }) => {
      el.innerHTML = '<h1>Transport fees</h1>' + hint('<b>What this is for:</b> set a monthly fee for each bus stop, put students on a route and stop, then collect the monthly bus fee and print a receipt. Months are paid oldest first.') +
        '<div id="sm"></div><div class="grid2"><div class="panel"><h2>Collect transport fee</h2><div class="bar"><label>Student with dues<select id="cs"></select></label></div><div id="cd"></div></div><div class="panel"><h2>Recent receipts</h2><div id="rc"></div></div></div>' +
        '<div class="panel"><h2>Stops and monthly fees</h2><div id="rt"></div></div>' +
        '<div class="panel"><h2>Assign a student to a stop</h2><div class="bar"><label>Class<select id="ac"></select></label><label>Student<select id="as"></select></label><label>Route<select id="ar"></select></label><label>Stop<select id="ap"></select></label><label>Fee starts<input id="am" type="month"></label><button id="ab" type="button">Assign</button></div></div>' +
        '<div class="panel"><h2>Students on transport</h2><div id="rd"></div></div><div class="panel"><h2>All students with dues</h2><div id="dl"></div></div>';
      let routes = [], dues = [];
      const classes = await api('GET', '/classes'); $('#ac').innerHTML = opts(classes);
      $('#am').value = new Date().toISOString().slice(0, 7);
      async function fillStu() { const r = await api('GET', '/students?class_id=' + $('#ac').value); $('#as').innerHTML = r.map((x) => '<option value="' + x.id + '">' + esc(x.name) + ' (' + x.roll + ')</option>').join(''); }
      function fillStops() { const r = routes.find((x) => String(x.id) === $('#ar').value); $('#ap').innerHTML = r ? r.stops.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' - ' + money(s.monthly_fee) + '</option>').join('') : ''; }
      async function drawSum() {
        const s = await api('GET', '/transportfees/summary');
        $('#sm').innerHTML = '<div class="panel"><h2>Summary</h2><p>Collected this month <b>' + money(s.collected_this_month) + '</b> | Fee billed per month <b>' + money(s.expected_per_month) + '</b> | Total due <b>' + money(s.total_due) + '</b> from ' + s.students_with_dues + ' student(s)</p>' +
          table(['Route', 'Bus', 'Students', 'Seats', 'Occupancy'], s.routes.map((r) => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.bus || '') + '</td><td>' + r.students + '</td><td>' + (r.seats || '-') + '</td><td>' + (r.seats ? '<span class="' + (r.students > r.seats ? 't2red' : r.students / r.seats > 0.9 ? 't2amb' : 't2ok') + '">' + Math.round(r.students * 100 / r.seats) + '%</span>' : '-') + '</td></tr>')) + '</div>';
      }
      async function drawRoutes() {
        routes = await api('GET', '/transportfees/routes');
        $('#rt').innerHTML = routes.length ? routes.map((r) => '<h3>' + esc(r.name) + ' <small class="muted">' + esc(r.bus || '') + '</small></h3><div class="bar"><label>Seats in bus<input class="seat" data-r="' + r.id + '" type="number" min="1" max="200" value="' + (r.seats || '') + '" style="width:80px"></label><button class="sec ss" data-r="' + r.id + '" type="button">Save seats</button></div>' +
          table(['Stop', 'Monthly fee', ''], r.stops.map((s) => '<tr data-s="' + s.id + '"><td><input class="sn" value="' + esc(s.name) + '" maxlength="80"></td><td><input class="sf" type="number" min="0" value="' + s.monthly_fee + '" style="width:90px"></td><td><button class="sec su" type="button">Save</button> <button class="sec sd" type="button">Delete</button></td></tr>').concat(['<tr><td><input class="nn" data-r="' + r.id + '" placeholder="New stop name" maxlength="80"></td><td><input class="nf" data-r="' + r.id + '" type="number" min="0" placeholder="Fee" style="width:90px"></td><td><button class="na" data-r="' + r.id + '" type="button">Add stop</button></td></tr>']))).join('') : '<p class="muted">No routes yet. Add routes under Transport first.</p>';
        $('#ar').innerHTML = routes.map((r) => '<option value="' + r.id + '">' + esc(r.name) + '</option>').join(''); fillStops();
      }
      async function drawRiders() {
        const l = await api('GET', '/transportfees/riders');
        $('#rd').innerHTML = l.length ? table(['Student', 'Class', 'Route', 'Stop', 'Fee / month', 'From', ''], l.map((x) => '<tr data-id="' + x.id + '"><td>' + esc(x.name) + '</td><td>' + esc(x.class) + '</td><td>' + esc(x.route) + '</td><td>' + esc(x.stop) + '</td><td>' + money(x.fee) + '</td><td>' + esc(x.start_month.slice(0, 7)) + '</td><td><button class="sec rm" type="button">Remove</button></td></tr>')) : '<p class="muted">No students assigned yet.</p>';
      }
      async function drawDues() {
        dues = await api('GET', '/transportfees/dues');
        $('#cs').innerHTML = dues.length ? dues.map((d) => '<option value="' + d.id + '">' + esc(d.name) + ' - ' + esc(d.class) + '</option>').join('') : '<option value="">(nobody owes)</option>';
        $('#dl').innerHTML = dues.length ? table(['Student', 'Class', 'Route / stop', 'Months due', 'Amount due', 'Guardian', 'Mobile'], dues.map((d) => '<tr><td>' + esc(d.name) + '</td><td>' + esc(d.class) + '</td><td>' + esc(d.route) + ' / ' + esc(d.stop) + '</td><td>' + d.months.map(mlabel).map(esc).join(', ') + '</td><td><b>' + money(d.total) + '</b></td><td>' + esc(d.guardian) + '</td><td>' + esc(d.mobile) + '</td></tr>')) : '<p><span class="tag ok">All transport fees are paid</span></p>';
        drawCollect();
      }
      function drawCollect() {
        const d = dues.find((x) => String(x.id) === $('#cs').value);
        $('#cd').innerHTML = d ? '<p>Due: <b>' + d.months.map(mlabel).map(esc).join(', ') + '</b><br>' + esc(d.route) + ' / ' + esc(d.stop) + ' at ' + money(d.fee) + ' per month</p><div class="bar"><label>Months to pay<select id="cn">' + d.months.map((m, i) => '<option value="' + (i + 1) + '"' + (i + 1 === d.months.length ? ' selected' : '') + '>' + (i + 1) + ' (' + money(d.fee * (i + 1)) + ')</option>').join('') + '</select></label><label>Mode<select id="cm"><option>Cash</option><option>UPI</option><option>Card</option><option>Cheque</option></select></label><button id="cg" type="button">Collect and issue receipt</button></div>' : '<p class="muted">Nothing due.</p>';
      }
      async function drawRc() { const l = await api('GET', '/transportfees/receipts'); $('#rc').innerHTML = l.length ? '<table><tbody>' + l.slice(0, 8).map((r) => '<tr data-id="' + r.id + '" style="cursor:pointer"><td>' + esc(r.no) + '</td><td>' + esc(r.name) + '</td><td>' + money(r.amount) + '</td><td>' + esc(r.paid_on) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">No receipts yet.</p>'; }
      async function receipt(id) { const r = await api('GET', '/transportfees/receipts/' + id); openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Transport fee receipt</p><p>Receipt no: <b>' + esc(r.no) + '</b> &nbsp; Date: ' + esc(r.paid_on) + '</p><p>Student: <b>' + esc(r.name) + '</b> (' + esc(r.code) + '), Class ' + esc(r.class) + '</p><p>Route / stop: ' + esc(r.route || '') + '</p><p>Months: ' + (r.months || []).map(mlabel).map(esc).join(', ') + '</p><p>Amount: <b>' + money(r.amount) + '</b> by ' + esc(r.mode) + '</p></div><p><button type="button" onclick="window.print()">Print</button></p>'); }
      const refresh = () => Promise.all([drawSum(), drawRiders(), drawDues(), drawRc()]);
      $('#ac').addEventListener('change', fillStu); $('#ar').addEventListener('change', fillStops); $('#cs').addEventListener('change', drawCollect);
      $('#ab').addEventListener('click', async () => { await api('PUT', '/transportfees/riders', { student_id: $('#as').value, route_id: $('#ar').value, stop_id: $('#ap').value, start_month: $('#am').value + '-01' }); toast('Student assigned'); refresh(); });
      el.onclick = async (e) => {
        const b = e.target.closest('button'), tr = e.target.closest('#rc tr');
        if (tr && !b) return receipt(tr.dataset.id);
        if (!b) return;
        if (b.id === 'cg') { const r = await api('POST', '/transportfees/collect', { student_id: $('#cs').value, count: $('#cn').value, mode: $('#cm').value }); toast('Fee collected'); await refresh(); receipt(r.id); }
        else if (b.classList.contains('rm')) { if (!confirm('Remove this student from transport? Past receipts stay.')) return; await api('DELETE', '/transportfees/riders/' + b.closest('tr').dataset.id); refresh(); }
        else if (b.classList.contains('ss')) { await api('PUT', '/transportfees/routes/' + b.dataset.r, { seats: el.querySelector('.seat[data-r="' + b.dataset.r + '"]').value }); toast('Seats saved'); drawSum(); }
        else if (b.classList.contains('su')) { const r = b.closest('tr'); await api('PUT', '/transportfees/stops/' + r.dataset.s, { name: r.querySelector('.sn').value, monthly_fee: r.querySelector('.sf').value }); toast('Stop saved'); refresh(); drawRoutes(); }
        else if (b.classList.contains('sd')) { if (!confirm('Delete this stop?')) return; await api('DELETE', '/transportfees/stops/' + b.closest('tr').dataset.s); drawRoutes(); }
        else if (b.classList.contains('na')) { const r = b.dataset.r; await api('POST', '/transportfees/stops', { route_id: r, name: el.querySelector('.nn[data-r="' + r + '"]').value, monthly_fee: el.querySelector('.nf[data-r="' + r + '"]').value }); toast('Stop added'); drawRoutes(); }
      };
      await fillStu(); await drawRoutes(); refresh();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'routesheets', label: 'Route sheets', roles: 'a', group: 'Facilities', feature: 'transport',
    view: async (el, { api, esc, hint, $ }) => {
      el.innerHTML = '<h1>Route sheets</h1>' + hint('<b>What this is for:</b> a printable list for each bus, stop by stop, with the guardian mobile number. Give one copy to the driver.') + '<div class="panel t2noprint"><div class="bar"><label>Route<select id="r"></select></label><button id="p" type="button">Print</button></div></div><div id="o"></div>';
      const routes = await api('GET', '/transportfees/routes'); $('#r').innerHTML = routes.map((r) => '<option value="' + r.id + '">' + esc(r.name) + '</option>').join('');
      async function draw() {
        if (!$('#r').value) { $('#o').innerHTML = '<p class="muted">No routes yet.</p>'; return; }
        const d = await api('GET', '/routesheets/' + $('#r').value), n = d.stops.reduce((a, s) => a + s.students.length, 0);
        $('#o').innerHTML = '<div class="panel t2sheet"><h2>' + esc(d.route.name) + '</h2><p>Bus <b>' + esc(d.route.bus || '-') + '</b> | Driver <b>' + esc((d.driver && d.driver.name) || d.route.driver || '-') + '</b> ' + esc((d.driver && d.driver.phone) || '') + ' | Students <b>' + n + '</b>' + (d.route.seats ? ' of ' + d.route.seats + ' seats' : '') + '</p>' +
          (d.stops.length ? d.stops.map((s, i) => '<h3>' + (i + 1) + '. ' + esc(s.name) + ' (' + s.students.length + ')</h3>' + (s.students.length ? '<table><thead><tr><th>Student</th><th>Class</th><th>Guardian</th><th>Mobile</th></tr></thead><tbody>' + s.students.map((x) => '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.class) + '</td><td>' + esc(x.guardian) + '</td><td>' + esc(x.mobile) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">No students at this stop.</p>')).join('') : '<p class="muted">No stops set. Add them under Transport fees.</p>') + '</div>';
      }
      $('#r').addEventListener('change', draw); $('#p').addEventListener('click', () => window.print()); draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'vehicles', label: 'Vehicle compliance', roles: 'a', group: 'Facilities', feature: 'transport',
    view: async (el, { api, esc, toast, table, hint, money, $ }) => {
      el.innerHTML = '<h1>Vehicle compliance</h1>' + hint('<b>What this is for:</b> keep bus papers (insurance, fitness, permit, pollution, tax), driver licences, services and fuel in one place. Red means expired or within 7 days, amber means within 30 days.') +
        '<div class="panel"><h2>Expiring in 30 days</h2><div id="ex"></div></div><div id="bx"></div>' +
        '<div class="grid2"><div class="panel"><h2>Add or renew a document</h2><div class="bar"><label>Bus<select id="db"></select></label><label>Document<select id="dk"></select></label></div><div class="bar"><label>Number<input id="dn" maxlength="60"></label><label>Expires on<input id="dx" type="date"></label><button id="da" type="button">Save</button></div></div>' +
        '<div class="panel"><h2>Driver licences</h2><div id="lc"></div></div></div>' +
        '<div class="grid2"><div class="panel"><h2>Log a service</h2><div class="bar"><label>Bus<select id="sb"></select></label><label>Date<input id="sd" type="date"></label></div><div class="bar"><label>Work done<input id="sw" maxlength="200" style="width:220px"></label><label>Cost Rs<input id="sc" type="number" min="0" style="width:90px"></label><label>Next due<input id="svn" type="date"></label><button id="sa" type="button">Add</button></div></div>' +
        '<div class="panel"><h2>Log fuel</h2><div class="bar"><label>Bus<select id="fb"></select></label><label>Date<input id="fd" type="date"></label><label>Litres<input id="fl" type="number" min="1" step="0.1" style="width:80px"></label></div><div class="bar"><label>Cost Rs<input id="fc" type="number" min="0" style="width:90px"></label><label>Odometer km<input id="fo" type="number" min="0" style="width:100px"></label><button id="fa" type="button">Add</button></div></div></div>' +
        '<div class="panel"><h2>Service history</h2><div id="sv"></div></div><div class="panel"><h2>Fuel log and mileage</h2><div id="fu"></div></div>';
      const today = new Date().toISOString().slice(0, 10); ['sd', 'fd'].forEach((i) => ($('#' + i).value = today));
      let D;
      async function draw() {
        D = await api('GET', '/vehicles/overview');
        const bn = (id) => { const b = D.buses.find((x) => x.id === id); return b ? esc(b.bus || b.name) : ''; };
        const bo = D.buses.map((b) => '<option value="' + b.id + '">' + esc((b.bus || '') + ' - ' + b.name) + '</option>').join('');
        ['db', 'sb', 'fb'].forEach((i) => { const v = $('#' + i).value; $('#' + i).innerHTML = bo; if (v) $('#' + i).value = v; });
        $('#dk').innerHTML = D.kinds.map((k) => '<option>' + k + '</option>').join('');
        $('#ex').innerHTML = D.expiring.length ? table(['Item', 'Date', 'Status'], D.expiring.map((x) => '<tr><td>' + esc(x.what) + '</td><td>' + esc(x.on) + '</td><td>' + badge(x.days, '') + '</td></tr>')) : '<p><span class="tag ok">Nothing expires in the next 30 days</span></p>';
        $('#bx').innerHTML = '<div class="panel"><h2>Documents by bus</h2>' + table(['Bus'].concat(D.kinds), D.buses.map((b) => '<tr><td>' + esc((b.bus || '') + ' ' + b.name) + '</td>' + D.kinds.map((k) => { const d = D.docs.find((x) => x.route_id === b.id && x.kind === k); return '<td>' + (d ? badge(d.days, esc(d.expires_on)) + ' <button class="sec dd" data-id="' + d.id + '" type="button">x</button>' : '<span class="muted">missing</span>') + '</td>'; }).join('') + '</tr>')) + '</div>';
        $('#lc').innerHTML = table(['Driver', 'Licence', 'Expires', ''], D.licences.map((d) => '<tr><td>' + esc(d.name) + '</td><td>' + esc(d.licence || '-') + '</td><td>' + (d.expires_on ? badge(d.days, esc(d.expires_on)) : '<span class="muted">not set</span>') + '</td><td><input type="date" class="lx" data-id="' + d.id + '" value="' + esc(d.expires_on || '') + '"> <button class="sec ls" data-id="' + d.id + '" type="button">Save</button></td></tr>'));
        $('#sv').innerHTML = D.service.length ? table(['Bus', 'Date', 'Work', 'Cost', 'Next due', ''], D.service.map((s) => '<tr><td>' + bn(s.route_id) + '</td><td>' + esc(s.on_date) + '</td><td>' + esc(s.work) + '</td><td>' + money(s.cost) + '</td><td>' + (s.next_due ? badge(s.days, esc(s.next_due)) : '-') + '</td><td><button class="sec sx" data-id="' + s.id + '" type="button">Delete</button></td></tr>')) : '<p class="muted">No services logged.</p>';
        $('#fu').innerHTML = D.fuel.length ? table(['Bus', 'Date', 'Litres', 'Cost', 'Odometer', 'Km since last fill', 'Km per litre', ''], D.fuel.map((f) => '<tr><td>' + bn(f.route_id) + '</td><td>' + esc(f.on_date) + '</td><td>' + f.litres + '</td><td>' + money(f.cost) + '</td><td>' + f.odometer + '</td><td>' + (f.km == null ? '-' : f.km) + '</td><td>' + (f.kmpl == null ? '-' : '<b>' + f.kmpl + '</b>') + '</td><td><button class="sec fx" data-id="' + f.id + '" type="button">Delete</button></td></tr>')) : '<p class="muted">No fuel logged.</p>';
      }
      const go = (fn) => async () => { await fn(); draw(); };
      $('#da').addEventListener('click', go(async () => { await api('PUT', '/vehicles/docs', { route_id: $('#db').value, kind: $('#dk').value, number: $('#dn').value, expires_on: $('#dx').value }); toast('Saved'); }));
      $('#sa').addEventListener('click', go(async () => { await api('POST', '/vehicles/service', { route_id: $('#sb').value, on_date: $('#sd').value, work: $('#sw').value, cost: $('#sc').value, next_due: $('#svn').value }); toast('Service logged'); $('#sw').value = ''; }));
      $('#fa').addEventListener('click', go(async () => { await api('POST', '/vehicles/fuel', { route_id: $('#fb').value, on_date: $('#fd').value, litres: $('#fl').value, cost: $('#fc').value, odometer: $('#fo').value }); toast('Fuel logged'); }));
      el.onclick = async (e) => {
        const b = e.target.closest('button'); if (!b || !b.dataset.id) return; const id = b.dataset.id;
        if (b.classList.contains('dd')) { if (!confirm('Remove this document record?')) return; await api('DELETE', '/vehicles/docs/' + id); }
        else if (b.classList.contains('sx')) { if (!confirm('Delete this service entry?')) return; await api('DELETE', '/vehicles/service/' + id); }
        else if (b.classList.contains('fx')) { if (!confirm('Delete this fuel entry?')) return; await api('DELETE', '/vehicles/fuel/' + id); }
        else if (b.classList.contains('ls')) { await api('PUT', '/vehicles/licence/' + id, { expires_on: el.querySelector('.lx[data-id="' + id + '"]').value }); toast('Licence saved'); }
        else return;
        draw();
      };
      draw();
    } });
})();

})();
;(function(){
(function () {
  window.SCHOOL_PLUGINS.push({ id: 'ttcheck', label: 'Timetable check', roles: 'a', group: 'Academics', feature: 'ttcheck',
    view: async (el, { api, esc, table, hint, $, dl }) => {
      el.innerHTML = '<h1>Timetable check</h1>' + hint('<b>What this is for:</b> look for problems in the timetable before you publish it: classes with empty periods, subjects with too few or too many periods a week compared with the requirement, and the same subject three or more periods in a row. Nothing here changes the timetable.') + '<div id="tc_out"><p class="muted">Loading...</p></div>';
      let d;
      try { d = await api('GET', '/ttcheck'); } catch (e) { $('#tc_out').innerHTML = '<p class="muted">' + esc(e.message || 'Could not load.') + '</p>'; return; }
      const panel = (title, k, body) => '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">' + title + '</h2><button type="button" class="sec tc_csv" data-t="' + k + '">Download CSV</button></div>' + body + '</div>';
      $('#tc_out').innerHTML = d.notes.map((n) => '<p class="muted"><b>Note:</b> ' + esc(n) + '</p>').join('') +
        panel('Classes with empty periods', 'empty', table(['Class', 'Empty periods', 'Lesson slots', 'Which'], d.empty.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + r.empty + '</td><td>' + r.total + '</td><td>' + esc(r.slots) + '</td></tr>')) + (d.empty.length ? '' : '<p class="muted">No empty periods.</p>')) +
        panel('Subjects with too few or too many periods a week', 'counts', table(['Class', 'Subject', 'Required', 'Actual', 'Issue'], d.counts.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + esc(r.subject) + '</td><td>' + r.required + '</td><td>' + r.actual + '</td><td>' + esc(r.issue) + '</td></tr>')) + (d.counts.length ? '' : '<p class="muted">No differences found (for classes that have a requirement).</p>')) +
        panel('Same subject back-to-back more than twice', 'runs', table(['Class', 'Day', 'Subject', 'In a row', 'From', 'To'], d.runs.map((r) => '<tr><td>' + esc(r.class) + '</td><td>' + esc(r.day) + '</td><td>' + esc(r.subject) + '</td><td>' + r.count + '</td><td>' + esc(r.from) + '</td><td>' + esc(r.to) + '</td></tr>')) + (d.runs.length ? '' : '<p class="muted">None found.</p>'));
      Array.from(el.querySelectorAll('.tc_csv')).forEach((b) => { b.onclick = () => dl('/ttcheck/csv/' + b.dataset.t); });
    } });
})();

})();
;(function(){
(function () {
  const run = (toast, fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || 'Failed'); } };
  const qs = (f, t) => '?' + (f ? 'from=' + encodeURIComponent(f) + '&' : '') + (t ? 'to=' + encodeURIComponent(t) : '');
  window.SCHOOL_PLUGINS.push({ id: 'visitorlog', label: 'Visitor log', roles: 'at', group: 'Daily work', feature: 'visitors',
    view: async (el, { api, esc, toast, table, hint, me, $, dl }) => {
      const adm = me.role === 'admin';
      el.innerHTML = '<h1>Visitor log</h1>' + hint('<b>What this is for:</b> the front desk writes down every visitor when they arrive and presses Check out when they leave. Search older days by date and download them as a CSV file.') +
        '<div class="panel"><h2>Check in a visitor</h2><div class="bar"><label>Name<input id="vs_n" maxlength="80"></label><label>Mobile<input id="vs_m" maxlength="20" placeholder="00000 12345"></label><label>Whom to meet<input id="vs_w" maxlength="80"></label><label>Purpose<input id="vs_p" maxlength="160"></label><label>Badge no<input id="vs_b" maxlength="20"></label><button type="button" id="vs_in">Check in</button></div></div>' +
        '<div class="panel"><h2>Today</h2><div id="vs_t"></div></div>' +
        '<div class="panel"><h2>Search by date</h2><div class="bar"><label>From<input type="date" id="vs_f"></label><label>To<input type="date" id="vs_to"></label><button type="button" id="vs_s">Search</button><button type="button" id="vs_c">Download CSV</button></div><div id="vs_r"></div></div>';
      const R = (fn) => run(toast, fn);
      const rowsHtml = (l, outBtn) => table(['Name', 'Mobile', 'Whom to meet', 'Purpose', 'Badge', 'In', 'Out', ''], l.map((v) => '<tr><td>' + esc(v.name) + '</td><td>' + esc(v.mobile || '') + '</td><td>' + esc(v.whom) + '</td><td>' + esc(v.purpose) + '</td><td>' + esc(v.badge_no || '') + '</td><td>' + esc(v.in_time) + '</td><td>' + (v.out_time ? esc(v.out_time) : '<span class="tag bad">Inside</span>') + '</td><td>' + (!v.out_time && outBtn ? '<button type="button" class="vs_out" data-id="' + v.id + '">Check out</button> ' : '') + (adm ? '<button type="button" class="vs_del" data-id="' + v.id + '">Delete</button>' : '') + '</td></tr>'));
      async function today() { const l = await api('GET', '/visitors/log?today=1'); $('#vs_t').innerHTML = (l.length ? rowsHtml(l, true) : '<p class="muted">No visitors yet today.</p>') + '<p class="muted">' + l.filter((v) => !v.out_time).length + ' still inside.</p>'; }
      async function search() { const l = await api('GET', '/visitors/log' + qs($('#vs_f').value, $('#vs_to').value)); $('#vs_r').innerHTML = l.length ? rowsHtml(l, false) + '<p class="muted">' + l.length + ' visit(s).</p>' : '<p class="muted">No visits found.</p>'; }
      $('#vs_in').onclick = R(async () => { await api('POST', '/visitors/log', { name: $('#vs_n').value, mobile: $('#vs_m').value, whom: $('#vs_w').value, purpose: $('#vs_p').value, badge_no: $('#vs_b').value }); ['n', 'm', 'w', 'p', 'b'].forEach((k) => { $('#vs_' + k).value = ''; }); toast('Checked in'); await today(); });
      $('#vs_s').onclick = R(search);
      $('#vs_c').onclick = () => dl('/visitors/log.csv' + qs($('#vs_f').value, $('#vs_to').value));
      el.onclick = R(async (e) => { const o = e.target.closest('.vs_out'), d = e.target.closest('.vs_del'); if (o) { await api('POST', '/visitors/log/' + o.dataset.id + '/out'); await today(); } if (d) { await api('DELETE', '/visitors/log/' + d.dataset.id); await today(); if ($('#vs_r').innerHTML) await search(); } });
      await today();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'gatepass', label: 'Early-leave gate pass', roles: 'at', group: 'Daily work', feature: 'visitors',
    view: async (el, { api, esc, toast, table, hint, openModal, me, $, dl }) => {
      const adm = me.role === 'admin';
      el.innerHTML = '<h1>Early-leave gate pass</h1>' + hint('<b>What this is for:</b> when a student has to leave before school ends, write the pass here, print the slip for the gate, and keep a record of who took the child.') +
        '<div class="panel"><h2>New gate pass</h2><div class="bar"><label>Student<select id="vs_gs"></select></label><label>Reason<input id="vs_gr" maxlength="160"></label><label>Picked up by<input id="vs_gp" maxlength="80"></label><label>Approved by<input id="vs_ga" maxlength="60"></label><button type="button" id="vs_gok">Create and print slip</button></div></div>' +
        '<div class="panel"><h2>Record</h2><div class="bar"><label>From<input type="date" id="vs_gf"></label><label>To<input type="date" id="vs_gt"></label><button type="button" id="vs_gse">Search</button><button type="button" id="vs_gcs">Download CSV</button></div><div id="vs_gl"></div></div>';
      const R = (fn) => run(toast, fn);
      async function slip(id) { const p = await api('GET', '/visitors/passes/' + id); openModal('<div class="receipt"><h3>' + esc(me.school) + '</h3><p style="text-align:center;margin:2px 0 10px">Early-leave gate pass</p><p>Pass no: <b>' + p.id + '</b> &nbsp; Time out: ' + esc(p.out_time) + '</p><p>Student: <b>' + esc(p.student) + '</b> (' + esc(p.code) + '), Class ' + esc(p.class) + '</p><p>Reason: ' + esc(p.reason) + '</p><p>Picked up by: <b>' + esc(p.picked_by) + '</b></p><p>Approved by: ' + esc(p.approved_by) + '</p><p style="margin-top:24px">Gate signature: ________________</p></div><p><button type="button" onclick="window.print()">Print</button> <button type="button" onclick="document.getElementById(\'modal\').hidden=true">Close</button></p>'); }
      async function list() { const l = await api('GET', '/visitors/passes' + qs($('#vs_gf').value, $('#vs_gt').value)); $('#vs_gl').innerHTML = l.length ? table(['Student', 'Class', 'Reason', 'Picked up by', 'Approved by', 'Time out', ''], l.map((p) => '<tr><td>' + esc(p.student) + '</td><td>' + esc(p.class) + '</td><td>' + esc(p.reason) + '</td><td>' + esc(p.picked_by) + '</td><td>' + esc(p.approved_by) + '</td><td>' + esc(p.out_time) + '</td><td><button type="button" class="vs_slip" data-id="' + p.id + '">Slip</button> ' + (adm ? '<button type="button" class="vs_pdel" data-id="' + p.id + '">Delete</button>' : '') + '</td></tr>')) : '<p class="muted">No passes found.</p>'; }
      const st = await api('GET', '/visitors/students');
      $('#vs_gs').innerHTML = st.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' (' + esc(s.class) + ')</option>').join('');
      $('#vs_gok').onclick = R(async () => { const r = await api('POST', '/visitors/passes', { student_id: Number($('#vs_gs').value), reason: $('#vs_gr').value, picked_by: $('#vs_gp').value, approved_by: $('#vs_ga').value }); ['gr', 'gp', 'ga'].forEach((k) => { $('#vs_' + k).value = ''; }); await list(); await slip(r.id); });
      $('#vs_gse').onclick = R(list);
      $('#vs_gcs').onclick = () => dl('/visitors/passes.csv' + qs($('#vs_gf').value, $('#vs_gt').value));
      el.onclick = R(async (e) => { const s = e.target.closest('.vs_slip'), d = e.target.closest('.vs_pdel'); if (s) await slip(s.dataset.id); if (d) { await api('DELETE', '/visitors/passes/' + d.dataset.id); await list(); } });
      await list();
    } });
})();

})();
;(function(){
(function () {
  const st = document.createElement('style');
  st.textContent = '.wl_flag{display:inline-block;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:600}.wl_over{background:#fee2e2;color:#b91c1c}.wl_idle{background:#fef3c7;color:#92400e}.wl_ok{color:#6b7280}.wl_grid td,.wl_grid th{font-size:12px;vertical-align:top}.wl_cell{background:#eef2ff;border-radius:4px;padding:2px 4px;margin:1px 0}.wl_est{color:#6b7280}.wl_row{cursor:pointer}.wl_sort{cursor:pointer;text-decoration:underline dotted}.wl_barbg{background:#e5e7eb;border-radius:3px;height:10px;width:100%}';
  document.head.appendChild(st);
  const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const v = (x, suf) => (x == null ? '-' : x + (suf || ''));
  const flag = (r) => r.flag === 'overloaded' ? '<span class="wl_flag wl_over">Overloaded</span>' : r.flag === 'idle' ? '<span class="wl_flag wl_idle">Light load</span>' : '<span class="wl_ok">Normal</span>';

  window.SCHOOL_PLUGINS.push({ id: 'workload', label: 'Teacher workload', roles: 'a', group: 'Academics', feature: 'workload',
    view: async (el, { api, esc, toast, table, hint, openModal, dl }) => {
      let sort = 'periods', dir = 'desc';
      const COLS = [['name', 'Teacher'], ['periods', 'Periods / week'], ['classes', 'Classes'], ['subjects', 'Subjects'], ['free', 'Free periods'], ['homework', 'Homework (30 days)'], ['diary', 'Diary notes (30 days)'], ['att_marked_pct', 'Attendance marked %'], ['syllabus_pct', 'Syllabus coverage %'], ['subs', 'Substitutions (30 days)']];
      const draw = async () => {
        const d = await api('GET', '/workload/teachers?sort=' + sort + '&dir=' + dir);
        const over = d.rows.filter((r) => r.flag === 'overloaded').length, idle = d.rows.filter((r) => r.flag === 'idle').length;
        el.innerHTML = '<h1>Teacher workload</h1>' + hint('How much each teacher carries: periods, classes, free time and the last 30 days of homework, diary notes and substitutions. Click a teacher for the weekly grid. Red = more than ' + d.over + ' periods a week, amber = fewer than ' + d.idle + '.') +
          '<div class="bar"><span>' + d.rows.length + ' teachers, ' + over + ' overloaded, ' + idle + ' light load. Week has ' + d.slots_per_week + ' teaching slots.</span><button type="button" id="wl_csv" class="sec">Download CSV</button></div>' +
          (d.unassigned_periods ? '<p class="muted">' + d.unassigned_periods + ' timetable periods have no matching teacher and are not counted.</p>' : '') +
          (d.rows.some((r) => r.estimate) ? '<p class="muted">~ means some periods are estimated: nobody is assigned to that class and subject, so teachers of the subject share it equally.</p>' : '') +
          (d.rows.length ? table(COLS.map((c) => '<span class="wl_sort" data-k="' + c[0] + '">' + c[1] + (sort === c[0] ? (dir === 'asc' ? ' ▲' : ' ▼') : '') + '</span>').concat(['Status']), d.rows.map((r) => '<tr class="wl_row" data-id="' + r.id + '"><td>' + esc(r.name) + '<br><small class="muted">' + esc(r.subject) + '</small></td><td>' + (r.estimate ? '~' : '') + r.periods + '</td><td>' + r.classes + '</td><td>' + r.subjects + '</td><td>' + r.free + '</td><td>' + r.homework + '</td><td>' + r.diary + '</td><td>' + v(r.att_marked_pct, '%') + '</td><td>' + v(r.syllabus_pct, '%') + '</td><td>' + r.subs + '</td><td>' + flag(r) + '</td></tr>')) : '<p class="muted">No teachers yet.</p>') +
          '<div id="wl_detail"></div>';
        el.querySelector('#wl_csv').onclick = () => dl('/workload/teachers.csv?sort=' + sort + '&dir=' + dir);
        el.querySelectorAll('.wl_sort').forEach((s) => { s.onclick = () => { const k = s.dataset.k; if (sort === k) dir = dir === 'asc' ? 'desc' : 'asc'; else { sort = k; dir = k === 'name' ? 'asc' : 'desc'; } draw(); }; });
        el.querySelectorAll('.wl_row').forEach((r) => { r.onclick = () => detail(r.dataset.id); });
      };
      const detail = async (id) => {
        let t; try { t = await api('GET', '/workload/teachers/' + id); } catch (e) { toast(e.message || 'Could not load'); return; }
        const cfg = t.cfg, days = cfg.days;
        const head = ['Period'].concat(days.map((i) => DAYN[i]));
        const rows = cfg.periods.map((p, pi) => '<tr><td><b>' + esc(p.name) + '</b><br><small>' + esc(p.start) + '-' + esc(p.end) + '</small></td>' + days.map((di) => {
          if (p.break) return '<td class="muted">Break</td>';
          const c = t.grid[di + ':' + pi] || [];
          return '<td>' + (c.length ? c.map((x) => '<div class="wl_cell">' + esc(x.class) + '<br>' + esc(x.subject) + (x.est ? ' <span class="wl_est">~</span>' : '') + (x.share < 1 ? ' <span class="wl_est">(shared)</span>' : '') + '</div>').join('') : '<span class="muted">free</span>') + '</td>';
        }).join('') + '</tr>');
        const box = el.querySelector('#wl_detail');
        box.innerHTML = '<h3>' + esc(t.name) + ' ' + flag(t) + '</h3><p>' + t.periods + ' periods a week, ' + t.free + ' free. Present ' + v(t.present_pct, '%') + ' of marked days in the last 30 days; approved leave days: ' + t.leave_days + '.' + (t.class_teacher_of ? ' Class teacher of ' + t.class_teacher_of + ' class(es).' : '') + '</p>' +
          '<div class="wl_grid">' + table(head, rows) + '</div>' +
          '<h4>Classes and subjects</h4>' + (t.class_subjects.length ? table(['Class', 'Subject', 'Periods / week', 'Share', 'Basis'], t.class_subjects.map((c) => '<tr><td>' + esc(c.class) + '</td><td>' + esc(c.subject) + '</td><td>' + c.periods + '</td><td>' + c.share + '</td><td>' + (c.estimate ? 'Estimate' : 'Assigned') + '</td></tr>')) : '<p class="muted">No periods.</p>');
        box.scrollIntoView({ behavior: 'smooth' });
      };
      await draw();
    } });

  window.SCHOOL_PLUGINS.push({ id: 'classcmp', label: 'Class comparison', roles: 'a', group: 'Academics', feature: 'workload',
    view: async (el, { api, esc, table, hint, dl }) => {
      const d = await api('GET', '/workload/classes');
      const rows = d.rows;
      const W = 520, bh = 16, gap = 8, lab = 90;
      const panel = (title, key, max, suf) => {
        const h = rows.length * (bh + gap) + 24;
        return '<svg viewBox="0 0 ' + (W + 60) + ' ' + h + '" width="100%" role="img" aria-label="' + esc(title) + '"><text x="0" y="12" font-size="12" font-weight="600" fill="#374151">' + esc(title) + '</text>' + rows.map((r, i) => {
          const y = 22 + i * (bh + gap), val = r[key], w = val == null ? 0 : Math.max(0, Math.min(1, val / max)) * (W - lab);
          return '<text x="0" y="' + (y + 12) + '" font-size="12" fill="#374151">' + esc(r.class) + '</text><rect x="' + lab + '" y="' + y + '" width="' + (W - lab) + '" height="' + bh + '" fill="#e5e7eb" rx="3"/><rect x="' + lab + '" y="' + y + '" width="' + w + '" height="' + bh + '" fill="#4f46e5" rx="3"/><text x="' + (W + 6) + '" y="' + (y + 12) + '" font-size="12" fill="#111827">' + (val == null ? '-' : val + suf) + '</text>';
        }).join('') + '</svg>';
      };
      const maxD = Math.max(1, ...rows.map((r) => r.discipline));
      el.innerHTML = '<h1>Class comparison</h1>' + hint('Classes side by side: attendance (last 30 days), exam average over all recorded marks, share of fee months paid since the session began, and concern notes in the session. The rank uses the average of the first three.') +
        '<div class="bar"><button type="button" id="wl_ccsv" class="sec">Download CSV</button></div>' +
        (rows.length ? table(['Rank', 'Class', 'Students', 'Attendance %', 'Exam average', 'Fee collection %', 'Discipline notes', 'Score'], rows.map((r) => '<tr><td>' + v(r.rank) + '</td><td>' + esc(r.class) + '</td><td>' + r.students + '</td><td>' + v(r.attendance_pct, '%') + '</td><td>' + v(r.exam_avg) + '</td><td>' + v(r.fee_pct, '%') + '</td><td>' + r.discipline + '</td><td>' + v(r.score) + '</td></tr>')) +
          '<div class="panel">' + panel('Attendance %', 'attendance_pct', 100, '%') + panel('Exam average', 'exam_avg', 100, '') + panel('Fee collection %', 'fee_pct', 100, '%') + panel('Discipline notes', 'discipline', maxD, '') + '</div>' : '<p class="muted">No classes yet.</p>');
      el.querySelector('#wl_ccsv').onclick = () => dl('/workload/classes.csv');
    } });
})();

})();