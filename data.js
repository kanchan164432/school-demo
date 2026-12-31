/* Sample data for the demo. All names and numbers are invented. */
(function () {
  const SCHOOLS = {
    sunrise: { id: 'sunrise', name: 'Sunrise Public School', city: 'Pune', seed: 48151623, hidden: [],
      CLASSES: ['Pre-KG', 'KG-1', 'KG-2', 'Grade 1', 'Grade 2A', 'Grade 2B', 'Grade 3', 'Grade 4', 'Grade 5'],
      FEE: [950, 1050, 1150, 1350, 1450, 1450, 1550, 1650, 1750], SUBJECTS: ['English', 'Hindi', 'Maths', 'EVS', 'Computer'] },
    greenfield: { id: 'greenfield', name: 'Greenfield Academy', city: 'Jaipur', seed: 90210117, hidden: ['hostel', 'transport', 'library', 'payroll'],
      CLASSES: ['Nursery', 'Class 1', 'Class 2', 'Class 3'], FEE: [1200, 1500, 1700, 1900], SUBJECTS: ['English', 'Hindi', 'Maths', 'Science'] },
  };
  let which = 'sunrise'; try { which = localStorage.getItem('sdemo.school') || 'sunrise'; } catch (e) { /* ignore */ }
  const SCH = SCHOOLS[which] || SCHOOLS.sunrise;
  let seed = SCH.seed;
  function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  const CLASSES = SCH.CLASSES;
  const MONTHLY_FEE = {}; CLASSES.forEach((c, i) => { MONTHLY_FEE[c] = SCH.FEE[i]; });
  const SUBJECTS = SCH.SUBJECTS;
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

  // second school: different fee structure, classes, subjects and features (hidden pages are removed)
  const brand = document.querySelector('.brand'); if (brand) brand.firstChild.nodeValue = SCH.name;
  SCH.hidden.forEach((h) => { const a = document.querySelector('.side a[href="#' + h + '"]'); if (a) a.remove(); });
  const sw = document.getElementById('school'); if (sw) { sw.value = SCH.id; sw.addEventListener('change', () => { try { localStorage.setItem('sdemo.school', sw.value); } catch (e) { /* ignore */ } location.hash = '#dashboard'; location.reload(); }); }
  window.DEMO = { id: SCH.id, name: SCH.name, CLASSES, MONTHLY_FEE, SUBJECTS, students, notices, homework, rnd };
})();
