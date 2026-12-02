(function () {
  var root = document.getElementById('erpRoot');
  if (!root || !window.ErpStore) return;

  var SESSION_KEY = 'rk_erp_session_v1';
  var SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function renderSectionOptions(selected, includeAll) {
    var html = includeAll
      ? '<option value="ALL"' + (selected === 'ALL' ? ' selected' : '') + '>All Sections</option>'
      : '';
    return html + SECTIONS.map(function (sec) {
      return '<option value="' + sec + '"' + (selected === sec ? ' selected' : '') + '>Section ' + sec + '</option>';
    }).join('');
  }

  function loadSession() {
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(sess) {
    if (!sess) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  }

  var session = loadSession();
  var params = new URLSearchParams(window.location.search);
  var initialRole = params.get('role') || 'student';
  if (['student', 'faculty', 'admin'].indexOf(initialRole) === -1) initialRole = 'student';

  var ui = {
    role: session ? session.role : initialRole,
    authMode: 'login',
    authFeedback: null,
    tab: params.get('tab') || 'overview',
    filterYear: 'ALL',
    filterBranch: 'CSE',
    filterSection: 'ALL',
    filterSubject: 'BCS-501',
    filterQuery: '',
    dailyAtt: {},
    editingStudentRoll: null,
    feedbackMsg: null,
    dbLabel: 'Connecting...'
  };

  function setFeedback(type, text) {
    ui.feedbackMsg = { type: type, text: text };
  }

  function renderAuthScreen() {
    var canRegister = ui.role === 'faculty' || ui.role === 'student';
    if (!canRegister) ui.authMode = 'login';

    var idLabel = ui.role === 'student'
      ? 'AKTU Roll No.'
      : (ui.role === 'faculty' ? 'Faculty Employee ID' : 'Admin Username');
    var idPlaceholder = ui.role === 'student'
      ? 'Enter your AKTU Roll No.'
      : (ui.role === 'faculty' ? 'Enter your Faculty Employee ID' : 'Enter Admin ID');

    var authFormHtml = '';
    if (ui.authMode === 'login') {
      authFormHtml = `
        <form id="erpLoginForm" autocomplete="off">
          <div class="form-group" style="margin-bottom:14px;">
            <label>${idLabel}</label>
            <input type="text" id="loginId" value="" placeholder="${idPlaceholder}" required />
          </div>
          <div class="form-group" style="margin-bottom:18px;">
            <label>Password</label>
            <input type="password" id="loginPassword" value="" placeholder="Enter your password" required />
          </div>
          <div style="display:grid;gap:10px;">
            <button type="submit" class="btn-rk btn-rk-red" style="justify-content:center;">
              <i class="fa-solid fa-right-to-bracket"></i> SIGN IN TO ${ui.role.toUpperCase()} PORTAL
            </button>
          </div>
        </form>
      `;
    } else if (ui.role === 'faculty') {
      authFormHtml = `
        <form id="facultyRegisterForm">
          <div class="form-grid">
            <div class="form-group"><label>New Faculty Employee ID *</label><input type="text" name="empId" placeholder="e.g. FAC-CSE-012" required /></div>
            <div class="form-group"><label>Full Name *</label><input type="text" name="name" placeholder="e.g. Dr. Rashi Saxena" required /></div>
            <div class="form-group">
              <label>Department *</label>
              <select name="department" required>
                <option value="CSE">Computer Science &amp; Engg. (CSE)</option>
                <option value="CSE-AIML">CSE (AIML)</option>
                <option value="IT">Information Technology (IT)</option>
                <option value="ECE">Electronics &amp; Comm. (ECE)</option>
                <option value="Applied Science">Applied Science &amp; Humanities</option>
                <option value="EEE">Electrical &amp; Electronics (EEE)</option>
                <option value="ME">Mechanical Engg. (ME)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Designation *</label>
              <select name="designation" required>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Professor">Professor</option>
                <option value="HOD">Head of Department (HOD)</option>
              </select>
            </div>
            <div class="form-group"><label>Official Email</label><input type="email" name="email" placeholder="name@rkgitm.ac.in" /></div>
            <div class="form-group"><label>Mobile Number</label><input type="tel" name="phone" placeholder="10-digit mobile" /></div>
            <div class="form-group full"><label>Create Password *</label><input type="password" name="password" placeholder="Set faculty login password" required minlength="4" /></div>
            <div class="form-group full"><button type="submit" class="btn-rk btn-rk-red" style="justify-content:center;"><i class="fa-solid fa-user-plus"></i> CREATE FACULTY EMPLOYEE ID &amp; LOGIN</button></div>
          </div>
        </form>
      `;
    } else {
      authFormHtml = `
        <form id="studentRegisterForm">
          <div class="form-grid">
            <div class="form-group"><label>AKTU Roll No. *</label><input type="text" name="rollNo" placeholder="e.g. 2403330100099" required /></div>
            <div class="form-group"><label>Full Name *</label><input type="text" name="name" placeholder="Student Full Name" required /></div>
            <div class="form-group"><label>Branch *</label><select name="branch" required><option value="CSE">B.Tech CSE</option><option value="CSE-AIML">B.Tech CSE (AIML)</option><option value="IT">B.Tech IT</option><option value="ECE">B.Tech ECE</option></select></div>
            <div class="form-group"><label>Year *</label><select name="year" required><option value="1st Year">1st Year</option><option value="2nd Year">2nd Year</option><option value="3rd Year">3rd Year</option><option value="4th Year">4th Year</option></select></div>
            <div class="form-group"><label>Section *</label><select name="section" required>${renderSectionOptions('A', false)}</select></div>
            <div class="form-group"><label>Father's Name</label><input type="text" name="fatherName" placeholder="Father's Name" /></div>
            <div class="form-group"><label>Email</label><input type="email" name="email" placeholder="student@rkgitm.ac.in" /></div>
            <div class="form-group"><label>Mobile Number</label><input type="tel" name="phone" placeholder="10-digit mobile" /></div>
            <div class="form-group full"><label>Create Password *</label><input type="password" name="password" placeholder="Set student password" required minlength="4" /></div>
            <div class="form-group full"><button type="submit" class="btn-rk btn-rk-red" style="justify-content:center;"><i class="fa-solid fa-user-graduate"></i> CREATE STUDENT ACCOUNT &amp; LOGIN</button></div>
          </div>
        </form>
      `;
    }

    root.innerHTML = `
      <div class="erp-login-wrap">
        <div class="erp-login-aside">
          <div>
            <img src="assets/images/home/logo.png" alt="RKGITM" class="erp-aside-logo" />
            <span class="erp-badge erp-aside-badge">${ui.dbLabel}</span>
            <h2 class="erp-aside-title">Welcome to RKGITM ERP</h2>
            <p class="erp-aside-text">Complete Academic &amp; Examination ERP for RKGITM Ghaziabad (College Code: 333).</p>
            <ul class="erp-aside-list">
              <li><strong>Faculty Portal:</strong> Create Employee ID, add/edit student profiles, mark Roll-No./Section/Year-wise Attendance, and update Sessional &amp; PUT marks.</li>
              <li><strong>Student Portal:</strong> Register with AKTU Roll No. &amp; view strictly your own profile, attendance, marks, timetable, and fee ledger.</li>
              <li><strong>Cloud MongoDB Backend:</strong> Powered by Node.js + Express with native MongoDB / MongoDB Atlas support (plus SQLite/Postgres/MySQL fallback).</li>
            </ul>
          </div>
          <div class="erp-aside-help">Helpdesk: <a href="mailto:info@rkgitm.ac.in" style="color:#ffd43b;">info@rkgitm.ac.in</a> &bull; <a href="tel:+917309929051" style="color:#ffd43b;font-weight:700;">+91-7309929051</a></div>
        </div>

        <div class="erp-login-form-box">
          <h3 class="erp-auth-heading">${ui.authMode === 'login' ? 'Sign In to RKGITM ERP' : 'Create New ' + (ui.role === 'faculty' ? 'Faculty' : 'Student') + ' Account'}</h3>
          <p class="erp-auth-sub">Select your role below to sign in or create a new ERP ID &amp; password.</p>

          <div class="role-tabs">
            <button type="button" class="role-tab ${ui.role === 'student' ? 'active' : ''}" data-role="student">Student</button>
            <button type="button" class="role-tab ${ui.role === 'faculty' ? 'active' : ''}" data-role="faculty">Faculty</button>
            <button type="button" class="role-tab ${ui.role === 'admin' ? 'active' : ''}" data-role="admin">Admin</button>
          </div>

          ${canRegister ? `
            <div class="mode-switch">
              <button type="button" class="mode-btn ${ui.authMode === 'login' ? 'active' : ''}" data-mode="login">Existing Account Login</button>
              <button type="button" class="mode-btn ${ui.authMode === 'register' ? 'active' : ''}" data-mode="register">Create New ${ui.role === 'faculty' ? 'Employee ID' : 'Student ID'}</button>
            </div>
          ` : ''}

          ${ui.authFeedback ? `<div class="erp-alert ${ui.authFeedback.type}">${ui.authFeedback.text}</div>` : ''}
          ${authFormHtml}
        </div>
      </div>
    `;

    root.querySelectorAll('.role-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.role = btn.getAttribute('data-role');
        ui.authFeedback = null;
        renderAuthScreen();
      });
    });

    root.querySelectorAll('.mode-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.authMode = btn.getAttribute('data-mode');
        ui.authFeedback = null;
        renderAuthScreen();
      });
    });

    var loginForm = document.getElementById('erpLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var id = document.getElementById('loginId').value;
        var pw = document.getElementById('loginPassword').value;
        var res = await window.ErpStore.login(ui.role, id, pw);
        if (!res.ok) {
          ui.authFeedback = { type: 'error', text: res.error };
          renderAuthScreen();
          return;
        }
        await startSession(ui.role, res.user);
      });
    }

    var facRegForm = document.getElementById('facultyRegisterForm');
    if (facRegForm) {
      facRegForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(facRegForm);
        var res = await window.ErpStore.registerFaculty({
          empId: fd.get('empId'),
          name: fd.get('name'),
          department: fd.get('department'),
          designation: fd.get('designation'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          password: fd.get('password')
        });
        if (!res.ok) {
          ui.authFeedback = { type: 'error', text: res.error };
          renderAuthScreen();
          return;
        }
        setFeedback('success', 'Welcome ' + res.user.name + '! Your Faculty Employee ID (' + res.user.empId + ') has been saved to database.');
        await startSession('faculty', res.user);
      });
    }

    var stuRegForm = document.getElementById('studentRegisterForm');
    if (stuRegForm) {
      stuRegForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(stuRegForm);
        var res = await window.ErpStore.registerStudent({
          rollNo: fd.get('rollNo'),
          name: fd.get('name'),
          branch: fd.get('branch'),
          year: fd.get('year'),
          section: fd.get('section'),
          fatherName: fd.get('fatherName'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          password: fd.get('password')
        });
        if (!res.ok) {
          ui.authFeedback = { type: 'error', text: res.error };
          renderAuthScreen();
          return;
        }
        setFeedback('success', 'Student account created in database for Roll No. ' + res.user.rollNo + '!');
        await startSession('student', res.user);
      });
    }
  }

  async function startSession(role, user) {
    session = {
      role: role,
      id: role === 'student' ? user.rollNo : (role === 'faculty' ? user.empId : user.adminId),
      user: user
    };
    saveSession(session);
    ui.role = role;
    ui.tab = 'overview';
    ui.authFeedback = null;
    await renderDashboard();
  }

  async function renderStudentTab(stu) {
    var subjects = window.ErpStore.getSubjects(stu.branch, stu.year, stu.subjects);
    var subData = stu.subjects || {};
    var totalAttended = 0;
    var totalClasses = 0;
    subjects.forEach(function (s) {
      var m = subData[s.code] || { attended: 0, total: 0 };
      totalAttended += Number(m.attended || 0);
      totalClasses += Number(m.total || 0);
    });
    var overallPct = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;

    if (ui.tab === 'attendance') {
      var rows = subjects.map(function (s) {
        var m = subData[s.code] || { attended: 0, total: 0 };
        var pct = m.total > 0 ? Math.round((m.attended / m.total) * 100) : 0;
        var ok = pct >= 75;
        return `
          <tr>
            <td><strong>${s.code}</strong></td>
            <td>${s.name}</td>
            <td>${m.attended} / ${m.total}</td>
            <td><strong>${pct}%</strong><div class="progress-bar"><div class="progress-fill ${ok ? '' : 'warn'}" style="width:${pct}%"></div></div></td>
            <td><span class="status-pill ${ok ? 'ok' : 'warn'}">${ok ? 'AKTU Eligible' : (m.total === 0 ? 'Not Marked Yet' : 'Below 75%')}</span></td>
          </tr>
        `;
      }).join('');
      return `<div class="info-card"><h3>My Subject-wise Attendance &mdash; ${stu.name} (${stu.rollNo})</h3><p style="color:var(--rk-muted);font-size:13.8px;margin-top:0;">${stu.branch} &bull; ${stu.year} &bull; Section ${stu.section} &bull; Minimum 75% required by Dr. APJ AKTU.</p><div class="table-wrap"><table class="rk-table"><thead><tr><th>Code</th><th>Subject Name</th><th>Classes Attended</th><th>Percentage</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }

    if (ui.tab === 'marks') {
      var mRows = subjects.map(function (s) {
        var maxS = Number(s.maxSessional || 30);
        var maxP = Number(s.maxPut || 70);
        var m = subData[s.code] || { sessional1: 0, sessional2: 0, put: 0, ta: 0 };
        var avgSess = Math.round(((Number(m.sessional1 || 0) + Number(m.sessional2 || 0)) / 2) * 10) / 10;
        var totalScore = Number(m.put || 0) + Math.round(avgSess);
        return `<tr><td><strong>${s.code}</strong></td><td>${s.name}</td><td>${m.sessional1 || 0} / ${maxS}</td><td>${m.sessional2 || 0} / ${maxS}</td><td>${m.put || 0} / ${maxP}</td><td>${m.ta || 0} / 20</td><td><strong>${totalScore} / ${maxS + maxP}</strong></td></tr>`;
      }).join('');
      return `<div class="info-card"><h3>My Sessional &amp; PUT Marks &mdash; ${stu.rollNo}</h3><p style="color:var(--rk-muted);font-size:13.8px;margin-top:0;">Live marks updated by your department faculty for ${stu.branch} (${stu.year} - Section ${stu.section}).</p><div class="table-wrap"><table class="rk-table"><thead><tr><th>Code</th><th>Subject</th><th>Sessional 1</th><th>Sessional 2</th><th>PUT</th><th>TA (20)</th><th>PUT + Avg Sess.</th></tr></thead><tbody>${mRows}</tbody></table></div></div>`;
    }

    if (ui.tab === 'timetable') {
      var slot = function (idx) {
        return (subjects[idx % subjects.length] || { code: 'Elective' }).code;
      };
      return `
        <div class="info-card">
          <h3>My Class Timetable &mdash; B.Tech ${stu.branch} (${stu.year}, Section ${stu.section})</h3>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>Day</th><th>09:10 - 10:00</th><th>10:00 - 10:50</th><th>11:00 - 11:50</th><th>11:50 - 12:40</th><th>01:30 - 03:10 (Lab)</th></tr></thead>
            <tbody>
              <tr><td><strong>Monday</strong></td><td>${slot(0)}</td><td>${slot(2)}</td><td>${slot(1)}</td><td>${slot(4)}</td><td>${slot(0)} Lab</td></tr>
              <tr><td><strong>Tuesday</strong></td><td>${slot(2)}</td><td>${slot(3)}</td><td>${slot(0)}</td><td>PDP / Aptitude</td><td>${slot(1)} Lab</td></tr>
              <tr><td><strong>Wednesday</strong></td><td>${slot(1)}</td><td>${slot(4)}</td><td>${slot(2)}</td><td>${slot(0)}</td><td>${slot(2)} Lab</td></tr>
              <tr><td><strong>Thursday</strong></td><td>${slot(3)}</td><td>${slot(1)}</td><td>${slot(4)}</td><td>Mentoring</td><td>IEDC / Mini Project</td></tr>
              <tr><td><strong>Friday</strong></td><td>${slot(0)}</td><td>${slot(2)}</td><td>${slot(3)}</td><td>Placement Training</td><td>Technical Seminar</td></tr>
            </tbody>
          </table></div>
        </div>
      `;
    }

    if (ui.tab === 'fees') {
      var balance = Math.max(0, Number(stu.feeTotal || 0) - Number(stu.feePaid || 0));
      return `
        <div class="info-card">
          <h3>My Fee &amp; Hostel Ledger &mdash; ${stu.rollNo}</h3>
          <div class="table-wrap" style="margin-bottom:16px;"><table class="rk-table">
            <thead><tr><th>Particulars</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
            <tbody>
              <tr><td>Academic Fee (${stu.year}, 2026-27)</td><td>Rs. ${Number(stu.feeTotal || 0).toLocaleString('en-IN')}</td><td><span class="status-pill ${balance === 0 ? 'ok' : 'warn'}">${balance === 0 ? 'PAID' : 'DUE: Rs. ' + balance.toLocaleString('en-IN')}</span></td><td>${stu.feeRef || 'Pending'}</td></tr>
              <tr><td>Amount Paid</td><td>Rs. ${Number(stu.feePaid || 0).toLocaleString('en-IN')}</td><td><span class="status-pill info">Verified</span></td><td>PNB Ambedkar Marg</td></tr>
              <tr><td>Hostel Allotment</td><td>${stu.hostelType || 'Day Scholar'}</td><td><span class="status-pill ok">Active</span></td><td>10 Months + Rs. 2.5L Ins.</td></tr>
              <tr><td>Book Bank Issued</td><td>${stu.bookBankIssued || 0} Textbooks</td><td><span class="status-pill info">Issued</span></td><td>Central Library</td></tr>
            </tbody>
          </table></div>
          <p style="margin:0;font-size:13.8px;color:var(--rk-muted);"><strong>Bank Transfer:</strong> Punjab National Bank, Ambedkar Marg, Ghaziabad &bull; A/c: <code>3703002100315180</code> &bull; IFSC: <code>PUNB0370300</code> &bull; WhatsApp Receipt: <strong>9310089945</strong>.</p>
        </div>
      `;
    }

    if (ui.tab === 'notices') {
      var notices = await window.ErpStore.getNotices();
      return `
        <div class="info-card">
          <h3>Campus Notices &amp; Placement Cell</h3>
          <div style="display:grid;gap:12px;">
            ${notices.map(function (n) {
              return `<div style="border:1px solid var(--rk-border);border-left:4px solid var(--rk-red);border-radius:8px;padding:14px;"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><strong style="color:var(--rk-navy);">${n.title}</strong><span class="status-pill info">${n.date}</span></div><p style="margin:6px 0 4px;font-size:14px;">${n.body}</p><small style="color:var(--rk-muted);">By: ${n.by} &bull; Audience: ${n.audience}</small></div>`;
            }).join('')}
          </div>
        </div>
      `;
    }

    var feeBal = Math.max(0, Number(stu.feeTotal || 0) - Number(stu.feePaid || 0));
    return `
      <div class="erp-stats">
        <div class="erp-stat-card ${overallPct >= 75 ? 'green' : 'red'}"><div class="erp-stat-label">My Attendance</div><div class="erp-stat-num">${overallPct}%</div><small>${totalAttended}/${totalClasses} Classes Attended</small></div>
        <div class="erp-stat-card"><div class="erp-stat-label">Academic Class</div><div class="erp-stat-num">${stu.branch}</div><small>${stu.year} &bull; Section ${stu.section} (${stu.semester})</small></div>
        <div class="erp-stat-card ${feeBal === 0 ? 'green' : 'red'}"><div class="erp-stat-label">My Fee Status</div><div class="erp-stat-num">${feeBal === 0 ? 'Cleared' : 'Due'}</div><small>Paid Rs. ${Number(stu.feePaid || 0).toLocaleString('en-IN')} / ${Number(stu.feeTotal || 0).toLocaleString('en-IN')}</small></div>
        <div class="erp-stat-card gold"><div class="erp-stat-label">Book Bank</div><div class="erp-stat-num">${stu.bookBankIssued || 0} Books</div><small>${stu.hostelType || 'Day Scholar'}</small></div>
      </div>
      <div class="grid-2">
        <div class="info-card">
          <h3>My Profile Details</h3>
          <table style="width:100%;font-size:14px;">
            <tr><td style="padding:5px 0;color:var(--rk-muted);">AKTU Roll No.:</td><td><strong>${stu.rollNo}</strong></td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Student Name:</td><td><strong>${stu.name}</strong></td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Father's Name:</td><td>${stu.fatherName || 'Not Updated'}</td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Branch / Year / Sec:</td><td>${stu.branch} / ${stu.year} / Sec ${stu.section}</td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Email:</td><td>${stu.email || '-'}</td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Mobile:</td><td>${stu.phone || '-'}</td></tr>
          </table>
        </div>
        <div class="info-card">
          <h3>My Quick Subject Attendance</h3>
          ${subjects.map(function (s) {
            var m = subData[s.code] || { attended: 0, total: 0 };
            var p = m.total > 0 ? Math.round((m.attended / m.total) * 100) : 0;
            return '<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:13.2px;"><strong>' + s.code + ' - ' + s.name + '</strong><span>' + p + '% (' + m.attended + '/' + m.total + ')</span></div><div class="progress-bar"><div class="progress-fill ' + (p < 75 ? 'warn' : '') + '" style="width:' + p + '%"></div></div></div>';
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderFilterBar(includeSubject) {
    var branchForSub = ui.filterBranch === 'ALL' ? 'ALL' : ui.filterBranch;
    var yearForSub = ui.filterYear === 'ALL' ? 'ALL' : ui.filterYear;
    var subjects = window.ErpStore.getSubjects(branchForSub, yearForSub);
    if (!subjects.some(function (s) { return s.code === ui.filterSubject; })) ui.filterSubject = subjects[0].code;

    return `
      <div class="erp-filter-bar">
        <div class="form-group"><label>Year</label><select id="fltYear"><option value="ALL" ${ui.filterYear === 'ALL' ? 'selected' : ''}>All Years</option><option value="1st Year" ${ui.filterYear === '1st Year' ? 'selected' : ''}>1st Year</option><option value="2nd Year" ${ui.filterYear === '2nd Year' ? 'selected' : ''}>2nd Year</option><option value="3rd Year" ${ui.filterYear === '3rd Year' ? 'selected' : ''}>3rd Year</option><option value="4th Year" ${ui.filterYear === '4th Year' ? 'selected' : ''}>4th Year</option></select></div>
        <div class="form-group"><label>Branch</label><select id="fltBranch"><option value="ALL" ${ui.filterBranch === 'ALL' ? 'selected' : ''}>All Branches</option><option value="CSE" ${ui.filterBranch === 'CSE' ? 'selected' : ''}>B.Tech CSE</option><option value="CSE-AIML" ${ui.filterBranch === 'CSE-AIML' ? 'selected' : ''}>CSE (AIML)</option><option value="IT" ${ui.filterBranch === 'IT' ? 'selected' : ''}>IT</option><option value="ECE" ${ui.filterBranch === 'ECE' ? 'selected' : ''}>ECE</option></select></div>
        <div class="form-group"><label>Section</label><select id="fltSection">${renderSectionOptions(ui.filterSection, true)}</select></div>
        ${includeSubject ? `<div class="form-group"><label>Subject</label><select id="fltSubject">${subjects.map(function (s) { return '<option value="' + s.code + '" ' + (ui.filterSubject === s.code ? 'selected' : '') + '>' + s.code + ' - ' + s.name + '</option>'; }).join('')}</select></div>` : `<div class="form-group"><label>Database</label><input type="text" value="${ui.dbLabel}" disabled /></div>`}
        <div class="form-group"><label>Search Roll No. / Name</label><input type="search" id="fltQuery" value="${ui.filterQuery}" placeholder="Roll No. or Name..." /></div>
      </div>
    `;
  }

  async function renderFacultyTab(fac, cachedStudents) {
    var students = cachedStudents || await window.ErpStore.getStudents({
      year: ui.filterYear,
      branch: ui.filterBranch,
      section: ui.filterSection,
      query: ui.filterQuery
    });

    if (ui.tab === 'students') {
      var editRecord = null;
      if (ui.editingStudentRoll === 'NEW') {
        editRecord = {
          rollNo: '', name: '', fatherName: '', branch: ui.filterBranch === 'ALL' ? 'CSE' : ui.filterBranch,
          year: ui.filterYear === 'ALL' ? '1st Year' : ui.filterYear,
          section: ui.filterSection === 'ALL' ? 'A' : ui.filterSection,
          phone: '', email: '', feePaid: 0, feeTotal: 88631, feeRef: 'Pending Verification',
          hostelType: 'Day Scholar', bookBankIssued: 0, password: ''
        };
      } else if (ui.editingStudentRoll) {
        editRecord = await window.ErpStore.getStudentByRoll(ui.editingStudentRoll);
      }

      var editorHtml = editRecord ? `
        <div class="form-card" style="margin-bottom:20px;border-top-color:var(--rk-navy);">
          <div class="erp-toolbar">
            <h3 style="margin:0;">${ui.editingStudentRoll === 'NEW' ? 'Add New Student Record' : 'Update Student Details: ' + editRecord.name + ' (' + editRecord.rollNo + ')'}</h3>
            <button type="button" id="cancelStudentEdit" class="btn-rk btn-rk-outline erp-btn-sm">Cancel</button>
          </div>
          <form id="studentUpsertForm">
            <div class="form-grid">
              <div class="form-group"><label>AKTU Roll No. *</label><input type="text" name="rollNo" value="${editRecord.rollNo}" placeholder="Enter AKTU Roll No." ${ui.editingStudentRoll !== 'NEW' ? 'readonly' : ''} required /></div>
              <div class="form-group"><label>Student Full Name (Optional)</label><input type="text" name="name" value="${editRecord.name}" placeholder="Leave blank if adding by Roll No. only" /></div>
              <div class="form-group"><label>Father's Name</label><input type="text" name="fatherName" value="${editRecord.fatherName || ''}" /></div>
              <div class="form-group"><label>Branch *</label><select name="branch">${['CSE', 'CSE-AIML', 'IT', 'ECE'].map(function (b) { return '<option value="' + b + '" ' + (editRecord.branch === b ? 'selected' : '') + '>' + b + '</option>'; }).join('')}</select></div>
              <div class="form-group"><label>Year *</label><select name="year">${['1st Year', '2nd Year', '3rd Year', '4th Year'].map(function (y) { return '<option value="' + y + '" ' + (editRecord.year === y ? 'selected' : '') + '>' + y + '</option>'; }).join('')}</select></div>
              <div class="form-group"><label>Section *</label><select name="section">${renderSectionOptions(editRecord.section, false)}</select></div>
              <div class="form-group"><label>Phone</label><input type="text" name="phone" value="${editRecord.phone || ''}" /></div>
              <div class="form-group"><label>Email</label><input type="email" name="email" value="${editRecord.email || ''}" /></div>
              <div class="form-group"><label>Fee Paid (Rs.)</label><input type="number" name="feePaid" value="${editRecord.feePaid || 0}" /></div>
              <div class="form-group"><label>Total Fee (Rs.)</label><input type="number" name="feeTotal" value="${editRecord.feeTotal || 88631}" /></div>
              <div class="form-group"><label>Hostel / Day Scholar</label><input type="text" name="hostelType" value="${editRecord.hostelType || 'Day Scholar'}" /></div>
              <div class="form-group"><label>New Password (optional)</label><input type="text" name="password" value="" placeholder="Leave blank so student sets own password" /></div>
              <div class="form-group full"><button type="submit" class="btn-rk btn-rk-red" style="justify-content:center;"><i class="fa-solid fa-floppy-disk"></i> SAVE STUDENT DETAILS TO DATABASE</button></div>
            </div>
          </form>
        </div>
      ` : '';

      return `
        ${renderFilterBar(false)}
        <div class="info-card" style="margin-bottom:18px;border-left:4px solid var(--rk-red);">
          <form id="quickAddRollForm" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
            <div class="form-group" style="flex:1;min-width:190px;"><label>Quick Add Student by Roll No. Only *</label><input type="text" name="rollNo" placeholder="Enter AKTU Roll No." required /></div>
            <div class="form-group" style="flex:1;min-width:180px;"><label>Name (Optional)</label><input type="text" name="name" placeholder="Optional — student can fill later" /></div>
            <button type="submit" class="btn-rk btn-rk-navy erp-btn-sm" style="height:40px;"><i class="fa-solid fa-user-plus"></i> Add Roll No.</button>
          </form>
        </div>
        ${editorHtml}
        <div class="info-card">
          <div class="erp-toolbar">
            <h3 style="margin:0;">Student Directory (${students.length} Students)</h3>
            <button type="button" id="addNewStudentBtn" class="btn-rk btn-rk-red erp-btn-sm"><i class="fa-solid fa-plus"></i> Add Full Student Details</button>
          </div>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>AKTU Roll No.</th><th>Student Name</th><th>Year / Branch / Sec</th><th>Contact</th><th>Fee Paid</th><th>Action</th></tr></thead>
            <tbody>
              ${students.length ? students.map(function (s) {
                return `<tr><td><strong>${s.rollNo}</strong></td><td>${s.name}<br><small style="color:var(--rk-muted);">S/o ${s.fatherName || '-'}</small></td><td>${s.year} &bull; ${s.branch} &bull; Sec ${s.section}</td><td>${s.phone || '-'}<br><small style="color:var(--rk-muted);">${s.email || ''}</small></td><td>Rs. ${Number(s.feePaid || 0).toLocaleString('en-IN')} / ${Number(s.feeTotal || 0).toLocaleString('en-IN')}</td><td><button type="button" class="btn-rk btn-rk-navy erp-btn-sm" data-edit-stu="${s.rollNo}"><i class="fa-solid fa-pen-to-square"></i> Edit Details</button></td></tr>`;
              }).join('') : '<tr><td colspan="6" style="text-align:center;">No students yet. Add a student by Roll No. above or ask students to register.</td></tr>'}
            </tbody>
          </table></div>
        </div>
      `;
    }

    if (ui.tab === 'attendance') {
      students.forEach(function (s) { if (ui.dailyAtt[s.rollNo] === undefined) ui.dailyAtt[s.rollNo] = true; });
      return `
        ${renderFilterBar(true)}
        <div class="info-card" style="margin-bottom:18px;border-left:4px solid var(--rk-navy);">
          <h4 style="margin:0 0 10px;color:var(--rk-navy);">Quick Add / Update Attendance by Roll No. (${ui.filterSubject})</h4>
          <form id="quickAttByRollForm" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
            <div class="form-group" style="flex:1.2;min-width:180px;"><label>AKTU Roll No. *</label><input type="text" name="rollNo" placeholder="Enter Roll No. (existing or new)" required /></div>
            <div class="form-group" style="width:120px;"><label>Attended *</label><input type="number" min="0" name="attended" placeholder="e.g. 34" required /></div>
            <div class="form-group" style="width:120px;"><label>Total Classes *</label><input type="number" min="1" name="total" placeholder="e.g. 40" required /></div>
            <button type="submit" class="btn-rk btn-rk-red erp-btn-sm" style="height:40px;"><i class="fa-solid fa-floppy-disk"></i> Save by Roll No.</button>
          </form>
        </div>
        <div class="info-card">
          <div class="erp-toolbar">
            <div><h3 style="margin:0;">Attendance Manager &mdash; Subject: ${ui.filterSubject}</h3><small style="color:var(--rk-muted);">Toggle today's Present/Absent OR edit cumulative Attended / Total classes per Roll No.</small></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-rk btn-rk-outline erp-btn-sm" data-jump="subjects"><i class="fa-solid fa-book-medical"></i> + Add Subject</button>
              <button type="button" id="markAllPresentBtn" class="btn-rk btn-rk-outline erp-btn-sm">Mark All Present</button>
              <button type="button" id="submitDailyAttBtn" class="btn-rk btn-rk-navy erp-btn-sm"><i class="fa-solid fa-check-double"></i> Submit Today's Lecture (+1)</button>
              <button type="button" id="saveManualAttBtn" class="btn-rk btn-rk-red erp-btn-sm"><i class="fa-solid fa-floppy-disk"></i> Save Edited Counts</button>
            </div>
          </div>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>Roll No.</th><th>Student Name</th><th>Year / Sec</th><th>Today's Status</th><th>Attended</th><th>Total Classes</th><th>Live %</th></tr></thead>
            <tbody>
              ${students.length ? students.map(function (s) {
                var m = (s.subjects && s.subjects[ui.filterSubject]) || { attended: 0, total: 0 };
                var pct = m.total > 0 ? Math.round((m.attended / m.total) * 100) : 0;
                var isPres = ui.dailyAtt[s.rollNo] !== false;
                return `<tr><td><strong>${s.rollNo}</strong></td><td>${s.name}</td><td>${s.year} (${s.branch}-${s.section})</td><td><button type="button" class="btn-rk erp-btn-sm ${isPres ? 'btn-rk-navy' : 'btn-rk-red'}" data-att-toggle="${s.rollNo}">${isPres ? 'PRESENT' : 'ABSENT'}</button></td><td><input type="number" min="0" class="erp-cell-input" data-att-attended="${s.rollNo}" value="${m.attended || 0}" /></td><td><input type="number" min="0" class="erp-cell-input" data-att-total="${s.rollNo}" value="${m.total || 0}" /></td><td><span class="status-pill ${pct >= 75 ? 'ok' : 'warn'}">${pct}%</span></td></tr>`;
              }).join('') : '<tr><td colspan="7" style="text-align:center;">No students in this filter yet. Use "Quick Add / Update Attendance by Roll No." above to enter directly!</td></tr>'}
            </tbody>
          </table></div>
        </div>
      `;
    }

    if (ui.tab === 'marks') {
      var filterHtmlMarks = renderFilterBar(true);
      var activeSubObj = window.ErpStore.getAllSubjects().find(function (s) { return s.code === ui.filterSubject; }) || { maxSessional: 30, maxPut: 70 };
      var maxSess = Number(activeSubObj.maxSessional || 30);
      var maxPut = Number(activeSubObj.maxPut || 70);
      return `
        ${filterHtmlMarks}
        <div class="info-card" style="margin-bottom:18px;border-left:4px solid var(--rk-navy);">
          <h4 style="margin:0 0 10px;color:var(--rk-navy);">Quick Add / Update Marks by Roll No. (${ui.filterSubject})</h4>
          <form id="quickMarksByRollForm" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
            <div class="form-group" style="flex:1.2;min-width:175px;"><label>AKTU Roll No. *</label><input type="text" name="rollNo" placeholder="Enter Roll No. (existing or new)" required /></div>
            <div class="form-group" style="width:105px;"><label>Sess 1 (${maxSess})</label><input type="number" min="0" max="${maxSess}" name="sessional1" value="0" /></div>
            <div class="form-group" style="width:105px;"><label>Sess 2 (${maxSess})</label><input type="number" min="0" max="${maxSess}" name="sessional2" value="0" /></div>
            <div class="form-group" style="width:105px;"><label>PUT (${maxPut})</label><input type="number" min="0" max="${maxPut}" name="put" value="0" /></div>
            <div class="form-group" style="width:95px;"><label>TA (20)</label><input type="number" min="0" max="20" name="ta" value="0" /></div>
            <button type="submit" class="btn-rk btn-rk-red erp-btn-sm" style="height:40px;"><i class="fa-solid fa-floppy-disk"></i> Save Marks by Roll No.</button>
          </form>
        </div>
        <div class="info-card">
          <div class="erp-toolbar">
            <div><h3 style="margin:0;">Sessional &amp; PUT Marks Manager &mdash; Subject: ${ui.filterSubject}</h3><small style="color:var(--rk-muted);">Enter or update Roll-No.-wise Sessional 1 (Max ${maxSess}), Sessional 2 (Max ${maxSess}), PUT (Max ${maxPut}), and TA (Max 20).</small></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-rk btn-rk-outline erp-btn-sm" data-jump="subjects"><i class="fa-solid fa-book-medical"></i> + Add Subject</button>
              <button type="button" id="saveAllMarksBtn" class="btn-rk btn-rk-red erp-btn-sm"><i class="fa-solid fa-floppy-disk"></i> Save All Marks</button>
            </div>
          </div>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>Roll No.</th><th>Student Name</th><th>Year / Sec</th><th>Sessional 1 (${maxSess})</th><th>Sessional 2 (${maxSess})</th><th>PUT Marks (${maxPut})</th><th>TA (20)</th></tr></thead>
            <tbody>
              ${students.length ? students.map(function (s) {
                var m = (s.subjects && s.subjects[ui.filterSubject]) || { sessional1: 0, sessional2: 0, put: 0, ta: 0 };
                return `<tr><td><strong>${s.rollNo}</strong></td><td>${s.name}</td><td>${s.year} (${s.branch}-${s.section})</td><td><input type="number" min="0" max="${maxSess}" class="erp-cell-input" data-mk-s1="${s.rollNo}" value="${m.sessional1 || 0}" /></td><td><input type="number" min="0" max="${maxSess}" class="erp-cell-input" data-mk-s2="${s.rollNo}" value="${m.sessional2 || 0}" /></td><td><input type="number" min="0" max="${maxPut}" class="erp-cell-input" data-mk-put="${s.rollNo}" value="${m.put || 0}" /></td><td><input type="number" min="0" max="20" class="erp-cell-input" data-mk-ta="${s.rollNo}" value="${m.ta || 0}" /></td></tr>`;
              }).join('') : '<tr><td colspan="7" style="text-align:center;">No students in this filter yet. Use "Quick Add / Update Marks by Roll No." above to enter directly!</td></tr>'}
            </tbody>
          </table></div>
        </div>
      `;
    }

    if (ui.tab === 'subjects') {
      await window.ErpStore.fetchSubjects();
      var allSubs = window.ErpStore.getAllSubjects();
      var visibleSubs = allSubs.filter(function (s) {
        var bOk = ui.filterBranch === 'ALL' || s.branch === ui.filterBranch;
        var yOk = ui.filterYear === 'ALL' || s.year === 'ALL' || s.year === ui.filterYear;
        return bOk && yOk;
      });
      var defaultBranch = ui.filterBranch !== 'ALL' ? ui.filterBranch : (['CSE', 'CSE-AIML', 'IT', 'ECE'].indexOf(fac.department) >= 0 ? fac.department : 'CSE');
      var defaultYear = ui.filterYear !== 'ALL' ? ui.filterYear : 'ALL';
      return `
        ${renderFilterBar(false)}
        <div class="form-card" style="margin-bottom:20px;border-top-color:var(--rk-navy);">
          <h3 style="margin:0 0 6px;">Add New Subject for Attendance &amp; Marks</h3>
          <p style="margin:0 0 14px;color:var(--rk-muted);font-size:13.5px;">Subjects added here immediately appear in Faculty Attendance, Faculty Sessional/PUT Marks, and eligible Student Portals.</p>
          <form id="addSubjectForm">
            <div class="form-grid">
              <div class="form-group">
                <label>Branch *</label>
                <select name="branch" required>
                  ${['CSE', 'CSE-AIML', 'IT', 'ECE'].map(function (b) { return '<option value="' + b + '" ' + (defaultBranch === b ? 'selected' : '') + '>' + b + '</option>'; }).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Applicable Year *</label>
                <select name="year">
                  <option value="ALL" ${defaultYear === 'ALL' ? 'selected' : ''}>All Years (Common)</option>
                  ${['1st Year', '2nd Year', '3rd Year', '4th Year'].map(function (y) { return '<option value="' + y + '" ' + (defaultYear === y ? 'selected' : '') + '>' + y + '</option>'; }).join('')}
                </select>
              </div>
              <div class="form-group"><label>Subject Code *</label><input type="text" name="code" placeholder="e.g. BCS-601" required /></div>
              <div class="form-group"><label>Subject Name *</label><input type="text" name="name" placeholder="e.g. Compiler Design" required /></div>
              <div class="form-group"><label>Max Sessional Marks</label><input type="number" min="1" max="100" name="maxSessional" value="30" required /></div>
              <div class="form-group"><label>Max PUT Marks</label><input type="number" min="1" max="200" name="maxPut" value="70" required /></div>
              <div class="form-group full"><button type="submit" class="btn-rk btn-rk-red" style="justify-content:center;"><i class="fa-solid fa-book-medical"></i> ADD SUBJECT TO ERP</button></div>
            </div>
          </form>
        </div>
        <div class="info-card">
          <div class="erp-toolbar">
            <div><h3 style="margin:0;">Configured Subjects (${visibleSubs.length})</h3><small style="color:var(--rk-muted);">Click Attendance or Marks on any subject to jump straight into entering student records.</small></div>
          </div>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>Code</th><th>Subject Name</th><th>Branch</th><th>Year</th><th>Max (Sess / PUT)</th><th>Added By</th><th>Actions</th></tr></thead>
            <tbody>
              ${visibleSubs.length ? visibleSubs.map(function (s) {
                return `<tr>
                  <td><strong>${s.code}</strong></td>
                  <td>${s.name}</td>
                  <td>${s.branch}</td>
                  <td>${s.year === 'ALL' ? 'All Years' : s.year}</td>
                  <td>${s.maxSessional || 30} / ${s.maxPut || 70}</td>
                  <td><small style="color:var(--rk-muted);">${s.addedBy || 'Faculty'}</small></td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn-rk btn-rk-navy erp-btn-sm" data-sub-att-branch="${s.branch}" data-sub-att-code="${s.code}">Attendance &rarr;</button>
                      <button type="button" class="btn-rk btn-rk-outline erp-btn-sm" data-sub-mk-branch="${s.branch}" data-sub-mk-code="${s.code}">Marks &rarr;</button>
                      <button type="button" class="btn-rk btn-rk-red erp-btn-sm" data-del-sub-branch="${s.branch}" data-del-sub-code="${s.code}" title="Remove subject"><i class="fa-solid fa-trash"></i></button>
                    </div>
                  </td>
                </tr>`;
              }).join('') : '<tr><td colspan="7" style="text-align:center;">No subjects match this filter. Use the form above to add a subject.</td></tr>'}
            </tbody>
          </table></div>
        </div>
      `;
    }

    if (ui.tab === 'notices') {
      var notices = await window.ErpStore.getNotices();
      return `
        <div class="grid-2">
          <div class="form-card" style="border-top-color:var(--rk-navy);">
            <h3 style="margin:0 0 12px;">Publish New Campus Notice</h3>
            <form id="publishNoticeForm">
              <div class="form-group" style="margin-bottom:12px;"><label>Notice Title *</label><input type="text" name="title" placeholder="e.g. CSE 3rd Year Sessional-2 Schedule" required /></div>
              <div class="form-group" style="margin-bottom:12px;"><label>Target Audience</label><input type="text" name="audience" value="B.Tech ${fac.department} Students" /></div>
              <div class="form-group" style="margin-bottom:14px;"><label>Notice Details *</label><textarea name="body" rows="3" placeholder="Write announcement..." required></textarea></div>
              <button type="submit" class="btn-rk btn-rk-red">Publish Notice</button>
            </form>
          </div>
          <div class="info-card">
            <h3>Published Notices (${notices.length})</h3>
            <div style="display:grid;gap:10px;">
              ${notices.map(function (n) { return '<div style="border-bottom:1px solid var(--rk-border);padding-bottom:8px;"><strong>' + n.title + '</strong><br><small style="color:var(--rk-muted);">' + n.date + ' &bull; ' + n.by + '</small><p style="margin:4px 0 0;font-size:13.5px;">' + n.body + '</p></div>'; }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (ui.tab === 'enquiries') {
      var enquiries = await window.ErpStore.getEnquiries();
      return `
        <div class="info-card">
          <h3>Admission Enquiries (${enquiries.length})</h3>
          <div class="table-wrap"><table class="rk-table">
            <thead><tr><th>Name</th><th>Course</th><th>Phone</th><th>Email</th><th>PCM / Total %</th><th>Address</th></tr></thead>
            <tbody>
              ${enquiries.length ? enquiries.map(function (e) {
                return `<tr><td><strong>${e.full_name || e.FullName}</strong></td><td>${e.course}</td><td>${e.phone_number || e.PhoneNumber}</td><td>${e.email || '-'}</td><td>${e.pcm_percent || '-'} / ${e.total_percent || '-'}</td><td>${e.address || '-'}</td></tr>`;
              }).join('') : '<tr><td colspan="6" style="text-align:center;">No admission enquiries submitted yet.</td></tr>'}
            </tbody>
          </table></div>
        </div>
      `;
    }

    var allStu = await window.ErpStore.getStudents({});
    var allFac = await window.ErpStore.getAllFaculties();
    return `
      <div class="erp-stats">
        <div class="erp-stat-card"><div class="erp-stat-label">Total Students</div><div class="erp-stat-num">${allStu.length}</div><small>Across Years 1–4</small></div>
        <div class="erp-stat-card green"><div class="erp-stat-label">Faculty Accounts</div><div class="erp-stat-num">${allFac.length}</div><small>Active ERP Mentors</small></div>
        <div class="erp-stat-card red"><div class="erp-stat-label">My Department</div><div class="erp-stat-num">${fac.department}</div><small>${fac.designation}</small></div>
        <div class="erp-stat-card gold"><div class="erp-stat-label">Database Mode</div><div class="erp-stat-num" style="font-size:16px;">${ui.dbLabel}</div><small>Emp ID: ${fac.empId}</small></div>
      </div>
      <div class="grid-2">
        <div class="info-card">
          <h3>Faculty Quick Actions</h3>
          <p style="font-size:14px;color:var(--rk-muted);">Manage student data Roll-No., Section, and Year-wise:</p>
          <div style="display:grid;gap:10px;">
            <button type="button" class="btn-rk btn-rk-navy" data-jump="students"><i class="fa-solid fa-users-gear"></i> Fill Up / Update Student Details</button>
            <button type="button" class="btn-rk btn-rk-outline" data-jump="subjects"><i class="fa-solid fa-book-medical"></i> Add / Manage Subjects</button>
            <button type="button" class="btn-rk btn-rk-red" data-jump="attendance"><i class="fa-solid fa-calendar-check"></i> Mark / Edit Student Attendance</button>
            <button type="button" class="btn-rk btn-rk-outline" data-jump="marks"><i class="fa-solid fa-pen-ruler"></i> Update Sessional &amp; PUT Marks</button>
          </div>
        </div>
        <div class="info-card">
          <h3>My Faculty Credentials</h3>
          <table style="width:100%;font-size:14px;">
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Employee ID:</td><td><strong>${fac.empId}</strong></td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Name:</td><td><strong>${fac.name}</strong></td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Department:</td><td>${fac.department}</td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Designation:</td><td>${fac.designation}</td></tr>
            <tr><td style="padding:5px 0;color:var(--rk-muted);">Email:</td><td>${fac.email || '-'}</td></tr>
          </table>
        </div>
      </div>
    `;
  }

  async function renderAdminTab() {
    var allStu = await window.ErpStore.getStudents({});
    var allFac = await window.ErpStore.getAllFaculties();
    return `
      <div class="erp-stats">
        <div class="erp-stat-card"><div class="erp-stat-label">Registered Students</div><div class="erp-stat-num">${allStu.length}</div><small>B.Tech All Branches</small></div>
        <div class="erp-stat-card green"><div class="erp-stat-label">Registered Faculty</div><div class="erp-stat-num">${allFac.length}</div><small>Employee IDs Active</small></div>
        <div class="erp-stat-card red"><div class="erp-stat-label">Sanctioned Intake</div><div class="erp-stat-num">360</div><small>CSE 240 • AIML 60 • IT 30 • ECE 30</small></div>
        <div class="erp-stat-card gold"><div class="erp-stat-label">Active Database</div><div class="erp-stat-num" style="font-size:16px;">${ui.dbLabel}</div><small>College Code: 333</small></div>
      </div>
      <div class="info-card" style="margin-bottom:20px;">
        <div class="erp-toolbar">
          <h3 style="margin:0;">Registered Faculty Accounts (${allFac.length})</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" id="exportDbBtn" class="btn-rk btn-rk-navy erp-btn-sm">Download JSON Backup</button>
            <button type="button" id="resetDbBtn" class="btn-rk btn-rk-outline erp-btn-sm">Clear All Student/Faculty Data</button>
          </div>
        </div>
        <div class="table-wrap"><table class="rk-table">
          <thead><tr><th>Employee ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Email</th></tr></thead>
          <tbody>${allFac.map(function (f) { return '<tr><td><strong>' + f.empId + '</strong></td><td>' + f.name + '</td><td>' + f.department + '</td><td>' + f.designation + '</td><td>' + (f.email || '-') + '</td></tr>'; }).join('')}</tbody>
        </table></div>
      </div>
      ${await renderFacultyTab({ department: 'All', designation: 'Director', empId: 'ADM-RKGITM-333' }, allStu)}
    `;
  }

  function bindDashboardEvents(currentStudents) {
    root.querySelectorAll('.erp-nav-btn[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.tab = btn.getAttribute('data-tab');
        ui.feedbackMsg = null;
        ui.editingStudentRoll = null;
        renderDashboard();
      });
    });

    root.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.tab = btn.getAttribute('data-jump');
        ui.feedbackMsg = null;
        renderDashboard();
      });
    });

    var logoutBtn = document.getElementById('erpLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        saveSession(null);
        window.ErpStore.clearAuth();
        session = null;
        ui.feedbackMsg = null;
        renderAuthScreen();
      });
    }

    var fy = document.getElementById('fltYear');
    var fb = document.getElementById('fltBranch');
    var fs = document.getElementById('fltSection');
    var fsub = document.getElementById('fltSubject');
    var fq = document.getElementById('fltQuery');

    if (fy) fy.addEventListener('change', function () { ui.filterYear = fy.value; renderDashboard(); });
    if (fb) fb.addEventListener('change', function () { ui.filterBranch = fb.value; renderDashboard(); });
    if (fs) fs.addEventListener('change', function () { ui.filterSection = fs.value; renderDashboard(); });
    if (fsub) fsub.addEventListener('change', function () { ui.filterSubject = fsub.value; renderDashboard(); });
    if (fq) fq.addEventListener('input', function () {
      ui.filterQuery = fq.value;
      renderDashboard().then(function () {
        var ref = document.getElementById('fltQuery');
        if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
      });
    });

    var addStuBtn = document.getElementById('addNewStudentBtn');
    if (addStuBtn) addStuBtn.addEventListener('click', function () { ui.editingStudentRoll = 'NEW'; renderDashboard(); });

    var cancelStuBtn = document.getElementById('cancelStudentEdit');
    if (cancelStuBtn) cancelStuBtn.addEventListener('click', function () { ui.editingStudentRoll = null; renderDashboard(); });

    root.querySelectorAll('[data-edit-stu]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.editingStudentRoll = btn.getAttribute('data-edit-stu');
        renderDashboard();
      });
    });

    var upsertForm = document.getElementById('studentUpsertForm');
    if (upsertForm) {
      upsertForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(upsertForm);
        var payload = {
          rollNo: fd.get('rollNo'),
          name: fd.get('name'),
          fatherName: fd.get('fatherName'),
          branch: fd.get('branch'),
          year: fd.get('year'),
          section: fd.get('section'),
          phone: fd.get('phone'),
          email: fd.get('email'),
          feePaid: fd.get('feePaid'),
          feeTotal: fd.get('feeTotal'),
          hostelType: fd.get('hostelType')
        };
        if (fd.get('password')) payload.password = fd.get('password');
        var res = await window.ErpStore.upsertStudent(payload);
        if (!res.ok) setFeedback('error', res.error);
        else {
          setFeedback('success', (res.created ? 'Added new student: ' : 'Updated student: ') + res.student.name + ' (' + res.student.rollNo + ') in database');
          ui.editingStudentRoll = null;
        }
        renderDashboard();
      });
    }

    root.querySelectorAll('[data-att-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var roll = btn.getAttribute('data-att-toggle');
        ui.dailyAtt[roll] = !(ui.dailyAtt[roll] !== false);
        renderDashboard();
      });
    });

    var markAllBtn = document.getElementById('markAllPresentBtn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        currentStudents.forEach(function (s) { ui.dailyAtt[s.rollNo] = true; });
        renderDashboard();
      });
    }

    var quickRollForm = document.getElementById('quickAddRollForm');
    if (quickRollForm) {
      quickRollForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(quickRollForm);
        var res = await window.ErpStore.upsertStudent({
          rollNo: fd.get('rollNo'),
          name: fd.get('name'),
          branch: ui.filterBranch === 'ALL' ? 'CSE' : ui.filterBranch,
          year: ui.filterYear === 'ALL' ? '1st Year' : ui.filterYear,
          section: ui.filterSection === 'ALL' ? 'A' : ui.filterSection
        });
        if (!res.ok) setFeedback('error', res.error);
        else setFeedback('success', (res.created ? 'Added student Roll No. ' : 'Updated student Roll No. ') + res.student.rollNo + '!');
        renderDashboard();
      });
    }

    var quickAttForm = document.getElementById('quickAttByRollForm');
    if (quickAttForm) {
      quickAttForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(quickAttForm);
        var rollNo = (fd.get('rollNo') || '').trim();
        var meta = {
          branch: ui.filterBranch === 'ALL' ? 'CSE' : ui.filterBranch,
          year: ui.filterYear === 'ALL' ? '1st Year' : ui.filterYear,
          section: ui.filterSection === 'ALL' ? 'A' : ui.filterSection
        };
        var res = await window.ErpStore.updateStudentSubjectMetrics([{
          rollNo: rollNo,
          subjectCode: ui.filterSubject,
          attended: fd.get('attended'),
          total: fd.get('total')
        }], meta);
        if (!res.ok) setFeedback('error', res.error || 'Could not update attendance.');
        else setFeedback('success', 'Saved attendance for Roll No. ' + rollNo + ' in ' + ui.filterSubject + '!');
        renderDashboard();
      });
    }

    var quickMarksForm = document.getElementById('quickMarksByRollForm');
    if (quickMarksForm) {
      quickMarksForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(quickMarksForm);
        var rollNo = (fd.get('rollNo') || '').trim();
        var meta = {
          branch: ui.filterBranch === 'ALL' ? 'CSE' : ui.filterBranch,
          year: ui.filterYear === 'ALL' ? '1st Year' : ui.filterYear,
          section: ui.filterSection === 'ALL' ? 'A' : ui.filterSection
        };
        var res = await window.ErpStore.updateStudentSubjectMetrics([{
          rollNo: rollNo,
          subjectCode: ui.filterSubject,
          sessional1: fd.get('sessional1'),
          sessional2: fd.get('sessional2'),
          put: fd.get('put'),
          ta: fd.get('ta')
        }], meta);
        if (!res.ok) setFeedback('error', res.error || 'Could not save marks.');
        else setFeedback('success', 'Saved Sessional & PUT marks for Roll No. ' + rollNo + ' in ' + ui.filterSubject + '!');
        renderDashboard();
      });
    }

    var submitDailyBtn = document.getElementById('submitDailyAttBtn');
    if (submitDailyBtn) {
      submitDailyBtn.addEventListener('click', async function () {
        var map = {};
        currentStudents.forEach(function (s) { map[s.rollNo] = ui.dailyAtt[s.rollNo] !== false; });
        var meta = {
          branch: ui.filterBranch === 'ALL' ? 'CSE' : ui.filterBranch,
          year: ui.filterYear === 'ALL' ? '1st Year' : ui.filterYear,
          section: ui.filterSection === 'ALL' ? 'A' : ui.filterSection
        };
        await window.ErpStore.markDailyAttendance(ui.filterSubject, map, meta);
        setFeedback('success', 'Today\'s lecture attendance for ' + ui.filterSubject + ' saved to database for ' + currentStudents.length + ' students!');
        renderDashboard();
      });
    }

    var saveManualAttBtn = document.getElementById('saveManualAttBtn');
    if (saveManualAttBtn) {
      saveManualAttBtn.addEventListener('click', async function () {
        var updates = [];
        currentStudents.forEach(function (s) {
          var attEl = root.querySelector('[data-att-attended="' + s.rollNo + '"]');
          var totEl = root.querySelector('[data-att-total="' + s.rollNo + '"]');
          if (attEl && totEl) {
            updates.push({ rollNo: s.rollNo, subjectCode: ui.filterSubject, attended: attEl.value, total: totEl.value });
          }
        });
        await window.ErpStore.updateStudentSubjectMetrics(updates);
        setFeedback('success', 'Updated attendance counts in database for ' + updates.length + ' students in ' + ui.filterSubject + '!');
        renderDashboard();
      });
    }

    var saveMarksBtn = document.getElementById('saveAllMarksBtn');
    if (saveMarksBtn) {
      saveMarksBtn.addEventListener('click', async function () {
        var updates = [];
        currentStudents.forEach(function (s) {
          var s1 = root.querySelector('[data-mk-s1="' + s.rollNo + '"]');
          var s2 = root.querySelector('[data-mk-s2="' + s.rollNo + '"]');
          var put = root.querySelector('[data-mk-put="' + s.rollNo + '"]');
          var ta = root.querySelector('[data-mk-ta="' + s.rollNo + '"]');
          if (s1 && s2 && put && ta) {
            updates.push({ rollNo: s.rollNo, subjectCode: ui.filterSubject, sessional1: s1.value, sessional2: s2.value, put: put.value, ta: ta.value });
          }
        });
        await window.ErpStore.updateStudentSubjectMetrics(updates);
        setFeedback('success', 'Sessional 1, Sessional 2, PUT & TA marks saved to database for ' + updates.length + ' students in ' + ui.filterSubject + '!');
        renderDashboard();
      });
    }

    var noticeForm = document.getElementById('publishNoticeForm');
    if (noticeForm) {
      noticeForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(noticeForm);
        await window.ErpStore.addNotice({ title: fd.get('title'), audience: fd.get('audience'), body: fd.get('body'), by: session.user.name });
        setFeedback('success', 'Campus notice saved to database!');
        renderDashboard();
      });
    }

    var addSubjectForm = document.getElementById('addSubjectForm');
    if (addSubjectForm) {
      addSubjectForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(addSubjectForm);
        var res = await window.ErpStore.addSubject({
          branch: fd.get('branch'),
          year: fd.get('year'),
          code: fd.get('code'),
          name: fd.get('name'),
          maxSessional: fd.get('maxSessional'),
          maxPut: fd.get('maxPut')
        });
        if (!res.ok) {
          setFeedback('error', res.error || 'Could not add subject.');
        } else {
          ui.filterBranch = res.subject.branch;
          ui.filterSubject = res.subject.code;
          setFeedback('success', 'Subject ' + res.subject.code + ' (' + res.subject.name + ') added to ' + res.subject.branch + '!');
        }
        renderDashboard();
      });
    }

    root.querySelectorAll('[data-sub-att-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.filterBranch = btn.getAttribute('data-sub-att-branch') || 'ALL';
        ui.filterSubject = btn.getAttribute('data-sub-att-code');
        ui.tab = 'attendance';
        ui.feedbackMsg = null;
        renderDashboard();
      });
    });

    root.querySelectorAll('[data-sub-mk-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.filterBranch = btn.getAttribute('data-sub-mk-branch') || 'ALL';
        ui.filterSubject = btn.getAttribute('data-sub-mk-code');
        ui.tab = 'marks';
        ui.feedbackMsg = null;
        renderDashboard();
      });
    });

    root.querySelectorAll('[data-del-sub-code]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var branch = btn.getAttribute('data-del-sub-branch');
        var code = btn.getAttribute('data-del-sub-code');
        var res = await window.ErpStore.deleteSubject(branch, code);
        if (!res.ok) setFeedback('error', res.error || 'Could not remove subject.');
        else setFeedback('success', 'Removed subject ' + code + ' from ' + branch + '.');
        renderDashboard();
      });
    });

    var exportBtn = document.getElementById('exportDbBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', async function () {
        var json = await window.ErpStore.exportJSON();
        var blob = new Blob([json], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'rkgitm-erp-database.json';
        a.click();
      });
    }

    var resetBtn = document.getElementById('resetDbBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async function () {
        await window.ErpStore.resetDB();
        setFeedback('success', 'All student, faculty, notice & enquiry records cleared cleanly.');
        renderDashboard();
      });
    }
  }

  async function renderDashboard() {
    if (!session) {
      renderAuthScreen();
      return;
    }

    var role = session.role;
    var navItems = [];
    var sidebarTitle = '';
    var sidebarId = '';
    var sidebarSub = '';
    var bodyHtml = '';
    var currentStudents = [];

    if (role === 'student') {
      var freshStudent = await window.ErpStore.getStudentByRoll(session.id) || session.user;
      session.user = freshStudent;
      saveSession(session);
      sidebarTitle = freshStudent.name;
      sidebarId = 'Roll No: ' + freshStudent.rollNo;
      sidebarSub = 'B.Tech ' + freshStudent.branch + ' • ' + freshStudent.year + ' (Sec ' + freshStudent.section + ')';
      navItems = [
        { id: 'overview', icon: 'fa-gauge-high', label: 'My Dashboard' },
        { id: 'attendance', icon: 'fa-calendar-check', label: 'My Attendance' },
        { id: 'marks', icon: 'fa-chart-column', label: 'My Sessional & PUT Marks' },
        { id: 'timetable', icon: 'fa-clock', label: 'My Class Timetable' },
        { id: 'fees', icon: 'fa-indian-rupee-sign', label: 'My Fee & Hostel Ledger' },
        { id: 'notices', icon: 'fa-bullhorn', label: 'Notices & Placement' }
      ];
      bodyHtml = await renderStudentTab(freshStudent);
    } else if (role === 'faculty') {
      var fac = session.user;
      sidebarTitle = fac.name;
      sidebarId = 'Emp ID: ' + fac.empId;
      sidebarSub = fac.designation + ' (' + fac.department + ')';
      navItems = [
        { id: 'overview', icon: 'fa-gauge-high', label: 'Faculty Dashboard' },
        { id: 'students', icon: 'fa-users-gear', label: 'Student Details (Add/Edit)' },
        { id: 'subjects', icon: 'fa-book-open', label: 'Manage Subjects (Add)' },
        { id: 'attendance', icon: 'fa-calendar-check', label: 'Attendance (Roll/Sec/Yr)' },
        { id: 'marks', icon: 'fa-pen-ruler', label: 'Sessional & PUT Marks' },
        { id: 'notices', icon: 'fa-bullhorn', label: 'Publish Notices' },
        { id: 'enquiries', icon: 'fa-envelope-open-text', label: 'Admission Enquiries' }
      ];
      currentStudents = await window.ErpStore.getStudents({ year: ui.filterYear, branch: ui.filterBranch, section: ui.filterSection, query: ui.filterQuery });
      bodyHtml = await renderFacultyTab(fac, currentStudents);
    } else {
      var adm = session.user;
      sidebarTitle = adm.name;
      sidebarId = 'Admin ID: ' + adm.adminId;
      sidebarSub = adm.roleTitle;
      navItems = [
        { id: 'overview', icon: 'fa-shield-halved', label: 'Admin & Accounts' },
        { id: 'students', icon: 'fa-users-gear', label: 'Manage Students' },
        { id: 'subjects', icon: 'fa-book-open', label: 'Manage Subjects (Add)' },
        { id: 'attendance', icon: 'fa-calendar-check', label: 'Attendance Records' },
        { id: 'marks', icon: 'fa-pen-ruler', label: 'Sessional & PUT Marks' },
        { id: 'notices', icon: 'fa-bullhorn', label: 'Campus Notices' },
        { id: 'enquiries', icon: 'fa-envelope-open-text', label: 'Admission Enquiries' }
      ];
      currentStudents = await window.ErpStore.getStudents({ year: ui.filterYear, branch: ui.filterBranch, section: ui.filterSection, query: ui.filterQuery });
      bodyHtml = ui.tab === 'overview' ? await renderAdminTab() : await renderFacultyTab({ department: 'All', designation: 'Director', empId: adm.adminId }, currentStudents);
    }

    root.innerHTML = `
      <div class="erp-workspace">
        <aside class="erp-sidebar">
          <img src="assets/images/home/logo.png" alt="RKGITM Logo" class="erp-sidebar-logo" />
          <div class="erp-user-badge">
            <div class="erp-user-role">${role} PORTAL</div>
            <div class="erp-user-name">${sidebarTitle}</div>
            <div class="erp-user-meta">${sidebarId}</div>
            <div class="erp-user-meta">${sidebarSub}</div>
          </div>
          ${navItems.map(function (n) {
            return '<button type="button" class="erp-nav-btn ' + (ui.tab === n.id ? 'active' : '') + '" data-tab="' + n.id + '"><i class="fa-solid ' + n.icon + '"></i> ' + n.label + '</button>';
          }).join('')}
          <hr class="erp-sidebar-divider" />
          <button type="button" id="erpLogoutBtn" class="erp-nav-btn erp-logout-btn"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
        </aside>
        <div>
          ${ui.feedbackMsg ? '<div class="erp-alert ' + ui.feedbackMsg.type + '">' + ui.feedbackMsg.text + '</div>' : ''}
          ${bodyHtml}
        </div>
      </div>
    `;

    bindDashboardEvents(currentStudents);
  }

  window.ErpStore.init().then(function () {
    ui.dbLabel = window.ErpStore.getStatusLabel();
    if (session) renderDashboard();
    else renderAuthScreen();
  });
})();
