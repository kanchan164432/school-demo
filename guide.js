/* Day-in-the-life guides. The same content is used for the Guide page, the screen hints and the Word guide. */
window.GUIDE = {
  admin: {
    title: 'Day in the life of the school admin',
    intro: 'Set the school up once, then spend your day on two screens: Attendance check and Fees. Everything else is weekly or monthly.',
    setup: [
      ['School setup', 'Add classes (and sections as separate classes, for example Grade 2A and Grade 2B) and the subjects you teach.', 'setup'],
      ['Staff', 'Add every teacher first. A class cannot have a class teacher until the teacher exists.', 'staff'],
      ['School setup', 'Pick a class teacher for each class.', 'setup'],
      ['School setup', 'Set your working days and the periods and breaks with their times (every school is different). The Timetable follows this.', 'setup'],
      ['School setup', 'Add subject teachers: choose teacher, class and subject. A subject teacher enters marks and homework for that subject only and cannot take attendance.', 'setup'],
      ['Upload and download', 'Bring in existing students, staff and parents with the CSV templates instead of typing. Custom fields your school added appear as extra columns.', 'data'],
      ['Photos', 'Add passport photos for students, teachers and bus drivers.', 'photos'],
      ['Drivers, bus tracking, devices', 'Add each bus driver and send the tracking link. Add biometric or RFID devices and give the key to the installer.', 'devices'],
      ['Fee structure', 'Fill the amount for each fee head and class. Tick Monthly only for fees charged every month (tuition). Admission and annual fees are one-time. A zero means free.', 'feestructure'],
      ['Students', 'Add existing students, or import later. New children should come through Admissions so the fee account starts correctly.', 'students'],
      ['Notices', 'Send a welcome notice so parents see the app is live.', 'notices'],
    ],
    daily: [
      ['Dashboard', 'Look at "Needs attention": classes whose attendance is not marked yet, and students with fees overdue.', 'dashboard'],
      ['Attendance', 'Before 10 AM, open any class that shows Not marked and chase the teacher, or mark it yourself.', 'attendance'],
      ['Fees', 'Collect fees at the counter: pick the class, the student, the payment mode, then Collect. Print the receipt.', 'fees'],
      ['Admissions', 'Move each enquiry forward one step when something happens (form received, approved, child joins).', 'admissions'],
    ],
    periodic: [
      ['Fees', 'Weekly: open Defaulters and send reminders to students with two or more months due.', 'fees'],
      ['Staff', 'Monthly: review staff and update salaries when they change.', 'staff'],
      ['Fee structure', 'Yearly, before the new session: update the amounts for each class.', 'feestructure'],
      ['Notices', 'As needed: holidays, events, fee due dates. Tick Urgent only for closures and safety alerts.', 'notices'],
    ],
  },
  teacher: {
    title: 'Day in the life of a teacher',
    intro: 'A class teacher takes attendance and enters all marks for their own class. A subject teacher enters marks and homework for their own subject only. Both can post to the class diary, from the website or the teacher mobile app.',
    setup: [
      ['Attendance', 'Check that your class and students are listed correctly. If not, tell the admin.', 'attendance'],
    ],
    daily: [
      ['Attendance', 'Mark your class in the first period: Mark all present, then tap Absent for the children who are away. Save.', 'attendance'],
      ['Homework', 'After class, add today\'s homework: subject, what to do, and when it is due. Parents see it in their app.', 'homework'],
      ['Class diary', 'Post a short summary of what you taught today, or a note to the parents (whole class or one child). Subject teachers choose their subject. Parents read it in the app.', 'diary'],
    ],
    periodic: [
      ['Exams and report cards', 'After each test, pick the exam and class and type marks out of 100. Totals and grades fill in by themselves.', 'exams'],
      ['Students', 'Open a student to see attendance for the month before a parent meeting.', 'students'],
    ],
  },
  parent: {
    title: 'Day in the life of a parent',
    intro: 'Open the app once a day. You will see attendance, homework and fee dues in one place.',
    setup: [['Parent app', 'Sign in with the mobile number the school has on record.', 'app']],
    daily: [
      ['Parent app: Home', 'Read new notices and check that your child was marked present.', 'app'],
      ['Parent app: Homework', 'See what is due and by when.', 'app'],
      ['Parent app: Class diary', 'Read what was taught today and any note from the teacher.', 'app'],
      ['Parent app: Bus', 'See the route, the driver (call with one tap) and where the bus is right now.', 'app'],
    ],
    periodic: [
      ['Parent app: Fees', 'Monthly: check the amount due and pay online in the app (UPI or card) before the due date.', 'app'],
      ['Parent app: Report card', 'After exams: view marks, grade and attendance.', 'app'],
    ],
  },
};

