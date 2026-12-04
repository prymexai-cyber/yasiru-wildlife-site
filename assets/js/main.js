/* ==========================================================================
   Yasiru Gunasinghe Wildlife Photography — shared site behaviour
   Menu, viewfinder cursor, home banner, nature video, small effects.
   Page text and photos live in the HTML files; nothing here needs editing.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const WA = document.body.getAttribute('data-whatsapp-number') || '94740875089';

  /* WhatsApp buttons: <a data-whatsapp-msg="..."> gets a ready link with the message. */
  $$('[data-whatsapp-msg]').forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.getAttribute('data-whatsapp-msg'))}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Mobile menu: built from the main navigation, so the links exist only once in the page. */
  (function () {
    const btn = $('#navToggle');
    const menu = $('#mobileMenu');
    const nav = $('header nav');
    if (!btn || !menu || !nav) return;
    let built = false;
    const build = () => {
      if (built) return;
      built = true;
      $$('a', nav).forEach((a) => menu.appendChild(a.cloneNode(true)));
      const foot = document.createElement('div');
      foot.className = 'mm-foot';
      foot.innerHTML = '<a href="https://wa.me/94740875089" target="_blank" rel="noopener">WhatsApp Sri Lanka +94 74 087 5089</a><a href="https://wa.me/14028087890" target="_blank" rel="noopener">WhatsApp USA +1 (402) 808-7890</a>';
      menu.appendChild(foot);
      $$('a', menu).forEach((a) => a.addEventListener('click', () => toggle(false)));
    };
    const toggle = (open) => {
      build();
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.toggle('open', open));
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!open) setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 400);
    };
    btn.addEventListener('click', () => toggle(!menu.classList.contains('open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) toggle(false); });
  })();

  /* Viewfinder cursor: a small focus ring that follows the mouse and opens into a
     focus box over photographs. Off on touch screens and for reduced motion. */
  (function () {
    if (touch || reduced) return;
    const c = document.createElement('div');
    c.className = 'vf-cursor';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    document.documentElement.classList.add('has-vf');
    c.classList.add('gone');
    let x = -100, y = -100, queued = false;
    const draw = () => { queued = false; c.style.transform = `translate3d(${x}px,${y}px,0)`; };
    addEventListener('mousemove', (e) => {
      x = e.clientX; y = e.clientY;
      c.classList.remove('gone');
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    }, { passive: true });
    const PHOTO = 'img, video, [data-open], .tile, .work-item, .cine';
    const LINK = 'a, button, input, select, textarea, label';
    document.addEventListener('mouseover', (e) => {
      const t = e.target;
      c.classList.toggle('on-photo', Boolean(t.closest && t.closest(PHOTO)) && !t.closest(LINK + ', .cine-inner, .cine-bar'));
      c.classList.toggle('on-link', Boolean(t.closest && t.closest(LINK)));
    }, { passive: true });
    document.addEventListener('mouseleave', () => c.classList.add('gone'));
    document.addEventListener('mouseenter', () => c.classList.remove('gone'));
    addEventListener('mousedown', () => c.classList.add('press'));
    addEventListener('mouseup', () => c.classList.remove('press'));
  })();

  /* Sections that fade in as they scroll into view */
  (function () {
    const els = $$('.reveal');
    if (!els.length) return;
    if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in-view')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    }), { threshold: 0.14 });
    els.forEach((el) => io.observe(el));
  })();

  /* Footer year */
  $$('.js-year').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* Navigation bar: a little more solid once the page scrolls */
  (function () {
    const bar = $('.navbar');
    if (!bar) return;
    const on = () => bar.classList.toggle('scrolled', scrollY > 24);
    addEventListener('scroll', on, { passive: true });
    on();
  })();

  /* Feature photograph: gentle parallax while on screen */
  (function () {
    const els = $$('[data-parallax] img');
    if (!els.length || reduced) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      els.forEach((img) => {
        const r = img.closest('[data-parallax]').getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = `translate3d(0, ${(p * -6).toFixed(2)}%, 0)`;
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();

  /* Home banner: full-screen photographs that slide on their own */
  (function () {
    const root = $('[data-cine]');
    if (!root) return;
    const slides = $$('.cine-slide', root);
    const ticksBox = $('[data-cine-ticks]', root);
    const num = $('[data-cine-num]', root);
    const title = $('[data-cine-title]', root);
    const place = $('[data-cine-place]', root);
    const cap = $('.cine-cap', root);
    const DUR = 7000;
    root.style.setProperty('--dur', DUR / 1000 + 's');
    const ticks = slides.map((s, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show photograph ' + (k + 1));
      b.innerHTML = '<i></i>';
      b.addEventListener('click', () => go(k));
      if (ticksBox) ticksBox.appendChild(b);
      return b;
    });
    let i = 0, timer = null, left = DUR, started = 0;
    // Photographs after the first carry data-src, so they do not compete with the first one while the page loads.
    const wake = (s) => $$('img', s).forEach((img) => {
      if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
      if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
      img.loading = 'eager';
    });
    let pageLoaded = document.readyState === 'complete';
    function paint() {
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      ticks.forEach((t, k) => { t.classList.toggle('on', k === i); t.classList.toggle('done', k < i); });
      const t = ticks[i];
      // restart the progress bar (skipped on the first paint, so the page does not do extra layout work while loading)
      if (t && root.classList.contains('started')) { const bar = t.firstChild; bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      const s = slides[i];
      wake(s);
      if (pageLoaded) wake(slides[(i + 1) % slides.length]);
      if (num) num.textContent = String(i + 1).padStart(2, '0');
      if (title) title.textContent = s.dataset.title || '';
      if (place) place.textContent = s.dataset.place || '';
      if (cap && root.classList.contains('started')) { cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap'); }
    }
    function schedule(ms) { clearTimeout(timer); if (reduced) return; started = Date.now(); left = ms; timer = setTimeout(() => go(i + 1), ms); }
    function go(k) { root.classList.add('started'); i = (k + slides.length) % slides.length; paint(); schedule(DUR); }
    const prev = $('[data-cine-prev]', root), next = $('[data-cine-next]', root);
    if (prev) prev.addEventListener('click', () => go(i - 1));
    if (next) next.addEventListener('click', () => go(i + 1));
    let x0 = null;
    root.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearTimeout(timer); left = Math.max(400, left - (Date.now() - started)); root.classList.add('paused'); }
      else { root.classList.remove('paused'); schedule(left); }
    });
    paint();
    // Start the timer after the first photograph has loaded, so the page settles first.
    addEventListener('load', () => { pageLoaded = true; wake(slides[(i + 1) % slides.length]); schedule(DUR); }, { once: true });
  })();

  /* Nature video: loads only when it is about to be seen, and never on a phone,
     with Data Saver on, on a slow connection, or for reduced motion. Then only the poster shows. */
  (function () {
    const v = $('[data-motion]');
    const b = $('[data-motion-btn]');
    if (!v) return;
    const PAUSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    const PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    const conn = navigator.connection || {};
    const slow = conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
    const small = matchMedia('(max-width: 767px)').matches;
    let loaded = false;
    const load = (play) => {
      if (!loaded) {
        loaded = true;
        $$('source[data-src]', v).forEach((s) => { s.src = s.dataset.src; });
        v.load();
      }
      if (play) v.play().then(() => { if (b) { b.innerHTML = PAUSE; b.setAttribute('aria-label', 'Pause the video'); } }).catch(() => {});
    };
    const auto = !(slow || small || reduced);
    const poster = () => { if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; };
    if (b) {
      b.innerHTML = PLAY;
      b.setAttribute('aria-label', 'Play the video');
      b.addEventListener('click', () => {
        if (!loaded || v.paused) load(true);
        else { v.pause(); b.innerHTML = PLAY; b.setAttribute('aria-label', 'Play the video'); }
      });
    }
    if (!('IntersectionObserver' in window)) { poster(); return; }
    new IntersectionObserver((entries, io) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      poster();
      if (auto) load(true);
    }, { rootMargin: '400px 0px' }).observe(v);
  })();

  /* Google AdSense: loaded after the page is ready, so it does not slow the first view. */
  (function () {
    const id = document.body.getAttribute('data-adsense');
    if (!id) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      const s = document.createElement('script');
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + id;
      document.head.appendChild(s);
    };
    ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach((ev) => addEventListener(ev, go, { once: true, passive: true }));
    addEventListener('load', () => setTimeout(go, 5000), { once: true });
  })();
})();
