const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const { SUBJECTS_BY_BRANCH, createEmptySubjects, getSeedDataset } = require('./seed-data');

const SEM_MAP = {
  '1st Year': 'Sem I',
  '2nd Year': 'Sem III',
  '3rd Year': 'Sem V',
  '4th Year': 'Sem VII'
};

class MongoRepository {
  constructor(uri, dbName) {
    this.dialect = 'mongodb';
    this.uri = String(uri || '').trim().replace(/^["']|["']$/g, '');
    this.dbName = dbName || 'rkgitm_erp';
    this.client = null;
    this.db = null;
  }

  async init() {
    if (this.client) {
      try { await this.client.close(); } catch (_) {}
    }
    this.client = new MongoClient(this.uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      family: 4
    });
    await this.client.connect();
    // If URI specifies a database path, driver uses it by default unless dbName is overridden
    const parsedDb = this.client.options && this.client.options.dbName;
    this.db = this.client.db(parsedDb && parsedDb !== 'test' ? parsedDb : this.dbName);

    await Promise.all([
      this.col('faculties').createIndex({ empId: 1 }, { unique: true }),
      this.col('admins').createIndex({ adminId: 1 }, { unique: true }),
      this.col('students').createIndex({ rollNo: 1 }, { unique: true }),
      this.col('students').createIndex({ year: 1, branch: 1, section: 1 })
    ]);

    await this.seedIfEmpty();
  }

  col(name) {
    return this.db.collection(name);
  }

  async healthCheck() {
    await this.db.command({ ping: 1 });
    return true;
  }

  async seedIfEmpty() {
    const count = await this.col('faculties').countDocuments();
    if (count > 0) return;

    const seed = await getSeedDataset();
    await this.col('faculties').insertMany(seed.faculties.map((f) => ({ ...f, createdAt: new Date() })));
    await this.col('admins').insertMany(seed.admins.map((a) => ({ ...a, createdAt: new Date() })));
    await this.col('students').insertMany(seed.students.map((s) => ({ ...s, createdAt: new Date() })));
    await this.col('notices').insertMany(seed.notices.map((n, idx) => ({ ...n, seq: idx + 1, createdAt: new Date() })));
  }

  stripPassword(doc) {
    if (!doc) return null;
    const { _id, passwordHash, ...rest } = doc;
    return rest;
  }

  async registerFaculty(payload) {
    const cleanId = (payload.empId || '').trim().toUpperCase();
    const existing = await this.col('faculties').findOne({ empId: cleanId });
    if (existing) return { conflict: true };

    const passwordHash = await bcrypt.hash(payload.password, 8);
    const doc = {
      empId: cleanId,
      passwordHash,
      name: payload.name.trim(),
      department: payload.department || 'CSE',
      designation: payload.designation || 'Assistant Professor',
      email: (payload.email || '').trim(),
      phone: (payload.phone || '').trim(),
      createdAt: new Date()
    };
    await this.col('faculties').insertOne(doc);
    return { user: this.stripPassword(doc) };
  }

  async registerStudent(payload) {
    const cleanRoll = (payload.rollNo || '').trim();
    const existing = await this.col('students').findOne({ rollNo: cleanRoll });
    if (existing) return { conflict: true };

    const branch = payload.branch || 'CSE';
    const year = payload.year || '1st Year';
    const passwordHash = await bcrypt.hash(payload.password, 8);
    const doc = {
      rollNo: cleanRoll,
      passwordHash,
      name: payload.name.trim(),
      fatherName: (payload.fatherName || '').trim(),
      branch,
      year,
      section: payload.section || 'A',
      semester: SEM_MAP[year] || 'Sem I',
      email: (payload.email || '').trim(),
      phone: (payload.phone || '').trim(),
      feePaid: 0,
      feeTotal: year === '1st Year' ? 109131 : 88631,
      feeRef: 'Pending Verification',
      hostelType: payload.hostelType || 'Day Scholar',
      bookBankIssued: 0,
      subjects: createEmptySubjects(branch),
      createdAt: new Date()
    };
    await this.col('students').insertOne(doc);
    return { user: this.stripPassword(doc) };
  }

  async login(role, id, password) {
    const cleanId = (id || '').trim();
    if (role === 'student') {
      const doc = await this.col('students').findOne({ rollNo: cleanId });
      if (!doc || !(await bcrypt.compare(password, doc.passwordHash))) return null;
      return { id: doc.rollNo, user: this.stripPassword(doc) };
    }
    if (role === 'faculty') {
      const doc = await this.col('faculties').findOne({ empId: cleanId.toUpperCase() });
      if (!doc || !(await bcrypt.compare(password, doc.passwordHash))) return null;
      return { id: doc.empId, user: this.stripPassword(doc) };
    }
    if (role === 'admin') {
      const doc = await this.col('admins').findOne({ adminId: cleanId.toUpperCase() });
      if (!doc || !(await bcrypt.compare(password, doc.passwordHash))) return null;
      return { id: doc.adminId, user: this.stripPassword(doc) };
    }
    return null;
  }

  async getStudents({ year, branch, section, query }) {
    const filter = {};
    if (year && year !== 'ALL') filter.year = year;
    if (branch && branch !== 'ALL') filter.branch = branch;
    if (section && section !== 'ALL') filter.section = section;

    const docs = await this.col('students').find(filter).sort({ rollNo: 1 }).toArray();
    let list = docs.map((d) => this.stripPassword(d));
    if (query) {
      const q = String(query).toLowerCase();
      list = list.filter((s) => (s.rollNo + ' ' + s.name + ' ' + s.branch + ' ' + s.section).toLowerCase().includes(q));
    }
    return list;
  }

  async getStudentByRoll(rollNo) {
    const doc = await this.col('students').findOne({ rollNo });
    return this.stripPassword(doc);
  }

  async upsertStudent(p) {
    const roll = (p.rollNo || '').trim();
    const branch = p.branch || 'CSE';
    const year = p.year || '1st Year';
    const defaultFee = year === '1st Year' ? 109131 : 88631;
    const existing = await this.col('students').findOne({ rollNo: roll });

    if (!existing) {
      const passwordHash = await bcrypt.hash(p.password || 'password123', 8);
      const doc = {
        rollNo: roll,
        passwordHash,
        name: p.name.trim(),
        fatherName: (p.fatherName || '').trim(),
        branch,
        year,
        section: p.section || 'A',
        semester: SEM_MAP[year] || 'Sem I',
        email: (p.email || '').trim(),
        phone: (p.phone || '').trim(),
        feePaid: Number(p.feePaid || 0),
        feeTotal: Number(p.feeTotal || defaultFee),
        feeRef: (p.feeRef || 'Updated by Faculty').trim(),
        hostelType: p.hostelType || 'Day Scholar',
        bookBankIssued: Number(p.bookBankIssued || 0),
        subjects: createEmptySubjects(branch),
        createdAt: new Date()
      };
      await this.col('students').insertOne(doc);
      return { created: true, student: this.stripPassword(doc) };
    }

    const updatedSubjects = { ...(existing.subjects || {}) };
    (SUBJECTS_BY_BRANCH[branch] || SUBJECTS_BY_BRANCH.CSE).forEach((sub) => {
      if (!updatedSubjects[sub.code]) {
        updatedSubjects[sub.code] = { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
      }
    });

    const passwordHash = p.password ? await bcrypt.hash(p.password, 8) : existing.passwordHash;
    const patch = {
      passwordHash,
      name: p.name.trim(),
      fatherName: (p.fatherName !== undefined ? p.fatherName : existing.fatherName || '').trim(),
      branch,
      year,
      section: p.section || existing.section,
      semester: SEM_MAP[year] || existing.semester,
      email: (p.email !== undefined ? p.email : existing.email || '').trim(),
      phone: (p.phone !== undefined ? p.phone : existing.phone || '').trim(),
      feePaid: p.feePaid !== undefined ? Number(p.feePaid) : existing.feePaid,
      feeTotal: p.feeTotal !== undefined ? Number(p.feeTotal) : existing.feeTotal,
      feeRef: p.feeRef !== undefined ? p.feeRef : existing.feeRef,
      hostelType: p.hostelType || existing.hostelType,
      bookBankIssued: p.bookBankIssued !== undefined ? Number(p.bookBankIssued) : existing.bookBankIssued,
      subjects: updatedSubjects
    };

    await this.col('students').updateOne({ rollNo: roll }, { $set: patch });
    const fresh = await this.col('students').findOne({ rollNo: roll });
    return { created: false, student: this.stripPassword(fresh) };
  }

  async updateSubjectMetrics(updates) {
    for (const u of updates) {
      const doc = await this.col('students').findOne({ rollNo: u.rollNo });
      if (!doc) continue;
      const cur = (doc.subjects && doc.subjects[u.subjectCode]) || { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
      const attended = u.attended !== undefined ? Math.max(0, Number(u.attended)) : Number(cur.attended || 0);
      const total = u.total !== undefined ? Math.max(attended, Number(u.total)) : Math.max(attended, Number(cur.total || 0));
      const next = {
        attended,
        total,
        sessional1: u.sessional1 !== undefined ? Math.min(30, Math.max(0, Number(u.sessional1))) : Number(cur.sessional1 || 0),
        sessional2: u.sessional2 !== undefined ? Math.min(30, Math.max(0, Number(u.sessional2))) : Number(cur.sessional2 || 0),
        put: u.put !== undefined ? Math.min(70, Math.max(0, Number(u.put))) : Number(cur.put || 0),
        ta: u.ta !== undefined ? Math.min(20, Math.max(0, Number(u.ta))) : Number(cur.ta || 0)
      };
      await this.col('students').updateOne({ rollNo: u.rollNo }, { $set: { [`subjects.${u.subjectCode}`]: next } });
    }
  }

  async markDailyAttendance(subjectCode, attendanceByRoll) {
    for (const rollNo of Object.keys(attendanceByRoll || {})) {
      const doc = await this.col('students').findOne({ rollNo });
      if (!doc) continue;
      const cur = (doc.subjects && doc.subjects[subjectCode]) || { attended: 0, total: 0, sessional1: 0, sessional2: 0, put: 0, ta: 0 };
      const next = {
        ...cur,
        attended: Number(cur.attended || 0) + (attendanceByRoll[rollNo] ? 1 : 0),
        total: Number(cur.total || 0) + 1
      };
      await this.col('students').updateOne({ rollNo }, { $set: { [`subjects.${subjectCode}`]: next } });
    }
  }

  async getNotices() {
    const docs = await this.col('notices').find({}).sort({ createdAt: -1, _id: -1 }).toArray();
    return docs.map(({ _id, title, audience, date, by, body }) => ({ id: String(_id), title, audience, date, by, body }));
  }

  async addNotice({ title, audience, body, by }) {
    await this.col('notices').insertOne({
      title: title.trim(),
      audience: audience || 'All Students',
      date: new Date().toISOString().slice(0, 10),
      by,
      body: body.trim(),
      createdAt: new Date()
    });
  }

  async addEnquiry({ FullName, Address, PCM, Total, PhoneNumber, email, course }) {
    await this.col('enquiries').insertOne({
      full_name: FullName.trim(),
      address: (Address || '').trim(),
      pcm_percent: (PCM || '').trim(),
      total_percent: (Total || '').trim(),
      phone_number: PhoneNumber.trim(),
      email: (email || '').trim(),
      course: course.trim(),
      createdAt: new Date()
    });
  }

  async getEnquiries() {
    const docs = await this.col('enquiries').find({}).sort({ createdAt: -1, _id: -1 }).toArray();
    return docs.map(({ _id, ...rest }) => ({ id: String(_id), ...rest }));
  }

  async getAllFaculties() {
    const docs = await this.col('faculties').find({}).sort({ empId: 1 }).toArray();
    return docs.map((d) => this.stripPassword(d));
  }

  async exportAll() {
    const [faculties, students, notices, enquiries] = await Promise.all([
      this.getAllFaculties(),
      this.getStudents({}),
      this.getNotices(),
      this.getEnquiries()
    ]);
    return { exportedAt: new Date().toISOString(), dialect: 'mongodb', faculties, students, notices, enquiries };
  }

  async resetAll() {
    await Promise.all([
      this.col('students').deleteMany({}),
      this.col('faculties').deleteMany({}),
      this.col('admins').deleteMany({}),
      this.col('notices').deleteMany({})
    ]);
    await this.seedIfEmpty();
  }
}

module.exports = { MongoRepository };
