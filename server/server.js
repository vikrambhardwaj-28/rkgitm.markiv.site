const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { createDatabaseRepository } = require('./db');

const app = express();
const db = createDatabaseRepository();
const PORT = Number(process.env.PORT || 3000);
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'rkgitm-college-code-333-secret';
const WEB_ROOT = path.join(__dirname, '..');
const DEFAULT_CANONICAL_ORIGIN = 'https://rkgitm.markiv.site';

app.set('trust proxy', true);
app.use(cors());
app.use(express.json());

function getPublicOrigin(req) {
  if (process.env.SITE_URL) {
    return String(process.env.SITE_URL).replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = forwardedProto ? String(forwardedProto).split(',')[0].trim() : (req.protocol || 'http');
  const host = req.get('host');
  if (!host) return DEFAULT_CANONICAL_ORIGIN;
  return `${proto}://${host}`;
}

app.get('/robots.txt', (req, res) => {
  const origin = getPublicOrigin(req);
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: Googlebot-Image\nAllow: /\nAllow: /favicon.ico\nAllow: /assets/images/\n\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const origin = getPublicOrigin(req);
  const xmlPath = path.join(WEB_ROOT, 'sitemap.xml');
  if (!fs.existsSync(xmlPath)) return res.status(404).end();
  const xml = fs.readFileSync(xmlPath, 'utf8').replaceAll(DEFAULT_CANONICAL_ORIGIN, origin);
  res.type('application/xml').send(xml);
});

const CLEAN_PAGE_MAP = {
  '/': 'index.html',
  '/about-rkgitm': 'about-rkgitm.html',
  '/b-tech': 'b-tech.html',
  '/contact': 'contact.html',
  '/courses': 'courses.html',
  '/erp': 'erp.html',
  '/faculty': 'faculty.html',
  '/fee-structure': 'fee-structure.html'
};

app.get(['/index.html', '/about-rkgitm.html', '/b-tech.html', '/contact.html', '/courses.html', '/erp.html', '/faculty.html', '/fee-structure.html'], (req, res) => {
  const qsIndex = req.url.indexOf('?');
  const qs = qsIndex >= 0 ? req.url.slice(qsIndex) : '';
  const target = req.path === '/index.html' ? '/' : req.path.replace(/\.html$/, '');
  res.redirect(301, target + qs);
});

app.get(Object.keys(CLEAN_PAGE_MAP), (req, res, next) => {
  const fileName = CLEAN_PAGE_MAP[req.path];
  const fullPath = path.join(WEB_ROOT, fileName);
  if (!fs.existsSync(fullPath)) return next();
  const origin = getPublicOrigin(req);
  let html = fs.readFileSync(fullPath, 'utf8').replaceAll(DEFAULT_CANONICAL_ORIGIN, origin);
  const gscCode = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  if (gscCode && html.indexOf('google-site-verification') === -1) {
    const safeCode = gscCode.replace(/"/g, '');
    html = html.replace('</head>', `  <meta name="google-site-verification" content="${safeCode}" />\n</head>`);
  }
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.type('text/html').send(html);
});

app.use(express.static(WEB_ROOT, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css') || filePath.endsWith('.js') || filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    }
  }
}));

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || token.indexOf('.') === -1) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch (e) {
    return null;
  }
}

function requireAuth(roles) {
  return (req, res, next) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ ok: false, error: 'Authentication required. Please sign in.' });
    }
    if (roles && roles.indexOf(decoded.role) === -1) {
      return res.status(403).json({ ok: false, error: 'Access denied for role: ' + decoded.role });
    }
    req.user = decoded;
    next();
  };
}

let dbReady = false;
let dbError = null;
let initPromise = null;

async function ensureDbReady() {
  if (dbReady) return true;
  if (!initPromise) {
    initPromise = db.init()
      .then(() => {
        dbReady = true;
        dbError = null;
        console.log(`Database connected successfully [DB Dialect: ${db.dialect}]`);
        return true;
      })
      .catch((err) => {
        dbReady = false;
        dbError = err.message;
        initPromise = null;
        console.error(`Database connection error [${db.dialect}]:`, err.message);
        return false;
      });
  }
  return initPromise;
}

app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  const ok = await ensureDbReady();
  if (!ok) {
    return res.status(503).json({
      ok: false,
      dialect: db.dialect,
      error: 'Database connecting/unavailable: ' + (dbError || 'Check MongoDB Atlas Network Access (0.0.0.0/0) and MONGODB_URI.')
    });
  }
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    const ok = await ensureDbReady();
    if (!ok) {
      return res.status(200).json({
        ok: false,
        dialect: db.dialect,
        cloudConnected: false,
        error: dbError || 'Database not connected yet. Allow 0.0.0.0/0 in MongoDB Atlas Network Access.'
      });
    }
    await db.healthCheck();
    res.json({
      ok: true,
      dialect: db.dialect,
      cloudConnected: ['mongodb', 'postgres', 'mysql'].includes(db.dialect)
    });
  } catch (err) {
    res.status(200).json({ ok: false, dialect: db.dialect, cloudConnected: false, error: err.message });
  }
});

