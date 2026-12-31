/* Sample data for the demo. All names and numbers are invented. */
(function () {
  let seed = 48151623;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  const CLASSES = ['Pre-KG', 'KG-1', 'KG-2', 'Grade 1', 'Grade 2A', 'Grade 2B', 'Grade 3', 'Grade 4', 'Grade 5'];
  const MONTHLY_FEE = { 'Pre-KG': 950, 'KG-1': 1050, 'KG-2': 1150, 'Grade 1': 1350, 'Grade 2A': 1450, 'Grade 2B': 1450, 'Grade 3': 1550, 'Grade 4': 1650, 'Grade 5': 1750 };
  const SUBJECTS = ['English', 'Hindi', 'Maths', 'EVS', 'Computer'];
  const FIRST = ['Nitin', 'Charu', 'Lakshya', 'Mahi', 'Parth', 'Esha', 'Tanay', 'Vedika', 'Harsh', 'Sia', 'Om', 'Ritika', 'Neil', 'Anvi', 'Samar', 'Disha', 'Veer', 'Jiya', 'Atharv', 'Kriti', 'Manav', 'Bhumi', 'Lavanya', 'Daksh', 'Ayaan', 'Trisha', 'Rudra', 'Navika', 'Shaurya', 'Ahana'];
  const LAST = ['Pandey', 'Chauhan', 'Tiwari', 'Saxena', 'Bhatt', 'Nair', 'Reddy', 'Iyer', 'Joshi', 'Mehta', 'Ghosh', 'Patil', 'Menon', 'Kulkarni', 'Banerjee', 'Rao', 'Thakur'];
  const GFIRST = ['Deepak', 'Rekha', 'Naveen', 'Shweta', 'Alok', 'Madhu', 'Gaurav', 'Seema', 'Harish', 'Komal', 'Ramesh', 'Geeta', 'Suresh', 'Lata'];

  const students = [];
  CLASSES.forEach((c, ci) => {
    const n = 9 + (ci % 3);
    for (let i = 1; i <= n; i++) {
      const last = pick(LAST);
      students.push({
        id: 'S' + (1000 + students.length + 1),
        name: pick(FIRST) + ' ' + last,
        cls: c,
        roll: i,
        guardian: pick(GFIRST) + ' ' + last,
        mobile: '00000 ' + String(10000 + students.length * 37).slice(-5),
        dob: (2012 + Math.min(ci, 6)) + '-' + String(1 + Math.floor(rnd() * 12)).padStart(2, '0') + '-' + String(1 + Math.floor(rnd() * 28)).padStart(2, '0'),
        gender: rnd() < 0.5 ? 'Girl' : 'Boy',
      });
    }
  });

  const notices = [
    { id: 1, title: 'Open house day', body: 'Open house for all grades on Friday, 9:00 AM to 12:00 noon.', date: 'Today', urgent: false },
    { id: 2, title: 'Winter break', body: 'School will remain closed from 3 January to 9 January.', date: 'Yesterday', urgent: false },
    { id: 3, title: 'Term 1 results', body: 'Term 1 report cards can be viewed in the app.', date: '3 days ago', urgent: false },
    { id: 4, title: 'Fee due date', body: 'Monthly fees are due by the 7th.', date: '5 days ago', urgent: false },
  ];

  const homework = {};
  CLASSES.forEach((c) => {
    homework[c] = [
      { sub: 'Maths', text: 'Unit 4, questions 1 to 5', due: 'Tomorrow' },
      { sub: 'English', text: 'Read the story on page 22', due: 'Wed' },
      { sub: 'EVS', text: 'Make a chart of living and non-living things', due: 'Thu' },
    ];
  });

  window.DEMO = { CLASSES, MONTHLY_FEE, SUBJECTS, students, notices, homework, rnd };
})();
