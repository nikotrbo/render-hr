(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = (cb, opt) => ('IntersectionObserver' in window) ? new IntersectionObserver(cb, opt) : null;

  // Nav border on scroll
  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal cards and blocks as they enter
  const targets = document.querySelectorAll('.tool, .feature, .g, .band .wrap > *, .split > *, .vcard, .hcard, .pa, .final .wrap > *');
  const rio = reduce ? null : io(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  if (rio) targets.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 60 + 'ms'; rio.observe(el); });

  // Play loops only on screen; lazy ones start when near
  document.querySelectorAll('video[autoplay]').forEach(v => {
    const o = io(([e]) => { if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '200px 0px' });
    if (o) o.observe(v);
  });

  // Counter: count up once
  const cn = document.querySelectorAll('.cn');
  const cio = reduce ? null : io(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), d = 1400;
    const step = t => { const p = Math.min(1, (t - t0) / d), k = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * k); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: .6 });
  if (cio) cn.forEach(el => cio.observe(el));

  // Raw / final switch
  const player = document.getElementById('rawfinal');
  const cap = document.getElementById('rawcap');
  const caps = {
    raw: { en: 'Raw generation · before the edit', hr: 'Sirova generacija · prije montaže' },
    fin: { en: 'Final cut · with end card', hr: 'Finalni rez · sa završnom karticom' }
  };
  let which = 'raw';
  const setCap = () => {
    if (!cap) return;
    const c = caps[which];
    cap.dataset.en = c.en; cap.dataset.hr = c.hr;
    cap.textContent = (window.arhikLang && arhikLang.get() === 'hr') ? c.hr : c.en;
  };
  document.querySelectorAll('.seg button').forEach((b, i) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-selected') === 'true' || !player) return;
    document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    which = i === 0 ? 'raw' : 'fin';
    const box = player.parentElement; box.classList.add('swap');
    setTimeout(() => {
      player.poster = b.dataset.poster; player.src = b.dataset.src; player.play().catch(() => {});
      setCap(); box.classList.remove('swap');
    }, reduce ? 0 : 280);
  }));
  document.addEventListener('langchange', setCap);
})();
