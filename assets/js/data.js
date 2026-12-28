/**
 * API Client & Fallback Mock Store
 * Connects frontend UI to the Express REST API (/api/*) with JWT auth support.
 * Gracefully falls back to read-only mock data if the API server is offline.
 */
(function (window) {
  'use strict';

  const AUTH_TOKEN_KEY = 'ghs_roravar_auth_token';
  const AUTH_USER_KEY = 'ghs_roravar_auth_user';

  function resolveApiBase() {
    if (window.SCHOOL_API_BASE) {
      return String(window.SCHOOL_API_BASE).replace(/\/+$/, '');
    }
    if (window.location.protocol === 'file:') {
      return 'http://localhost:3000/api';
    }
    return '/api';
  }

  const API_BASE = resolveApiBase();
  const SERVER_ORIGIN = API_BASE.endsWith('/api') ? API_BASE.slice(0, -4) : '';

  const MOCK_NOTICES = [
    {
      id: '1',
      date: '2026-12-22',
      targetClass: '10th',
      category: 'exam',
      urgent: true,
      isPublished: true,
      titleHi: 'यूपी बोर्ड कक्षा 10 प्री-बोर्ड परीक्षा समय-सारणी 2027 जारी — राजकीय हाई स्कूल, रोरावर में 12 जनवरी से प्रारंभ।',
      titleEn: 'UP Board Class 10 Pre-Board Exam Timetable 2027 released — starts 12 January at GHS Roravar.',
      link: 'academics.html#timetable'
    },
    {
      id: '2',
      date: '2026-12-18',
      targetClass: 'All',
      category: 'scholarship',
      urgent: true,
      isPublished: true,
      titleHi: 'यूपी पूर्वदशम छात्रवृत्ति (कक्षा 9 व 10) आवेदन की हार्ड कॉपी 31 दिसम्बर तक विद्यालय कार्यालय में जमा करें।',
      titleEn: 'Submit UP Pre-Matric Scholarship (Class 9 & 10) hard copy at school office by 31 December.',
      link: 'students.html#scholarship'
    },
    {
      id: '3',
      date: '2026-12-14',
      targetClass: '9th',
      category: 'admission',
      urgent: false,
      isPublished: true,
      titleHi: 'कक्षा 9 (सत्र 2026–27) हेतु स्थानांतरण प्रमाणपत्र (TC), PEN/APAAR ID व आधार सत्यापन अनिवार्य।',
      titleEn: 'Transfer Certificate (TC), PEN/APAAR ID & Aadhaar verification mandatory for Class 9th (2026–27).',
      link: 'students.html#admission'
    },
    {
      id: '4',
      date: '2026-12-08',
      targetClass: 'All',
      category: 'general',
      urgent: false,
      isPublished: true,
      titleHi: 'अभिभावक-शिक्षक बैठक (PTM) माह के अंतिम शनिवार को प्रातः 10:00 बजे मुल्लापाड़ा, रोरावर परिसर में आयोजित होगी।',
      titleEn: 'Parent-Teacher Meeting (PTM) will be held on the last Saturday at 10:00 AM at Mullapada, Roravar campus.',
      link: 'contact.html'
    }
  ];

  const MOCK_TOPPERS = [
    { id: '1', rank: 1, nameHi: 'शहाना', nameEn: 'Shahana', year: '2026', percentage: '77.33%', marks: '464/600', streamHi: '464/600 अंक • विद्यालय प्रथम स्थान (2026)', streamEn: '464/600 Marks • School Rank 1 (2026)' },
    { id: '2', rank: 2, nameHi: 'शायबा', nameEn: 'Shayba', year: '2026', percentage: '75.67%', marks: '454/600', streamHi: '454/600 अंक • विद्यालय द्वितीय स्थान (2026)', streamEn: '454/600 Marks • School Rank 2 (2026)' },
    { id: '3', rank: 3, nameHi: 'ज़िकरा', nameEn: 'Zikra', year: '2026', percentage: '75.17%', marks: '451/600', streamHi: '451/600 अंक • विद्यालय तृतीय स्थान (2026)', streamEn: '451/600 Marks • School Rank 3 (2026)' },
    { id: '4', rank: 4, nameHi: 'आस मोहम्मद', nameEn: 'Aas Mohammad', year: '2026', percentage: '74.83%', marks: '449/600', streamHi: '449/600 अंक • चतुर्थ स्थान (2026)', streamEn: '449/600 Marks • Rank 4 (2026)' },
    { id: '5', rank: 5, nameHi: 'सुभान', nameEn: 'Subhan', year: '2026', percentage: '69.17%', marks: '415/600', streamHi: '415/600 अंक • पंचम स्थान (2026)', streamEn: '415/600 Marks • Rank 5 (2026)' }
  ];

  const MOCK_PAPERS = [
    { id: '1', type: 'syllabus', classLevel: '9th', year: '2026-27', code: '901', set: 'Syllabus', subjectHi: 'हिंदी', subjectEn: 'Hindi', boardRef: 'UPMSP 2026-27', pdfUrl: '#upmsp-class9-hindi.pdf' },
    { id: '2', type: 'syllabus', classLevel: '10th', year: '2027', code: '928', set: 'Syllabus', subjectHi: 'गणित', subjectEn: 'Mathematics', boardRef: 'UPMSP Board 2027', pdfUrl: '#upmsp-class10-maths.pdf' },
    { id: '3', type: 'paper', classLevel: '10th', year: '2026', code: '928', set: '822-HV', subjectHi: 'यूपी बोर्ड गणित (822 HV)', subjectEn: 'UP Board Mathematics (822 HV)', boardRef: 'UPMSP 2026', pdfUrl: '#paper-class10-maths-822hv.pdf' }
  ];

  const MOCK_TIMETABLE = [
    { classLevel: '9', date: '2027-02-15', dayHi: 'सोमवार', dayEn: 'Monday', time: '08:30 AM – 11:45 AM', subjectHi: 'हिंदी', subjectEn: 'Hindi' },
    { classLevel: '9', date: '2027-02-17', dayHi: 'बुधवार', dayEn: 'Wednesday', time: '08:30 AM – 11:45 AM', subjectHi: 'गणित', subjectEn: 'Mathematics' },
    { classLevel: '9', date: '2027-02-19', dayHi: 'शुक्रवार', dayEn: 'Friday', time: '08:30 AM – 11:45 AM', subjectHi: 'अंग्रेजी', subjectEn: 'English' },
    { classLevel: '9', date: '2027-02-22', dayHi: 'सोमवार', dayEn: 'Monday', time: '08:30 AM – 11:45 AM', subjectHi: 'विज्ञान', subjectEn: 'Science' },
    { classLevel: '9', date: '2027-02-24', dayHi: 'बुधवार', dayEn: 'Wednesday', time: '08:30 AM – 11:45 AM', subjectHi: 'सामाजिक विज्ञान', subjectEn: 'Social Science' },
    { classLevel: '10', date: '2027-01-12', dayHi: 'मंगलवार', dayEn: 'Tuesday', time: '08:00 AM – 11:15 AM', subjectHi: 'हिंदी (प्री-बोर्ड)', subjectEn: 'Hindi (Pre-Board)' },
    { classLevel: '10', date: '2027-01-14', dayHi: 'गुरुवार', dayEn: 'Thursday', time: '08:00 AM – 11:15 AM', subjectHi: 'गणित (प्री-बोर्ड)', subjectEn: 'Mathematics (Pre-Board)' },
    { classLevel: '10', date: '2027-01-16', dayHi: 'शनिवार', dayEn: 'Saturday', time: '08:00 AM – 11:15 AM', subjectHi: 'अंग्रेजी (प्री-बोर्ड)', subjectEn: 'English (Pre-Board)' },
    { classLevel: '10', date: '2027-01-19', dayHi: 'मंगलवार', dayEn: 'Tuesday', time: '08:00 AM – 11:15 AM', subjectHi: 'विज्ञान (प्री-बोर्ड)', subjectEn: 'Science (Pre-Board)' },
    { classLevel: '10', date: '2027-01-21', dayHi: 'गुरुवार', dayEn: 'Thursday', time: '08:00 AM – 11:15 AM', subjectHi: 'सामाजिक विज्ञान (प्री-बोर्ड)', subjectEn: 'Social Science (Pre-Board)' }
  ];

  const MOCK_STAFF = [
    { id: '1', nameHi: 'श्री संजय कुमार गुप्ता', nameEn: 'Mr. Sanjay Kumar Gupta', roleHi: 'प्रधानाचार्य', roleEn: 'Principal', subjectHi: 'गणित', subjectEn: 'Mathematics', classes: '9 – 10', qual: 'M.Sc., B.Ed.', displayOrder: 1 },
    { id: '2', nameHi: 'श्रीमती उपमा वार्ष्णेय', nameEn: 'Mrs. Upma Varshney', roleHi: 'सहायक अध्यापक (A.T.)', roleEn: 'Assistant Teacher (A.T.)', subjectHi: 'अंग्रेजी', subjectEn: 'English', classes: '9 – 10', qual: 'M.A., B.Ed.', displayOrder: 2 },
    { id: '3', nameHi: 'सुश्री सोनिया', nameEn: 'Ms. Sonia', roleHi: 'सहायक अध्यापक (A.T.)', roleEn: 'Assistant Teacher (A.T.)', subjectHi: 'शारीरिक शिक्षा (P.T. शिक्षक)', subjectEn: 'Physical Education (P.T. Teacher)', classes: '9 – 10', qual: 'M.A., B.Ed.', displayOrder: 3 }
  ];

  const MOCK_PROFILE = {
    nameEn: 'Government High School, Roravar, Aligarh',
    nameHi: 'राजकीय हाई स्कूल, रोरावर, अलीगढ़',
    addressEn: 'Mullapada, Bhujpura, Roravar, Aligarh, Uttar Pradesh - 202001',
    addressHi: 'मुल्लापाड़ा, भुजपुरा, रोरावर, अलीगढ़, उत्तर प्रदेश - 202001',
    udiseCode: '09121005012',
    upmspCode: '061827',
    establishedDate: '01 April 2023',
    email: 'ghsroravar2023@gmail.com',
    phone: '+91 9412173421',
    heroKickerHi: 'UPMSP संबद्ध • कक्षा 9 एवं 10 • कोड: 061827',
    heroKickerEn: 'UPMSP Affiliated • Classes 9th & 10th • Code: 061827',
    heroTitleHi: 'राजकीय हाई स्कूल, रोरावर, अलीगढ़ — यूपी बोर्ड उत्कृष्टता केंद्र (कक्षा 9 व 10)',
    heroTitleEn: 'Government High School, Roravar, Aligarh — UP Board Excellence (Class 9th & 10th)',
    heroLeadHi: 'मुल्लापाड़ा, भुजपुरा, रोरावर (अलीगढ़) में स्थित उत्तर प्रदेश शासन द्वारा संचालित माध्यमिक विद्यालय — अनुभवी शिक्षकों, 4 कक्षा-कक्षों एवं विज्ञान प्रयोगशाला के साथ 94% बोर्ड परिणाम।',
    heroLeadEn: 'A Government of Uttar Pradesh secondary institution at Mullapada, Bhujpura, Roravar, Aligarh—delivering disciplined UP Board Class 9th & 10th education with dedicated faculty, 4 classrooms, a Science Lab, and a 94% 2026 Board pass rate.',
    officeHoursHi: 'सोमवार से शनिवार: प्रातः 08:30 बजे से दोपहर 01:30 बजे तक (सार्वजनिक अवकाश को छोड़कर)',
    officeHoursEn: 'Monday to Saturday: 08:30 AM to 01:30 PM (excluding public holidays)',
    totalStudents: 98,
    class9Students: 52,
    class10Students: 46,
    boardPassRate: '94%',
    teachingStaffCount: 3,
    classroomsCount: 4,
    scienceLabsCount: 1,
    computerLabStatus: 'Currently Unavailable (Planned)',
    libraryStatus: 'Currently Unavailable (Planned)',
    playgroundStatus: 'Currently Unavailable'
  };

  const MOCK_ADMISSIONS_STATS = [
    { id: '1', sessionYear: '2026-27', class9Admissions: 52, notes: 'Current Class 9th enrolled batch (Session 2026-27)' },
    { id: '2', sessionYear: '2025-26', class9Admissions: 48, notes: 'UP Board Class 9th intake (Session 2025-26)' },
    { id: '3', sessionYear: '2024-25', class9Admissions: 44, notes: 'UP Board Class 9th intake (Session 2024-25)' }
  ];

  function getToken() {
    try {
      return window.sessionStorage.getItem(AUTH_TOKEN_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  function getUser() {
    try {
      const raw = window.sessionStorage.getItem(AUTH_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setAuthSession(token, user) {
    try {
      if (token) {
        window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
        window.sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user || null));
      } else {
        window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
        window.sessionStorage.removeItem(AUTH_USER_KEY);
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  async function apiFetch(endpoint, options) {
    const opts = Object.assign({}, options);
    const headers = Object.assign({}, opts.headers || {});
    const token = getToken();
    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }
    if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    opts.headers = headers;

    let response;
    try {
      response = await window.fetch(API_BASE + endpoint, opts);
    } catch (_networkErr) {
      const err = new Error(
        'Backend API unreachable (' + API_BASE + endpoint + '). Make sure the Node.js server is running or configure window.SCHOOL_API_BASE for static hosting.'
      );
      err.status = 0;
      throw err;
    }

    const contentType = (response.headers && response.headers.get('content-type')) || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(function () {
          return { success: false, error: 'Invalid JSON response from server (' + response.status + ').' };
        })
      : {
          success: false,
          error: 'Backend API unavailable at ' + API_BASE + endpoint + ' (HTTP ' + response.status + ', received non-JSON response). On static hosting like Netlify, set window.SCHOOL_API_BASE to your live backend URL.'
        };

    if (!response.ok || payload.success === false) {
      const err = new Error(payload.error || ('Request failed with status ' + response.status));
      err.status = response.status;
      throw err;
    }
    return payload;
  }

  function resolveFileUrl(url) {
    if (!url) return '#';
    if (url.startsWith('/uploads/') && SERVER_ORIGIN) {
      return SERVER_ORIGIN + url;
    }
    return url;
  }

  function normalizeClassParam(classLevel) {
    if (!classLevel || String(classLevel).toLowerCase() === 'all') return 'All';
    const v = String(classLevel).trim().toLowerCase();
    if (v === '9' || v === '9th') return '9th';
    if (v === '10' || v === '10th') return '10th';
    return 'All';
  }

  const SchoolService = {
    API_BASE: API_BASE,
    resolveFileUrl: resolveFileUrl,

    // --- AUTH & CREDENTIALS ---
    getToken: getToken,
    getUser: getUser,
    logout: function () {
      setAuthSession('', null);
    },
    login: async function (username, password) {
      const result = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username, password: password })
      });
      setAuthSession(result.token, result.user);
      return result;
    },
    updateCredentials: async function (payload) {
      const result = await apiFetch('/auth/credentials', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (result.token) {
        setAuthSession(result.token, result.user);
      }
      return result;
    },

    // --- NOTICES ---
    getNotices: async function (params) {
      const opts = params || {};
      const qs = new URLSearchParams();
      if (opts.targetClass) qs.set('class', normalizeClassParam(opts.targetClass));
      if (opts.search) qs.set('search', opts.search);
      if (opts.includeUnpublished) qs.set('all', '1');
      const queryStr = qs.toString() ? '?' + qs.toString() : '';
      try {
        const res = await apiFetch('/notices' + queryStr, { method: 'GET' });
        return res.data || [];
      } catch (err) {
        if (err && (err.status === 401 || err.status === 403)) throw err;
        console.warn('Notice API unreachable, using fallback mock:', err.message);
        const cls = normalizeClassParam(opts.targetClass);
        const q = (opts.search || '').trim().toLowerCase();
        return MOCK_NOTICES.filter(function (n) {
          const classOk = cls === 'All' || n.targetClass === cls;
          const qOk = !q || n.titleHi.toLowerCase().includes(q) || n.titleEn.toLowerCase().includes(q);
          return classOk && qOk;
        });
      }
    },
    saveNotice: async function (notice) {
      if (notice.pdfFile) {
        const fd = new FormData();
        if (notice.date !== undefined) fd.append('date', notice.date);
        if (notice.targetClass !== undefined) fd.append('targetClass', normalizeClassParam(notice.targetClass));
        if (notice.category !== undefined) fd.append('category', notice.category);
        if (notice.urgent !== undefined) fd.append('urgent', String(Boolean(notice.urgent)));
        fd.append('isPublished', String(notice.isPublished === undefined ? true : Boolean(notice.isPublished)));
        if (notice.titleHi !== undefined) fd.append('titleHi', notice.titleHi);
        if (notice.titleEn !== undefined) fd.append('titleEn', notice.titleEn);
        if (notice.link !== undefined) fd.append('link', notice.link || '');
        if (notice.removePdf) fd.append('removePdf', 'true');
        fd.append('pdf', notice.pdfFile);

        if (notice.id) {
          const res = await apiFetch('/notices/' + encodeURIComponent(notice.id), {
            method: 'PUT',
            body: fd
          });
          return res.data;
        }
        const res = await apiFetch('/notices', {
          method: 'POST',
          body: fd
        });
        return res.data;
      }

      const body = {};
      if (notice.date !== undefined) body.date = notice.date;
      if (notice.targetClass !== undefined) body.targetClass = normalizeClassParam(notice.targetClass);
      if (notice.category !== undefined) body.category = notice.category;
      if (notice.urgent !== undefined) body.urgent = Boolean(notice.urgent);
      if (notice.isPublished !== undefined) body.isPublished = Boolean(notice.isPublished);
      if (notice.titleHi !== undefined) body.titleHi = notice.titleHi;
      if (notice.titleEn !== undefined) body.titleEn = notice.titleEn;
      if (notice.removePdf) {
        body.removePdf = true;
        body.pdfUrl = '';
      } else if (notice.link !== undefined) {
        body.link = notice.link;
      }

      if (notice.id) {
        const res = await apiFetch('/notices/' + encodeURIComponent(notice.id), {
          method: 'PUT',
          body: JSON.stringify(body)
        });
        return res.data;
      }
      if (body.isPublished === undefined) body.isPublished = true;
      const res = await apiFetch('/notices', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      return res.data;
    },
    deleteNotice: async function (id) {
      await apiFetch('/notices/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- STAFF DIRECTORY ---
    getStaff: async function () {
      try {
        const res = await apiFetch('/staff', { method: 'GET' });
        return res.data || [];
      } catch (err) {
        console.warn('Staff API unreachable, using fallback mock:', err.message);
        return MOCK_STAFF.slice();
      }
    },
    saveStaff: async function (member) {
      const body = {
        nameEn: member.nameEn,
        nameHi: member.nameHi,
        roleEn: member.roleEn,
        roleHi: member.roleHi,
        qual: member.qual,
        subjectEn: member.subjectEn,
        subjectHi: member.subjectHi,
        classes: member.classes || '9 – 10'
      };
      if (member.id) {
        const res = await apiFetch('/staff/' + encodeURIComponent(member.id), {
          method: 'PUT',
          body: JSON.stringify(body)
        });
        return res.data;
      }
      const res = await apiFetch('/staff', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      return res.data;
    },
    reorderStaff: async function (orderedIds) {
      const res = await apiFetch('/staff/reorder', {
        method: 'PUT',
        body: JSON.stringify({ orderedIds: orderedIds })
      });
      return res.data;
    },
    deleteStaff: async function (id) {
      await apiFetch('/staff/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- TOPPERS ---
    getToppers: async function () {
      try {
        const res = await apiFetch('/toppers', { method: 'GET' });
        return res.data || [];
      } catch (err) {
        console.warn('Toppers API unreachable, using fallback mock:', err.message);
        return MOCK_TOPPERS.slice();
      }
    },
    saveTopper: async function (topper) {
      const body = {
        rank: Number(topper.rank),
        year: String(topper.year),
        nameHi: topper.nameHi,
        nameEn: topper.nameEn,
        percentage: topper.percentage,
        marks: topper.marks,
        streamHi: topper.streamHi,
        streamEn: topper.streamEn
      };
      if (topper.id) {
        const res = await apiFetch('/toppers/' + encodeURIComponent(topper.id), {
          method: 'PUT',
          body: JSON.stringify(body)
        });
        return res.data;
      }
      const res = await apiFetch('/toppers', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      return res.data;
    },
    deleteTopper: async function (id) {
      await apiFetch('/toppers/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- PAPERS & SYLLABUS PDFs ---
    getPapers: async function (classLevel, type) {
      const qs = new URLSearchParams();
      if (classLevel) qs.set('class', normalizeClassParam(classLevel));
      if (type) qs.set('type', type);
      const queryStr = qs.toString() ? '?' + qs.toString() : '';
      try {
        const res = await apiFetch('/papers' + queryStr, { method: 'GET' });
        return res.data || [];
      } catch (err) {
        console.warn('Papers API unreachable, using fallback mock:', err.message);
        const cls = classLevel ? normalizeClassParam(classLevel) : null;
        return MOCK_PAPERS.filter(function (p) {
          return (!cls || cls === 'All' || p.classLevel === cls) && (!type || p.type === type);
        });
      }
    },
    savePaper: async function (item) {
      const body = {
        type: item.type || 'paper',
        classLevel: normalizeClassParam(item.classLevel),
        year: item.year || String(new Date().getFullYear()),
        code: item.code || '',
        set: item.set || '',
        subjectHi: item.subjectHi,
        subjectEn: item.subjectEn,
        boardRef: item.boardRef || '',
        pdfUrl: item.pdfUrl
      };
      if (item.id) {
        const res = await apiFetch('/papers/' + encodeURIComponent(item.id), {
          method: 'PUT',
          body: JSON.stringify(body)
        });
        return res.data;
      }
      const res = await apiFetch('/papers', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      return res.data;
    },
    deletePaper: async function (id) {
      await apiFetch('/papers/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- SCHOOL PROFILE & STATS ---
    getProfile: async function () {
      try {
        const res = await apiFetch('/profile', { method: 'GET' });
        return res.data || MOCK_PROFILE;
      } catch (err) {
        console.warn('Profile API unreachable, using fallback mock:', err.message);
        return Object.assign({}, MOCK_PROFILE);
      }
    },
    saveProfile: async function (profile) {
      const res = await apiFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify(profile)
      });
      return res.data;
    },

    // --- YEAR-WISE CLASS 9 ADMISSIONS STATS ---
    getAdmissionsStats: async function () {
      try {
        const res = await apiFetch('/admissions-stats', { method: 'GET' });
        return res.data || [];
      } catch (err) {
        console.warn('Admissions stats API unreachable, using fallback mock:', err.message);
        return MOCK_ADMISSIONS_STATS.slice();
      }
    },
    saveAdmissionStat: async function (item) {
      const body = {
        sessionYear: item.sessionYear,
        class9Admissions: Number(item.class9Admissions),
        notes: item.notes || ''
      };
      if (item.id) {
        const res = await apiFetch('/admissions-stats/' + encodeURIComponent(item.id), {
          method: 'PUT',
          body: JSON.stringify(body)
        });
        return res.data;
      }
      const res = await apiFetch('/admissions-stats', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      return res.data;
    },
    deleteAdmissionStat: async function (id) {
      await apiFetch('/admissions-stats/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- INQUIRIES (PUBLIC SUBMIT + ADMIN MANAGEMENT) ---
    submitInquiry: async function (payload) {
      const res = await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: payload.name,
          phone: payload.phone,
          topic: payload.topic,
          message: payload.message
        })
      });
      return res.data;
    },
    getInquiries: async function (statusFilter) {
      const qs = statusFilter && statusFilter !== 'all'
        ? '?status=' + encodeURIComponent(statusFilter)
        : '';
      const res = await apiFetch('/inquiries' + qs, { method: 'GET' });
      return res.data || [];
    },
    updateInquiryStatus: async function (id, payload) {
      const res = await apiFetch('/inquiries/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
      return res.data;
    },
    deleteInquiry: async function (id) {
      await apiFetch('/inquiries/' + encodeURIComponent(id), { method: 'DELETE' });
      return true;
    },

    // --- FILE UPLOAD (PDF/JPG/PNG max 5MB) ---
    uploadFile: async function (file) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiFetch('/upload', {
        method: 'POST',
        body: formData
      });
      return res.data;
    },

    // --- STATIC READ-ONLY TIMETABLE ---
    getTimetable: function (classLevel) {
      return MOCK_TIMETABLE.filter(function (row) {
        return !classLevel || String(row.classLevel) === String(classLevel);
      });
    }
  };

  window.SchoolData = {
    MOCK_NOTICES: MOCK_NOTICES,
    MOCK_TOPPERS: MOCK_TOPPERS,
    MOCK_PAPERS: MOCK_PAPERS,
    MOCK_TIMETABLE: MOCK_TIMETABLE,
    MOCK_STAFF: MOCK_STAFF,
    MOCK_PROFILE: MOCK_PROFILE,
    MOCK_ADMISSIONS_STATS: MOCK_ADMISSIONS_STATS,
    service: SchoolService
  };
})(window);
