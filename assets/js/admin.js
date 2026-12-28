/**
 * Admin Control Panel Controller
 * Handles JWT authentication, Security/Credentials updates, and full CRUD
 * for Notices, Staff Directory, 2026 Toppers, Syllabus/Papers, and School Profile.
 */
(function (window, document) {
  'use strict';

  function getEsc() {
    return window.SchoolApp ? window.SchoolApp.escapeHtml : function (v) { return String(v || ''); };
  }

  function notify(hi, en) {
    if (window.SchoolApp && window.SchoolI18n) {
      window.SchoolApp.showToast(window.SchoolI18n.t(hi, en));
    }
  }

  function broadcastAdminUpdate(topic) {
    try {
      if (typeof window.BroadcastChannel === 'function') {
        const channel = new window.BroadcastChannel('ghs_roravar_updates');
        channel.postMessage({ topic: topic || 'all', ts: Date.now() });
        channel.close();
      }
      window.localStorage.setItem('ghs_roravar_last_update', Date.now() + ':' + (topic || 'all'));
    } catch (_) {
      // Ignore broadcast errors
    }
    if (window.SchoolApp && typeof window.SchoolApp.renderAllDynamic === 'function') {
      window.SchoolApp.renderAllDynamic();
    }
  }

  function handleError(err) {
    if (err && err.status === 401 && window.SchoolData.service.getToken()) {
      window.SchoolData.service.logout();
      updateAuthUI();
    }
    const msg = (err && err.message) ? err.message : 'Operation failed';
    if (window.SchoolApp) {
      window.SchoolApp.showToast(msg);
    }
  }

  function confirmDelete(hiMsg, enMsg) {
    const dialog = document.getElementById('confirm-delete-dialog');
    const msgEl = document.getElementById('confirm-delete-message');
    const okBtn = document.getElementById('confirm-delete-ok');
    const cancelBtn = document.getElementById('confirm-delete-cancel');
    const text = window.SchoolI18n ? window.SchoolI18n.t(hiMsg, enMsg) : enMsg;

    if (!dialog || typeof dialog.showModal !== 'function') {
      return Promise.resolve(window.confirm(text));
    }

    msgEl.textContent = text;
    return new Promise(function (resolve) {
      function cleanup(result) {
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        dialog.removeEventListener('cancel', onCancel);
        if (dialog.open) dialog.close();
        resolve(result);
      }
      function onOk() { cleanup(true); }
      function onCancel() { cleanup(false); }

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      dialog.addEventListener('cancel', onCancel);
      dialog.showModal();
    });
  }

  function updateAuthUI() {
    const loginCard = document.getElementById('admin-login-card');
    const sessionBar = document.getElementById('admin-session-bar');
    const userLabel = document.getElementById('admin-user-label');
    const workspace = document.getElementById('admin-workspace');
    if (!loginCard || !sessionBar || !workspace) return;

    const user = window.SchoolData.service.getUser();
    const token = window.SchoolData.service.getToken();
    const isLoggedIn = Boolean(token && user);

    loginCard.style.display = isLoggedIn ? 'none' : 'block';
    sessionBar.style.display = isLoggedIn ? 'flex' : 'none';
    workspace.style.display = isLoggedIn ? 'block' : 'none';

    if (isLoggedIn && userLabel) {
      userLabel.textContent = user.username + ' (' + user.role + ')';
    }
    const currentUserField = document.getElementById('secCurrentUsername');
    if (currentUserField) {
      currentUserField.value = isLoggedIn ? user.username : '';
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const username = form.username.value.trim();
    const password = form.password.value;
    const errBox = document.getElementById('login-error-box');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (errBox) {
      errBox.style.display = 'none';
      errBox.textContent = '';
    }
    if (submitBtn) submitBtn.disabled = true;

    try {
      await window.SchoolData.service.login(username, password);
      form.reset();
      updateAuthUI();
      await renderAllAdmin();
      notify('प्रवेश सफल रहा।', 'Login successful.');
    } catch (err) {
      if (errBox) {
        errBox.textContent = (err && err.message) ? err.message : 'Login failed.';
        errBox.style.display = 'block';
      }
      handleError(err);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  /* ========================================================================
     1. NOTICES CRUD (+ Publish / Unpublish)
     ======================================================================== */
  function hasNoticePdf(pdfUrl) {
    const val = String(pdfUrl || '').toLowerCase();
    return val.startsWith('/uploads/') || val.endsWith('.pdf');
  }

  function resetNoticePdfPreview() {
    const wrap = document.getElementById('notice-current-pdf');
    const rm = document.getElementById('noticeRemovePdf');
    const fileInput = document.getElementById('noticePdfFile');
    if (wrap) wrap.style.display = 'none';
    if (rm) rm.checked = false;
    if (fileInput) fileInput.value = '';
  }

  async function renderAdminNotices() {
    const tbody = document.getElementById('admin-notices-tbody');
    if (!tbody || !window.SchoolData || !window.SchoolData.service.getToken()) return;

    const svc = window.SchoolData.service;
    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const notices = await svc.getNotices({ includeUnpublished: true });

    tbody.innerHTML = notices.map(function (n) {
      const pubBadge = n.isPublished
        ? '<span class="badge badge-green">' + (isHi ? 'प्रकाशित' : 'Published') + '</span>'
        : '<span class="badge badge-slate">' + (isHi ? 'ड्राफ़्ट' : 'Unpublished') + '</span>';
      const toggleLabel = n.isPublished
        ? (isHi ? 'रोकें' : 'Unpublish')
        : (isHi ? 'प्रकाशित करें' : 'Publish');

      const pdfBadgeHtml = hasNoticePdf(n.pdfUrl)
        ? '<div style="margin-top:0.35rem;display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">' +
          '  <a href="' + esc(svc.resolveFileUrl(n.pdfUrl)) + '" target="_blank" rel="noopener noreferrer" class="badge badge-navy" style="text-decoration:none;">PDF ↗</a>' +
          '  <button type="button" class="btn btn-outline-dark btn-sm" style="padding:0.15rem 0.45rem;font-size:0.72rem;" data-remove-notice-pdf="' + esc(n.id) + '">' + (isHi ? 'PDF हटाएं' : 'Remove PDF') + '</button>' +
          '</div>'
        : '';

      return (
        '<tr>' +
        '<td>' + esc(n.date) + '<br>' + pubBadge + '</td>' +
        '<td><span class="badge badge-navy">' + esc(n.targetClass || 'All') + '</span> <span class="badge badge-saffron">' + esc(n.category) + '</span>' + (n.urgent ? ' ★' : '') + '</td>' +
        '<td>' + esc(isHi ? n.titleHi : n.titleEn) + pdfBadgeHtml + '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-toggle-notice="' + esc(n.id) + '" data-published="' + String(Boolean(n.isPublished)) + '">' + toggleLabel + '</button> ' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-edit-notice="' + esc(n.id) + '">' + (isHi ? 'संपादित' : 'Edit') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-notice="' + esc(n.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  async function handleNoticeSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const fileInput = document.getElementById('noticePdfFile');
    const removePdfEl = document.getElementById('noticeRemovePdf');
    const pdfFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
    const removePdf = Boolean(removePdfEl && removePdfEl.checked && !pdfFile);

    const payload = {
      id: form.noticeId.value.trim() || null,
      date: form.noticeDate.value,
      targetClass: form.noticeClass.value,
      category: form.noticeCategory.value,
      urgent: form.noticeUrgent.checked,
      isPublished: form.noticePublished.checked,
      titleHi: form.noticeTitleHi.value.trim(),
      titleEn: form.noticeTitleEn.value.trim(),
      link: form.noticeLink.value.trim() || '',
      pdfFile: pdfFile,
      removePdf: removePdf
    };

    try {
      await window.SchoolData.service.saveNotice(payload);
      form.reset();
      form.noticeId.value = '';
      form.noticePublished.checked = true;
      resetNoticePdfPreview();
      await renderAdminNotices();
      broadcastAdminUpdate('notices');
      notify('सूचना सफलतापूर्वक सहेजी गई।', 'Notice saved successfully.');
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     2. STAFF DIRECTORY CRUD + REORDER
     ======================================================================== */
  async function renderAdminStaff() {
    const tbody = document.getElementById('admin-staff-tbody');
    if (!tbody || !window.SchoolData) return;

    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const staff = await window.SchoolData.service.getStaff();

    tbody.innerHTML = staff.map(function (s, idx) {
      return (
        '<tr>' +
        '<td><strong>' + (idx + 1) + '</strong></td>' +
        '<td><strong>' + esc(isHi ? s.nameHi : s.nameEn) + '</strong><br><small style="color:var(--ink-600);">' + esc(s.qual) + '</small></td>' +
        '<td><span class="badge badge-indigo">' + esc(isHi ? s.roleHi : s.roleEn) + '</span> <span class="badge badge-navy">' + esc(isHi ? s.subjectHi : s.subjectEn) + '</span></td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-move-staff="' + esc(s.id) + '" data-dir="up"' + (idx === 0 ? ' disabled' : '') + ' aria-label="Move up">↑</button> ' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-move-staff="' + esc(s.id) + '" data-dir="down"' + (idx === staff.length - 1 ? ' disabled' : '') + ' aria-label="Move down">↓</button>' +
        '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-edit-staff="' + esc(s.id) + '">' + (isHi ? 'संपादित' : 'Edit') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-staff="' + esc(s.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  async function handleStaffSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const payload = {
      id: form.staffId.value.trim() || null,
      nameEn: form.staffNameEn.value.trim(),
      nameHi: form.staffNameHi.value.trim(),
      roleEn: form.staffRoleEn.value.trim(),
      roleHi: form.staffRoleHi.value.trim(),
      subjectEn: form.staffSubjectEn.value.trim(),
      subjectHi: form.staffSubjectHi.value.trim(),
      qual: form.staffQual.value.trim(),
      classes: form.staffClasses.value.trim() || '9 – 10'
    };

    try {
      await window.SchoolData.service.saveStaff(payload);
      form.reset();
      form.staffId.value = '';
      form.staffClasses.value = '9 – 10';
      await renderAdminStaff();
      broadcastAdminUpdate('staff');
      notify('शिक्षक विवरण सहेजा गया।', 'Staff record saved.');
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     3. TOPPERS CRUD
     ======================================================================== */
  async function renderAdminToppers() {
    const tbody = document.getElementById('admin-toppers-tbody');
    if (!tbody || !window.SchoolData) return;

    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const toppers = await window.SchoolData.service.getToppers();

    tbody.innerHTML = toppers.map(function (t) {
      return (
        '<tr>' +
        '<td>#' + esc(t.rank) + '</td>' +
        '<td>' + esc(isHi ? t.nameHi : t.nameEn) + '</td>' +
        '<td>' + esc(t.percentage) + ' (' + esc(t.marks) + ')</td>' +
        '<td>' + esc(t.year) + '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-edit-topper="' + esc(t.id) + '">' + (isHi ? 'संपादित' : 'Edit') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-topper="' + esc(t.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  async function handleTopperSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const payload = {
      id: form.topperId.value.trim() || null,
      rank: Number(form.topperRank.value),
      year: form.topperYear.value.trim(),
      nameHi: form.topperNameHi.value.trim(),
      nameEn: form.topperNameEn.value.trim(),
      percentage: form.topperPercent.value.trim(),
      marks: form.topperMarks.value.trim(),
      streamHi: form.topperStreamHi.value.trim(),
      streamEn: form.topperStreamEn.value.trim()
    };

    try {
      await window.SchoolData.service.saveTopper(payload);
      form.reset();
      form.topperId.value = '';
      await renderAdminToppers();
      broadcastAdminUpdate('toppers');
      notify('टॉपर विवरण सहेजा गया।', 'Topper record saved.');
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     4. PAPERS & SYLLABUS PDF CRUD (+ /api/upload)
     ======================================================================== */
  async function renderAdminPapers() {
    const tbody = document.getElementById('admin-syllabus-tbody');
    if (!tbody || !window.SchoolData) return;

    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const list = await window.SchoolData.service.getPapers();

    tbody.innerHTML = list.map(function (s) {
      return (
        '<tr>' +
        '<td><span class="badge badge-navy">' + esc(s.classLevel) + '</span> <span class="badge badge-slate">' + esc(s.type) + '</span></td>' +
        '<td>' + esc(isHi ? s.subjectHi : s.subjectEn) + '</td>' +
        '<td>' + esc(s.examYear || s.year) + '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-edit-syllabus="' + esc(s.id) + '">' + (isHi ? 'संपादित' : 'Edit') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-syllabus="' + esc(s.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  async function handleFileUpload(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) return;

    try {
      const uploaded = await window.SchoolData.service.uploadFile(file);
      const pdfUrlInput = document.getElementById('syllabusPdfUrl');
      if (pdfUrlInput) {
        pdfUrlInput.value = uploaded.url;
      }
      notify('फ़ाइल सफलतापूर्वक अपलोड हुई।', 'File uploaded successfully.');
    } catch (err) {
      handleError(err);
      input.value = '';
    }
  }

  async function handlePaperSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const payload = {
      id: form.syllabusId.value.trim() || null,
      type: form.paperType ? form.paperType.value : 'syllabus',
      classLevel: form.syllabusClass.value,
      subjectHi: form.syllabusSubjectHi.value.trim(),
      subjectEn: form.syllabusSubjectEn.value.trim(),
      year: form.syllabusBoardRef.value.trim(),
      pdfUrl: form.syllabusPdfUrl.value.trim()
    };

    try {
      await window.SchoolData.service.savePaper(payload);
      form.reset();
      form.syllabusId.value = '';
      await renderAdminPapers();
      broadcastAdminUpdate('papers');
      notify('दस्तावेज़ प्रविष्टि सहेजी गई।', 'Paper/Syllabus entry saved.');
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     5. YEAR-WISE CLASS 9 ADMISSIONS & SITE CONTROL
     ======================================================================== */
  async function renderAdminAdmissions() {
    const tbody = document.getElementById('admin-admissions-tbody');
    if (!tbody || !window.SchoolData) return;

    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const list = await window.SchoolData.service.getAdmissionsStats();

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="4" style="text-align:center;color:var(--ink-600);padding:1rem;">' +
        (isHi ? 'कोई वर्षवार प्रवेश रिकॉर्ड नहीं है।' : 'No yearly admission records yet.') +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(function (item) {
      return (
        '<tr>' +
        '<td><span class="badge badge-navy">' + esc(item.sessionYear) + '</span></td>' +
        '<td><strong>' + esc(item.class9Admissions) + '</strong></td>' +
        '<td style="font-size:0.84rem;color:var(--ink-600);">' + esc(item.notes || '—') + '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-outline-dark btn-sm" data-edit-admission="' + esc(item.id) + '">' + (isHi ? 'संपादित' : 'Edit') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-admission="' + esc(item.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  async function handleAdmissionSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const payload = {
      id: form.admissionId.value.trim() || null,
      sessionYear: form.sessionYear.value.trim(),
      class9Admissions: Number(form.class9Admissions.value),
      notes: form.notes.value.trim()
    };

    try {
      await window.SchoolData.service.saveAdmissionStat(payload);
      form.reset();
      form.admissionId.value = '';
      await renderAdminAdmissions();
      broadcastAdminUpdate('admissions');
      notify('वर्षवार प्रवेश रिकॉर्ड सहेजा गया।', 'Yearly admission record saved.');
    } catch (err) {
      handleError(err);
    }
  }

  async function renderAdminProfile() {
    const form = document.getElementById('admin-profile-form');
    if (!form || !window.SchoolData) return;

    const p = await window.SchoolData.service.getProfile();
    if (!p) return;

    form.nameEn.value = p.nameEn || '';
    form.nameHi.value = p.nameHi || '';
    form.addressEn.value = p.addressEn || '';
    form.addressHi.value = p.addressHi || '';
    form.udiseCode.value = p.udiseCode || '';
    form.upmspCode.value = p.upmspCode || '';
    form.email.value = p.email || '';
    form.phone.value = p.phone || '';
    if (form.establishedDate) form.establishedDate.value = p.establishedDate || '';
    if (form.heroKickerHi) form.heroKickerHi.value = p.heroKickerHi || '';
    if (form.heroKickerEn) form.heroKickerEn.value = p.heroKickerEn || '';
    if (form.heroTitleHi) form.heroTitleHi.value = p.heroTitleHi || '';
    if (form.heroTitleEn) form.heroTitleEn.value = p.heroTitleEn || '';
    if (form.heroLeadHi) form.heroLeadHi.value = p.heroLeadHi || '';
    if (form.heroLeadEn) form.heroLeadEn.value = p.heroLeadEn || '';
    if (form.officeHoursHi) form.officeHoursHi.value = p.officeHoursHi || '';
    if (form.officeHoursEn) form.officeHoursEn.value = p.officeHoursEn || '';
    form.totalStudents.value = p.totalStudents ?? 98;
    form.class9Students.value = p.class9Students ?? 52;
    form.class10Students.value = p.class10Students ?? 46;
    form.boardPassRate.value = p.boardPassRate || '94%';
    form.teachingStaffCount.value = p.teachingStaffCount ?? 3;
    form.classroomsCount.value = p.classroomsCount ?? 4;
    form.scienceLabsCount.value = p.scienceLabsCount ?? 1;
    form.computerLabStatus.value = p.computerLabStatus || '';
    form.libraryStatus.value = p.libraryStatus || '';
    form.playgroundStatus.value = p.playgroundStatus || '';
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const payload = {
      nameEn: form.nameEn.value.trim(),
      nameHi: form.nameHi.value.trim(),
      addressEn: form.addressEn.value.trim(),
      addressHi: form.addressHi.value.trim(),
      udiseCode: form.udiseCode.value.trim(),
      upmspCode: form.upmspCode.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      establishedDate: form.establishedDate ? form.establishedDate.value.trim() : undefined,
      heroKickerHi: form.heroKickerHi ? form.heroKickerHi.value.trim() : undefined,
      heroKickerEn: form.heroKickerEn ? form.heroKickerEn.value.trim() : undefined,
      heroTitleHi: form.heroTitleHi ? form.heroTitleHi.value.trim() : undefined,
      heroTitleEn: form.heroTitleEn ? form.heroTitleEn.value.trim() : undefined,
      heroLeadHi: form.heroLeadHi ? form.heroLeadHi.value.trim() : undefined,
      heroLeadEn: form.heroLeadEn ? form.heroLeadEn.value.trim() : undefined,
      officeHoursHi: form.officeHoursHi ? form.officeHoursHi.value.trim() : undefined,
      officeHoursEn: form.officeHoursEn ? form.officeHoursEn.value.trim() : undefined,
      totalStudents: Number(form.totalStudents.value),
      class9Students: Number(form.class9Students.value),
      class10Students: Number(form.class10Students.value),
      boardPassRate: form.boardPassRate.value.trim(),
      teachingStaffCount: Number(form.teachingStaffCount.value),
      classroomsCount: Number(form.classroomsCount.value),
      scienceLabsCount: Number(form.scienceLabsCount.value),
      computerLabStatus: form.computerLabStatus.value.trim(),
      libraryStatus: form.libraryStatus.value.trim(),
      playgroundStatus: form.playgroundStatus.value.trim()
    };

    try {
      await window.SchoolData.service.saveProfile(payload);
      await renderAdminProfile();
      broadcastAdminUpdate('profile');
      notify('विद्यालय प्रोफ़ाइल एवं आंकड़े सहेजे गए।', 'School profile and statistics saved.');
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     6. SECURITY / CREDENTIALS UPDATE
     ======================================================================== */
  function setSecurityFeedback(message, isError) {
    const box = document.getElementById('security-feedback');
    if (!box) return;
    box.style.display = 'block';
    box.style.borderLeftColor = isError ? 'var(--red-700)' : 'var(--emerald-600)';
    box.style.background = isError ? 'var(--red-100)' : 'var(--emerald-50)';
    box.style.color = isError ? 'var(--red-700)' : 'var(--emerald-700)';
    box.textContent = message;
  }

  async function handleCredentialsSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const currentPassword = form.currentPassword.value;
    const newUsername = form.newUsername.value.trim();
    const newPassword = form.newPassword.value;
    const confirmPassword = form.confirmPassword.value;

    if (!newUsername && !newPassword) {
      setSecurityFeedback(window.SchoolI18n.t(
        'कृपया नया यूज़रनेम या नया पासवर्ड दर्ज करें।',
        'Please enter a new username and/or a new password.'
      ), true);
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setSecurityFeedback(window.SchoolI18n.t(
        'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।',
        'New password and confirm password do not match.'
      ), true);
      return;
    }

    try {
      const res = await window.SchoolData.service.updateCredentials({
        currentPassword: currentPassword,
        newUsername: newUsername || undefined,
        newPassword: newPassword || undefined
      });
      form.reset();
      updateAuthUI();
      setSecurityFeedback(window.SchoolI18n.t(
        'क्रेडेंशियल्स सफलतापूर्वक अपडेट हो गए और नया सत्र टोकन जारी किया गया है (' + res.user.username + ')।',
        'Credentials updated and fresh session token issued for "' + res.user.username + '".'
      ), false);
      notify('खाता सुरक्षा विवरण अपडेट किए गए।', 'Credentials updated successfully.');
    } catch (err) {
      setSecurityFeedback(err.message || 'Failed to update credentials.', true);
    }
  }

  /* ========================================================================
     TABLE ACTIONS & ADMIN TABS
     ======================================================================== */
  async function handleTableActions(event) {
    const svc = window.SchoolData.service;

    try {
      const toggleNoticeId = event.target.getAttribute('data-toggle-notice');
      if (toggleNoticeId) {
        const currentlyPublished = event.target.getAttribute('data-published') === 'true';
        await svc.saveNotice({ id: toggleNoticeId, isPublished: !currentlyPublished });
        await renderAdminNotices();
        broadcastAdminUpdate('notices');
        notify(
          !currentlyPublished ? 'सूचना प्रकाशित की गई।' : 'सूचना अनप्रकाशित की गई।',
          !currentlyPublished ? 'Notice published.' : 'Notice unpublished.'
        );
        return;
      }

      const removePdfNoticeId = event.target.getAttribute('data-remove-notice-pdf');
      if (removePdfNoticeId) {
        const ok = await confirmDelete('क्या आप इस सूचना से संलग्न PDF हटाना चाहते हैं?', 'Remove the attached PDF from this notice?');
        if (!ok) return;
        await svc.saveNotice({ id: removePdfNoticeId, removePdf: true });
        await renderAdminNotices();
        broadcastAdminUpdate('notices');
        notify('संलग्न PDF हटा दिया गया।', 'Attached PDF removed.');
        return;
      }

      const editNoticeId = event.target.getAttribute('data-edit-notice');
      if (editNoticeId) {
        const list = await svc.getNotices({ includeUnpublished: true });
        const item = list.find(function (n) { return n.id === editNoticeId; });
        const form = document.getElementById('admin-notice-form');
        if (item && form) {
          form.noticeId.value = item.id;
          form.noticeDate.value = item.date;
          form.noticeClass.value = item.targetClass || 'All';
          form.noticeCategory.value = item.category;
          form.noticeUrgent.checked = Boolean(item.urgent);
          form.noticePublished.checked = Boolean(item.isPublished);
          form.noticeTitleHi.value = item.titleHi;
          form.noticeTitleEn.value = item.titleEn;
          form.noticeLink.value = hasNoticePdf(item.pdfUrl) ? '' : (item.pdfUrl || '');
          resetNoticePdfPreview();
          if (hasNoticePdf(item.pdfUrl)) {
            const wrap = document.getElementById('notice-current-pdf');
            const lnk = document.getElementById('notice-current-pdf-link');
            if (lnk) {
              lnk.href = svc.resolveFileUrl(item.pdfUrl);
              lnk.textContent = 'View Current PDF ↗';
            }
            if (wrap) wrap.style.display = 'flex';
          }
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const delNoticeId = event.target.getAttribute('data-del-notice');
      if (delNoticeId) {
        const ok = await confirmDelete('क्या आप वाकई इस सूचना को हटाना चाहते हैं?', 'Are you sure you want to delete this notice?');
        if (!ok) return;
        await svc.deleteNotice(delNoticeId);
        await renderAdminNotices();
        broadcastAdminUpdate('notices');
        notify('सूचना हटा दी गई।', 'Notice deleted.');
        return;
      }

      const moveStaffId = event.target.getAttribute('data-move-staff');
      if (moveStaffId) {
        const dir = event.target.getAttribute('data-dir');
        const staffList = await svc.getStaff();
        const idx = staffList.findIndex(function (s) { return s.id === moveStaffId; });
        const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
        if (idx !== -1 && swapIdx >= 0 && swapIdx < staffList.length) {
          const orderedIds = staffList.map(function (s) { return Number(s.id); });
          const tmp = orderedIds[idx];
          orderedIds[idx] = orderedIds[swapIdx];
          orderedIds[swapIdx] = tmp;
          await svc.reorderStaff(orderedIds);
          await renderAdminStaff();
          broadcastAdminUpdate('staff');
          notify('संकाय क्रम अपडेट किया गया।', 'Staff order updated.');
        }
        return;
      }

      const editStaffId = event.target.getAttribute('data-edit-staff');
      if (editStaffId) {
        const staffList = await svc.getStaff();
        const item = staffList.find(function (s) { return s.id === editStaffId; });
        const form = document.getElementById('admin-staff-form');
        if (item && form) {
          form.staffId.value = item.id;
          form.staffNameEn.value = item.nameEn;
          form.staffNameHi.value = item.nameHi;
          form.staffRoleEn.value = item.roleEn;
          form.staffRoleHi.value = item.roleHi;
          form.staffSubjectEn.value = item.subjectEn;
          form.staffSubjectHi.value = item.subjectHi;
          form.staffQual.value = item.qual;
          form.staffClasses.value = item.classes || '9 – 10';
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const delStaffId = event.target.getAttribute('data-del-staff');
      if (delStaffId) {
        const ok = await confirmDelete('क्या आप इस शिक्षक प्रविष्टि को हटाना चाहते हैं?', 'Are you sure you want to delete this staff member?');
        if (!ok) return;
        await svc.deleteStaff(delStaffId);
        await renderAdminStaff();
        broadcastAdminUpdate('staff');
        notify('शिक्षक प्रविष्टि हटा दी गई।', 'Staff member deleted.');
        return;
      }

      const editTopperId = event.target.getAttribute('data-edit-topper');
      if (editTopperId) {
        const list = await svc.getToppers();
        const item = list.find(function (t) { return t.id === editTopperId; });
        const form = document.getElementById('admin-topper-form');
        if (item && form) {
          form.topperId.value = item.id;
          form.topperRank.value = item.rank;
          form.topperYear.value = item.year;
          form.topperNameHi.value = item.nameHi;
          form.topperNameEn.value = item.nameEn;
          form.topperPercent.value = item.percentage;
          form.topperMarks.value = item.marks;
          form.topperStreamHi.value = item.streamHi;
          form.topperStreamEn.value = item.streamEn;
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const delTopperId = event.target.getAttribute('data-del-topper');
      if (delTopperId) {
        const ok = await confirmDelete('क्या आप इस टॉपर रिकॉर्ड को हटाना चाहते हैं?', 'Are you sure you want to delete this topper record?');
        if (!ok) return;
        await svc.deleteTopper(delTopperId);
        await renderAdminToppers();
        broadcastAdminUpdate('toppers');
        notify('टॉपर प्रविष्टि हटा दी गई।', 'Topper record deleted.');
        return;
      }

      const editSylId = event.target.getAttribute('data-edit-syllabus');
      if (editSylId) {
        const list = await svc.getPapers();
        const item = list.find(function (s) { return s.id === editSylId; });
        const form = document.getElementById('admin-syllabus-form');
        if (item && form) {
          form.syllabusId.value = item.id;
          if (form.paperType) form.paperType.value = item.type || 'syllabus';
          form.syllabusClass.value = item.classLevel || '10th';
          form.syllabusSubjectHi.value = item.subjectHi;
          form.syllabusSubjectEn.value = item.subjectEn;
          form.syllabusBoardRef.value = item.examYear || item.boardRef || '';
          form.syllabusPdfUrl.value = item.pdfUrl;
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const delSylId = event.target.getAttribute('data-del-syllabus');
      if (delSylId) {
        const ok = await confirmDelete('क्या आप इस दस्तावेज़ को हटाना चाहते हैं?', 'Are you sure you want to delete this document?');
        if (!ok) return;
        await svc.deletePaper(delSylId);
        await renderAdminPapers();
        broadcastAdminUpdate('papers');
        notify('दस्तावेज़ प्रविष्टि हटा दी गई।', 'Document deleted.');
        return;
      }

      const saveInqId = event.target.getAttribute('data-save-inquiry');
      if (saveInqId) {
        const row = event.target.closest('tr');
        const statusSel = row ? row.querySelector('[data-inquiry-status]') : null;
        const noteInput = row ? row.querySelector('[data-inquiry-note]') : null;
        await svc.updateInquiryStatus(saveInqId, {
          status: statusSel ? statusSel.value : 'new',
          adminNote: noteInput ? noteInput.value.trim() : ''
        });
        await renderAdminInquiries();
        notify('पूछताछ की स्थिति सहेजी गई।', 'Enquiry status updated.');
        return;
      }

      const delInqId = event.target.getAttribute('data-del-inquiry');
      if (delInqId) {
        const ok = await confirmDelete('क्या आप वाकई इस पूछताछ को हटाना चाहते हैं?', 'Are you sure you want to delete this enquiry?');
        if (!ok) return;
        await svc.deleteInquiry(delInqId);
        await renderAdminInquiries();
        notify('पूछताछ हटा दी गई।', 'Enquiry deleted.');
        return;
      }

      const editAdmId = event.target.getAttribute('data-edit-admission');
      if (editAdmId) {
        const list = await svc.getAdmissionsStats();
        const item = list.find(function (a) { return a.id === editAdmId; });
        const form = document.getElementById('admin-admissions-form');
        if (item && form) {
          form.admissionId.value = item.id;
          form.sessionYear.value = item.sessionYear;
          form.class9Admissions.value = item.class9Admissions;
          form.notes.value = item.notes || '';
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const delAdmId = event.target.getAttribute('data-del-admission');
      if (delAdmId) {
        const ok = await confirmDelete('क्या आप वाकई इस वार्षिक प्रवेश रिकॉर्ड को हटाना चाहते हैं?', 'Are you sure you want to delete this yearly admission record?');
        if (!ok) return;
        await svc.deleteAdmissionStat(delAdmId);
        await renderAdminAdmissions();
        broadcastAdminUpdate('admissions');
        notify('वार्षिक प्रवेश रिकॉर्ड हटाया गया।', 'Yearly admission record deleted.');
      }
    } catch (err) {
      handleError(err);
    }
  }

  /* ========================================================================
     7. ENQUIRIES MANAGEMENT
     ======================================================================== */
  function formatTopicLabel(topic, isHi) {
    const map = {
      admission: isHi ? 'कक्षा 9 प्रवेश' : 'Class 9 Admission',
      scholarship: isHi ? 'छात्रवृत्ति' : 'Scholarship',
      exam: isHi ? 'परीक्षा / टीसी' : 'Exam / TC',
      general: isHi ? 'सामान्य पूछताछ' : 'General Inquiry'
    };
    return map[topic] || topic || (isHi ? 'अन्य' : 'Other');
  }

  function formatStatusBadge(status, isHi) {
    if (status === 'resolved') {
      return '<span class="badge badge-green">' + (isHi ? 'समाधान' : 'Resolved') + '</span>';
    }
    if (status === 'in_progress') {
      return '<span class="badge badge-navy">' + (isHi ? 'प्रगति पर' : 'In Progress') + '</span>';
    }
    return '<span class="badge badge-saffron">' + (isHi ? 'नया' : 'New') + '</span>';
  }

  async function renderAdminInquiries() {
    const tbody = document.getElementById('admin-inquiries-tbody');
    if (!tbody || !window.SchoolData || !window.SchoolData.service.getToken()) return;

    const filterEl = document.getElementById('admin-inquiry-filter');
    const filterVal = filterEl ? filterEl.value : 'all';
    const esc = getEsc();
    const isHi = window.SchoolI18n.getLang() === 'hi';
    const list = await window.SchoolData.service.getInquiries(filterVal);

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;color:var(--ink-600);padding:1.25rem;">' +
        (isHi ? 'कोई पूछताछ उपलब्ध नहीं है।' : 'No enquiries found.') +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(function (inq) {
      const dateStr = (inq.createdAt || '').slice(0, 16).replace('T', ' ');
      return (
        '<tr>' +
        '<td style="white-space:nowrap;">' + esc(dateStr) + '<br>' + formatStatusBadge(inq.status, isHi) + '</td>' +
        '<td><strong>' + esc(inq.name) + '</strong><br><a href="tel:' + esc(inq.phone) + '" style="font-size:0.85rem;color:var(--primary-cobalt);">' + esc(inq.phone) + '</a></td>' +
        '<td><span class="badge badge-indigo">' + esc(formatTopicLabel(inq.topic, isHi)) + '</span></td>' +
        '<td style="min-width:220px;">' +
        '  <div style="margin-bottom:0.4rem;font-size:0.9rem;">' + esc(inq.message) + '</div>' +
        '  <input type="text" class="form-control" data-inquiry-note="' + esc(inq.id) + '" value="' + esc(inq.adminNote || '') + '" placeholder="' + (isHi ? 'कार्यालय टिप्पणी (वैकल्पिक)' : 'Admin note (optional)') + '" style="font-size:0.82rem;padding:0.3rem 0.5rem;">' +
        '</td>' +
        '<td>' +
        '  <select class="form-control" data-inquiry-status="' + esc(inq.id) + '" style="min-width:130px;font-size:0.85rem;padding:0.32rem 0.45rem;">' +
        '    <option value="new"' + (inq.status === 'new' ? ' selected' : '') + '>' + (isHi ? 'नया (New)' : 'New') + '</option>' +
        '    <option value="in_progress"' + (inq.status === 'in_progress' ? ' selected' : '') + '>' + (isHi ? 'प्रगति पर' : 'In Progress') + '</option>' +
        '    <option value="resolved"' + (inq.status === 'resolved' ? ' selected' : '') + '>' + (isHi ? 'समाधान' : 'Resolved') + '</option>' +
        '  </select>' +
        '</td>' +
        '<td style="white-space:nowrap;">' +
        '  <button type="button" class="btn btn-primary btn-sm" data-save-inquiry="' + esc(inq.id) + '">' + (isHi ? 'सहेजें' : 'Save') + '</button> ' +
        '  <button type="button" class="btn btn-danger btn-sm" data-del-inquiry="' + esc(inq.id) + '">' + (isHi ? 'हटाएं' : 'Delete') + '</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function initAdminTabs() {
    const tabBar = document.getElementById('admin-tab-bar');
    const sidebar = document.getElementById('admin-sidebar');
    const mobileToggle = document.getElementById('admin-sidebar-toggle');
    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener('click', function () {
        const isOpen = sidebar.classList.toggle('open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }
    if (!tabBar) return;

    tabBar.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-admin-tab]');
      if (!btn) return;
      const targetId = btn.getAttribute('data-admin-tab');

      tabBar.querySelectorAll('[data-admin-tab]').forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      document.querySelectorAll('[data-admin-panel]').forEach(function (panel) {
        panel.classList.toggle('active', panel.getAttribute('data-admin-panel') === targetId);
      });

      if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  async function renderAllAdmin() {
    if (!window.SchoolData.service.getToken()) return;
    try {
      await Promise.all([
        renderAdminNotices(),
        renderAdminStaff(),
        renderAdminToppers(),
        renderAdminPapers(),
        renderAdminAdmissions(),
        renderAdminProfile(),
        renderAdminInquiries()
      ]);
    } catch (err) {
      handleError(err);
    }
  }

  function doLogout() {
    window.SchoolData.service.logout();
    const secBox = document.getElementById('security-feedback');
    if (secBox) secBox.style.display = 'none';
    updateAuthUI();
    notify('लॉगआउट सफल रहा।', 'Logged out.');
  }

  function init() {
    const loginForm = document.getElementById('admin-login-form');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const reloginBtn = document.getElementById('sec-relogin-btn');
    const noticeForm = document.getElementById('admin-notice-form');
    const staffForm = document.getElementById('admin-staff-form');
    const topperForm = document.getElementById('admin-topper-form');
    const syllabusForm = document.getElementById('admin-syllabus-form');
    const admissionsForm = document.getElementById('admin-admissions-form');
    const profileForm = document.getElementById('admin-profile-form');
    const credentialsForm = document.getElementById('admin-credentials-form');
    const fileInput = document.getElementById('paperFileUpload');

    if (!noticeForm) return;

    if (loginForm) loginForm.addEventListener('submit', handleLoginSubmit);
    if (logoutBtn) logoutBtn.addEventListener('click', doLogout);
    if (reloginBtn) reloginBtn.addEventListener('click', doLogout);

    noticeForm.addEventListener('submit', handleNoticeSubmit);
    if (staffForm) staffForm.addEventListener('submit', handleStaffSubmit);
    topperForm.addEventListener('submit', handleTopperSubmit);
    syllabusForm.addEventListener('submit', handlePaperSubmit);
    if (admissionsForm) admissionsForm.addEventListener('submit', handleAdmissionSubmit);
    if (profileForm) profileForm.addEventListener('submit', handleProfileSubmit);
    if (credentialsForm) credentialsForm.addEventListener('submit', handleCredentialsSubmit);
    if (fileInput) fileInput.addEventListener('change', handleFileUpload);

    const inquiryFilter = document.getElementById('admin-inquiry-filter');
    const inquiryRefresh = document.getElementById('admin-inquiry-refresh');
    if (inquiryFilter) {
      inquiryFilter.addEventListener('change', function () {
        renderAdminInquiries().catch(handleError);
      });
    }
    if (inquiryRefresh) {
      inquiryRefresh.addEventListener('click', function () {
        renderAdminInquiries().catch(handleError);
      });
    }

    document.addEventListener('click', handleTableActions);
    document.addEventListener('school:langchange', renderAllAdmin);

    updateAuthUI();
    initAdminTabs();
    renderAllAdmin();
  }

  window.SchoolAdmin = {
    handleNoticeSubmit: handleNoticeSubmit,
    handleStaffSubmit: handleStaffSubmit,
    handleTopperSubmit: handleTopperSubmit,
    handlePaperSubmit: handlePaperSubmit,
    handleAdmissionSubmit: handleAdmissionSubmit,
    handleProfileSubmit: handleProfileSubmit,
    handleCredentialsSubmit: handleCredentialsSubmit
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
