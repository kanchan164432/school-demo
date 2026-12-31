/* Day-in-the-life guides. The same content is used for the Guide page, the screen hints and the Word guide. */
window.GUIDE = {
  admin: {
    title: 'Day in the life of the school admin',
    intro: 'Set the school up once, then spend your day on two screens: Attendance check and Fees. Everything else is weekly or monthly.',
    setup: [
      ['School setup', 'Add classes (and sections as separate classes, for example Grade 2A and Grade 2B) and the subjects you teach.', 'setup'],
      ['Staff', 'Add every teacher first. A class cannot have a class teacher until the teacher exists.', 'staff'],
      ['School setup', 'Pick a class teacher for each class.', 'setup'],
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
    intro: 'Your day is attendance first, then homework. Marks are entered after each test.',
    setup: [
      ['Attendance', 'Check that your class and students are listed correctly. If not, tell the admin.', 'attendance'],
    ],
    daily: [
      ['Attendance', 'Mark your class in the first period: Mark all present, then tap Absent for the children who are away. Save.', 'attendance'],
      ['Homework', 'After class, add today\'s homework: subject, what to do, and when it is due. Parents see it in their app.', 'homework'],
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
    ],
    periodic: [
      ['Parent app: Fees', 'Monthly: check the amount due and pay before the due date.', 'app'],
      ['Parent app: Report card', 'After exams: view marks, grade and attendance.', 'app'],
    ],
  },
};