/* Help rows for the feature screens (feat_*.js). Same row format as above: [screen name, plain text, screen id].
   Each text says what the screen is for, who uses it, and three steps. Rows are added to the "weekly, monthly or yearly" list. */
(function () {
  var A = [ // admin only
    ['Expenses', 'Record what the school spends (admin). 1) Add the expense with head, vendor and amount. 2) Pick cash or bank. 3) Check the total on the Cash book.', 'acc_expenses'],
    ['Cash book', 'One day of money, income against expenses (admin). 1) Pick the day. 2) Check opening and closing cash. 3) Fix any wrong entry in Expenses.', 'acc_cashbook'],
    ['Income and expense statement', 'A month at a glance (admin). 1) Pick the month. 2) Read surplus or deficit. 3) Download the CSV for the accountant.', 'acc_statement'],
    ['Budgets', 'Limit what each expense head may spend (admin). 1) Pick the month. 2) Type a budget for each head. 3) Heads shown in red went over.', 'acc_budgets'],
    ['Send centre', 'Message many parents at once (admin). 1) Pick a template. 2) Choose who gets it and check the preview. 3) Send.', 'alerts'],
    ['Change log', 'See who changed what and when (admin). 1) Open the page. 2) Filter by person or date. 3) Read the list; it shows changes only.', 'audit'],
    ['Timetable generator', 'Build the timetable automatically (admin). 1) Enter periods per subject for each class and when teachers are not free. 2) Press Generate and read the conflict list. 3) Publish.', 'autottable'],
    ['Canteen', 'Menu, prices and child wallets (admin). 1) Set the menu and prices. 2) Top up a child. 3) Record a purchase or see the day sales.', 'canteen'],
    ['ID cards', 'Print ID cards (admin). 1) Pick a class or all staff. 2) Check the preview. 3) Print; eight cards come on one A4 page.', 'cards_id'],
    ['Exam datesheet', 'Make the exam datesheet (admin). 1) Pick exam and class. 2) Add each paper with date, time and room. 3) Print for the notice board.', 'cards_sheet'],
    ['Admit cards and seating', 'Hall tickets and exam rooms (admin). 1) Add exam rooms. 2) Seat students automatically. 3) Print admit cards for a class.', 'cards_admit'],
    ['Certificates', 'Issue bonafide, character, transfer and other certificates (admin). 1) Pick the student. 2) Pick the type. 3) Issue and print; it gets a serial number.', 'certs'],
    ['Concessions and fines', 'Discounts and late fines (admin). 1) Add a concession for a student. 2) Set the late fine rule. 3) Check what one student owes.', 'concessions'],
    ['Fee defaulters', 'Students with unpaid months (admin). 1) Open the page. 2) Read the list with guardian mobile. 3) Call or send reminders; download CSV if needed.', 'defaulters'],
    ['Enquiries', 'Track parents asking about admission (admin). 1) Add the enquiry with a follow-up date. 2) Move it through the stages. 3) Convert it to an admission when they apply.', 'enquiry'],
    ['Health records', 'Keep each child\'s health details (admin). 1) Open the student. 2) Add allergies, conditions and checkups. 3) Save; the nurse can look it up fast.', 'health'],
    ['Hostel rooms', 'Set up the hostel (admin). 1) Add blocks, rooms and beds. 2) Set a monthly fee per room. 3) See how full the hostel is.', 'hostel-rooms'],
    ['Hostel residents', 'Run the hostel day to day (admin). 1) Put a student in a bed or vacate. 2) Collect the monthly fee and print the receipt. 3) Use the visitor and leave logs.', 'hostel-residents'],
    ['Insights', 'Charts on fees, attendance, students and admissions (admin). 1) Open the page. 2) Read the charts. 3) Click a chart title to go to that area.', 'insights'],
    ['Student risk list', 'Students who need a call (admin). 1) Open the page. 2) Read why each is listed: low attendance, fees due, falling marks. 3) Call the parent.', 'riskList'],
    ['Inventory', 'School stores and assets (admin). 1) Add items and vendors. 2) Record stock in and stock issued. 3) Items at or below reorder level are flagged.', 'inventory'],
    ['Uniform and book shop', 'Sell uniform and books (admin). 1) Pick the student. 2) Add items; stock drops by itself. 3) Print the receipt.', 'inventory_shop'],
    ['Promotion', 'End-of-year class change (admin). 1) Choose the class to move. 2) Mark those who repeat or leave and check the preview. 3) Apply; the latest run can be undone.', 'promotion'],
    ['Alumni and leavers', 'Students who left (admin). 1) Open the list. 2) Check reason and date. 3) Print a transfer certificate.', 'alumni'],
    ['Visitors', 'Gate register (admin). 1) Write the visitor in with badge number. 2) Tick them out when they leave. 3) Today shows who is inside now.', 'visitors'],
    ['Staff attendance', 'Mark staff present, late or absent (admin). 1) Pick the day. 2) Mark each person, tick half day if needed. 3) Open the monthly sheet to review.', 'staffhr-att'],
    ['Staff profile and appraisal', 'Staff records (admin). 1) Open a staff member. 2) Keep qualification, emergency contact, appraisal and increments. 3) Print the salary slip.', 'staffhr-profile'],
    ['Transport fees', 'Bus fees (admin). 1) Set a monthly fee per stop. 2) Put students on a route and stop. 3) Collect the fee and print the receipt.', 'transportfees'],
    ['Route sheets', 'Printable bus lists (admin). 1) Pick the bus. 2) Check stops and guardian mobiles. 3) Print one copy for the driver.', 'routesheets'],
    ['Vehicle compliance', 'Bus papers and upkeep (admin). 1) Add insurance, fitness, permit, pollution and tax dates. 2) Add driver licences, services and fuel. 3) Red means expired or due soon.', 'vehicles'],
  ];
  var T = [ // admin and teacher
    ['Calendar', 'School year at a glance (admin, teacher). 1) Open the month. 2) Admin adds holidays, exams, events and PTM. 3) Everyone reads what is coming.', 'calendar'],
    ['Leave requests', 'Student leave asked by parents (admin, teacher). 1) Open pending requests. 2) Approve or reject. 3) Write a short remark the parent can read.', 'leave'],
    ['Documents', 'Scanned documents for students and staff (admin, teacher). 1) Pick the person. 2) Upload PDF, JPG or PNG. 3) Open or delete later.', 'documents'],
    ['Gallery', 'Photo albums (admin, teacher). 1) Create an album for the school or one class. 2) Add photos and captions. 3) Parents see it in their app.', 'gallery'],
    ['Circulars', 'Written notices to parents (admin, teacher). 1) Write the circular and choose school or class. 2) Publish. 3) Watch how many parents pressed Read.', 'circulars'],
    ['Pickup and gate passes', 'Child safety at leaving time (admin, teacher). 1) Keep the authorised pickup list. 2) At the gate check the 4-digit PIN. 3) Give an early-leave pass when needed.', 'pickup'],
    ['Study material', 'Share notes and links (admin, teacher). 1) Pick class and subject. 2) Add the note or link. 3) Parents see it for their child.', 'learn_material'],
    ['Behaviour and achievements', 'Record good work and concerns (admin, teacher). 1) Pick the student. 2) Choose praise or concern and add a note. 3) Parents see it.', 'learn_behaviour'],
    ['Houses', 'House points (admin, teacher). 1) Award points with a reason. 2) Check the leaderboard. 3) Announce the winners.', 'learn_houses'],
    ['Library desk', 'Issue and return books (admin, teacher). 1) Pick the student and book. 2) Issue; the due date comes from the rules. 3) Return and collect any fine.', 'library2'],
    ['Library reports', 'Library numbers (admin, teacher). 1) Open the page. 2) See most read, overdue loans and fines. 3) Print barcode labels and member cards.', 'library2rep'],
    ['PTM slots', 'Parent-teacher meetings (admin, teacher). 1) Admin sets date and hours. 2) Each class teacher gets slots. 3) Parents book from their app.', 'ptm'],
    ['Quizzes', 'Multiple-choice quizzes (admin, teacher). 1) Press New quiz and add questions. 2) Set opens and closes. 3) Read results; marking is automatic.', 'quiz'],
    ['Report cards', 'Print report cards (admin, teacher). 1) Pick exam and class. 2) Write a remark per child. 3) Print the card.', 'reportcard'],
    ['Results analysis', 'How a class did (admin, teacher). 1) Pick exam and class. 2) Read toppers, subject averages and pass percentage. 3) Download the CSV.', 'resultsanalysis'],
    ['Staff leave', 'Staff leave (admin, teacher). 1) Teacher applies for leave. 2) The principal approves or rejects. 3) Balances show days left.', 'staffleave'],
    ['Substitutions', 'Cover for a teacher on leave (admin, teacher). 1) Open the day. 2) Pick a free teacher for each period. 3) Print the list for the staff room.', 'substitutions'],
  ];
  var P = [ // parent
    ['Quizzes (parent)', 'Quizzes from your child\'s teachers (parent). 1) Open Quizzes. 2) Press Attempt while it is open; one try only. 3) See the score, and correct answers after it closes.', 'pquiz'],
    ['Gallery (parent)', 'Photos from school (parent). 1) Open Gallery. 2) Pick an album. 3) View the photos.', 'pgallery'],
    ['Circulars (parent)', 'Notices from the school (parent). 1) Open Circulars. 2) Read the circular. 3) Press Read so the school knows you saw it.', 'pcirculars'],
  ];
  function add(who, rows) { var g = window.GUIDE[who]; if (g && g.periodic) rows.forEach(function (r) { g.periodic.push(r); }); }
  add('admin', A.concat(T)); add('teacher', T); add('parent', P);
})();

