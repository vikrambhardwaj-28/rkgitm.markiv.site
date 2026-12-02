const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const { SUBJECTS_BY_BRANCH, getDefaultSubjectsList, createEmptySubjects, getSeedDataset } = require('./seed-data');

const SEM_MAP = {
  '1st Year': 'Sem I',
  '2nd Year': 'Sem III',
  '3rd Year': 'Sem V',
  '4th Year': 'Sem VII'
};

function toPgPlaceholders(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => '$' + (++i));
}

function formatStudentRow(row, subjectRows) {
  const subjects = createEmptySubjects(row.branch);
  subjectRows.forEach((sr) => {
    if (sr.roll_no === row.roll_no) {
      subjects[sr.subject_code] = {
        attended: Number(sr.attended || 0),
        total: Number(sr.total || 0),
        sessional1: Number(sr.sessional1 || 0),
        sessional2: Number(sr.sessional2 || 0),
        put: Number(sr.put || 0),
        ta: Number(sr.ta || 0)
      };
    }
  });
  return {
    rollNo: row.roll_no,
    name: row.name,
    fatherName: row.father_name || '',
    branch: row.branch,
    year: row.year,
    section: row.section,
    semester: row.semester,
    email: row.email || '',
    phone: row.phone || '',
    feePaid: Number(row.fee_paid || 0),
    feeTotal: Number(row.fee_total || 88631),
    feeRef: row.fee_ref || 'Pending Verification',
    hostelType: row.hostel_type || 'Day Scholar',
    bookBankIssued: Number(row.book_bank_issued || 0),
    accountClaimed: Boolean(row.password_hash),
    subjects
  };
}

class SqlRepository {
  constructor(dialect, connectionUrl) {
    this.dialect = dialect;
    this.connectionUrl = connectionUrl;
    this.pool = null;
    this.sqlite = null;
  }

  async init() {
    if (this.dialect === 'postgres') {
      const { Pool } = require('pg');
      this.pool = new Pool({
        connectionString: this.connectionUrl,
        ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false }
      });
      await this.pool.query(fs.readFileSync(path.join(__dirname, 'schema.postgres.sql'), 'utf8'));
    } else if (this.dialect === 'mysql') {
      const mysql = require('mysql2/promise');
      this.pool = mysql.createPool({ uri: this.connectionUrl, multipleStatements: true });
      await this.pool.query(fs.readFileSync(path.join(__dirname, 'schema.mysql.sql'), 'utf8'));
    } else {
      const { DatabaseSync } = require('node:sqlite');
      const dataDir = path.join(__dirname, '..', 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      this.sqlite = new DatabaseSync(path.join(dataDir, 'rkgitm-erp.sqlite'));
      this.sqlite.exec('PRAGMA foreign_keys = ON;');
      this.sqlite.exec(`
        CREATE TABLE IF NOT EXISTS faculties (
          emp_id TEXT PRIMARY KEY, password_hash TEXT NOT NULL, name TEXT NOT NULL,
          department TEXT NOT NULL, designation TEXT NOT NULL, email TEXT DEFAULT '',
          phone TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS admins (
          admin_id TEXT PRIMARY KEY, password_hash TEXT NOT NULL, name TEXT NOT NULL,
          role_title TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS students (
          roll_no TEXT PRIMARY KEY, password_hash TEXT NOT NULL, name TEXT NOT NULL,
          father_name TEXT DEFAULT '', branch TEXT NOT NULL, year TEXT NOT NULL,
          section TEXT NOT NULL, semester TEXT NOT NULL, email TEXT DEFAULT '',
          phone TEXT DEFAULT '', fee_paid INTEGER DEFAULT 0, fee_total INTEGER DEFAULT 88631,
          fee_ref TEXT DEFAULT 'Pending Verification', hostel_type TEXT DEFAULT 'Day Scholar',
          book_bank_issued INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS student_subjects (
          roll_no TEXT NOT NULL REFERENCES students(roll_no) ON DELETE CASCADE,
          subject_code TEXT NOT NULL, attended INTEGER DEFAULT 0, total INTEGER DEFAULT 0,
          sessional1 INTEGER DEFAULT 0, sessional2 INTEGER DEFAULT 0, put INTEGER DEFAULT 0,
          ta INTEGER DEFAULT 0, updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (roll_no, subject_code)
        );
        CREATE TABLE IF NOT EXISTS notices (
          id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL,
          audience TEXT DEFAULT 'All Students', notice_date TEXT NOT NULL,
          posted_by TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS enquiries (
          id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL,
          address TEXT DEFAULT '', pcm_percent TEXT DEFAULT '', total_percent TEXT DEFAULT '',
          phone_number TEXT NOT NULL, email TEXT DEFAULT '', course TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS subjects (
          branch TEXT NOT NULL, code TEXT NOT NULL, name TEXT NOT NULL,
          year TEXT DEFAULT 'ALL', max_sessional INTEGER DEFAULT 30, max_put INTEGER DEFAULT 70,
          added_by TEXT DEFAULT 'Faculty', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (branch, code)
        );
      `);
    }
    await this.seedIfEmpty();
  }

