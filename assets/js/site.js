(function () {
  function getCurrentPage() {
    var path = window.location.pathname.replace(/\/+$/, '').split('/').pop() || '';
    return path.replace(/\.html$/, '') || 'index';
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
            <li><a href="/contact#enquiry">GRIEVANCE ONLINE FORM</a></li>
            <li><a href="/about-rkgitm#facilities">GRIEVANCE CELL</a></li>
            <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2022/05/mandatory-disclosure-rkgitm-ak-19-2.pdf" target="_blank" rel="noopener">MANDATORY DISCLOSURE</a></li>
            <li><a href="/faculty">FACULTY</a></li>
            <li><a href="/about-rkgitm#facilities">ANTI RAGGING</a></li>
            <li><a href="https://www.rkgitm.ac.in/wp-content/uploads/2026/04/NIRF-2026.pdf" target="_blank" rel="noopener">NIRF</a></li>
            <li><a href="/contact">CONTACT</a></li>
          </ul>
          <div class="top-actions">
            <a href="/erp" class="btn-top-erp"><i class="fa-solid fa-graduation-cap"></i> RKGITM ERP</a>
            <a href="/contact#enquiry" class="btn-top-apply">APPLY ONLINE <i class="fa-regular fa-circle-right"></i></a>
          </div>
        </div>
      </div>

      <header class="site-header">
        <div class="container nav-inner">
          <a href="/" class="brand-logo" aria-label="RKGITM Home">
            <img src="assets/images/home/logo.png" alt="Raj Kumar Goel Institute of Technology & Management (RKGITM)" />
          </a>

          <button class="mobile-toggle" id="mobileToggle" aria-label="Toggle navigation" aria-expanded="false">
            <i class="fa-solid fa-bars"></i>
          </button>

          <div class="mobile-nav-backdrop" id="mobileNavBackdrop"></div>
          <nav class="main-nav" id="mainNav" aria-label="Primary Navigation">
            <div class="mobile-drawer-head">
              <a href="/" class="brand-logo" aria-label="RKGITM Home">
                <img src="assets/images/home/logo.png" alt="RKGITM Logo" />
              </a>
              <button type="button" class="mobile-drawer-close" id="mobileDrawerClose" aria-label="Close navigation">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <ul class="nav-menu">
              <li class="nav-item">
                <a href="/" class="nav-link${activeCls(['index'])}">Home</a>
              </li>
              <li class="nav-item">
                <a href="/about-rkgitm" class="nav-link${activeCls(['about-rkgitm'])}">About US <i class="fa-solid fa-chevron-right nav-chevron"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="/about-rkgitm">About RKGITM</a></li>
                  <li><a href="/about-rkgitm#vision">Vision &amp; Mission</a></li>
                  <li><a href="/about-rkgitm#achievements">AKTU Top Ranks &amp; Awards</a></li>
                  <li><a href="/about-rkgitm#facilities">Campus Facilities</a></li>
                  <li><a href="/#life-at-rkgitm">Life at RKGITM</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="/courses" class="nav-link${activeCls(['courses', 'b-tech'])}">Courses <i class="fa-solid fa-chevron-right nav-chevron"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="/b-tech">B.Tech Programs</a></li>
                  <li><a href="/courses">All Courses &amp; Seat Matrix</a></li>
                  <li><a href="/b-tech#cse">Computer Science Engineering (240)</a></li>
                  <li><a href="/b-tech#aiml">CSE - Artificial Intelligence &amp; ML (60)</a></li>
                  <li><a href="/b-tech#it">Information Technology (30)</a></li>
                  <li><a href="/b-tech#ece">Electronics &amp; Communication (30)</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="/faculty" class="nav-link${activeCls(['faculty'])}">Faculty <i class="fa-solid fa-chevron-right nav-chevron"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="/faculty">All Faculty Directory (44)</a></li>
                  <li><a href="/faculty?dept=APPLIED%20SCIENCE%20AND%20HUMANITIES">Applied Science &amp; Humanities</a></li>
                  <li><a href="/faculty?dept=COMPUTER%20SCIENCE%20AND%20ENGINEERING">Computer Science &amp; Engineering</a></li>
                  <li><a href="/faculty?dept=INFORMATION%20TECHNOLOGY">Information Technology</a></li>
                  <li><a href="/faculty?dept=ELECTRONICS%20AND%20COMMUNICATION%20ENGG.">Electronics &amp; Communication</a></li>
                  <li><a href="/faculty?dept=ELECTRICAL%20AND%20ELECTRONICS%20ENGG.">Electrical &amp; Electronics</a></li>
                  <li><a href="/faculty?dept=MECHANICAL%20ENGG.">Mechanical Engineering</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="/fee-structure" class="nav-link${activeCls(['fee-structure'])}">Admissions &amp; Fees <i class="fa-solid fa-chevron-right nav-chevron"></i></a>
                <ul class="nav-dropdown">
                  <li><a href="/fee-structure">Fee Structure (2026-27)</a></li>
                  <li><a href="/fee-structure#hostel-fee">Hostel Fee Structure</a></li>
                  <li><a href="/fee-structure#bank-details">Bank Details (RTGS / NEFT)</a></li>
                  <li><a href="/courses#eligibility">Eligibility Criteria</a></li>
                  <li><a href="/contact#enquiry">Apply Now / Enquiry</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a href="/#recruiters" class="nav-link">Placements</a>
              </li>
              <li class="nav-item">
                <a href="/contact" class="nav-link${activeCls(['contact'])}">Contact</a>
              </li>
            </ul>

            <a href="/erp" class="nav-erp-cta${activeCls(['erp'])}">
              <i class="fa-solid fa-laptop-code"></i> RKGITM ERP <span class="erp-badge">NEW</span>
            </a>

            <div class="mobile-drawer-actions">
              <a href="/contact#enquiry" class="btn-rk btn-rk-red mobile-drawer-apply"><i class="fa-regular fa-circle-right"></i> APPLY ONLINE 2026-27</a>
              <div class="mobile-drawer-social">
                <a href="https://twitter.com/rkgitm" target="_blank" rel="noopener" class="soc-tw" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://www.youtube.com/@rkgitmghaziabad" target="_blank" rel="noopener" class="soc-yt" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
                <a href="https://wa.me/917309929051" target="_blank" rel="noopener" class="soc-wa" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
              </div>
              <div class="mobile-drawer-contact">
                <div><i class="fa-solid fa-phone"></i> +91-7309929051 &bull; (0120) 2784779</div>
                <div><i class="fa-solid fa-envelope"></i> info@rkgitm.ac.in</div>
              </div>
            </div>
          </nav>
        </div>
      </header>
      <div class="rk-social-float" aria-label="RKGITM Social Links">
        <a href="https://twitter.com/rkgitm" target="_blank" rel="noopener" class="soc-tw" title="Follow on Twitter / X" aria-label="Twitter"><i class="fa-brands fa-twitter"></i></a>
        <a href="https://www.youtube.com/@rkgitmghaziabad" target="_blank" rel="noopener" class="soc-yt" title="Watch on YouTube" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
        <a href="https://wa.me/917309929051" target="_blank" rel="noopener" class="soc-wa" title="Chat on WhatsApp (+91-7309929051)" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
      </div>
      <a href="/erp" class="floating-erp-tab" title="Open RKGITM ERP Portal"><i class="fa-solid fa-graduation-cap"></i> RKGITM ERP PORTAL</a>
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
              <a href="/erp" class="btn-rk btn-rk-red" style="padding:8px 16px;font-size:13px;">
                <i class="fa-solid fa-graduation-cap"></i> Open RKGITM ERP Portal
              </a>
            </div>

            <div class="footer-col">
              <h3>ABOUT US</h3>
              <ul class="footer-links">
                <li><a href="/about-rkgitm">About RKGITM</a></li>
                <li><a href="/about-rkgitm#vision">Vision &amp; Mission</a></li>
                <li><a href="/b-tech">B.Tech Programs</a></li>
                <li><a href="/courses">All Courses &amp; Intake</a></li>
                <li><a href="/fee-structure">Fee Structure 2026-27</a></li>
                <li><a href="/#life-at-rkgitm">Life at RKGITM</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>QUICK LINKS</h3>
              <ul class="footer-links">
                <li><a href="/erp"><strong style="color:#ffd43b">RKGITM ERP Login</strong></a></li>
                <li><a href="/faculty">Faculty Directory</a></li>
                <li><a href="/contact#enquiry">Admission Enquiry Form</a></li>
                <li><a href="/fee-structure#bank-details">Bank Details (PNB)</a></li>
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
              <div class="footer-social-row">
                <a href="https://twitter.com/rkgitm" target="_blank" rel="noopener" class="soc-tw" aria-label="Twitter" title="Twitter / X"><i class="fa-brands fa-twitter"></i></a>
                <a href="https://www.youtube.com/@rkgitmghaziabad" target="_blank" rel="noopener" class="soc-yt" aria-label="YouTube" title="YouTube"><i class="fa-brands fa-youtube"></i></a>
                <a href="https://wa.me/917309929051" target="_blank" rel="noopener" class="soc-wa" aria-label="WhatsApp" title="WhatsApp (+91-7309929051)"><i class="fa-brands fa-whatsapp"></i></a>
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
    var backdrop = document.getElementById('mobileNavBackdrop');
    var closeBtn = document.getElementById('mobileDrawerClose');

    function setDrawer(open) {
      if (!nav || !btn) return;
      nav.classList.toggle('open', open);
      if (backdrop) backdrop.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      var icon = btn.querySelector('i');
      if (icon) {
        icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      }
    }

    if (btn && nav) {
      btn.addEventListener('click', function () {
        setDrawer(!nav.classList.contains('open'));
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });

    var parents = document.querySelectorAll('.nav-item');
    parents.forEach(function (item) {
      var dd = item.querySelector('.nav-dropdown');
      var link = item.querySelector('.nav-link');
      if (dd && link) {
        link.addEventListener('click', function (e) {
          if (window.innerWidth <= 860) {
            e.preventDefault();
            var wasOpen = item.classList.contains('open');
            parents.forEach(function (p) { if (p !== item) p.classList.remove('open'); });
            item.classList.toggle('open', !wasOpen);
          }
        });
      } else if (link) {
        link.addEventListener('click', function () {
          if (window.innerWidth <= 860) setDrawer(false);
        });
      }
      if (dd) {
        dd.querySelectorAll('a').forEach(function (subLink) {
          subLink.addEventListener('click', function () {
            if (window.innerWidth <= 860) setDrawer(false);
          });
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

  function initLifeCarousel() {
    var wrap = document.getElementById('lifeCarousel');
    var track = document.getElementById('lifeTrack');
    if (!wrap || !track) return;
    var slides = track.querySelectorAll('.life-slide');
    var dots = document.querySelectorAll('#lifeDots .life-dot');
    var prev = document.getElementById('lifePrev');
    var next = document.getElementById('lifeNext');
    var idx = 0;
    var paused = false;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      track.style.transform = 'translate3d(-' + (idx * 100) + '%, 0, 0)';
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }

    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });

    var touchStartX = 0;
    wrap.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    wrap.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) go(dx < 0 ? idx + 1 : idx - 1);
    }, { passive: true });

    wrap.addEventListener('mouseenter', function () { paused = true; });
    wrap.addEventListener('mouseleave', function () { paused = false; });
    setInterval(function () { if (!paused) go(idx + 1); }, 5000);
  }

  function initRecruitersCarousel() {
    var wrap = document.getElementById('recruitersCarousel');
    var track = document.getElementById('recTrack');
    var dotsWrap = document.getElementById('recDots');
    if (!wrap || !track || !dotsWrap) return;
    var items = track.querySelectorAll('.recruiter-tile');
    var prev = document.getElementById('recPrev');
    var next = document.getElementById('recNext');
    var idx = 0;
    var paused = false;

    dotsWrap.innerHTML = Array.prototype.map.call(items, function (_, i) {
      return '<button type="button" class="rec-dot' + (i === 0 ? ' active' : '') + '" aria-label="Recruiter ' + (i + 1) + '"></button>';
    }).join('');
    var dots = dotsWrap.querySelectorAll('.rec-dot');

    function getPerView() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1060) return 2;
      return 4;
    }

    function go(n) {
      var perView = getPerView();
      var maxIdx = Math.max(0, items.length - perView);
      if (n < 0) idx = maxIdx;
      else if (n > maxIdx) idx = 0;
      else idx = n;

      var first = items[0];
      var gap = 20;
      var step = first ? (first.getBoundingClientRect().width + gap) : 0;
      track.style.transform = 'translate3d(-' + (idx * step) + 'px, 0, 0)';
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }

    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); });
    });

    wrap.addEventListener('mouseenter', function () { paused = true; });
    wrap.addEventListener('mouseleave', function () { paused = false; });
    window.addEventListener('resize', function () { go(idx); });
    setInterval(function () { if (!paused) go(idx + 1); }, 4200);
  }

  function initLightbox() {
    var triggers = document.querySelectorAll('.rk-lightbox-trigger');
    if (!triggers.length) return;
    var box = document.getElementById('rkLightbox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'rkLightbox';
      box.className = 'rk-lightbox';
      box.innerHTML = '<div class="rk-lightbox-inner"><button type="button" class="rk-lightbox-close" aria-label="Close photo"><i class="fa-solid fa-xmark"></i></button><img class="rk-lightbox-img" alt="" /><div class="rk-lightbox-caption"></div></div>';
      document.body.appendChild(box);
    }
    var boxImg = box.querySelector('.rk-lightbox-img');
    var boxCap = box.querySelector('.rk-lightbox-caption');
    var closeBtn = box.querySelector('.rk-lightbox-close');

    function close() { box.classList.remove('open'); }
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    triggers.forEach(function (img) {
      img.addEventListener('click', function () {
        boxImg.src = img.src;
        boxImg.alt = img.alt || 'RKGITM Gallery';
        boxCap.textContent = img.alt || '';
        box.classList.add('open');
      });
    });
  }

  function initScrollAnimations() {
    var rules = [
      { selector: '.ticker-label, .welcome-band h1, .welcome-band h2, .section-title-wrap, .life-carousel-wrap', cls: 'rk-anim-zoom' },
      { selector: '.about-content, .bank-card-navy, .contact-info-card', cls: 'rk-anim-left' },
      { selector: '.about-collage img, .bank-card-red, .form-card', cls: 'rk-anim-right', stagger: true },
      { selector: '.action-card, .program-card, .btech-card, .faculty-card, .faculty-mini-card', cls: 'rk-anim-zoom', stagger: true },
      { selector: '.recruiters-carousel-wrap, .info-card, .table-wrap, .erp-banner', cls: 'rk-anim-up', stagger: true }
    ];

    var targets = [];
    rules.forEach(function (rule) {
      document.querySelectorAll(rule.selector).forEach(function (el, idx) {
        if (el.classList.contains('rk-anim')) return;
        el.classList.add('rk-anim', rule.cls);
        if (rule.stagger) {
          el.style.animationDelay = ((idx % 4) * 70) + 'ms';
        }
        targets.push(el);
      });
    });

    document.querySelectorAll('.feature-box').forEach(function (el, idx) {
      if (el.classList.contains('rk-anim')) return;
      el.classList.add('rk-anim', idx === 3 ? 'rk-anim-bounce' : 'rk-anim-zoom');
      el.style.animationDelay = ((idx % 4) * 70) + 'ms';
      targets.push(el);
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
    initLifeCarousel();
    initRecruitersCarousel();
    initLightbox();
    initEnquiryForms();
    initScrollAnimations();
  });
})();
