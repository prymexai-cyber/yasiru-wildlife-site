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
      // Grouped menu: a group with sub-pages opens like an accordion; single links stay plain.
      menu.classList.add('mm-grouped');
      const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      $$(':scope > ul > li', nav).forEach((li, i) => {
        const top = $(':scope > a', li);
        const subs = $$(':scope > ul.sub a', li);
        const g = document.createElement('div');
        g.className = 'mm-group';
        if (!subs.length) {
          const a = top.cloneNode(true);
          a.classList.add('mm-head');
          g.appendChild(a);
        } else {
          const id = 'mmg' + i;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'mm-head';
          b.setAttribute('aria-expanded', 'false');
          b.setAttribute('aria-controls', id);
          b.innerHTML = `<span>${top.childNodes[0].textContent}</span>${chev}`;
          const list = document.createElement('div');
          list.className = 'mm-list';
          list.id = id;
          subs.forEach((a) => {
            const c = document.createElement('a');
            c.href = a.getAttribute('href');
            if (a.classList.contains('active')) { c.classList.add('active'); c.setAttribute('aria-current', 'page'); }
            const t = $('.sub-t', a), sm = $('small', a);
            c.innerHTML = `${t ? t.textContent : a.textContent}${sm ? `<small lang="si">${sm.textContent}</small>` : ''}`;
            list.appendChild(c);
          });
          b.addEventListener('click', () => { const o = !g.classList.contains('open'); g.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); });
          if (top.classList.contains('active')) { g.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
          g.append(b, list);
        }
        menu.appendChild(g);
      });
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

  /* Home banner video: the poster photo paints first; the film starts after the page has loaded.
     Phones get the smaller file; Data Saver, slow connections and reduced motion keep the still. */
  (function () {
    const v = $('[data-vhero]');
    if (!v) return;
    const b = $('[data-vhero-btn]');
    const conn = navigator.connection || {};
    const slow = conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
    const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    let loaded = false;
    const label = (playing) => { if (b) { b.innerHTML = playing ? PAUSE : PLAY; b.setAttribute('aria-label', playing ? 'Pause the video' : 'Play the video'); } };
    const start = () => {
      if (!loaded) {
        loaded = true;
        v.src = matchMedia('(max-width: 900px)').matches ? v.dataset.srcSmall : v.dataset.src;
        v.addEventListener('playing', () => v.classList.add('on'), { once: true });
      }
      v.play().then(() => label(true)).catch(() => label(false));
    };
    label(false);
    if (b) b.addEventListener('click', () => { if (!loaded || v.paused) start(); else { v.pause(); label(false); } });
    if (slow || reduced) return;
    const go = () => setTimeout(start, 600);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  })();

  /* Lightbox: any photo can open full screen, with next / previous, swipe and the Esc key.
     window.YWLightbox.open(items, index), where each item is { src, title, sub, action, actionLabel }.
     Plain photos marked data-lightbox (optionally data-full="bigger.jpg") open on their own. */
  (function () {
    const ICON = {
      x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg>',
      l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg>',
      r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 5l7 7-7 7"/></svg>',
    };
    let box = null, list = [], at = 0, lastFocus = null;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function show(i) {
      at = (i + list.length) % list.length;
      const it = list[at];
      const img = $('.lbx-stage img', box);
      img.classList.add('loading');
      const pre = new Image();
      pre.onload = pre.onerror = () => { img.src = it.src; img.alt = it.title || ''; img.classList.remove('loading'); };
      pre.src = it.src;
      $('.lbx-cap', box).innerHTML = `<strong>${esc(it.title || '')}</strong>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}${it.desc ? `<span class="lbx-desc">${esc(it.desc)}</span>` : ''}`;
      $('.lbx-count', box).textContent = list.length > 1 ? `${at + 1} / ${list.length}` : '';
      const act = $('[data-lbx-act]', box);
      act.hidden = !it.action;
      act.textContent = it.actionLabel || 'Sizes & prices';
      $$('.lbx-nav', box).forEach((n) => { n.hidden = list.length < 2; });
      // warm up the neighbours
      [at + 1, at - 1].forEach((k) => { const n = list[(k + list.length) % list.length]; if (n) new Image().src = n.src; });
    }
    function close() {
      if (!box) return;
      box.classList.remove('on');
      document.documentElement.style.overflow = '';
      const b = box; box = null;
      setTimeout(() => b.remove(), 300);
      window.removeEventListener('keydown', key, true);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function key(e) {
      if (!['Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.stopPropagation(); // the buy dialog underneath stays open
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'ArrowLeft') show(at - 1);
    }
    function open(items, index) {
      if (!items || !items.length) return;
      if (box) close();
      list = items; lastFocus = document.activeElement;
      box = document.createElement('div');
      box.className = 'lbx';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', 'Photograph, full screen');
      box.innerHTML = `<span class="lbx-count"></span><div class="lbx-stage"><img alt="" draggable="false"></div>
        <button type="button" class="lbx-x" aria-label="Close">${ICON.x}</button>
        <button type="button" class="lbx-nav lbx-prev" aria-label="Previous photograph">${ICON.l}</button>
        <button type="button" class="lbx-nav lbx-next" aria-label="Next photograph">${ICON.r}</button>
        <div class="lbx-bar"><div class="lbx-cap"></div><button type="button" class="btn light small" data-lbx-act hidden></button></div>`;
      document.body.appendChild(box);
      document.documentElement.style.overflow = 'hidden';
      $('.lbx-x', box).addEventListener('click', close);
      $('.lbx-prev', box).addEventListener('click', () => show(at - 1));
      $('.lbx-next', box).addEventListener('click', () => show(at + 1));
      $('[data-lbx-act]', box).addEventListener('click', () => { const it = list[at]; close(); if (it.action) it.action(); });
      box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lbx-stage')) close(); });
      box.addEventListener('contextmenu', (e) => e.preventDefault());
      let sx = null;
      box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); sx = null; });
      window.addEventListener('keydown', key, true);
      show(index || 0);
      requestAnimationFrame(() => box.classList.add('on'));
      $('.lbx-x', box).focus({ preventScroll: true });
    }
    window.YWLightbox = { open, close };
    // portfolio page: cover cards for Top Photos and each year; a card opens its photos below (#top, #2026 ...)
    (function () {
      const cards = $$('.pf-cards [data-pf]');
      if (!cards.length) return;
      const panels = $$('.pf-panel');
      const show = (key, scroll) => {
        let panel = null;
        cards.forEach((c) => {
          const on = c.dataset.pf === key;
          c.classList.toggle('on', on);
          if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
        });
        panels.forEach((p) => { p.hidden = p.id !== 'pf-' + key; if (!p.hidden) panel = p; });
        if (panel && scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return panel;
      };
      cards.forEach((c) => c.addEventListener('click', (e) => {
        e.preventDefault();
        if (show(c.dataset.pf, true)) history.replaceState(null, '', '#' + c.dataset.pf);
      }));
      $$('[data-pf-back]').forEach((b) => b.addEventListener('click', (e) => {
        e.preventDefault();
        show('', false);
        history.replaceState(null, '', location.pathname);
        $('#collections').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
      const want = decodeURIComponent(location.hash.slice(1));
      if (want) show(want, true);
    })();
    // plain photos on the page
    document.addEventListener('click', (e) => {
      const img = e.target.closest && e.target.closest('img[data-lightbox]');
      if (!img) return;
      e.preventDefault();
      const all = $$('img[data-lightbox]').filter((x) => x.offsetParent !== null); // only photos on show (portfolio tabs)
      const items = all.map((x) => ({ src: x.dataset.full || x.currentSrc || x.src, title: x.dataset.title || x.alt, sub: x.dataset.sub || '', desc: x.dataset.desc || '' }));
      open(items, all.indexOf(img));
    });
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

/* ---------- phone field: "Do you have WhatsApp?" + every country's dial code ---------- */
(() => {
  const RAW = 'AC247 AD376 AE971 AF93 AG1 AI1 AL355 AM374 AO244 AR54 AS1 AT43 AU61 AW297 AX358 AZ994 BA387 BB1 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1 BN673 BO591 BQ599 BR55 BS1 BT975 BW267 BY375 BZ501 CA1 CC61 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CX61 CY357 CZ420 DE49 DJ253 DK45 DM1 DO1 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1 GW245 GY592 HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IO246 IQ964 IR98 IS354 IT39 JE44 JM1 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1 KP850 KR82 KW965 KY1 KZ7 LA856 LB961 LC1 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1 MQ596 MR222 MS1 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SJ47 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1 SY963 SZ268 TA290 TC1 TD235 TG228 TH66 TJ992 TK690 TL670 TM993 TN216 TO676 TR90 TT1 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1 VE58 VG1 VI1 VN84 VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263';
  const MAIN = { 1: 'US', 7: 'RU', 39: 'IT', 44: 'GB', 47: 'NO', 61: 'AU', 212: 'MA', 262: 'RE', 290: 'SH', 358: 'FI', 590: 'GP', 599: 'CW' };
  let list = null;
  const countries = () => {
    if (list) return list;
    let dn = null;
    try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { /* old browser: show codes */ }
    list = RAW.split(' ').map((x) => { const iso = x.slice(0, 2), dial = x.slice(2); let name = iso; try { name = (dn && dn.of(iso)) || iso; } catch { /* keep code */ } return { iso, dial, name }; });
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };
  const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Split a saved number ("+94771234567") back into country and national part.
  function split(value, fallback) {
    const v = String(value || '').trim();
    const d = v.replace(/\D/g, '');
    if (!d) return { iso: fallback, num: '' };
    if (v.startsWith('+') || v.startsWith('00')) {
      const all = v.startsWith('00') ? d.slice(2) : d;
      for (let n = 4; n >= 1; n--) {
        const code = all.slice(0, n);
        const hits = countries().filter((c) => c.dial === code);
        if (hits.length) {
          const pick = hits.find((c) => c.iso === fallback) || hits.find((c) => c.iso === MAIN[code]) || hits[0];
          return { iso: pick.iso, num: all.slice(n) };
        }
      }
    }
    return { iso: fallback, num: v };
  }
  /* html(opts): opts.value (saved number), opts.whatsapp (true/false/undefined), opts.id (unique), opts.purpose (small help text) */
  function html(opts = {}) {
    const id = opts.id || `ph${Math.random().toString(36).slice(2, 8)}`;
    const s = split(opts.value, opts.country || 'LK');
    const wa = opts.whatsapp;
    const known = opts.value ? wa : undefined;
    return `<div class="yw-phone" data-phone data-wa="${known === undefined ? '' : known ? '1' : '0'}">
      <span class="yw-ph-q">Do you have WhatsApp? <b aria-hidden="true">*</b></span>
      <div class="yw-seg" role="radiogroup" aria-label="Do you have WhatsApp?">
        <label><input type="radio" name="${id}_wa" value="1" required ${known === true ? 'checked' : ''}><span>Yes</span></label>
        <label><input type="radio" name="${id}_wa" value="0" required ${known === false ? 'checked' : ''}><span>No</span></label>
      </div>
      <div class="yw-ph-field" ${known === undefined ? 'hidden' : ''}>
        <span class="yw-ph-label" data-ph-label>${known === false ? 'Contact number' : 'WhatsApp number'} <b aria-hidden="true">*</b></span>
        <div class="yw-ph-row">
          <select data-ph-cc aria-label="Country code" autocomplete="tel-country-code">${countries().map((c) => `<option value="${c.iso}" ${c.iso === s.iso ? 'selected' : ''}>${e(c.name)} (+${c.dial})</option>`).join('')}</select>
          <input type="tel" data-ph-num inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder="Phone number" value="${e(s.num)}" aria-label="Phone number">
        </div>
        <small class="yw-muted" data-ph-help>${e(opts.purpose || '')}</small>
      </div>
      <input type="hidden" name="phone" value=""><input type="hidden" name="whatsapp" value="${known === undefined ? '' : known ? '1' : '0'}">
    </div>`;
  }
  // Keeps the hidden "phone" (+94771234567) and "whatsapp" (1/0) fields in step, and reports problems.
  function sync(box) {
    const choice = box.querySelector('input[type=radio]:checked');
    const field = box.querySelector('.yw-ph-field');
    const num = box.querySelector('[data-ph-num]');
    const cc = box.querySelector('[data-ph-cc]');
    const c = countries().find((x) => x.iso === cc.value) || { dial: '' };
    field.hidden = !choice;
    if (choice) box.querySelector('[data-ph-label]').innerHTML = `${choice.value === '1' ? 'WhatsApp number' : 'Contact number'} <b aria-hidden="true">*</b>`;
    num.required = Boolean(choice);
    let nat = num.value.replace(/\D/g, '');
    if (nat.startsWith(c.dial) && nat.length > c.dial.length + 6 && /^\+|^00/.test(num.value.trim())) nat = nat.slice(c.dial.length);
    if (c.dial !== '39') nat = nat.replace(/^0+/, '');
    box.querySelector('input[name=phone]').value = nat ? `+${c.dial}${nat}` : '';
    box.querySelector('input[name=whatsapp]').value = choice ? choice.value : '';
    let msg = '';
    if (!choice) msg = 'Please tell us if you have WhatsApp.';
    else if (nat.length < 6 || nat.length > 14) msg = choice.value === '1' ? 'Enter your WhatsApp number.' : 'Enter your contact number.';
    num.setCustomValidity(choice ? msg : '');
    return msg;
  }
  function wire(root) {
    (root || document).querySelectorAll('[data-phone]').forEach((box) => {
      if (box.dataset.wired) return;
      box.dataset.wired = '1';
      const sel = box.querySelector('[data-ph-cc]');
      if (sel && sel.options.length < 2) {
        const keep = sel.value || 'LK';
        sel.innerHTML = countries().map((c) => `<option value="${c.iso}" ${c.iso === keep ? 'selected' : ''}>${e(c.name)} (+${c.dial})</option>`).join('');
      }
      box.addEventListener('input', () => sync(box));
      box.addEventListener('change', (ev) => { sync(box); if (ev.target.type === 'radio') box.querySelector('[data-ph-num]').focus(); });
      sync(box);
    });
  }
  // check(form): '' when every phone box in the form is filled in properly, otherwise the first problem.
  function check(form) {
    for (const box of form.querySelectorAll('[data-phone]')) {
      const msg = sync(box);
      if (msg) {
        const target = box.querySelector('input[type=radio]:checked') ? box.querySelector('[data-ph-num]') : box.querySelector('input[type=radio]');
        target.focus();
        box.classList.add('bad');
        return msg;
      }
      box.classList.remove('bad');
    }
    return '';
  }
  window.YWPhone = { html, wire, check, split };
  const ready = () => wire(document);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