/* More feature rows (clubs, scholarships, surveys, syllabus and others). */
(function () {
  var A = [
    ['Data export', 'Download your school data (admin). 1) Open Data export. 2) Pick what you want, for example students or fees. 3) Download the file.', 'dataexport'],
    ['Scholarships', 'Scholarship schemes (admin). 1) Define a scheme. 2) Award it to a student and approve it. 3) Check the list and renewals due.', 'scholar'],
    ['Fee installment plans', 'Split unpaid fees into dates (admin). 1) Pick the student and the amount. 2) Set the installment dates. 3) Tick each payment as it arrives; late ones show.', 'instplans'],
    ['Surveys', 'Ask parents questions (admin). 1) Create a survey with rating, choice or text questions and a closing date. 2) Publish. 3) Read the added-up answers; names are hidden.', 'surveys'],
    ['Feedback and complaints', 'Messages from parents (admin). 1) Open a message. 2) Set the status. 3) Write a reply the parent can read.', 'feedbackinbox'],
  ];
  var T = [
    ['Clubs and sports', 'School clubs and teams (admin, teacher). 1) Create a club and add members. 2) Mark who came to each session. 3) Record competition results.', 'activities'],
    ['Student 360', 'Everything about one child on a page (admin, teacher). 1) Search by name, admission number, parent mobile or class. 2) Open the student. 3) Read attendance, fees, marks and notes.', 'student360'],
    ['Syllabus tracker', 'Chapters per class and subject (admin, teacher). 1) Pick class and subject. 2) Add chapters with the planned month. 3) Tick each done; teachers update their own subjects.', 'syllabus'],
    ['Lesson plans', 'Plan lessons (admin, teacher). 1) Pick class, subject and date. 2) Write the plan. 3) Save and review it later.', 'lessonplans'],
  ];
  var P = [['Surveys and feedback (parent)', 'Answer the school\'s surveys and send feedback (parent). 1) Open Surveys and feedback. 2) Answer a survey once, before it closes. 3) Send a message or complaint and read the reply.', 'psurvey']];
  function add(w, r) { var g = window.GUIDE[w]; if (g && g.periodic) r.forEach(function (x) { g.periodic.push(x); }); }
  add('admin', A.concat(T)); add('teacher', T); add('parent', P);
})();

