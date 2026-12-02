const bcrypt = require('bcryptjs');

const SUBJECTS_BY_BRANCH = {
  CSE: [
    { code: 'BCS-501', name: 'Database Management System', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-502', name: 'Web Technology', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-503', name: 'Design & Analysis of Algorithms', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-054', name: 'Object Oriented System Design', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-055', name: 'Machine Learning Techniques', maxSessional: 30, maxPut: 70 }
  ],
  'CSE-AIML': [
    { code: 'BAI-501', name: 'Artificial Intelligence', maxSessional: 30, maxPut: 70 },
    { code: 'BAI-502', name: 'Machine Learning & Pattern Recognition', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-501', name: 'Database Management System', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-503', name: 'Design & Analysis of Algorithms', maxSessional: 30, maxPut: 70 },
    { code: 'BAI-054', name: 'Deep Learning Foundations', maxSessional: 30, maxPut: 70 }
  ],
  IT: [
    { code: 'BIT-501', name: 'Web Application Engineering', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-501', name: 'Database Management System', maxSessional: 30, maxPut: 70 },
    { code: 'BCS-503', name: 'Design & Analysis of Algorithms', maxSessional: 30, maxPut: 70 },
    { code: 'BIT-502', name: 'Information Security & Cryptography', maxSessional: 30, maxPut: 70 },
    { code: 'BIT-053', name: 'Cloud & Distributed Systems', maxSessional: 30, maxPut: 70 }
  ],
  ECE: [
    { code: 'BEC-501', name: 'Integrated Circuits', maxSessional: 30, maxPut: 70 },
    { code: 'BEC-502', name: 'Microprocessor & Microcontroller', maxSessional: 30, maxPut: 70 },
    { code: 'BEC-503', name: 'Digital Signal Processing', maxSessional: 30, maxPut: 70 },
    { code: 'BEC-054', name: 'VLSI Design', maxSessional: 30, maxPut: 70 },
    { code: 'BEC-055', name: 'IoT & Embedded Systems', maxSessional: 30, maxPut: 70 }
  ]
};

function createEmptySubjects(branch) {
  const subs = SUBJECTS_BY_BRANCH[branch] || SUBJECTS_BY_BRANCH.CSE;
  const out = {};
  subs.forEach((s) => {
    out[s.code] = { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
  });
  return out;
}

function createSeedMarks(branch, offset) {
  const subs = SUBJECTS_BY_BRANCH[branch] || SUBJECTS_BY_BRANCH.CSE;
  const out = {};
  subs.forEach((s, idx) => {
    const att = 28 + ((offset + idx * 3) % 11);
    const tot = 40;
    out[s.code] = {
      attended: Math.min(att, tot),
      total: tot,
      sessional1: 20 + ((offset + idx) % 9),
      sessional2: 21 + ((offset + idx * 2) % 9),
      put: 48 + ((offset + idx * 4) % 20),
      ta: 16 + ((offset + idx) % 4)
    };
  });
  return out;
}

async function getSeedDataset() {
  const defaultHash = await bcrypt.hash('password123', 8);

  const faculties = [
    { empId: 'FAC-CSE-001', passwordHash: defaultHash, name: 'Mr. Anil Kr Gankotiya', department: 'CSE', designation: 'HOD - Computer Science & Engg.', email: 'anil.cse@rkgitm.ac.in', phone: '9810001001' },
    { empId: 'FAC-IT-001', passwordHash: defaultHash, name: 'Mr. Gyanendra Maurya', department: 'IT', designation: 'HOD - Information Technology', email: 'gyanendra.it@rkgitm.ac.in', phone: '9810001002' },
    { empId: 'FAC-ECE-001', passwordHash: defaultHash, name: 'Mr. Anubhav Kumar', department: 'ECE', designation: 'Associate Professor - ECE', email: 'anubhav.ece@rkgitm.ac.in', phone: '9810001003' }
  ];

  const admins = [
    { adminId: 'ADM-RKGITM-333', passwordHash: defaultHash, name: 'Prof. Rakesh Goel (Director / Exam Cell)', roleTitle: 'Director & Examination Controller' }
  ];

  const rawStudents = [
    ['2403330100042', 'Vikram Singh', 'Rajesh Singh', 'CSE', '3rd Year', 'A', 'Sem V', 'vikram.2403330100042@rkgitm.ac.in', '9876543210', 88631, 88631, 'PNB-NEFT-2026-0812', 'Double Seater (Rs. 90,000 - Paid)', 6, 3],
    ['2403330100011', 'Aarav Sharma', 'Manoj Sharma', 'CSE', '3rd Year', 'A', 'Sem V', 'aarav.2403330100011@rkgitm.ac.in', '9876543211', 88631, 88631, 'PNB-NEFT-2026-0411', 'Day Scholar', 6, 5],
    ['2403330100018', 'Ananya Verma', 'Suresh Verma', 'CSE', '3rd Year', 'A', 'Sem V', 'ananya.2403330100018@rkgitm.ac.in', '9876543212', 65000, 88631, 'PNB-UPI-2026-0529', 'Triple Seater (Rs. 87,500 - Paid)', 5, 7],
    ['2403330100025', 'Rohan Tyagi', 'Dinesh Tyagi', 'CSE', '3rd Year', 'B', 'Sem V', 'rohan.2403330100025@rkgitm.ac.in', '9876543213', 88631, 88631, 'PNB-NEFT-2026-0710', 'Day Scholar', 6, 1],
    ['2503331530009', 'Priya Gupta', 'Alok Gupta', 'CSE-AIML', '2nd Year', 'A', 'Sem III', 'priya.2503331530009@rkgitm.ac.in', '9876543214', 88631, 88631, 'PNB-NEFT-2026-0922', 'Double Seater (Rs. 90,000 - Paid)', 6, 4],
    ['2603330130004', 'Sneha Chaudhary', 'Vikas Chaudhary', 'IT', '1st Year', 'A', 'Sem I', 'sneha.2603330130004@rkgitm.ac.in', '9876543215', 109131, 109131, 'PNB-RTGS-2026-1102', 'Double Seater (Rs. 90,000 - Paid)', 6, 6],
    ['2303330310012', 'Karan Mehta', 'Harish Mehta', 'ECE', '4th Year', 'A', 'Sem VII', 'karan.2303330310012@rkgitm.ac.in', '9876543216', 88631, 88631, 'PNB-NEFT-2026-0301', 'Day Scholar', 5, 5]
  ];

  const students = rawStudents.map(([rollNo, name, fatherName, branch, year, section, semester, email, phone, feePaid, feeTotal, feeRef, hostelType, bookBankIssued, offset]) => ({
    rollNo,
    passwordHash: defaultHash,
    name,
    fatherName,
    branch,
    year,
    section,
    semester,
    email,
    phone,
    feePaid,
    feeTotal,
    feeRef,
    hostelType,
    bookBankIssued,
    subjects: createSeedMarks(branch, offset)
  }));

  const notices = [
    { title: 'Placement Data Collection Form — B.Tech 2027 Batch', audience: 'All Branches (3rd & 4th Year)', date: '2026-12-01', by: 'Training & Placement Cell', body: 'All eligible B.Tech students must submit placement profiles. 350+ companies visited, Highest CTC 25 LPA.' },
    { title: 'AKTU 75% Attendance Compliance Alert', audience: 'All B.Tech Students', date: '2026-11-28', by: 'Dean Academic (Prof. Manorma Sharma)', body: 'Students below 75% attendance in any subject must attend remedial classes to remain eligible for AKTU End-Semester Exams.' },
    { title: 'Sessional & PUT Marks Verification Window', audience: 'Faculty & Students', date: '2026-11-25', by: 'Examination Cell (College Code: 333)', body: 'Faculty members are requested to update Sessional 1, Sessional 2, and PUT marks roll-number wise in RKGITM ERP.' }
  ];

  return { faculties, admins, students, notices };
}

module.exports = {
  SUBJECTS_BY_BRANCH,
  createEmptySubjects,
  getSeedDataset
};
