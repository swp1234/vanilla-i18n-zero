/**
 * vanilla-i18n-zero
 * Zero-dependency client-side i18n engine with URL ?lang= priority, <html lang> sync,
 * data-i18n DOM updater, lazy JSON locale loader, and XSS-safe textContent updates.
 * Used across DopaBrain's 12-language static architecture: https://dopabrain.com/
 * MIT License
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VanillaI18nZero = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function createI18n(options) {
    var opts = options || {};
    var supported = Array.isArray(opts.supported) && opts.supported.length ? opts.supported : ['en'];
    var fallback = opts.fallback || supported[0] || 'en';
    var storageKey = opts.storageKey || 'app_lang';
    var inlineBundles = opts.bundles || {};
    var currentLang = fallback;
    var cache = {};

    function normalize(code) {
      var c = String(code || '').trim().toLowerCase().slice(0, 2);
      return supported.indexOf(c) !== -1 ? c : '';
    }

    function detectLang() {
      try {
        var q = new URLSearchParams(root.location && root.location.search ? root.location.search : '').get('lang');
        var nq = normalize(q);
        if (nq) return nq;
      } catch (_) {}
      try {
        var st = root.localStorage ? root.localStorage.getItem(storageKey) : '';
        var ns = normalize(st);
        if (ns) return ns;
      } catch (_) {}
      if (typeof navigator !== 'undefined') {
        var nb = normalize(navigator.language || (navigator.languages && navigator.languages[0]));
        if (nb) return nb;
      }
      return fallback;
    }

    function getByPath(obj, key) {
      return String(key || '').split('.').reduce(function (acc, k) {
        return acc && typeof acc === 'object' ? acc[k] : undefined;
      }, obj);
    }

    function loadBundle(lang) {
      if (cache[lang]) return Promise.resolve(cache[lang]);
      if (inlineBundles[lang]) {
        cache[lang] = inlineBundles[lang];
        return Promise.resolve(cache[lang]);
      }
      if (opts.baseUrl && typeof root.fetch === 'function') {
        var url = opts.baseUrl.replace(/\/+$/, '') + '/' + lang + '.json';
        return root.fetch(url)
          .then(function (r) { return r.ok ? r.json() : {}; })
          .then(function (d) { cache[lang] = d || {}; return cache[lang]; })
          .catch(function () { return {}; });
      }
      return Promise.resolve({});
    }

    function applyDom(bundle) {
      if (typeof document === 'undefined') return;
      document.documentElement.setAttribute('lang', currentLang);
      var nodes = document.querySelectorAll('[data-i18n]');
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var key = el.getAttribute('data-i18n');
        var val = getByPath(bundle, key);
        if (typeof val !== 'string') continue;
        if (el.tagName === 'META') el.setAttribute('content', val);
        else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.setAttribute('placeholder', val);
        else el.textContent = val;
      }
    }

    function setLanguage(lang, syncUrl) {
      var next = normalize(lang) || fallback;
      currentLang = next;
      try { if (root.localStorage) root.localStorage.setItem(storageKey, next); } catch (_) {}
      if (syncUrl && root.history && root.location) {
        try {
          var u = new URL(root.location.href);
          if (next === fallback) u.searchParams.delete('lang');
          else u.searchParams.set('lang', next);
          root.history.replaceState({}, '', u.toString());
        } catch (_) {}
      }
      return loadBundle(next).then(function (b) {
        applyDom(b);
        return next;
      });
    }

    function t(key) {
      var v = getByPath(cache[currentLang] || inlineBundles[currentLang], key);
      if (typeof v === 'string') return v;
      var fb = getByPath(cache[fallback] || inlineBundles[fallback], key);
      return typeof fb === 'string' ? fb : '';
    }

    return {
      init: function () { return setLanguage(detectLang(), false); },
      setLanguage: setLanguage,
      getLanguage: function () { return currentLang; },
      t: t
    };
  }

  return { create: createI18n };
});