/* More feature rows (approvals, question bank, fee analytics and others). */
(function () {
  var A = [
    ['Alumni network', 'Keep in touch with past students (admin). 1) Add alumni with contact details. 2) Search or filter the list. 3) Use it for events and reunions.', 'alumninet'],
    ['Counselling notes', 'Private counselling records (admin). 1) Pick the student. 2) Add a dated note. 3) Review the history before the next meeting.', 'counsel'],
    ['Fee analytics', 'How fees are coming in (admin). 1) Open the page. 2) Read collected against due by month, class and payment mode. 3) See who owes the most.', 'feeanalytics'],
    ['Payment reconciliation', 'Match online payments to the bank (admin). 1) Open the payments. 2) Mark each reconciled against the statement. 3) Record the settlement batch.', 'reconcile'],
    ['Recruitment', 'Hiring teachers and staff (admin). 1) Add the opening and applicants. 2) Move each applicant through the stages. 3) Record the decision.', 'recruit'],
    ['Teacher workload', 'Periods per teacher (admin). 1) Open the page. 2) Compare teachers\' weekly periods. 3) Rebalance in School setup.', 'workload'],
    ['Class comparison', 'Compare classes (admin). 1) Open the page. 2) Read attendance, marks and fees side by side. 3) Follow up with weaker classes.', 'classcmp'],
  ];
  var T = [
    ['Requests and approvals', 'Ask for and approve things (admin, teacher). 1) Teacher sends a request. 2) The admin approves or rejects. 3) The requester reads the answer.', 'approvals'],
    ['Homework submissions', 'Review children\'s homework (admin, teacher). 1) Open a homework item. 2) See who sent an answer and check the photo. 3) Mark it seen or complete with a remark.', 'hwsub'],
    ['Invigilation duty', 'Exam room duty (admin, teacher). 1) Admin assigns teachers to rooms and papers. 2) Teachers check their duty. 3) Print the roster.', 'invigil'],
    ['Marks entry deadlines', 'Marks due dates (admin, teacher). 1) Open the page. 2) See each exam and which class-subjects are done. 3) Enter any marks still missing.', 'marks_deadline'],
    ['Question bank', 'Store questions (admin, teacher). 1) Pick class and subject. 2) Add questions by kind. 3) Use them in the Paper builder.', 'qbank'],
    ['Paper builder', 'Make a question paper (admin, teacher). 1) Pick class and subject and how many of each kind. 2) Let it pick at random; reorder. 3) Save and print.', 'qbpaper'],
  ];
  var Tc = T.concat([['My day', 'Your day at a glance (teacher). 1) Open My day. 2) See today\'s periods and duties. 3) Go to attendance or homework from there.', 'myday']]);
  var P = [
    ['School events (parent)', 'Events and alumni news from the school (parent). 1) Open School events. 2) Read what is coming. 3) Note the date.', 'palumni'],
    ['Submit homework (parent)', 'Send your child\'s homework (parent). 1) Open Submit homework. 2) Pick the item and add the notebook photo. 3) Send and read the teacher\'s remark.', 'phwsub'],
  ];
  function add(w, r) { var g = window.GUIDE[w]; if (g && g.periodic) r.forEach(function (x) { g.periodic.push(x); }); }
  add('admin', A.concat(T)); add('teacher', Tc); add('parent', P);
})();

