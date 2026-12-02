(function () {
  function getCurrentPage() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    return path === '' ? 'index.html' : path;
  }

  function renderHeader() {
    var current = getCurrentPage();
    var target = document.getElementById('site-header-mount');
    if (!target) return;

    function activeCls(pages) {
      return pages.indexOf(current) !== -1 ? ' active' : '';
    }

    target.innerHTML = `
      <div class="top-bar">
        <div class="container top-bar-inner">
          <ul class="top-links">
            <li><a href="contact.html#enquiry">GRIEVANCE ONLINE FORM</a></li>
            <li><a href="about-rkgitm.html#facilities">GRIEVANCE CELL</a></li>
            <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2022/05/mandatory-disclosure-rkgitm-ak-19-2.pdf" target="_blank" rel="noopener">MANDATORY DISCLOSURE</a></li>
            <li><a href="faculty.html">FACULTY</a></li>
            <li><a href="about-rkgitm.html#facilities">ANTI RAGGING</a></li>
            <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2026/04/NIRF-2026.pdf" target="_blank" rel="noopener">NIRF</a></li>
            <li><a href="contact.html">CONTACT</a></li>
          </ul>
          <div class="top-actions">
            <a href="erp.html" class="btn-top-erp"><i class="fa-solid fa-graduation-cap"></i> RKGITM ERP</a>
            <a href="contact.html#enquiry" class="btn-top-apply">APPLY ONLINE <i class="fa-regular fa-circle-right"></i></a>
          </div>
        </div>
      </div>

      <header class="site-header">
        <div class="container nav-inner">
          <a href="index.html" class="brand-logo" aria-label="RKGITM Home">
            <img src="assets/images/home/logo.png" alt="Raj Kumar Goel Institute of Technology & Management (RKGITM)" />
          </a>

          <button class="mobile-toggle" id="mobileToggle" aria-label="Toggle navigation" aria-expanded="false">
            <i class="fa-solid fa-bars"></i>
          </button>

          <nav class="main-nav" id="mainNav" aria-label="Primary Navigation">
            <ul class="nav-menu">
              <li class="nav-item">
                <a href="index.html" class="nav-link${activeCls(['index.html'])}">Home</a>
              </li>
              <li class="nav-item">
                <a href="about-rkgitm.html" class="nav-link${activeCls(['about-rkgitm.html'])}">About US <i class="fa-solid fa-chevron-down" style="font-size:10px"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="about-rkgitm.html">About RKGITM</a></li>
                  <li><a href="about-rkgitm.html#vision">Vision &amp; Mission</a></li>
                  <li><a href="about-rkgitm.html#achievements">AKTU Top Ranks &amp; Awards</a></li>
                  <li><a href="about-rkgitm.html#facilities">Campus Facilities</a></li>
                  <li><a href="index.html#life-at-rkgitm">Life at RKGITM</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="courses.html" class="nav-link${activeCls(['courses.html', 'b-tech.html'])}">Courses <i class="fa-solid fa-chevron-down" style="font-size:10px"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="b-tech.html">B.Tech Programs</a></li>
                  <li><a href="courses.html">All Courses &amp; Seat Matrix</a></li>
                  <li><a href="b-tech.html#cse">Computer Science Engineering (240)</a></li>
                  <li><a href="b-tech.html#aiml">CSE - Artificial Intelligence &amp; ML (60)</a></li>
                  <li><a href="b-tech.html#it">Information Technology (30)</a></li>
                  <li><a href="b-tech.html#ece">Electronics &amp; Communication (30)</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="faculty.html" class="nav-link${activeCls(['faculty.html'])}">Faculty <i class="fa-solid fa-chevron-down" style="font-size:10px"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="faculty.html">All Faculty Directory (44)</a></li>
                  <li><a href="faculty.html?dept=APPLIED%20SCIENCE%20AND%20HUMANITIES">Applied Science &amp; Humanities</a></li>
                  <li><a href="faculty.html?dept=COMPUTER%20SCIENCE%20AND%20ENGINEERING">Computer Science &amp; Engineering</a></li>
                  <li><a href="faculty.html?dept=INFORMATION%20TECHNOLOGY">Information Technology</a></li>
                  <li><a href="faculty.html?dept=ELECTRONICS%20AND%20COMMUNICATION%20ENGG.">Electronics &amp; Communication</a></li>
                  <li><a href="faculty.html?dept=ELECTRICAL%20AND%20ELECTRONICS%20ENGG.">Electrical &amp; Electronics</a></li>
                  <li><a href="faculty.html?dept=MECHANICAL%20ENGG.">Mechanical Engineering</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="fee-structure.html" class="nav-link${activeCls(['fee-structure.html'])}">Admissions &amp; Fees <i class="fa-solid fa-chevron-down" style="font-size:10px"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="fee-structure.html">Fee Structure (2026-27)</a></li>
                  <li><a href="fee-structure.html#hostel-fee">Hostel Fee Structure</a></li>
                  <li><a href="fee-structure.html#bank-details">Bank Details (RTGS / NEFT)</a></li>
                  <li><a href="courses.html#eligibility">Eligibility Criteria</a></li>
                  <li><a href="contact.html#enquiry">Apply Now / Enquiry</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="index.html#recruiters" class="nav-link">Placements</a>
              </li>
              <li class="nav-item">
                <a href="contact.html" class="nav-link${activeCls(['contact.html'])}">Contact</a>
              </li>
            </ul>

            <a href="erp.html" class="nav-erp-cta${activeCls(['erp.html'])}">
              <i class="fa-solid fa-laptop-code"></i> RKGITM ERP <span class="erp-badge">NEW</span>
            </a>
          </nav>
        </div>
      </header>
      <a href="erp.html" class="floating-erp-tab" title="Open RKGITM ERP Portal"><i class="fa-solid fa-graduation-cap"></i> RKGITM ERP PORTAL</a>
    `;
  }

  function renderFooter() {
    var target = document.getElementById('site-footer-mount');
    if (!target) return;
    target.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <img src="assets/images/home/logo.png" alt="RKGITM Logo" class="footer-logo" />
              <p style="font-size:13.8px;color:#c7cad1;margin:0 0 14px;">
                We RKGITM, were earlier RKGITW (established in 2008) where we imparted technical education based on the philosophy of Teach a girl Teach a family. Now converted into Co-ed Institute RKGITM (from 2016-17), affiliated to Dr. APJ AKTU Lucknow &amp; approved by AICTE, New Delhi (College Code: 333).
              </p>
              <a href="erp.html" class="btn-rk btn-rk-red" style="padding:8px 16px;font-size:13px;">
                <i class="fa-solid fa-graduation-cap"></i> Open RKGITM ERP Portal
              </a>
            </div>

            <div class="footer-col">
              <h3>ABOUT US</h3>
              <ul class="footer-links">
                <li><a href="about-rkgitm.html">About RKGITM</a></li>
                <li><a href="about-rkgitm.html#vision">Vision &amp; Mission</a></li>
                <li><a href="b-tech.html">B.Tech Programs</a></li>
                <li><a href="courses.html">All Courses &amp; Intake</a></li>
                <li><a href="fee-structure.html">Fee Structure 2026-27</a></li>
                <li><a href="index.html#life-at-rkgitm">Life at RKGITM</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>QUICK LINKS</h3>
              <ul class="footer-links">
                <li><a href="erp.html"><strong style="color:#ffd43b">RKGITM ERP Login</strong></a></li>
                <li><a href="faculty.html">Faculty Directory</a></li>
                <li><a href="contact.html#enquiry">Admission Enquiry Form</a></li>
                <li><a href="fee-structure.html#bank-details">Bank Details (PNB)</a></li>
                <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2026/01/RKGITM-EOA-Report-2025-26.pdf" target="_blank" rel="noopener">AICTE Approval 2025-26</a></li>
                <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2026/04/NIRF-2026.pdf" target="_blank" rel="noopener">NIRF Report 2026</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>GET IN TOUCH</h3>
              <div class="footer-contact-item">
                <i class="fa-solid fa-location-dot"></i>
                <span>5th Km. Stone, Delhi-Meerut Road, Ghaziabad (U.P.) 201003</span>
              </div>
              <div class="footer-contact-item">
                <i class="fa-solid fa-mobile-screen-button"></i>
                <span>+91-9310089953</span>
              </div>
              <div class="footer-contact-item">
                <i class="fa-solid fa-phone"></i>
                <span>(0120) 2784779, 2784776</span>
              </div>
              <div class="footer-contact-item">
                <i class="fa-solid fa-envelope"></i>
                <span>info@rkgitm.ac.in<br>director@rkgitm.ac.in</span>
              </div>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <div class="container footer-bottom-inner">
            <span>2026 &copy; RKGITM (Raj Kumar Goel Institute of Technology &amp; Management). All Rights Reserved.</span>
            <span>College Code: <strong>333</strong> | Affiliated to Dr. APJ AKTU, Lucknow</span>
          </div>
        </div>
      </footer>
    `;
  }

  function initNav() {
    var btn = document.getElementById('mobileToggle');
    var nav = document.getElementById('mainNav');
    if (btn && nav) {
      btn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var parents = document.querySelectorAll('.nav-item');
    parents.forEach(function (item) {
      var dd = item.querySelector('.nav-dropdown');
      var link = item.querySelector('.nav-link');
      if (dd && link) {
        link.addEventListener('click', function (e) {
          if (window.innerWidth <= 860 && !item.classList.contains('open')) {
            e.preventDefault();
            item.classList.add('open');
          }
        });
      }
    });
  }

  function initSlider() {
    var slides = document.querySelectorAll('.hero-slide');
    if (!slides.length) return;
    var dots = document.querySelectorAll('.hero-dot');
    var prev = document.getElementById('heroPrev');
    var next = document.getElementById('heroNext');
    var idx = 0;

    function go(n) {
      slides[idx].classList.remove('active');
      if (dots[idx]) dots[idx].classList.remove('active');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('active');
      if (dots[idx]) dots[idx].classList.add('active');
    }

    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); });
    });
    setInterval(function () { go(idx + 1); }, 5500);
  }

  function initEnquiryForms() {
    document.querySelectorAll('.rk-enquiry-form').forEach(function (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        var payload = {
          FullName: (fd.get('FullName') || '').trim(),
          Address: (fd.get('Address') || '').trim(),
          PCM: (fd.get('PCM') || '').trim(),
          Total: (fd.get('Total') || '').trim(),
          PhoneNumber: (fd.get('PhoneNumber') || '').trim(),
          email: (fd.get('email') || '').trim(),
          course: (fd.get('course') || '').trim() || 'B.Tech'
        };
        var status = form.querySelector('.form-status');
        if (window.location.protocol !== 'file:') {
          try {
            await fetch('/api/enquiries', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          } catch (err) {}
        }
        if (status) {
          status.className = 'form-status success';
          status.textContent = 'Thank you, ' + (payload.FullName || 'Student') + '! Your admission enquiry for ' + payload.course + ' has been saved. RKGITM Admissions Cell (+91-9310089953) will contact you shortly.';
        }
        form.reset();
      });
    });
  }

  function injectPageHeroCrest() {
    var heroContainer = document.querySelector('.page-hero .container');
    if (!heroContainer || heroContainer.querySelector('.page-hero-crest')) return;
    var crest = document.createElement('img');
    crest.src = 'assets/images/home/favicon.jpg';
    crest.alt = 'RKGITM Crest';
    crest.className = 'page-hero-crest';
    heroContainer.insertBefore(crest, heroContainer.firstChild);
  }

  function initScrollAnimations() {
    var rules = [
      { selector: '.welcome-band h2, .section-title-wrap', cls: 'rk-anim-zoom' },
      { selector: '.about-collage, .bank-card-navy, .contact-info-card', cls: 'rk-anim-left' },
      { selector: '.about-content, .bank-card-red, .form-card', cls: 'rk-anim-right' },
      { selector: '.action-card, .program-card, .btech-card, .faculty-card, .faculty-mini-card, .life-card', cls: 'rk-anim-zoom', stagger: true },
      { selector: '.feature-box', cls: 'rk-anim-bounce', stagger: true },
      { selector: '.recruiter-tile, .info-card, .table-wrap, .erp-banner', cls: 'rk-anim-up', stagger: true }
    ];

    var targets = [];
    rules.forEach(function (rule) {
      document.querySelectorAll(rule.selector).forEach(function (el, idx) {
        if (el.classList.contains('rk-anim')) return;
        el.classList.add('rk-anim', rule.cls);
        if (rule.stagger) {
          el.style.animationDelay = ((idx % 4) * 90) + 'ms';
        }
        targets.push(el);
      });
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('rk-visible'); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('rk-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 40px 0px' });

    targets.forEach(function (el) { obs.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    renderFooter();
    injectPageHeroCrest();
    initNav();
    initSlider();
    initEnquiryForms();
    initScrollAnimations();
  });
})();
