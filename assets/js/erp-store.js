/**
 * RKGITM ERP Data Store (Cloud PostgreSQL / MySQL API + Local Fallback)
 * ---------------------------------------------------------------------
 * Automatically uses the Node.js + Express REST API (/api/...) when served
 * via HTTP/HTTPS (connected to Cloud PostgreSQL, Cloud MySQL, or SQLite).
 * Falls back to localStorage only if opened directly via file://.
 */
(function () {
  var STORAGE_KEY = 'rkgitm_erp_db_v1';
  var TOKEN_KEY = 'rk_erp_auth_token';

  var SUBJECTS_BY_BRANCH = {
    'CSE': [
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
    'IT': [
      { code: 'BIT-501', name: 'Web Application Engineering', maxSessional: 30, maxPut: 70 },
      { code: 'BCS-501', name: 'Database Management System', maxSessional: 30, maxPut: 70 },
      { code: 'BCS-503', name: 'Design & Analysis of Algorithms', maxSessional: 30, maxPut: 70 },
      { code: 'BIT-502', name: 'Information Security & Cryptography', maxSessional: 30, maxPut: 70 },
      { code: 'BIT-053', name: 'Cloud & Distributed Systems', maxSessional: 30, maxPut: 70 }
    ],
    'ECE': [
      { code: 'BEC-501', name: 'Integrated Circuits', maxSessional: 30, maxPut: 70 },
      { code: 'BEC-502', name: 'Microprocessor & Microcontroller', maxSessional: 30, maxPut: 70 },
      { code: 'BEC-503', name: 'Digital Signal Processing', maxSessional: 30, maxPut: 70 },
      { code: 'BEC-054', name: 'VLSI Design', maxSessional: 30, maxPut: 70 },
      { code: 'BEC-055', name: 'IoT & Embedded Systems', maxSessional: 30, maxPut: 70 }
    ]
  };

  var apiAvailable = null; // null = unchecked, true/false
  var dbDialect = 'localStorage';
  var dbErrorMsg = '';
  var subjectsCache = [];

  function getDefaultSubjectsArray() {
    var list = [];
    Object.keys(SUBJECTS_BY_BRANCH).forEach(function (branch) {
      SUBJECTS_BY_BRANCH[branch].forEach(function (s) {
        list.push({
          branch: branch,
          code: s.code,
          name: s.name,
          year: 'ALL',
          maxSessional: s.maxSessional || 30,
          maxPut: s.maxPut || 70,
          addedBy: 'AKTU Curriculum'
        });
      });
    });
    return list;
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }

  async function checkBackend() {
    if (apiAvailable !== null) return apiAvailable;
    if (window.location.protocol === 'file:') {
      apiAvailable = false;
      dbDialect = 'localStorage';
      return false;
    }
    try {
      var res = await fetch('/api/health');
      if (res.ok) {
        var data = await res.json();
        if (data && data.dialect) {
          apiAvailable = true;
          dbDialect = data.ok ? data.dialect : (data.dialect + '-pending');
          dbErrorMsg = data.ok ? '' : (data.error || 'Database connecting...');
          return true;
        }
      }
    } catch (e) {}
    apiAvailable = false;
    dbDialect = 'localStorage';
    return false;
  }

  async function apiFetch(url, options) {
    options = options || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    var tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    var res = await fetch(url, Object.assign({}, options, { headers: headers }));
    var data = await res.json();
    if (!res.ok && data && !data.error) {
      data.error = 'Request failed with status ' + res.status;
    }
    return data;
  }

  function getDefaultLocalDB() {
    return {
      faculties: [],
      admins: [
        { adminId: 'ADM-RKGITM-333', password: 'rkgitm@333', name: 'RKGITM Administration & Exam Cell', roleTitle: 'Institute Administration' }
      ],
      students: [],
      notices: [],
      enquiries: [],
      subjects: getDefaultSubjectsArray()
    };
  }

  function loadLocalDB() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seed = getDefaultLocalDB();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      return getDefaultLocalDB();
    }
  }

  function saveLocalDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  window.ErpStore = {
    SUBJECTS_BY_BRANCH: SUBJECTS_BY_BRANCH,

    getSubjects: function (branch, year, extraSubjectsMap) {
      var b = branch || 'CSE';
      var pool = subjectsCache.length ? subjectsCache : getDefaultSubjectsArray();
      var matched = [];
      var seen = {};
      pool.forEach(function (s) {
        var branchOk = (b === 'ALL') || (s.branch === b);
        var yearOk = !year || year === 'ALL' || !s.year || s.year === 'ALL' || s.year === year;
        if (branchOk && yearOk && !seen[s.code]) {
          seen[s.code] = true;
          matched.push(s);
        }
      });
      if (extraSubjectsMap && typeof extraSubjectsMap === 'object') {
        Object.keys(extraSubjectsMap).forEach(function (code) {
          if (!seen[code]) {
            var fromPool = pool.find(function (p) { return p.code === code; });
            seen[code] = true;
            matched.push(fromPool || {
              branch: b,
              code: code,
              name: code + ' (Added Subject)',
              year: 'ALL',
              maxSessional: 30,
              maxPut: 70,
              addedBy: 'Faculty'
            });
          }
        });
      }
      if (!matched.length) {
        return SUBJECTS_BY_BRANCH[b] || SUBJECTS_BY_BRANCH.CSE;
      }
      return matched;
    },

    getAllSubjects: function () {
      var pool = subjectsCache.length ? subjectsCache : getDefaultSubjectsArray();
      return pool.slice();
    },

    fetchSubjects: async function () {
      if (await checkBackend()) {
        var res = await apiFetch('/api/subjects');
        if (res.ok && Array.isArray(res.subjects)) {
          subjectsCache = res.subjects;
          return res.subjects;
        }
      }
      var db = loadLocalDB();
      if (!Array.isArray(db.subjects) || !db.subjects.length) {
        db.subjects = getDefaultSubjectsArray();
        saveLocalDB(db);
      }
      subjectsCache = db.subjects;
      return db.subjects;
    },

    addSubject: async function (payload) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/subjects', { method: 'POST', body: JSON.stringify(payload) });
        if (res.ok) await this.fetchSubjects();
        return res;
      }
      var branch = String(payload.branch || '').trim();
      var code = String(payload.code || '').trim().toUpperCase();
      var name = String(payload.name || '').trim();
      var year = String(payload.year || 'ALL').trim() || 'ALL';
      var maxSessional = Number(payload.maxSessional);
      var maxPut = Number(payload.maxPut);
      if (!branch || !code || !name) return { ok: false, error: 'Branch, subject code, and subject name are required.' };
      var db = loadLocalDB();
      if (!Array.isArray(db.subjects)) db.subjects = getDefaultSubjectsArray();
      var dup = db.subjects.find(function (s) { return s.branch === branch && s.code === code; });
      if (dup) return { ok: false, error: 'Subject ' + code + ' already exists for ' + branch + '.' };
      var sub = {
        branch: branch,
        code: code,
        name: name,
        year: year,
        maxSessional: Number.isFinite(maxSessional) && maxSessional > 0 ? maxSessional : 30,
        maxPut: Number.isFinite(maxPut) && maxPut > 0 ? maxPut : 70,
        addedBy: payload.addedBy || 'Faculty'
      };
      db.subjects.push(sub);
      saveLocalDB(db);
      subjectsCache = db.subjects;
      return { ok: true, subject: sub };
    },

    deleteSubject: async function (branch, code) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/subjects/' + encodeURIComponent(branch) + '/' + encodeURIComponent(code), { method: 'DELETE' });
        if (res.ok) await this.fetchSubjects();
        return res;
      }
      var db = loadLocalDB();
      db.subjects = (db.subjects || []).filter(function (s) { return !(s.branch === branch && s.code === code); });
      saveLocalDB(db);
      subjectsCache = db.subjects;
      return { ok: true };
    },

    init: async function () {
      await checkBackend();
      await this.fetchSubjects();
      return { apiConnected: apiAvailable, dialect: dbDialect };
    },

    getStatusLabel: function () {
      if (dbDialect === 'mongodb') return 'Cloud MongoDB Connected';
      if (dbDialect === 'mongodb-pending') return 'MongoDB Pending (Allow 0.0.0.0/0 in Atlas)';
      if (dbDialect === 'postgres') return 'Cloud PostgreSQL Connected';
      if (dbDialect === 'mysql') return 'Cloud MySQL Connected';
      if (dbDialect === 'sqlite') return 'Node SQL DB (SQLite • MongoDB Ready)';
      return 'Browser Local Storage';
    },

    getLastError: function () {
      return dbErrorMsg;
    },

    clearAuth: function () {
      setToken('');
    },

    registerFaculty: async function (payload) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/auth/register-faculty', { method: 'POST', body: JSON.stringify(payload) });
        if (res.ok && res.token) setToken(res.token);
        return res;
      }
      var db = loadLocalDB();
      var empId = (payload.empId || '').trim().toUpperCase();
      if (!empId || !payload.password || !payload.name) return { ok: false, error: 'Employee ID, Full Name, and Password are required.' };
      if (db.faculties.some(function (f) { return f.empId.toUpperCase() === empId; })) return { ok: false, error: 'Employee ID already exists.' };
      var rec = Object.assign({}, payload, { empId: empId });
      db.faculties.push(rec);
      saveLocalDB(db);
      return { ok: true, user: rec };
    },

    registerStudent: async function (payload) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/auth/register-student', { method: 'POST', body: JSON.stringify(payload) });
        if (res.ok && res.token) setToken(res.token);
        return res;
      }
      var db = loadLocalDB();
      var roll = (payload.rollNo || '').trim();
      if (!roll || !payload.password || !payload.name) return { ok: false, error: 'AKTU Roll No., Name, and Password are required.' };
      var idx = db.students.findIndex(function (s) { return s.rollNo === roll; });
      if (idx !== -1 && db.students[idx].password) return { ok: false, error: 'Roll No. already exists.' };
      var existing = idx !== -1 ? db.students[idx] : {};
      var rec = Object.assign({ fatherName: '', branch: 'CSE', year: '1st Year', section: 'A', semester: 'Sem I', feePaid: 0, feeTotal: 109131, feeRef: 'Pending', hostelType: 'Day Scholar', bookBankIssued: 0, subjects: {} }, existing, payload, { rollNo: roll });
      if (idx === -1) db.students.push(rec); else db.students[idx] = rec;
      saveLocalDB(db);
      return { ok: true, user: rec };
    },

    login: async function (role, id, password) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ role: role, id: id, password: password }) });
        if (res.ok && res.token) setToken(res.token);
        return res;
      }
      var db = loadLocalDB();
      var cid = (id || '').trim();
      if (role === 'student') {
        var s = db.students.find(function (x) { return x.rollNo === cid && x.password === password; });
        return s ? { ok: true, user: s } : { ok: false, error: 'Invalid AKTU Roll No. or Password.' };
      }
      if (role === 'faculty') {
        var f = db.faculties.find(function (x) { return x.empId.toUpperCase() === cid.toUpperCase() && x.password === password; });
        return f ? { ok: true, user: f } : { ok: false, error: 'Invalid Faculty Employee ID or Password.' };
      }
      if (role === 'admin') {
        var a = db.admins.find(function (x) { return x.adminId.toUpperCase() === cid.toUpperCase() && x.password === password; });
        return a ? { ok: true, user: a } : { ok: false, error: 'Invalid Admin ID or Password.' };
      }
      return { ok: false, error: 'Unknown role.' };
    },

    getStudents: async function (filters) {
      filters = filters || {};
      if (await checkBackend()) {
        var qs = new URLSearchParams();
        if (filters.year) qs.set('year', filters.year);
        if (filters.branch) qs.set('branch', filters.branch);
        if (filters.section) qs.set('section', filters.section);
        if (filters.query) qs.set('query', filters.query);
        var res = await apiFetch('/api/students?' + qs.toString());
        return res.ok ? res.students : [];
      }
      return loadLocalDB().students;
    },

    getStudentByRoll: async function (rollNo) {
      if (await checkBackend()) {
        var res = await apiFetch('/api/students/' + encodeURIComponent(rollNo));
        return res.ok ? res.student : null;
      }
      return loadLocalDB().students.find(function (s) { return s.rollNo === rollNo; }) || null;
    },

    upsertStudent: async function (studentPayload) {
      if (await checkBackend()) {
        return await apiFetch('/api/students', { method: 'POST', body: JSON.stringify(studentPayload) });
      }
      var db = loadLocalDB();
      var idx = db.students.findIndex(function (s) { return s.rollNo === studentPayload.rollNo; });
      if (idx === -1) db.students.push(studentPayload);
      else db.students[idx] = Object.assign({}, db.students[idx], studentPayload);
      saveLocalDB(db);
      return { ok: true, created: idx === -1, student: studentPayload };
    },

    updateStudentSubjectMetrics: async function (updatesList, meta) {
      if (await checkBackend()) {
        return await apiFetch('/api/subjects/metrics', { method: 'POST', body: JSON.stringify({ updates: updatesList, meta: meta || null }) });
      }
      var db = loadLocalDB();
      updatesList.forEach(function (u) {
        var s = db.students.find(function (x) { return x.rollNo === u.rollNo; });
        if (!s) {
          s = { rollNo: u.rollNo, name: 'Student ' + u.rollNo, branch: (meta && meta.branch) || 'CSE', year: (meta && meta.year) || '1st Year', section: (meta && meta.section) || 'A', semester: 'Sem I', feePaid: 0, feeTotal: 88631, subjects: {} };
          db.students.push(s);
        }
        s.subjects = s.subjects || {};
        s.subjects[u.subjectCode] = Object.assign({}, s.subjects[u.subjectCode] || {}, u);
      });
      saveLocalDB(db);
      return { ok: true };
    },

    markDailyAttendance: async function (subjectCode, attendanceByRoll, meta) {
      if (await checkBackend()) {
        return await apiFetch('/api/attendance/daily', { method: 'POST', body: JSON.stringify({ subjectCode: subjectCode, attendanceByRoll: attendanceByRoll, meta: meta || null }) });
      }
      return { ok: true };
    },

    getNotices: async function () {
      if (await checkBackend()) {
        var res = await apiFetch('/api/notices');
        return res.ok ? res.notices : [];
      }
      return loadLocalDB().notices || [];
    },

    addNotice: async function (notice) {
      if (await checkBackend()) {
        return await apiFetch('/api/notices', { method: 'POST', body: JSON.stringify(notice) });
      }
      var db = loadLocalDB();
      db.notices.unshift(Object.assign({ date: new Date().toISOString().slice(0, 10) }, notice));
      saveLocalDB(db);
      return { ok: true };
    },

    getAllFaculties: async function () {
      if (await checkBackend()) {
        var res = await apiFetch('/api/faculties');
        return res.ok ? res.faculties : [];
      }
      return loadLocalDB().faculties || [];
    },

    getEnquiries: async function () {
      if (await checkBackend()) {
        var res = await apiFetch('/api/enquiries');
        return res.ok ? res.enquiries : [];
      }
      return loadLocalDB().enquiries || [];
    },

    exportJSON: async function () {
      if (await checkBackend()) {
        var res = await apiFetch('/api/admin/export');
        return JSON.stringify(res, null, 2);
      }
      return JSON.stringify(loadLocalDB(), null, 2);
    },

    resetDB: async function () {
      if (await checkBackend()) {
        return await apiFetch('/api/admin/reset', { method: 'POST' });
      }
      var seed = getDefaultLocalDB();
      saveLocalDB(seed);
      return { ok: true };
    }
  };
})();