  async query(sql, params = []) {
    if (this.dialect === 'postgres') {
      const res = await this.pool.query(toPgPlaceholders(sql), params);
      return res.rows;
    }
    if (this.dialect === 'mysql') {
      const [rows] = await this.pool.execute(sql, params);
      return Array.isArray(rows) ? rows : [];
    }
    const stmt = this.sqlite.prepare(sql);
    if (/^\s*SELECT/i.test(sql)) return stmt.all(...params);
    stmt.run(...params);
    return [];
  }

  async healthCheck() {
    await this.query('SELECT 1 AS ok');
    return true;
  }

  async seedIfEmpty() {
    const existing = await this.query('SELECT COUNT(*) AS cnt FROM admins');
    if (Number(existing[0].cnt) === 0) {
      const seed = await getSeedDataset();
      for (const a of seed.admins) {
        await this.query(
          'INSERT INTO admins (admin_id, password_hash, name, role_title) VALUES (?, ?, ?, ?)',
          [a.adminId, a.passwordHash, a.name, a.roleTitle]
        );
      }
    }
    const subCnt = await this.query('SELECT COUNT(*) AS cnt FROM subjects');
    if (Number(subCnt[0].cnt) === 0) {
      for (const s of getDefaultSubjectsList()) {
        await this.query(
          'INSERT INTO subjects (branch, code, name, year, max_sessional, max_put, added_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [s.branch, s.code, s.name, s.year, s.maxSessional, s.maxPut, s.addedBy]
        );
      }
    }
  }

  async upsertSubjectMetric(rollNo, subjectCode, m) {
    if (this.dialect === 'mysql') {
      await this.query(
        `INSERT INTO student_subjects (roll_no, subject_code, attended, total, sessional1, sessional2, put, ta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           attended = VALUES(attended), total = VALUES(total), sessional1 = VALUES(sessional1),
           sessional2 = VALUES(sessional2), put = VALUES(put), ta = VALUES(ta)`,
        [rollNo, subjectCode, m.attended, m.total, m.sessional1, m.sessional2, m.put, m.ta]
      );
    } else {
      await this.query(
        `INSERT INTO student_subjects (roll_no, subject_code, attended, total, sessional1, sessional2, put, ta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (roll_no, subject_code) DO UPDATE SET
           attended = excluded.attended, total = excluded.total, sessional1 = excluded.sessional1,
           sessional2 = excluded.sessional2, put = excluded.put, ta = excluded.ta`,
        [rollNo, subjectCode, m.attended, m.total, m.sessional1, m.sessional2, m.put, m.ta]
      );
    }
  }

  async registerFaculty(payload) {
    const cleanId = (payload.empId || '').trim().toUpperCase();
    const existing = await this.query('SELECT emp_id FROM faculties WHERE emp_id = ?', [cleanId]);
    if (existing.length > 0) return { conflict: true };
    const hash = await bcrypt.hash(payload.password, 8);
    await this.query(
      'INSERT INTO faculties (emp_id, password_hash, name, department, designation, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [cleanId, hash, payload.name.trim(), payload.department || 'CSE', payload.designation || 'Assistant Professor', (payload.email || '').trim(), (payload.phone || '').trim()]
    );
    return {
      user: {
        empId: cleanId, name: payload.name.trim(), department: payload.department || 'CSE',
        designation: payload.designation || 'Assistant Professor', email: (payload.email || '').trim(), phone: (payload.phone || '').trim()
      }
    };
  }