app.post('/api/auth/register-faculty', async (req, res) => {
  try {
    const p = req.body || {};
    if (!p.empId || !p.password || !p.name) {
      return res.status(400).json({ ok: false, error: 'Employee ID, Full Name, and Password are required.' });
    }
    const result = await db.registerFaculty(p);
    if (result.conflict) {
      return res.status(409).json({ ok: false, error: `Faculty Employee ID "${p.empId.trim().toUpperCase()}" already exists.` });
    }
    res.json({ ok: true, token: signToken({ role: 'faculty', id: result.user.empId }), user: result.user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/register-student', async (req, res) => {
  try {
    const p = req.body || {};
    if (!p.rollNo || !p.password || !p.name) {
      return res.status(400).json({ ok: false, error: 'AKTU Roll No., Full Name, and Password are required.' });
    }
    const result = await db.registerStudent(p);
    if (result.conflict) {
      return res.status(409).json({ ok: false, error: `Student Roll No. "${p.rollNo.trim()}" already exists. Please sign in.` });
    }
    res.json({ ok: true, token: signToken({ role: 'student', id: result.user.rollNo }), user: result.user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, id, password } = req.body || {};
    if (!role || !id || !password) {
      return res.status(400).json({ ok: false, error: 'Role, ID, and Password are required.' });
    }
    const result = await db.login(role, id, password);
    if (result && result.unclaimed) {
      return res.status(403).json({
        ok: false,
        error: 'Your Roll No. exists in faculty records, but no password is set yet. Please click "Create New Student ID" to claim your account.'
      });
    }
    if (!result) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials. Please check your ID and Password.' });
    }
    res.json({ ok: true, token: signToken({ role, id: result.id }), user: result.user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/students', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const students = await db.getStudents(req.query);
    res.json({ ok: true, students });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/students/:rollNo', requireAuth(['student', 'faculty', 'admin']), async (req, res) => {
  try {
    const rollNo = req.params.rollNo;
    if (req.user.role === 'student' && req.user.id !== rollNo) {
      return res.status(403).json({ ok: false, error: 'Students can only view their own profile.' });
    }
    const student = await db.getStudentByRoll(rollNo);
    if (!student) return res.status(404).json({ ok: false, error: 'Student not found.' });
    res.json({ ok: true, student });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/students', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const p = req.body || {};
    if (!p.rollNo || !String(p.rollNo).trim()) {
      return res.status(400).json({ ok: false, error: 'AKTU Roll No. is required.' });
    }
    const result = await db.upsertStudent(p);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/subjects/metrics', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const updates = Array.isArray(req.body.updates) ? req.body.updates : [];
    const meta = req.body.meta || null;
    await db.updateSubjectMetrics(updates, meta);
    res.json({ ok: true, count: updates.length });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/attendance/daily', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const { subjectCode, attendanceByRoll, meta } = req.body || {};
    await db.markDailyAttendance(subjectCode, attendanceByRoll, meta);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/subjects', async (req, res) => {
  try {
    const subjects = await db.getSubjects({ branch: req.query.branch, year: req.query.year });
    res.json({ ok: true, subjects });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/subjects', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const p = req.body || {};
    const result = await db.addSubject({ ...p, addedBy: p.addedBy || req.user.id });
    if (result.error && !result.conflict) return res.status(400).json({ ok: false, error: result.error });
    if (result.conflict) return res.status(409).json({ ok: false, error: result.error });
    res.json({ ok: true, subject: result.subject });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/subjects/:branch/:code', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    await db.deleteSubject(req.params.branch, req.params.code);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/notices', async (req, res) => {
  try {
    res.json({ ok: true, notices: await db.getNotices() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/notices', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    const { title, audience, body, by } = req.body || {};
    if (!title || !body) return res.status(400).json({ ok: false, error: 'Title and body are required.' });
    await db.addNotice({ title, audience, body, by: by || req.user.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/enquiries', async (req, res) => {
  try {
    const { FullName, PhoneNumber, course } = req.body || {};
    if (!FullName || !PhoneNumber || !course) {
      return res.status(400).json({ ok: false, error: 'Full Name, Phone Number, and Course are required.' });
    }
    await db.addEnquiry(req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/enquiries', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    res.json({ ok: true, enquiries: await db.getEnquiries() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/faculties', requireAuth(['faculty', 'admin']), async (req, res) => {
  try {
    res.json({ ok: true, faculties: await db.getAllFaculties() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/admin/export', requireAuth(['admin']), async (req, res) => {
  try {
    res.json(await db.exportAll());
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/admin/reset', requireAuth(['admin']), async (req, res) => {
  try {
    await db.resetAll();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`RKGITM Website & ERP Server running at http://localhost:${PORT} [DB Dialect: ${db.dialect}]`);
  ensureDbReady();
});
