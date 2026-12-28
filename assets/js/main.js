/**
 * Shared UI Controller & Public Page Renderers
 * Connects to /api/* via window.SchoolData.service.
 */
(function (window, document) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  function initNavigation() {
    const toggleBtn = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');
    if (toggleBtn && nav) {
      toggleBtn.addEventListener('click', function () {
        const isOpen = nav.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-link').forEach(function (link) {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href === currentFile || (currentFile === '' && href === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function isPdfAttachment(url) {
    const val = String(url || '').toLowerCase();
    return val.startsWith('/uploads/') || val.endsWith('.pdf');
  }

  async function renderNoticeTicker() {
    const track = document.getElementById('notice-ticker-track');
    const viewport = document.getElementById('notice-ticker-viewport');
    const pauseBtn = document.getElementById('ticker-pause-btn');
    if (!track || !window.SchoolData || !window.SchoolI18n) return;

    const svc = window.SchoolData.service;
    const [notices, papers] = await Promise.all([
      svc.getNotices(),
      svc.getPapers()
    ]);
    const isHi = window.SchoolI18n.getLang() === 'hi';

    const tickerEntries = [];

    notices.forEach(function (n) {
      const hasPdf = isPdfAttachment(n.pdfUrl);
      tickerEntries.push({
        type: hasPdf ? 'pdf' : 'notice',
        badge: hasPdf ? 'PDF' : (isHi ? 'सूचना' : 'Notice'),
        meta: n.date,
        text: isHi ? n.titleHi : n.titleEn,
        href: hasPdf ? svc.resolveFileUrl(n.pdfUrl) : (n.link || 'notices.html'),
        external: hasPdf
      });
    });

    papers.slice(0, 6).forEach(function (p) {
      const resolvedUrl = svc.resolveFileUrl(p.pdfUrl);
      const isPlaceholder = String(p.pdfUrl || '').startsWith('#');
      tickerEntries.push({
        type: 'pdf',
        badge: 'PDF',
        meta: (p.classLevel || '') + ' • ' + (p.examYear || p.year || ''),
        text: isHi ? p.subjectHi : p.subjectEn,
        href: isPlaceholder ? 'academics.html#papers' : resolvedUrl,
        external: !isPlaceholder
      });
    });

    const quickLinks = [
      {
        type: 'link',
        badge: isHi ? 'लिंक' : 'Link',
        meta: 'UPMSP',
        text: isHi ? 'आधिकारिक यूपी बोर्ड पोर्टल (upmsp.edu.in)' : 'UPMSP Official Portal (upmsp.edu.in)',
        href: 'https://upmsp.edu.in/',
        external: true
      },
      {
        type: 'link',
        badge: isHi ? 'लिंक' : 'Link',
        meta: 'DIKSHA',
        text: isHi ? 'दीक्षा ई-लर्निंग पोर्टल (diksha.gov.in)' : 'DIKSHA Digital Textbooks (diksha.gov.in)',
        href: 'https://diksha.gov.in/',
        external: true
      },
      {
        type: 'link',
        badge: isHi ? 'लिंक' : 'Link',
        meta: isHi ? 'प्रवेश' : 'Admissions',
        text: isHi ? 'कक्षा 9 प्रवेश दस्तावेज़ चेकलिस्ट' : 'Class 9 Admission Document Checklist',
        href: 'students.html#admission',
        external: false
      }
    ];
    quickLinks.forEach(function (lnk) { tickerEntries.push(lnk); });

    const itemsHtml = tickerEntries.map(function (entry) {
      const targetAttr = entry.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return (
        '<a class="ticker-item" href="' + escapeHtml(entry.href) + '"' + targetAttr + '>' +
        '<span class="ticker-type-pill ticker-type--' + escapeHtml(entry.type) + '">' + escapeHtml(entry.badge) + '</span>' +
        '<span class="ticker-date">[' + escapeHtml(entry.meta) + ']</span>' +
        '<span>' + escapeHtml(entry.text) + '</span>' +
        '</a>'
      );
    }).join('');

    track.innerHTML = itemsHtml + itemsHtml;

    if (pauseBtn && viewport && !pauseBtn.dataset.bound) {
      pauseBtn.dataset.bound = '1';
      pauseBtn.addEventListener('click', function () {
        const paused = viewport.classList.toggle('paused');
        pauseBtn.setAttribute('aria-pressed', String(paused));
        const hi = paused ? 'चलाएं' : 'रोकें';
        const en = paused ? 'Play' : 'Pause';
        pauseBtn.setAttribute('data-i18n-hi', hi);
        pauseBtn.setAttribute('data-i18n-en', en);
        pauseBtn.textContent = window.SchoolI18n.t(hi, en);
      });
    }
  }

  async function renderHomeNotices() {
    const listTargets = [
      document.getElementById('home-notice-list'),
      document.getElementById('all-notices-list')
    ].filter(Boolean);
    if (listTargets.length === 0 || !window.SchoolData || !window.SchoolI18n) return;

    const classSelect = document.getElementById('notice-class-filter');
    const searchInput = document.getElementById('notice-search-input');
    const targetClass = classSelect ? classSelect.value : 'All';
    const search = searchInput ? searchInput.value.trim() : '';

    const svc = window.SchoolData.service;
    const notices = await svc.getNotices({ targetClass: targetClass, search: search });
    const isHi = window.SchoolI18n.getLang() === 'hi';

    if (notices.length === 0) {
      const emptyHtml =
        '<li class="notice-item"><p class="notice-title">' +
        (isHi ? 'इस फ़िल्टर के लिए कोई सूचना नहीं मिली।' : 'No notices matched the selected filter.') +
        '</p></li>';
      listTargets.forEach(function (el) { el.innerHTML = emptyHtml; });
      return;
    }

    const categoryMeta = {
      exam: { label: isHi ? 'परीक्षा' : 'Exam', cls: 'badge-rose' },
      scholarship: { label: isHi ? 'परिपत्र' : 'Circular', cls: 'badge-navy' },
      admission: { label: isHi ? 'प्रवेश' : 'Admission', cls: 'badge-green' },
      general: { label: isHi ? 'परिपत्र' : 'Circular', cls: 'badge-navy' }
    };

    const calIcon =
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line>' +
      '<line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';

    const html = notices.map(function (n) {
      const title = isHi ? n.titleHi : n.titleEn;
      const meta = categoryMeta[n.category] || { label: isHi ? 'परिपत्र' : 'Circular', cls: 'badge-navy' };
      const classLabel = n.targetClass && n.targetClass !== 'All' ? n.targetClass : (isHi ? 'सभी कक्षा' : 'All');
      const hasPdf = isPdfAttachment(n.pdfUrl);
      const pdfActionHtml = hasPdf
        ? '<div style="margin-top:0.55rem;">' +
          '  <a class="btn btn-outline-dark btn-sm" href="' + escapeHtml(svc.resolveFileUrl(n.pdfUrl)) + '" target="_blank" rel="noopener noreferrer">' +
          (isHi ? 'PDF देखें / डाउनलोड करें ↗' : 'View / Download PDF ↗') +
          '  </a>' +
          '</div>'
        : '';
      return (
        '<li class="notice-item' + (n.urgent ? ' urgent' : '') + '">' +
        '  <div class="notice-meta">' +
        '    <span class="badge ' + meta.cls + '">' + escapeHtml(meta.label) + '</span>' +
        '    <span class="badge badge-slate">' + escapeHtml(classLabel) + '</span>' +
        '    <span class="notice-date-badge">' + calIcon + ' ' + escapeHtml(n.date) + '</span>' +
        (n.urgent ? '<span class="badge badge-saffron">' + (isHi ? 'महत्वपूर्ण' : 'Important') + '</span>' : '') +
        (hasPdf ? '<span class="badge badge-navy">PDF</span>' : '') +
        '  </div>' +
        '  <p class="notice-title">' + escapeHtml(title) + '</p>' +
        pdfActionHtml +
        '</li>'
      );
    }).join('');

    listTargets.forEach(function (el) { el.innerHTML = html; });
  }

  function initHomeNoticeFilters() {
    const classSelect = document.getElementById('notice-class-filter');
    const searchInput = document.getElementById('notice-search-input');
    if (classSelect) {
      classSelect.addEventListener('change', renderHomeNotices);
    }
    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener('input', function () {
        window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(renderHomeNotices, 200);
      });
    }
  }

  async function renderStaffDirectory() {
    const tbody = document.getElementById('staff-table-body');
    if (!tbody || !window.SchoolData || !window.SchoolI18n) return;

    const isHi = window.SchoolI18n.getLang() === 'hi';
    const staff = await window.SchoolData.service.getStaff();

    tbody.innerHTML = staff.map(function (member, idx) {
      return (
        '<tr>' +
        '<td><strong>' + (idx + 1) + '</strong></td>' +
        '<td><strong>' + escapeHtml(isHi ? member.nameHi : member.nameEn) + '</strong></td>' +
        '<td><span class="badge badge-indigo">' + escapeHtml(isHi ? member.roleHi : member.roleEn) + '</span></td>' +
        '<td><span class="badge badge-navy">' + escapeHtml(isHi ? member.subjectHi : member.subjectEn) + '</span></td>' +
        '<td><span class="badge badge-green">' + escapeHtml(member.classes || '9 – 10') + '</span></td>' +
        '<td><span class="badge badge-saffron">' + escapeHtml(member.qual) + '</span></td>' +
        '</tr>'
      );
    }).join('');
  }

  async function renderSchoolProfile() {
    if (!window.SchoolData || !window.SchoolI18n) return;
    const profile = await window.SchoolData.service.getProfile();
    if (!profile) return;
    const isHi = window.SchoolI18n.getLang() === 'hi';

    document.querySelectorAll('[data-profile-field]').forEach(function (el) {
      const key = el.getAttribute('data-profile-field');
      if (key === 'name') el.textContent = isHi ? profile.nameHi : profile.nameEn;
      else if (key === 'address') el.textContent = isHi ? profile.addressHi : profile.addressEn;
      else if (key === 'heroKicker' && (profile.heroKickerHi || profile.heroKickerEn)) {
        el.textContent = isHi ? (profile.heroKickerHi || profile.heroKickerEn) : (profile.heroKickerEn || profile.heroKickerHi);
      } else if (key === 'heroTitle' && (profile.heroTitleHi || profile.heroTitleEn)) {
        el.textContent = isHi ? (profile.heroTitleHi || profile.heroTitleEn) : (profile.heroTitleEn || profile.heroTitleHi);
      } else if (key === 'heroLead' && (profile.heroLeadHi || profile.heroLeadEn)) {
        el.textContent = isHi ? (profile.heroLeadHi || profile.heroLeadEn) : (profile.heroLeadEn || profile.heroLeadHi);
      } else if (key === 'officeHours' && (profile.officeHoursHi || profile.officeHoursEn)) {
        el.textContent = isHi ? (profile.officeHoursHi || profile.officeHoursEn) : (profile.officeHoursEn || profile.officeHoursHi);
      } else if (key === 'enrollmentSummary') {
        el.textContent = isHi
          ? profile.totalStudents + ' (कक्षा 9: ' + profile.class9Students + ' | कक्षा 10: ' + profile.class10Students + ')'
          : profile.totalStudents + ' (Class 9th: ' + profile.class9Students + ' | Class 10th: ' + profile.class10Students + ')';
      } else if (key === 'studentsLabel') {
        el.textContent = isHi
          ? 'कुल विद्यार्थी (कक्षा 9: ' + profile.class9Students + ' • कक्षा 10: ' + profile.class10Students + ')'
          : 'Total Students (Class 9th: ' + profile.class9Students + ' • Class 10th: ' + profile.class10Students + ')';
      } else if (profile[key] !== undefined) {
        el.textContent = String(profile[key]);
      }
    });

    document.querySelectorAll('[data-profile-href]').forEach(function (el) {
      const key = el.getAttribute('data-profile-href');
      if (key === 'phone' && profile.phone) {
        el.setAttribute('href', 'tel:' + String(profile.phone).replace(/\s+/g, ''));
      } else if (key === 'email' && profile.email) {
        el.setAttribute('href', 'mailto:' + String(profile.email).trim());
      }
    });
  }

  async function renderYearlyAdmissions() {
    const tbodyTargets = [
      document.getElementById('home-admissions-tbody'),
      document.getElementById('students-admissions-tbody')
    ].filter(Boolean);
    const barContainer = document.getElementById('home-admissions-bars');
    if (tbodyTargets.length === 0 && !barContainer) return;
    if (!window.SchoolData || !window.SchoolI18n) return;

    const list = await window.SchoolData.service.getAdmissionsStats();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const maxVal = list.reduce(function (m, row) {
      return Math.max(m, Number(row.class9Admissions) || 0);
    }, 1);
    const totalIntake = list.reduce(function (sum, row) {
      return sum + (Number(row.class9Admissions) || 0);
    }, 0);

    document.querySelectorAll('[data-admissions-total]').forEach(function (el) {
      el.textContent = isHi
        ? 'कुल दर्ज प्रवेश: ' + totalIntake
        : 'Total Recorded Intake: ' + totalIntake;
    });

    const rowsHtml = list.length === 0
      ? '<tr><td colspan="3" style="text-align:center;color:var(--ink-600);padding:1rem;">' +
        (isHi ? 'कोई वर्षवार प्रवेश डेटा उपलब्ध नहीं है।' : 'No year-wise admission records available.') +
        '</td></tr>'
      : list.map(function (row) {
        return (
          '<tr>' +
          '<td><span class="badge badge-navy">' + escapeHtml(row.sessionYear) + '</span></td>' +
          '<td><strong style="font-size:1.05rem;color:var(--navy-900);">' + escapeHtml(row.class9Admissions) + '</strong> ' +
            '<span style="font-size:0.82rem;color:var(--ink-600);">' + (isHi ? 'विद्यार्थी' : 'students') + '</span></td>' +
          '<td style="color:var(--text-main);font-size:0.88rem;">' + escapeHtml(row.notes || '—') + '</td>' +
          '</tr>'
        );
      }).join('');

    tbodyTargets.forEach(function (tb) {
      tb.innerHTML = rowsHtml;
    });

    if (barContainer) {
      barContainer.innerHTML = list.map(function (row) {
        const val = Number(row.class9Admissions) || 0;
        const pct = Math.min(100, Math.round((val / maxVal) * 100));
        return (
          '<div style="display:grid;gap:0.35rem;">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;font-size:0.9rem;">' +
          '    <strong style="color:var(--navy-900);">' + (isHi ? 'सत्र ' : 'Session ') + escapeHtml(row.sessionYear) + '</strong>' +
          '    <span class="badge badge-saffron">' + escapeHtml(val) + ' ' + (isHi ? 'प्रवेश' : 'Admitted') + '</span>' +
          '  </div>' +
          '  <div class="pct-bar" style="height:10px;" aria-hidden="true"><div class="pct-bar-fill" style="width:' + pct + '%;"></div></div>' +
          (row.notes ? '<small style="color:var(--ink-600);">' + escapeHtml(row.notes) + '</small>' : '') +
          '</div>'
        );
      }).join('');
    }
  }

  async function renderAcademics() {
    const syllabusContainer = document.getElementById('academics-syllabus-body');
    const timetableContainer = document.getElementById('academics-timetable-body');
    const papersContainer = document.getElementById('academics-papers-grid');
    if (!syllabusContainer || !timetableContainer || !papersContainer) return;

    const activeTabBtn = document.querySelector('.tab-btn.active');
    const activeClass = activeTabBtn ? activeTabBtn.getAttribute('data-class-tab') : '9';
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const svc = window.SchoolData.service;

    const [syllabus, papers] = await Promise.all([
      svc.getPapers(activeClass, 'syllabus'),
      svc.getPapers(activeClass, 'paper')
    ]);

    syllabusContainer.innerHTML = syllabus.map(function (item) {
      const btnText = isHi ? 'PDF देखें' : 'View PDF';
      const resolvedUrl = svc.resolveFileUrl(item.pdfUrl);
      const isPlaceholder = String(item.pdfUrl || '').startsWith('#');
      const linkClass = isPlaceholder ? 'btn btn-outline-dark btn-sm demo-pdf-link' : 'btn btn-outline-dark btn-sm';
      const targetAttr = isPlaceholder ? '' : ' target="_blank" rel="noopener noreferrer"';
      return (
        '<tr>' +
        '<td><span class="badge badge-slate">' + escapeHtml(item.code || item.targetClass || '-') + '</span></td>' +
        '<td><strong>' + escapeHtml(isHi ? item.subjectHi : item.subjectEn) + '</strong></td>' +
        '<td><span class="badge badge-navy">' + escapeHtml(item.boardRef || item.year) + '</span></td>' +
        '<td><a href="' + escapeHtml(resolvedUrl) + '" class="' + linkClass + '"' + targetAttr + '>' + btnText + '</a></td>' +
        '</tr>'
      );
    }).join('');

    const timetable = svc.getTimetable(activeClass);
    timetableContainer.innerHTML = timetable.map(function (row) {
      return (
        '<tr>' +
        '<td><span class="badge badge-slate">' + escapeHtml(row.date) + '</span></td>' +
        '<td>' + escapeHtml(isHi ? row.dayHi : row.dayEn) + '</td>' +
        '<td>' + escapeHtml(row.time) + '</td>' +
        '<td><strong>' + escapeHtml(isHi ? row.subjectHi : row.subjectEn) + '</strong></td>' +
        '</tr>'
      );
    }).join('');

    papersContainer.innerHTML = papers.map(function (p) {
      const dlText = isHi ? 'प्रश्नपत्र खोलें' : 'Open Paper PDF';
      const resolvedUrl = svc.resolveFileUrl(p.pdfUrl);
      const isPlaceholder = String(p.pdfUrl || '').startsWith('#');
      const btnClass = isPlaceholder ? 'btn btn-outline-dark btn-sm demo-pdf-link' : 'btn btn-outline-dark btn-sm';
      const targetAttr = isPlaceholder ? '' : ' target="_blank" rel="noopener noreferrer"';
      return (
        '<article class="card card-navy-top">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.55rem;">' +
        '    <span class="badge badge-navy">' + (isHi ? 'कक्षा ' : 'Class ') + escapeHtml(p.classLevel) + '</span>' +
        '    <span class="badge badge-saffron">' + escapeHtml(p.year) + (p.set ? ' • ' + escapeHtml(p.set) : '') + '</span>' +
        '  </div>' +
        '  <h3 style="margin:0 0 0.85rem;font-size:1rem;">' + escapeHtml(isHi ? p.subjectHi : p.subjectEn) + '</h3>' +
        '  <a href="' + escapeHtml(resolvedUrl) + '" class="' + btnClass + '"' + targetAttr + '>' + dlText + '</a>' +
        '</article>'
      );
    }).join('');
  }

  function initAcademicsTabs() {
    const tabBar = document.getElementById('academics-tab-bar');
    if (!tabBar) return;

    tabBar.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-class-tab]');
      if (!btn) return;
      tabBar.querySelectorAll('[data-class-tab]').forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderAcademics();
    });

    document.addEventListener('click', function (e) {
      if (e.target.closest('.demo-pdf-link')) {
        e.preventDefault();
        showToast(window.SchoolI18n.t(
          'नमूना प्रविष्टि: वास्तविक PDF जोड़ने के लिए Admin पोर्टल से फ़ाइल अपलोड करें।',
          'Sample entry: Upload a PDF in the Admin portal to attach a live file.'
        ));
      }
    });
  }

  function getRankStyle(rank, isHi) {
    const r = Number(rank);
    if (r === 1) return { badgeCls: 'topper-rank--1', avatarCls: 'topper-initials--1', label: isHi ? '🥇 रैंक 1 • स्वर्ण' : '🥇 Rank 1 • Gold' };
    if (r === 2) return { badgeCls: 'topper-rank--2', avatarCls: 'topper-initials--2', label: isHi ? '🥈 रैंक 2 • रजत' : '🥈 Rank 2 • Silver' };
    if (r === 3) return { badgeCls: 'topper-rank--3', avatarCls: 'topper-initials--3', label: isHi ? '🥉 रैंक 3 • कांस्य' : '🥉 Rank 3 • Bronze' };
    return { badgeCls: 'topper-rank--other', avatarCls: 'topper-initials--other', label: (isHi ? 'रैंक #' : 'Rank #') + r };
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  async function renderToppers() {
    const targets = [
      document.getElementById('toppers-grid'),
      document.getElementById('home-toppers-grid')
    ].filter(Boolean);
    if (targets.length === 0 || !window.SchoolData || !window.SchoolI18n) return;

    const toppers = await window.SchoolData.service.getToppers();
    const isHi = window.SchoolI18n.getLang() === 'hi';

    const cardsHtml = toppers.map(function (t) {
      const style = getRankStyle(t.rank, isHi);
      const pctNum = Math.min(100, Math.max(0, parseFloat(String(t.percentage || '0').replace('%', '')) || 0));
      const displayName = isHi ? t.nameHi : t.nameEn;
      const initials = getInitials(t.nameEn || t.nameHi);

      return (
        '<article class="card card-accent-top topper-card">' +
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">' +
        '    <span class="topper-rank-badge ' + style.badgeCls + '">' + escapeHtml(style.label) + '</span>' +
        '    <span class="badge badge-green">' + (isHi ? 'बोर्ड ' : 'Board ') + escapeHtml(t.year) + '</span>' +
        '  </div>' +
        '  <div class="topper-initials-avatar ' + style.avatarCls + '" aria-hidden="true">' + escapeHtml(initials) + '</div>' +
        '  <h3 style="margin:0.1rem 0 0;font-size:1.08rem;font-weight:800;text-align:center;">' + escapeHtml(displayName) + '</h3>' +
        '  <div class="topper-score-row">' +
        '    <div class="topper-score">' + escapeHtml(t.percentage) + '</div>' +
        '    <span class="topper-marks-pill">' + escapeHtml(String(t.marks || '').replace(/\s*\/\s*/, '/')) + '</span>' +
        '  </div>' +
        '  <div class="pct-bar" aria-hidden="true"><div class="pct-bar-fill" style="width:' + pctNum + '%;"></div></div>' +
        '  <p style="margin:0;font-size:0.8rem;color:var(--text-main);font-weight:500;">' +
             escapeHtml(isHi ? t.streamHi : t.streamEn) + '</p>' +
        '</article>'
      );
    }).join('');

    targets.forEach(function (grid) {
      grid.innerHTML = cardsHtml;
    });
  }

  function initAdmissionChecklist() {
    const list = document.getElementById('admission-checklist');
    const progressEl = document.getElementById('checklist-progress');
    if (!list) return;

    function updateProgress() {
      const boxes = list.querySelectorAll('input[type="checkbox"]');
      const checked = list.querySelectorAll('input[type="checkbox"]:checked').length;
      if (progressEl) {
        progressEl.textContent = checked + ' / ' + boxes.length;
      }
      boxes.forEach(function (box) {
        const li = box.closest('.checklist-item');
        if (li) li.classList.toggle('checked', box.checked);
      });
    }

    list.addEventListener('change', updateProgress);
    updateProgress();
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const nameEl = document.getElementById('inq-name');
      const phoneEl = document.getElementById('inq-phone');
      const topicEl = document.getElementById('inq-topic');
      const msgEl = document.getElementById('inq-msg');
      const submitBtn = document.getElementById('inq-submit-btn') || form.querySelector('button[type="submit"]');

      const payload = {
        name: nameEl ? nameEl.value.trim() : '',
        phone: phoneEl ? phoneEl.value.trim() : '',
        topic: topicEl ? topicEl.value : 'general',
        message: msgEl ? msgEl.value.trim() : ''
      };

      if (submitBtn) submitBtn.disabled = true;
      try {
        await window.SchoolData.service.submitInquiry(payload);
        form.reset();
        showToast(window.SchoolI18n.t(
          'आपका संदेश सफलतापूर्वक दर्ज कर लिया गया है।',
          'Your inquiry has been submitted successfully.'
        ));
      } catch (err) {
        showToast(
          (err && err.message) ||
          window.SchoolI18n.t(
            'संदेश भेजने में त्रुटि हुई। कृपया विवरण जांचें।',
            'Failed to submit inquiry. Please verify your details.'
          )
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  async function renderAllDynamic() {
    await Promise.all([
      renderSchoolProfile(),
      renderYearlyAdmissions(),
      renderStaffDirectory(),
      renderNoticeTicker(),
      renderHomeNotices(),
      renderAcademics(),
      renderToppers()
    ]);
  }

  function initLiveRefreshListeners() {
    if (typeof window.BroadcastChannel === 'function') {
      const channel = new window.BroadcastChannel('ghs_roravar_updates');
      channel.addEventListener('message', function () {
        renderAllDynamic();
      });
    }

    window.addEventListener('storage', function (e) {
      if (e.key === 'ghs_roravar_last_update') {
        renderAllDynamic();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        renderAllDynamic();
      }
    });
  }

  function init() {
    initNavigation();
    initHomeNoticeFilters();
    initAcademicsTabs();
    initAdmissionChecklist();
    initContactForm();
    initLiveRefreshListeners();
    renderAllDynamic();

    document.addEventListener('school:langchange', renderAllDynamic);
  }

  window.SchoolApp = {
    showToast: showToast,
    escapeHtml: escapeHtml,
    renderAllDynamic: renderAllDynamic
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