  async registerStudent(payload) {
    const cleanRoll = (payload.rollNo || '').trim();
    const existing = await this.query('SELECT * FROM students WHERE roll_no = ?', [cleanRoll]);
    if (existing.length > 0 && existing[0].password_hash) return { conflict: true };
    const br = payload.branch || (existing[0] && existing[0].branch) || 'CSE';
    const yr = payload.year || (existing[0] && existing[0].year) || '1st Year';
    const feeTotal = yr === '1st Year' ? 109131 : 88631;
    const hash = await bcrypt.hash(payload.password, 8);

    if (existing.length > 0 && !existing[0].password_hash) {
      const cur = existing[0];
      await this.query(
        'UPDATE students SET password_hash = ?, name = ?, father_name = ?, branch = ?, year = ?, section = ?, semester = ?, email = ?, phone = ?, fee_total = ? WHERE roll_no = ?',
        [hash, payload.name.trim(), (payload.fatherName || cur.father_name || '').trim(), br, yr, payload.section || cur.section || 'A', SEM_MAP[yr] || 'Sem I', (payload.email || cur.email || '').trim(), (payload.phone || cur.phone || '').trim(), cur.fee_total || feeTotal, cleanRoll]
      );
      return { user: await this.getStudentByRoll(cleanRoll) };
    }

    await this.query(
      'INSERT INTO students (roll_no, password_hash, name, father_name, branch, year, section, semester, email, phone, fee_paid, fee_total, fee_ref, hostel_type, book_bank_issued) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [cleanRoll, hash, payload.name.trim(), (payload.fatherName || '').trim(), br, yr, payload.section || 'A', SEM_MAP[yr] || 'Sem I', (payload.email || '').trim(), (payload.phone || '').trim(), 0, feeTotal, 'Pending Verification', payload.hostelType || 'Day Scholar', 0]
    );
    for (const s of (SUBJECTS_BY_BRANCH[br] || SUBJECTS_BY_BRANCH.CSE)) {
      await this.upsertSubjectMetric(cleanRoll, s.code, { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 });
    }
    return { user: await this.getStudentByRoll(cleanRoll) };
  }

