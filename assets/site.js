(() => {
  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = document.querySelectorAll('.reveal, .big-foot');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));

  // Statement: words light up as you scroll through it
  const st = document.getElementById('statement');
  let words = [];
  const wrapWords = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) { frag.append(t); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && !n.classList.contains('w')) wrapWords(n);
  });
  const paint = () => {
    if (!st || !words.length) return;
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => { w.style.color = i < n ? (w.parentElement !== st ? '#8d8d8d' : '#fff') : ''; });
  };
  const prepStatement = () => {
    if (!st || reduce) return;
    wrapWords(st); words = [...st.querySelectorAll('.w')]; paint();
  };
  addEventListener('scroll', paint, { passive: true });
  document.addEventListener('langchange', prepStatement);
  prepStatement();

  // Cursor
  const cur = document.querySelector('.cursor');
  if (cur && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a, button, video')));
    const loop = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
  }

  // Pause background loops when off screen
  document.querySelectorAll('video[autoplay]').forEach(v => {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  });
})();

/* v6 — wow layer */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Work frame opens to full bleed as it scrolls in
  const frame = document.querySelector('.bleed .big-frame');
  if (frame && !reduce) {
    const host = frame.parentElement;
    const upd = () => {
      const r = host.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 1.25)));
      const e = p * p * (3 - 2 * p);
      frame.style.setProperty('--s', (0.84 + 0.16 * e).toFixed(4));
      frame.style.setProperty('--rad', (28 * (1 - e)).toFixed(1) + 'px');
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  } else if (frame) { frame.style.setProperty('--s', 1); frame.style.setProperty('--rad', '0px'); }

  if (reduce) return;

  // Magnetic buttons
  if (fine) document.querySelectorAll('.btn, .btn-probai, .play').forEach(b => {
    b.classList.add('mag');
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // Hero mark follows the pointer a little
  const mark = document.querySelector('.hero-mark');
  if (mark && fine) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      mark.style.transform = `translate(${cx * -26}px, ${cy * -18}px) rotate(${cx * 4}deg)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  // Section labels decode in
  const GL = '01<>/_\\|#*+=';
  let runs = [];
  const scramble = el => {
    const final = el.textContent; let f = 0; const total = 22;
    const id = setInterval(() => {
      f++;
      const k = Math.floor(final.length * f / total);
      el.textContent = final.slice(0, k) + final.slice(k).replace(/[^\s—·]/g, () => GL[Math.random() * GL.length | 0]);
      if (f >= total) { clearInterval(id); el.textContent = final; }
    }, 28);
    runs.push({ id, el, final });
  };
  document.addEventListener('langchange', () => { runs.forEach(r => clearInterval(r.id)); runs = []; });
  const labels = document.querySelectorAll('.head > .mono');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { scramble(e.target); io.unobserve(e.target); } }), { threshold: 1 });
    labels.forEach(l => io.observe(l));
  }
})();