/* More feature rows (help search, birthdays, visitors, meetings, lost and found, analytics, renewals). */
(function () {
  var A = [
    ['Staff birthdays', 'Remember staff birthdays (admin). 1) Open Staff birthdays. 2) Type each person\'s date of birth and press Save. 3) Read who has a birthday in the next 30 days.', 'staffdob'],
    ['Edit a survey', 'Change a survey before anyone answers (admin). 1) Open Surveys and press Edit on the survey. 2) Change the title, closing date or questions and save. 3) Once a parent has answered it can no longer be edited.', 'surveys'],
    ['Attendance analytics', 'Attendance for a month (admin). 1) Pick the month and press Show. 2) Read each class percentage, the day grid for one class, students below 75% and long absences. 3) Call the parents listed or download the CSV.', 'attanalytics'],
    ['Timetable check', 'Find timetable problems before publishing (admin). 1) Open the page. 2) Read empty periods, subjects with too few or too many periods, and the same subject three times in a row. 3) Fix them in the Timetable; this page changes nothing.', 'ttcheck'],
    ['Renewals and expiries', 'Certificates and licences with end dates (admin). 1) Add each document with its expiry date, for example fire safety or insurance. 2) Watch those expired or due soon. 3) Press Mark renewed with the new date.', 'expiry'],
  ];
  var T = [
    ['Help search', 'Find a screen or a help step by a word (admin, teacher). 1) Open Help search. 2) Type a word, for example fees. 3) Click a result to open that screen.', 'helpsearch'],
    ['Visitor log', 'Front desk visitor book (admin, teacher). 1) Check in each visitor with who they came to see. 2) Press Check out when they leave. 3) Search older days by date and download the CSV.', 'visitorlog'],
    ['Early-leave gate pass', 'Let a child leave before school ends (admin, teacher). 1) Pick the student and write the reason and who takes the child. 2) Press Create and print slip. 3) The gate keeps the slip; the record stays here.', 'gatepass'],
    ['Parent-teacher meetings', 'Run a meeting day (admin, teacher). 1) Create the meeting day. 2) Add time slots for each teacher. 3) See which parents booked and mark who came.', 'ptm2'],
    ['Lost and found', 'Items found around school (admin, teacher). 1) Log the item with where it was found. 2) Press Mark claimed when a student collects it. 3) Items unclaimed after 30 days are flagged for clearing.', 'lostfound'],
  ];
  var P = [
    ['Clubs and activities (parent)', 'Your child\'s clubs and sports (parent). 1) Open Clubs and activities. 2) See each club, who is in charge and sessions attended. 3) Read the coming sessions.', 'pclubs'],
    ['Absence alerts (parent)', 'Days your child was absent (parent). 1) Open Absence alerts. 2) Read the days in the last 60 days. 3) A reason shows if you sent a leave request for that day.', 'pabsence'],
    ['Meet the teachers (parent)', 'Book parent-teacher meeting slots (parent). 1) Open Meet the teachers and pick the meeting day. 2) Book one slot with each teacher. 3) Cancel and pick another if needed.', 'pptm2'],
    ['Lost and found (parent)', 'Items found at school (parent). 1) Open Lost and found. 2) Look through items unclaimed in the last 60 days. 3) If one is your child\'s, visit the school office.', 'plostfound'],
  ];
  function add(w, r) { var g = window.GUIDE[w]; if (g && g.periodic) r.forEach(function (x) { g.periodic.push(x); }); }
  add('admin', A.concat(T)); add('teacher', T); add('parent', P);
})();