  async login(role, id, password) {
    const cleanId = (id || '').trim();
    if (role === 'student') {
      const rows = await this.query('SELECT * FROM students WHERE roll_no = ?', [cleanId]);
      if (!rows.length) return null;
      if (!rows[0].password_hash) return { unclaimed: true };
      if (!(await bcrypt.compare(password, rows[0].password_hash))) return null;
      const subRows = await this.query('SELECT * FROM student_subjects WHERE roll_no = ?', [cleanId]);
      return { id: cleanId, user: formatStudentRow(rows[0], subRows) };
    }
    if (role === 'faculty') {
      const rows = await this.query('SELECT * FROM faculties WHERE UPPER(emp_id) = UPPER(?)', [cleanId]);
      if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) return null;
      const f = rows[0];
      return { id: f.emp_id, user: { empId: f.emp_id, name: f.name, department: f.department, designation: f.designation, email: f.email, phone: f.phone } };
    }
    if (role === 'admin') {
      const rows = await this.query('SELECT * FROM admins WHERE UPPER(admin_id) = UPPER(?)', [cleanId]);
      if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) return null;
      const a = rows[0];
      return { id: a.admin_id, user: { adminId: a.admin_id, name: a.name, roleTitle: a.role_title } };
    }
    return null;
  }

  async getStudents({ year, branch, section, query }) {
    const clauses = [];
    const params = [];
    if (year && year !== 'ALL') { clauses.push('year = ?'); params.push(year); }
    if (branch && branch !== 'ALL') { clauses.push('branch = ?'); params.push(branch); }
    if (section && section !== 'ALL') { clauses.push('section = ?'); params.push(section); }
    const where = clauses.length ? ' WHERE ' + clauses.join(' AND ') : '';
    const rows = await this.query('SELECT * FROM students' + where + ' ORDER BY roll_no ASC', params);
    const subRows = await this.query('SELECT * FROM student_subjects');
    let list = rows.map((r) => formatStudentRow(r, subRows));
    if (query) {
      const q = String(query).toLowerCase();
      list = list.filter((s) => (s.rollNo + ' ' + s.name + ' ' + s.branch + ' ' + s.section).toLowerCase().includes(q));
    }
    return list;
  }

  async getStudentByRoll(rollNo) {
    const rows = await this.query('SELECT * FROM students WHERE roll_no = ?', [rollNo]);
    if (!rows.length) return null;
    const subRows = await this.query('SELECT * FROM student_subjects WHERE roll_no = ?', [rollNo]);
    return formatStudentRow(rows[0], subRows);
  }

  async upsertStudent(p) {
    const roll = (p.rollNo || '').trim();
    const branch = p.branch || 'CSE';
    const year = p.year || '1st Year';
    const defaultFee = year === '1st Year' ? 109131 : 88631;
    const existing = await this.query('SELECT * FROM students WHERE roll_no = ?', [roll]);

    if (!existing.length) {
      const hash = p.password ? await bcrypt.hash(p.password, 8) : '';
      const displayName = (p.name && p.name.trim()) ? p.name.trim() : ('Student ' + roll);
      await this.query(
        'INSERT INTO students (roll_no, password_hash, name, father_name, branch, year, section, semester, email, phone, fee_paid, fee_total, fee_ref, hostel_type, book_bank_issued) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [roll, hash, displayName, (p.fatherName || '').trim(), branch, year, p.section || 'A', SEM_MAP[year] || 'Sem I', (p.email || '').trim(), (p.phone || '').trim(), Number(p.feePaid || 0), Number(p.feeTotal || defaultFee), (p.feeRef || 'Pending Verification').trim(), p.hostelType || 'Day Scholar', Number(p.bookBankIssued || 0)]
      );
      for (const s of (SUBJECTS_BY_BRANCH[branch] || SUBJECTS_BY_BRANCH.CSE)) {
        await this.upsertSubjectMetric(roll, s.code, { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 });
      }
      return { created: true, student: await this.getStudentByRoll(roll) };
    }

    const cur = existing[0];
    const newHash = p.password ? await bcrypt.hash(p.password, 8) : cur.password_hash;
    const nextName = (p.name && p.name.trim()) ? p.name.trim() : cur.name;
    await this.query(
      'UPDATE students SET password_hash = ?, name = ?, father_name = ?, branch = ?, year = ?, section = ?, semester = ?, email = ?, phone = ?, fee_paid = ?, fee_total = ?, fee_ref = ?, hostel_type = ?, book_bank_issued = ? WHERE roll_no = ?',
      [newHash, nextName, (p.fatherName !== undefined ? p.fatherName : cur.father_name).trim(), branch, year, p.section || cur.section, SEM_MAP[year] || cur.semester, (p.email !== undefined ? p.email : cur.email).trim(), (p.phone !== undefined ? p.phone : cur.phone).trim(), p.feePaid !== undefined ? Number(p.feePaid) : cur.fee_paid, p.feeTotal !== undefined ? Number(p.feeTotal) : cur.fee_total, p.feeRef !== undefined ? p.feeRef : cur.fee_ref, p.hostelType || cur.hostel_type, p.bookBankIssued !== undefined ? Number(p.bookBankIssued) : cur.book_bank_issued, roll]
    );
    return { created: false, student: await this.getStudentByRoll(roll) };
  }

  async ensureStudentStub(rollNo, meta) {
    const roll = (rollNo || '').trim();
    if (!roll) return null;
    const rows = await this.query('SELECT roll_no FROM students WHERE roll_no = ?', [roll]);
    if (!rows.length) {
      await this.upsertStudent({
        rollNo: roll,
        branch: (meta && meta.branch && meta.branch !== 'ALL') ? meta.branch : 'CSE',
        year: (meta && meta.year && meta.year !== 'ALL') ? meta.year : '1st Year',
        section: (meta && meta.section && meta.section !== 'ALL') ? meta.section : 'A'
      });
    }
    return roll;
  }

  async updateSubjectMetrics(updates, meta) {
    for (const u of updates) {
      const roll = await this.ensureStudentStub(u.rollNo, u.meta || meta);
      if (!roll) continue;
      const rows = await this.query('SELECT * FROM student_subjects WHERE roll_no = ? AND subject_code = ?', [roll, u.subjectCode]);
      const cur = rows[0] || { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
      const attended = u.attended !== undefined ? Math.max(0, Number(u.attended)) : Number(cur.attended);
      const total = u.total !== undefined ? Math.max(attended, Number(u.total)) : Math.max(attended, Number(cur.total));
      await this.upsertSubjectMetric(roll, u.subjectCode, {
        attended,
        total,
        sessional1: u.sessional1 !== undefined ? Math.min(30, Math.max(0, Number(u.sessional1))) : Number(cur.sessional1),
        sessional2: u.sessional2 !== undefined ? Math.min(30, Math.max(0, Number(u.sessional2))) : Number(cur.sessional2),
        put: u.put !== undefined ? Math.min(70, Math.max(0, Number(u.put))) : Number(cur.put),
        ta: u.ta !== undefined ? Math.min(20, Math.max(0, Number(u.ta))) : Number(cur.ta)
      });
    }
  }

  async markDailyAttendance(subjectCode, attendanceByRoll, meta) {
    for (const rawRoll of Object.keys(attendanceByRoll || {})) {
      const rollNo = await this.ensureStudentStub(rawRoll, meta);
      if (!rollNo) continue;
      const rows = await this.query('SELECT * FROM student_subjects WHERE roll_no = ? AND subject_code = ?', [rollNo, subjectCode]);
      const cur = rows[0] || { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
      await this.upsertSubjectMetric(rollNo, subjectCode, {
        attended: Number(cur.attended || 0) + (attendanceByRoll[rawRoll] ? 1 : 0),
        total: Number(cur.total || 0) + 1,
        sessional1: Number(cur.sessional1 || 0),
        sessional2: Number(cur.sessional2 || 0),
        put: Number(cur.put || 0),
        ta: Number(cur.ta || 0)
      });
    }
  }

  async getSubjects({ branch, year } = {}) {
    const clauses = [];
    const params = [];
    if (branch && branch !== 'ALL') { clauses.push('branch = ?'); params.push(branch); }
    const where = clauses.length ? ' WHERE ' + clauses.join(' AND ') : '';
    const rows = await this.query('SELECT branch, code, name, year, max_sessional AS maxSessional, max_put AS maxPut, added_by AS addedBy FROM subjects' + where + ' ORDER BY branch ASC, code ASC', params);
    let list = rows.map((r) => ({
      branch: r.branch,
      code: r.code,
      name: r.name,
      year: r.year || 'ALL',
      maxSessional: Number(r.maxSessional || 30),
      maxPut: Number(r.maxPut || 70),
      addedBy: r.addedBy || 'Faculty'
    }));
    if (year && year !== 'ALL') {
      list = list.filter((s) => !s.year || s.year === 'ALL' || s.year === year);
    }
    return list;
  }

  async addSubject(payload) {
    const branch = (payload.branch || 'CSE').trim();
    const code = (payload.code || '').trim().toUpperCase();
    const name = (payload.name || '').trim();
    if (!code || !name) return { error: 'Subject Code and Subject Name are required.' };
    const existing = await this.query('SELECT code FROM subjects WHERE branch = ? AND code = ?', [branch, code]);
    if (existing.length > 0) {
      return { conflict: true, error: `Subject "${code}" already exists in ${branch}.` };
    }
    const year = payload.year || 'ALL';
    const maxSessional = Number(payload.maxSessional || 30);
    const maxPut = Number(payload.maxPut || 70);
    const addedBy = payload.addedBy || 'Faculty';
    await this.query(
      'INSERT INTO subjects (branch, code, name, year, max_sessional, max_put, added_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [branch, code, name, year, maxSessional, maxPut, addedBy]
    );
    return { subject: { branch, code, name, year, maxSessional, maxPut, addedBy } };
  }

  async deleteSubject(branch, code) {
    await this.query('DELETE FROM subjects WHERE branch = ? AND code = ?', [branch.trim(), code.trim().toUpperCase()]);
  }

  async getNotices() {
    return this.query('SELECT id, title, audience, notice_date AS date, posted_by AS by, body FROM notices ORDER BY id DESC');
  }

  async addNotice({ title, audience, body, by }) {
    const dt = new Date().toISOString().slice(0, 10);
    await this.query(
      'INSERT INTO notices (title, audience, notice_date, posted_by, body) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), audience || 'All Students', dt, by, body.trim()]
    );
  }

  async addEnquiry({ FullName, Address, PCM, Total, PhoneNumber, email, course }) {
    await this.query(
      'INSERT INTO enquiries (full_name, address, pcm_percent, total_percent, phone_number, email, course) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [FullName.trim(), (Address || '').trim(), (PCM || '').trim(), (Total || '').trim(), PhoneNumber.trim(), (email || '').trim(), course.trim()]
    );
  }

  async getEnquiries() {
    return this.query('SELECT * FROM enquiries ORDER BY id DESC');
  }

  async getAllFaculties() {
    return this.query('SELECT emp_id AS empId, name, department, designation, email, phone FROM faculties ORDER BY emp_id ASC');
  }

  async exportAll() {
    const [faculties, students, notices, enquiries] = await Promise.all([
      this.getAllFaculties(),
      this.getStudents({}),
      this.getNotices(),
      this.getEnquiries()
    ]);
    return { exportedAt: new Date().toISOString(), dialect: this.dialect, faculties, students, notices, enquiries };
  }

  async resetAll() {
    await this.query('DELETE FROM student_subjects');
    await this.query('DELETE FROM students');
    await this.query('DELETE FROM faculties');
    await this.query('DELETE FROM admins');
    await this.query('DELETE FROM notices');
    await this.seedIfEmpty();
  }
}

module.exports = { SqlRepository };
