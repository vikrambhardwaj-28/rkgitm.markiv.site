-- RKGITM ERP Cloud PostgreSQL Schema (Neon / Aiven / Supabase)

CREATE TABLE IF NOT EXISTS faculties (
  emp_id VARCHAR(64) PRIMARY KEY,
  password_hash TEXT NOT NULL,
  name VARCHAR(150) NOT NULL,
  department VARCHAR(80) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  phone VARCHAR(30) DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  admin_id VARCHAR(64) PRIMARY KEY,
  password_hash TEXT NOT NULL,
  name VARCHAR(150) NOT NULL,
  role_title VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  roll_no VARCHAR(32) PRIMARY KEY,
  password_hash TEXT NOT NULL,
  name VARCHAR(150) NOT NULL,
  father_name VARCHAR(150) DEFAULT '',
  branch VARCHAR(40) NOT NULL,
  year VARCHAR(32) NOT NULL,
  section VARCHAR(10) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  phone VARCHAR(30) DEFAULT '',
  fee_paid INTEGER DEFAULT 0,
  fee_total INTEGER DEFAULT 88631,
  fee_ref VARCHAR(120) DEFAULT 'Pending Verification',
  hostel_type VARCHAR(120) DEFAULT 'Day Scholar',
  book_bank_issued INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_filter ON students (year, branch, section);

CREATE TABLE IF NOT EXISTS student_subjects (
  roll_no VARCHAR(32) NOT NULL REFERENCES students(roll_no) ON DELETE CASCADE,
  subject_code VARCHAR(32) NOT NULL,
  attended INTEGER DEFAULT 0,
  total INTEGER DEFAULT 0,
  sessional1 INTEGER DEFAULT 0,
  sessional2 INTEGER DEFAULT 0,
  put INTEGER DEFAULT 0,
  ta INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (roll_no, subject_code)
);

CREATE TABLE IF NOT EXISTS notices (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  audience VARCHAR(120) DEFAULT 'All Students',
  notice_date VARCHAR(20) NOT NULL,
  posted_by VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  address TEXT DEFAULT '',
  pcm_percent VARCHAR(30) DEFAULT '',
  total_percent VARCHAR(30) DEFAULT '',
  phone_number VARCHAR(30) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  course VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subjects (
  branch VARCHAR(40) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(160) NOT NULL,
  year VARCHAR(32) DEFAULT 'ALL',
  max_sessional INTEGER DEFAULT 30,
  max_put INTEGER DEFAULT 70,
  added_by VARCHAR(150) DEFAULT 'Faculty',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (branch, code)
);
