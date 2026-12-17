(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;

  /* nav background after leaving the top */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* hero: the cursor is a desk lamp. On touch, the light drifts by itself. */
  const stage = document.getElementById('stage');
  if (stage) {
    const layers = [...stage.querySelectorAll('.layer')];
    let tx = 70, ty = 40, x = tx, y = ty, r = 36, tr = 36, t0 = performance.now(), touched = false, seen = true;
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; }).observe(stage);
    if (fine && !reduce) {
      stage.addEventListener('pointermove', e => {
        const b = stage.getBoundingClientRect();
        tx = (e.clientX - b.left) / b.width * 100; ty = (e.clientY - b.top) / b.height * 100; touched = true;
      });
      stage.addEventListener('pointerenter', () => tr = 46);
      stage.addEventListener('pointerleave', () => { tr = 36; touched = false; });
    }
    const loop = now => {
      if (seen) {
        if (!touched) { const s = (now - t0) / 1000; tx = 50 + Math.sin(s * .35) * 26; ty = 46 + Math.cos(s * .27) * 10; }
        x += (tx - x) * .07; y += (ty - y) * .07; r += (tr - r) * .06;
        stage.style.setProperty('--x', x + '%'); stage.style.setProperty('--y', y + '%'); stage.style.setProperty('--r', r + '%');
        const dx = (x - 50) / 50, dy = (y - 50) / 50;
        layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate3d(${-dx * d}px,${-dy * d * .6}px,0)`; });
      }
      requestAnimationFrame(loop);
    };
    if (reduce) { stage.style.setProperty('--x', '70%'); stage.style.setProperty('--y', '40%'); }
    else requestAnimationFrame(loop);
  }

  /* services: floating preview that follows the cursor */
  const menu = document.getElementById('menu'), pv = document.getElementById('preview');
  if (menu && pv && fine) {
    const img = pv.querySelector('img');
    let mx = 0, my = 0, px = 0, py = 0, on = false;
    menu.querySelectorAll('li').forEach(li => {
      li.addEventListener('pointerenter', () => { img.src = li.dataset.img; on = true; });
      li.addEventListener('pointerleave', () => { pv.classList.remove('on'); on = false; });
    });
    menu.addEventListener('pointermove', e => {
      const li = e.target.closest('li'); if (!li) return;
      const h = li.querySelector('h3').getBoundingClientRect();
      const overTitle = e.clientX < h.left + li.clientWidth * .3;
      pv.classList.toggle('on', overTitle); mx = e.clientX + 200; my = e.clientY;
    });
    const follow = () => { if (on) { px += (mx - px) * .14; py += (my - py) * .14; pv.style.left = px + 'px'; pv.style.top = py + 'px'; } requestAnimationFrame(follow); };
    follow();
  }

  /* contact form: compose an email, no server needed */
  const form = document.getElementById('form');
  form && form.querySelector('button[type=submit]').removeAttribute('disabled');
  form && form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    if (!String(f.get('name')).trim() || !String(f.get('msg')).trim()) { form.reportValidity(); return; }
    const subject = `[규파크리에이티브 의뢰] ${f.get('kind')} · ${f.get('name')}`;
    const body = `성함: ${f.get('name')}\n맡기고 싶은 일: ${f.get('kind')}\n\n${f.get('msg') || ''}\n\n(참고 그림이 있으면 이 메일에 첨부해 주세요.)`;
    location.href = `mailto:gyugyutube@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
    const label = b.textContent;
    let text = b.dataset.copy;
    if (b.classList.contains('copy-msg') && form) {
      const f = new FormData(form);
      text = `받는 곳: gyugyutube@gmail.com\n성함: ${f.get('name') || ''}\n맡기고 싶은 일: ${f.get('kind')}\n\n${f.get('msg') || ''}`;
    }
    try { await navigator.clipboard.writeText(text); b.textContent = '복사했어요'; }
    catch { b.textContent = '복사가 안 돼요. 직접 메일 주세요'; }
    setTimeout(() => b.textContent = label, 2000);
  }));

  /* process: which step is in view decides the picture */
  const steps = [...document.querySelectorAll('.step')], pics = [...document.querySelectorAll('.pv')];
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const i = +en.target.dataset.step;
    steps.forEach(s => s.classList.toggle('on', s === en.target));
    pics.forEach((p, k) => p.classList.toggle('on', k === i));
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
  steps[0] && steps[0].classList.add('on');

  if (!hasGsap || reduce) { document.documentElement.classList.remove('js'); return; }

  gsap.registerPlugin(ScrollTrigger);

  /* smooth scroll */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -70, onComplete: () => { const t = el.querySelector('h2') || el; t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } });
    }));
  }

  /* hero entrance */
  gsap.from('.hero-title .line>span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .09, delay: .15 });
  gsap.from(['.hero-lead', '.hero-actions'], { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: .1, delay: .6 });
  gsap.from('.hero-stage', { clipPath: 'inset(12% 8% 12% 8% round 6px)', opacity: 0, duration: 1.6, ease: 'expo.out', delay: .1 });
  gsap.to('.hero-stage', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* proof numbers count up as they arrive */
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count, dec = +el.dataset.dec, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () =>
      gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => el.textContent = o.v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) }) });
  });
  gsap.from('.proof p', { opacity: .45, stagger: .25, scrollTrigger: { trigger: '.proof', start: 'top 70%', end: 'bottom 60%', scrub: true } });

  /* reveal blocks */
  gsap.utils.toArray('.section-head, .menu li, .app, .partners, .contact-body, .contact-gyupa, .terms').forEach(el => {
    gsap.from(el, { opacity: 0, y: 40, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* gallery: each piece drifts at its own speed */
  if (innerWidth > 900) {
    gsap.utils.toArray('.piece').forEach(p => {
      const s = +p.dataset.speed || 0;
      gsap.fromTo(p, { y: s * 450 }, { y: -s * 450, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
  gsap.utils.toArray('.piece figure').forEach(f => {
    gsap.from(f, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 92%' } });
  });
})();
