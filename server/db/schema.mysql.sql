-- RKGITM ERP Cloud MySQL Schema (Aiven / PlanetScale / Railway)

CREATE TABLE IF NOT EXISTS faculties (
  emp_id VARCHAR(64) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  department VARCHAR(80) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  phone VARCHAR(30) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
  admin_id VARCHAR(64) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  role_title VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  roll_no VARCHAR(32) PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  father_name VARCHAR(150) DEFAULT '',
  branch VARCHAR(40) NOT NULL,
  year VARCHAR(32) NOT NULL,
  section VARCHAR(10) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  phone VARCHAR(30) DEFAULT '',
  fee_paid INT DEFAULT 0,
  fee_total INT DEFAULT 88631,
  fee_ref VARCHAR(120) DEFAULT 'Pending Verification',
  hostel_type VARCHAR(120) DEFAULT 'Day Scholar',
  book_bank_issued INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_students_filter (year, branch, section)
);

CREATE TABLE IF NOT EXISTS student_subjects (
  roll_no VARCHAR(32) NOT NULL,
  subject_code VARCHAR(32) NOT NULL,
  attended INT DEFAULT 0,
  total INT DEFAULT 0,
  sessional1 INT DEFAULT 0,
  sessional2 INT DEFAULT 0,
  put INT DEFAULT 0,
  ta INT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (roll_no, subject_code),
  CONSTRAINT fk_student_subject FOREIGN KEY (roll_no) REFERENCES students(roll_no) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  audience VARCHAR(120) DEFAULT 'All Students',
  notice_date VARCHAR(20) NOT NULL,
  posted_by VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  address TEXT,
  pcm_percent VARCHAR(30) DEFAULT '',
  total_percent VARCHAR(30) DEFAULT '',
  phone_number VARCHAR(30) NOT NULL,
  email VARCHAR(160) DEFAULT '',
  course VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subjects (
  branch VARCHAR(40) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(160) NOT NULL,
  year VARCHAR(32) DEFAULT 'ALL',
  max_sessional INT DEFAULT 30,
  max_put INT DEFAULT 70,
  added_by VARCHAR(150) DEFAULT 'Faculty',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (branch, code)
);
