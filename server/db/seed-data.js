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

async function getSeedDataset() {
  const adminId = (process.env.ADMIN_ID || 'ADM-RKGITM-333').trim().toUpperCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'rkgitm@333';
  const adminHash = await bcrypt.hash(adminPassword, 8);

  return {
    faculties: [],
    admins: [
      {
        adminId,
        passwordHash: adminHash,
        name: 'RKGITM Administration & Exam Cell',
        roleTitle: 'Institute Administration'
      }
    ],
    students: [],
    notices: []
  };
}

function getDefaultSubjectsList() {
  const list = [];
  Object.keys(SUBJECTS_BY_BRANCH).forEach((branch) => {
    SUBJECTS_BY_BRANCH[branch].forEach((s) => {
      list.push({
        code: s.code,
        name: s.name,
        branch,
        year: 'ALL',
        maxSessional: s.maxSessional || 30,
        maxPut: s.maxPut || 70,
        addedBy: 'AKTU Curriculum'
      });
    });
  });
  return list;
}

module.exports = {
  SUBJECTS_BY_BRANCH,
  getDefaultSubjectsList,
  createEmptySubjects,
  getSeedDataset
};
