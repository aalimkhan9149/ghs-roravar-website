/**
 * Bilingual i18n Module (Hindi / English)
 * Persists preference in localStorage under key "school_lang" (default: "hi").
 * Translates elements using data-i18n-hi and data-i18n-en attributes.
 */
(function (window, document) {
  'use strict';

  const STORAGE_KEY = 'school_lang';
  const DEFAULT_LANG = 'hi';
  const SUPPORTED_LANGS = ['hi', 'en'];

  function getLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED_LANGS.includes(saved)) {
        return saved;
      }
    } catch (_) {
      // Ignore storage access errors in restricted modes
    }
    return DEFAULT_LANG;
  }

  function applyTranslations(lang) {
    const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    document.documentElement.lang = activeLang;

    // Text content translations
    const nodes = document.querySelectorAll('[data-i18n-hi][data-i18n-en]');
    nodes.forEach(function (el) {
      const val = activeLang === 'hi' ? el.getAttribute('data-i18n-hi') : el.getAttribute('data-i18n-en');
      if (val !== null) {
        el.textContent = val;
      }
    });

    // Input/textarea placeholder translations
    const placeholderNodes = document.querySelectorAll('[data-i18n-placeholder-hi][data-i18n-placeholder-en]');
    placeholderNodes.forEach(function (el) {
      const val = activeLang === 'hi'
        ? el.getAttribute('data-i18n-placeholder-hi')
        : el.getAttribute('data-i18n-placeholder-en');
      if (val !== null) {
        el.setAttribute('placeholder', val);
      }
    });

    // Update language toggle button states
    const buttons = document.querySelectorAll('[data-lang-btn]');
    buttons.forEach(function (btn) {
      const btnLang = btn.getAttribute('data-lang-btn');
      const isActive = btnLang === activeLang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  function setLang(lang) {
    const nextLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch (_) {
      // Ignore storage access errors
    }
    applyTranslations(nextLang);
    document.dispatchEvent(new CustomEvent('school:langchange', { detail: { lang: nextLang } }));
  }

  function toggleLang() {
    setLang(getLang() === 'hi' ? 'en' : 'hi');
  }

  function t(hiText, enText) {
    return getLang() === 'hi' ? hiText : enText;
  }

  function init() {
    const currentLang = getLang();
    // Ensure default "hi" is recorded if not yet present
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        window.localStorage.setItem(STORAGE_KEY, currentLang);
      }
    } catch (_) {
      // Ignore
    }

    applyTranslations(currentLang);

    document.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-lang-btn]');
      if (!btn) return;
      const targetLang = btn.getAttribute('data-lang-btn');
      if (SUPPORTED_LANGS.includes(targetLang)) {
        setLang(targetLang);
      }
    });
  }

  window.SchoolI18n = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_LANG: DEFAULT_LANG,
    getLang: getLang,
    setLang: setLang,
    toggleLang: toggleLang,
    applyTranslations: applyTranslations,
    t: t
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
