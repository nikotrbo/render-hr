/* arhik — HR/EN. Croatian for visitors from the region (time zone or browser language),
   English for everyone else. Manual choice is remembered. ?lang=hr / ?lang=en also works. */
(() => {
  const KEY = 'arhik-lang';
  const REGION_TZ = ['Europe/Zagreb', 'Europe/Sarajevo', 'Europe/Belgrade', 'Europe/Podgorica'];
  const REGION_LANG = /^(hr|bs|sr|sh|cnr)\b/i;
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  };
  const detect = () => {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'hr' || q === 'en') { store.set(q); return q; }
    const saved = store.get();
    if (saved === 'hr' || saved === 'en') return saved;
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    if (REGION_TZ.includes(tz) || langs.some(l => REGION_LANG.test(l))) return 'hr';
    return 'en';
  };

  const root = document.documentElement;
  let current = detect();
  root.lang = current;
  root.dataset.lang = current;
  if (current === 'hr') root.classList.add('i18n-wait');

  const apply = lang => {
    document.querySelectorAll('[data-hr]').forEach(el => {
      const isMeta = el.tagName === 'META';
      if (el.dataset.en === undefined) el.dataset.en = isMeta ? el.getAttribute('content') : el.innerHTML;
      const val = lang === 'hr' ? el.dataset.hr : el.dataset.en;
      if (isMeta) el.setAttribute('content', val);
      else if (el.tagName === 'TITLE') document.title = val;
      else el.innerHTML = val;
    });
    root.lang = lang; root.dataset.lang = lang;
    document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  };

  const setLang = lang => {
    if (lang === current) return;
    current = lang; store.set(lang);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { apply(lang); return; }
    root.classList.add('lang-out');
    setTimeout(() => { apply(lang); requestAnimationFrame(() => root.classList.remove('lang-out')); }, 260);
  };

  document.addEventListener('DOMContentLoaded', () => {
    apply(current);
    requestAnimationFrame(() => root.classList.remove('i18n-wait'));
    document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
  });
  window.arhikLang = { set: setLang, get: () => current };
})();
