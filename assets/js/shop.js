/* ==========================================================================
   Yasiru Gunasinghe Wildlife Photography — online shop
   Connects the website to Yash Wild Store (photos, prices, orders, payments,
   downloads and print tracking). The connection details live in yashwild.js.
   Nothing here needs editing: photos and prices are managed in Yash Wild Store.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.YASHWILD || {};
  const READY = Boolean(CFG.api && CFG.key && !/REPLACE/.test(CFG.key));
  const API = READY ? `${CFG.api.replace(/\/+$/, '')}/public/v1/${encodeURIComponent(CFG.key)}` : '';
  const WHATSAPP = document.body.getAttribute('data-whatsapp-number') || '94740875089';
  const page = document.body.getAttribute('data-page') || '';

  /* ---------- small helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } },
  };
  function money(v, cur) {
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD', maximumFractionDigits: Number(v) % 1 ? 2 : 0 }).format(v); }
    catch { return `${cur} ${v}`; }
  }
  /* Prices are charged in US dollars. Local currencies (rupees, pounds, euros...) are shown as a guide.
     Rates come from a free daily feed (cached for 12 hours), with a recent LKR rate as a fallback. */
  const FX = { rates: { USD: 1, LKR: 330 } };
  const LKR = { get rate() { return FX.rates.LKR || 330; } };
  const fxWaiters = [];
  (function () {
    const saved = store.get('yw_fx', null);
    if (saved && saved.rates && Date.now() - saved.at < 12 * 3600e3) { FX.rates = saved.rates; return; }
    fetch('https://open.er-api.com/v6/latest/USD').then((r) => r.json()).then((d) => {
      const r = d && d.rates;
      if (r && r.LKR > 100 && r.LKR < 1000) {
        FX.rates = r; store.set('yw_fx', { rates: r, at: Date.now() });
        $$('[data-lkr]').forEach((el) => { el.textContent = lkr(Number(el.dataset.lkr)); });
        fxWaiters.splice(0).forEach((f) => f());
      }
    }).catch(() => {});
  })();
  // Each country's own currency (ISO 4217). Countries not listed use US dollars.
  const CUR_OF = Object.fromEntries(('AF:AFN AL:ALL DZ:DZD AD:EUR AO:AOA AG:XCD AR:ARS AM:AMD AU:AUD AT:EUR AZ:AZN BS:BSD BH:BHD BD:BDT BB:BBD BY:BYN BE:EUR BZ:BZD BJ:XOF BT:BTN BO:BOB BA:BAM BW:BWP BR:BRL BN:BND BG:BGN BF:XOF BI:BIF KH:KHR CM:XAF CA:CAD CV:CVE CF:XAF TD:XAF CL:CLP CN:CNY CO:COP KM:KMF CG:XAF CD:CDF CR:CRC CI:XOF HR:EUR CU:CUP CY:EUR CZ:CZK DK:DKK DJ:DJF DM:XCD DO:DOP EG:EGP GQ:XAF ER:ERN EE:EUR SZ:SZL ET:ETB FJ:FJD FI:EUR FR:EUR GA:XAF GM:GMD GE:GEL DE:EUR GH:GHS GR:EUR GD:XCD GT:GTQ GN:GNF GW:XOF GY:GYD HT:HTG HN:HNL HK:HKD HU:HUF IS:ISK IN:INR ID:IDR IR:IRR IQ:IQD IE:EUR IL:ILS IT:EUR JM:JMD JP:JPY JO:JOD KZ:KZT KE:KES KI:AUD KW:KWD KG:KGS LA:LAK LV:EUR LB:LBP LS:LSL LR:LRD LY:LYD LI:CHF LT:EUR LU:EUR MO:MOP MG:MGA MW:MWK MY:MYR MV:MVR ML:XOF MT:EUR MR:MRU MU:MUR MX:MXN MD:MDL MC:EUR MN:MNT ME:EUR MA:MAD MZ:MZN MM:MMK NA:NAD NR:AUD NP:NPR NL:EUR NZ:NZD NI:NIO NE:XOF NG:NGN MK:MKD NO:NOK OM:OMR PK:PKR PG:PGK PY:PYG PE:PEN PH:PHP PL:PLN PT:EUR QA:QAR RO:RON RU:RUB RW:RWF KN:XCD LC:XCD VC:XCD WS:WST SM:EUR ST:STN SA:SAR SN:XOF RS:RSD SC:SCR SL:SLE SG:SGD SK:EUR SI:EUR SB:SBD SO:SOS ZA:ZAR KR:KRW SS:SSP ES:EUR LK:LKR SD:SDG SR:SRD SE:SEK CH:CHF SY:SYP TW:TWD TJ:TJS TZ:TZS TH:THB TG:XOF TO:TOP TT:TTD TN:TND TR:TRY TM:TMT TV:AUD UG:UGX UA:UAH AE:AED GB:GBP UY:UYU UZ:UZS VU:VUV VA:EUR VE:VES VN:VND YE:YER ZM:ZMW ZW:ZWG').split(' ').map((x) => x.split(':')));
  let NAME_TO_CODE = null;
  function currencyFor(countryName) {
    if (!NAME_TO_CODE) {
      NAME_TO_CODE = {};
      try { const dn = new Intl.DisplayNames(['en'], { type: 'region' }); COUNTRY_CODES.forEach((c) => { NAME_TO_CODE[dn.of(c).toLowerCase()] = c; }); } catch { COUNTRY_CODES.forEach((c) => { NAME_TO_CODE[c.toLowerCase()] = c; }); }
      NAME_TO_CODE['sri lanka'] = 'LK';
    }
    const code = NAME_TO_CODE[String(countryName || '').trim().toLowerCase()];
    return (code && CUR_OF[code]) || 'USD';
  }
  // Delivery zone: inside the shop's country, Asia, or the rest of the world (Europe, Americas, Africa, Oceania).
  function zoneFee(site, countryName) {
    if (!countryName) return null;
    if (String(countryName).trim().toLowerCase() === String(site.localCountry).toLowerCase()) return site.deliveryFee;
    currencyFor(countryName);
    const code = NAME_TO_CODE[String(countryName).trim().toLowerCase()];
    const asia = (site.asiaCodes || []).includes(code);
    return asia && site.asiaDeliveryFee != null ? site.asiaDeliveryFee : site.intlDeliveryFee;
  }
  const feeTextOf = (site, usdOrNull) => usdOrNull == null ? '' : withLocal(usdOrNull, 'LKR');
  // "Rs 9,900 (US$33)": the amount in the buyer's own currency, with the US dollar price in brackets.
  function withLocal(usd, localCur) {
    const dollars = money(usd, 'USD');
    const rate = localCur === 'LKR' && FX.serverLkr ? FX.serverLkr : FX.rates[localCur];
    if (!localCur || localCur === 'USD' || !rate) return dollars;
    const v = usd * rate;
    let local;
    try { local = new Intl.NumberFormat('en-US', { style: 'currency', currency: localCur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: v >= 100 ? 0 : 2 }).format(v); } catch { local = `${localCur} ${Math.round(v)}`; }
    if (localCur === 'LKR') local = 'Rs ' + (Math.round(v / 10) * 10).toLocaleString('en-US');
    return `${local} (${dollars.replace(/^\$/, 'US$')})`;
  }
  function lkr(usd) {
    const v = Math.round((usd * LKR.rate) / 50) * 50;
    return '≈ LKR ' + v.toLocaleString('en-US');
  }
  const lkrTag = (usd, cur) => (cur === 'USD' ? `<span class="yw-lkr" data-lkr="${usd}">${esc(lkr(usd))}</span>` : '');
  function sizeText(p, o) {
    if (o && o.kind === 'print') return (o.label.match(/\(([^)]+)\)/) || [])[1] || 'Fine art print';
    const or = p.original;
    if (or && or.w) return `${or.w} × ${or.h} px${or.w * or.h > 1e6 ? ` · ${(or.w * or.h / 1e6).toFixed(1)} MP` : ''}`;
    return 'Full-resolution file';
  }
  const firstOption = (p) => (p.options || []).find((o) => o.available !== false) || null;
  const dateText = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const ERR = {
    network: 'We could not reach the shop. Check your internet and try again.',
    wrong_login: 'That email and password do not match.',
    email_taken: 'An account with this email already exists. Log in instead.',
    short_password: 'Use a password of at least 8 characters.',
    bad_email: 'Enter a valid email address.',
    name_required: 'Enter your name.',
    address_required: 'Enter your full delivery address for the print.',
    phone_required: 'Please add your WhatsApp number, or a contact number if you do not use WhatsApp.',
    terms_required: 'Please accept the terms to continue.',
    item_unavailable: 'One of the photos in your cart is no longer available. It has been removed.',
    payment_unavailable: 'That payment method is not available right now.',
    crypto_failed: 'The crypto payment page could not open. Try again in a minute, or choose another payment method.',
    not_paid: 'This download unlocks after payment.',
    file_preparing: 'Your file is being prepared. We will email it to you shortly.',
    download_limit: 'You have used all downloads for this photo. Contact us and we will help.',
    login_required: 'Please log in again.',
    order_not_found: 'We could not find that order. Check the number and the email or phone.',
    too_many: 'Too many tries. Wait a few minutes and try again.',
    bad_file: 'That file could not be read. Upload a photo or PDF of your slip.',
    bad_tx: 'That does not look like a transaction ID. Copy the full TxID / hash from your wallet.',
    bad_network: 'Choose the network you sent the payment on.',
    already_paid: 'This order is already paid.',
    wrong_password: 'Your current password is not correct.',
    account_exists: 'This email already has an account or an earlier order. Log in, or use "Forgot your password?" and we will email you a link.',
    reset_invalid: 'This link has expired or was already used. Ask for a new one from the log in screen.',
    default: 'Something went wrong. Please try again.',
  };
  const errText = (e) => ERR[e && e.code] || ERR.default;

  class ShopError extends Error { constructor(code) { super(code); this.code = code; } }
  async function call(method, path, body, opts = {}) {
    if (!READY) throw new ShopError('network');
    const headers = {};
    const token = store.get('yw_token', '');
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined && !opts.raw) headers['Content-Type'] = 'application/json';
    let res;
    try { res = await fetch(API + path, { method, headers, body: opts.raw ? body : body !== undefined ? JSON.stringify(body) : undefined }); }
    catch { throw new ShopError('network'); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path !== '/auth/login') { store.del('yw_token'); store.del('yw_customer'); }
      const err = new ShopError(data.error || 'default');
      err.details = data.details;
      throw err;
    }
    return data;
  }

  /* ---------- catalog ---------- */
  let catalogPromise = null;
  function catalog() {
    if (!READY) return Promise.resolve(null);
    if (!catalogPromise) {
      const cached = (() => { try { return JSON.parse(sessionStorage.getItem('yw_catalog') || 'null'); } catch { return null; } })();
      if (cached && Date.now() - cached.at < 5 * 60000) catalogPromise = Promise.resolve(cached.data);
      else {
        catalogPromise = fetch(API + '/catalog')
          .then((r) => { if (!r.ok) throw new Error('catalog'); return r.json(); })
          .then((data) => { try { sessionStorage.setItem('yw_catalog', JSON.stringify({ at: Date.now(), data })); } catch { /* optional */ } return data; })
          .catch(() => { catalogPromise = null; return null; });
      }
    }
    return catalogPromise.then((d) => { if (d && d.site && d.site.lkrPerUsd) FX.serverLkr = Number(d.site.lkrPerUsd); return ordered(d); });
  }
  // The shop server sleeps when nobody visits and takes up to a minute to wake: keep asking until it answers.
  async function catalogWait(maxMs = 120000) {
    const end = Date.now() + maxMs;
    for (;;) {
      const c = await catalog();
      if (c || Date.now() > end) return c;
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
  // Order of photographs everywhere on the site: these lead, these go last, the rest keep the store order.
  const LEAD = ['changeable hawk eagle', 'black swan', 'common myna', 'oriental darters', 'oriental darter', 'white pekin duck', 'red vented bulbul'];
  const LAST = ['grey heron', 'eurasian spoonbill'];
  // Taken off the website for now (new photos coming). Remove a name here to show it again.
  const HIDE = ['eurasian spoonbill', 'green bee eater', 'house sparrow', 'palm squirrel', 'red vented bulbul'];
  function ordered(data) {
    if (!data || !data.products) return data;
    const key = (p) => String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const rank = (p) => { const k = key(p); const a = LEAD.indexOf(k); if (a >= 0) return a; const b = LAST.indexOf(k); return b >= 0 ? 1000 + b : 100; };
    if (data._merged) return data;
    data.products = data.products.filter((p) => !HIDE.includes(key(p))).map((p, i) => [p, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map((x) => x[0]);
    mergeGallery(data, key);
    data._merged = true;
    return data;
  }
  // Every photograph in the gallery is in the shop. A gallery photo with no store product yet is shown
  // as "on request" (WhatsApp), and store products without a description borrow the gallery one.
  function mergeGallery(data, key) {
    const gal = window.YW_GALLERY || [];
    const used = new Set();
    const extra = [];
    gal.forEach((g) => {
      if (g.s === 'eurasian-spoonbill') return;
      const names = (g.a || []).map((n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
      const hit = data.products.find((p) => !used.has(p.slug) && p.category !== 'Postcards' && names.includes(key(p)));
      if (hit) {
        used.add(hit.slug);
        if (!hit.description) hit.description = g.d;
        return;
      }
      extra.push({
        slug: 'photo-' + g.s, name: g.t, category: g.c, price: 0, finalPrice: 0, options: [], currency: 'USD',
        description: g.d, specs: g.sp ? [{ label: 'Species', value: g.sp }] : [], images: [{ type: 'image', full: g.img, thumb: g.th, w: g.w, h: g.h }],
        onRequest: true,
      });
    });
    data.products = data.products.concat(extra);
  }
  const findProduct = (cat, slug) => cat && cat.products.find((p) => p.slug === slug);
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const findByTitle = (cat, title) => cat && cat.products.find((p) => norm(p.name) === norm(title));
  const cover = (p) => (p.images && p.images[0]) || null;
  function fromPrice(p, cur) {
    const prices = (p.options || []).filter((o) => o.available !== false).map((o) => o.finalPrice);
    if (!prices.length) return 'Enquire';
    const low = Math.min(...prices);
    return `${prices.length > 1 ? 'From ' : ''}${money(low, cur)}`;
  }

  /* ---------- cart ---------- */
  const cart = {
    items() { return store.get('yw_cart', []); },
    save(items) { store.set('yw_cart', items); updateBadge(); },
    add(slug, option, qty = 1, kind = 'print') {
      const items = this.items();
      const hit = items.find((i) => i.slug === slug && i.option === option);
      if (hit) hit.qty = kind === 'digital' ? 1 : Math.min(20, hit.qty + qty);
      else items.push({ slug, option, qty: kind === 'digital' ? 1 : qty });
      this.save(items);
    },
    setQty(idx, qty) { const items = this.items(); if (items[idx]) { items[idx].qty = Math.max(1, Math.min(20, qty)); this.save(items); } },
    remove(idx) { const items = this.items(); items.splice(idx, 1); this.save(items); },
    clear() { this.save([]); },
  };
  function updateBadge() {
    const n = cart.items().reduce((s, i) => s + i.qty, 0);
    $$('.yw-cart-count').forEach((b) => { b.textContent = n; b.hidden = !n; });
  }
  // Works out prices and totals for a list of cart lines, using the live catalog.
  function priced(cat, items) {
    const lines = [];
    for (const it of items) {
      const p = findProduct(cat, it.slug);
      const o = p && !p.sold && (p.options || []).find((x) => x.id === it.option && x.available !== false);
      if (!o) continue;
      lines.push({ ...it, qty: o.kind === 'digital' ? 1 : it.qty, product: p, opt: o, total: o.finalPrice * (o.kind === 'digital' ? 1 : it.qty) });
    }
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    return { lines, subtotal, hasPrint: lines.some((l) => l.opt.kind === 'print') };
  }

  /* ---------- header: shop link, account and cart buttons ---------- */
  const ICON = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  };
  function buildHeader() {
    const bar = $('.navbar');
    if (!bar || $('.yw-tools', bar)) return;
    const tools = document.createElement('div');
    tools.className = 'yw-tools';
    tools.innerHTML = `<a class="yw-icon" href="account.html" aria-label="My account" title="My account">${ICON.user}</a>
      <button class="yw-icon" type="button" data-yw-cart aria-label="Cart" title="Cart">${ICON.bag}<span class="yw-cart-count" hidden>0</span></button>`;
    const btn = $('.btn', bar);
    bar.insertBefore(tools, btn || $('.nav-toggle', bar));
    $('[data-yw-cart]', tools).addEventListener('click', openCart);
    updateBadge();
  }

  /* ---------- drawer and dialog ---------- */
  function layer(cls, html) {
    const wrap = document.createElement('div');
    wrap.className = `yw-layer ${cls}`;
    wrap.innerHTML = `<div class="yw-backdrop" data-close></div><div class="yw-panel" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(wrap);
    document.documentElement.classList.add('yw-lock');
    requestAnimationFrame(() => wrap.classList.add('open'));
    const close = () => { wrap.classList.remove('open'); document.documentElement.classList.remove('yw-lock'); setTimeout(() => wrap.remove(), 260); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    $$('[data-close]', wrap).forEach((b) => b.addEventListener('click', close));
    return { el: wrap, panel: $('.yw-panel', wrap), close };
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'yw-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
  }

  /* ---------- full-screen view of one photo: large photo, sizes, quantity, add to cart ----------
     list: the photos around it (slugs), for the previous / next arrows. */
  async function openProduct(slug, list) {
    const cat = await catalog();
    const p = findProduct(cat, slug);
    if (!p) return;
    const cur = cat.site.currency;
    const img = cover(p);
    const opts = (p.options || []).filter((o) => o.available !== false);
    const soon = (p.options || []).filter((o) => o.available === false);
    const all = opts.concat(soon);
    const prices = opts.map((o) => o.finalPrice);
    const lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0;
    const range = !prices.length ? 'On request' : lo === hi ? money(lo, cur) : `${money(lo, cur)} – ${money(hi, cur)}`;
    const where = (p.specs || []).find((x) => /location/i.test(x.label));
    const dig = opts.find((o) => o.kind === 'digital');
    const ticks = [
      dig ? ['Edition', 'Original digital file, full resolution'] : null,
      dig ? ['File size', sizeText(p, dig)] : null,
      where ? ['Location', where.value] : null,
      p.category ? ['Subject', p.category] : null,
      ...(p.specs || []).filter((x) => x.label && x.value && !/location/i.test(x.label)).map((x) => [x.label, x.value]),
      dig ? ['Delivery', 'By email and in My account, after payment'] : null,
      opts.some((o) => o.kind === 'print') ? ['Prints', 'A4 (21 × 29.7 cm), colour or black & white. Unframed (without frame).'] : null,
      opts.some((o) => o.kind === 'print') ? ['Print delivery', `${cat.site.localCourier || 'Domex'} in ${cat.site.localCountry}: ${feeTextOf(cat.site, cat.site.deliveryFee)}. ${cat.site.intlCourier || 'DHL Express'} to Asia: ${feeTextOf(cat.site, cat.site.asiaDeliveryFee ?? cat.site.intlDeliveryFee)}. Europe and the rest of the world: ${feeTextOf(cat.site, cat.site.intlDeliveryFee)}.`] : null,
      soon.length ? ['Larger prints (A3, A2)', 'Coming soon. A4 prints are available now.'] : null,
    ].filter(Boolean);
    const nav = (list || []).filter((s) => findProduct(cat, s));
    const at = nav.indexOf(p.slug);
    const optLabel = (o) => `${o.label} — ${money(o.finalPrice, cur)}${o.available === false ? ' (coming soon)' : ''}`;
    const enquire = p.sold || !opts.length;
    const d = layer('yw-modal yw-pv', `<button class="yw-x" type="button" data-close aria-label="Close">${ICON.close}</button>
      ${nav.length > 1 ? `<button type="button" class="pv-nav pv-prev" data-pv="${esc(nav[(at - 1 + nav.length) % nav.length])}" aria-label="Previous photograph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="pv-nav pv-next" data-pv="${esc(nav[(at + 1) % nav.length])}" aria-label="Next photograph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}
      <div class="pv">
        <figure class="pv-media protected">${img ? `<img src="${esc(img.full)}" alt="${esc(p.name)}" draggable="false"><figcaption>Click the photo to see it larger</figcaption>` : ''}</figure>
        <div class="pv-info">
          ${p.category ? `<p class="pv-cat">${esc(p.category)}</p>` : ''}
          <div class="pv-head"><h3 class="pv-title">${esc(p.name)}</h3><p class="pv-range">${esc(range)}${dig && cur === 'USD' ? `<small>${esc(lkr(lo))}</small>` : ''}</p></div>
          ${p.description ? `<p class="pv-desc">${esc(p.description)}</p>` : ''}
          ${enquire ? `<p class="yw-note">${p.sold ? 'This photo is not for sale right now.' : 'This photograph is available on request: the full-resolution digital file, an A4 print (colour or black & white) or licensing. Message us and we will send the price.'}</p>
          <a class="pv-btn solid" target="_blank" rel="noopener" href="https://wa.me/${esc(WHATSAPP)}?text=${encodeURIComponent(`Hello Yasiru, I'm interested in your photograph "${p.name}".`)}">Enquire on WhatsApp</a>` : `
          <label class="pv-field"><span>Format &amp; size</span>
            <select data-pv-opt>${all.map((o, k) => `<option value="${esc(o.id)}" data-kind="${esc(o.kind)}" ${o.available === false ? 'disabled' : ''} ${k === 0 ? 'selected' : ''}>${esc(optLabel(o))}</option>`).join('')}</select></label>
          <p class="pv-size" data-pv-size></p>
          <div class="pv-buyrow">
            <div class="pv-qty"><button type="button" data-q="-1" aria-label="Less">−</button><input type="number" min="1" max="20" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="More">+</button></div>
            <button class="pv-btn" type="button" data-add>Add to cart</button>
          </div>
          <button class="pv-btn solid" type="button" data-now>Buy now <b data-pv-total></b></button>`}
          ${ticks.length ? `<ul class="pv-ticks">${ticks.map(([a, b]) => `<li><b>${esc(a)}:</b> ${esc(b)}</li>`).join('')}</ul>` : ''}
          ${enquire ? '' : `<p class="yw-secure">${ICON.lock} Prices in US dollars; rupees are a guide. Pay by bank transfer, Payoneer or crypto${(cat.site.payments || []).includes('card') ? ', or card' : ''}. No account needed.</p>`}
        </div>
      </div>`);
    const panel = d.panel;
    $$('[data-pv]', panel).forEach((b) => b.addEventListener('click', () => { d.close(); setTimeout(() => openProduct(b.dataset.pv, nav), 120); }));
    const mimg = $('.pv-media img', panel);
    if (mimg && window.YWLightbox) mimg.addEventListener('click', () => window.YWLightbox.open((p.images || []).map((x) => ({ src: x.full || x.thumb, title: p.name, sub: p.category || '' })), 0));
    if (enquire) return;
    const sel = $('[data-pv-opt]', panel);
    const qty = $('.pv-qty input', panel);
    const chosen = () => opts.find((x) => x.id === sel.value) || opts[0];
    const sync = () => {
      const o = chosen();
      const print = o.kind === 'print';
      qty.disabled = !print;
      $$('.pv-qty button', panel).forEach((b) => { b.disabled = !print; });
      if (!print) qty.value = 1;
      const n = print ? parseInt(qty.value, 10) || 1 : 1;
      $('[data-pv-size]', panel).textContent = sizeText(p, o) + (cur === 'USD' ? ' · ' + lkr(o.finalPrice * n) : '');
      $('[data-pv-total]', panel).textContent = '· ' + money(o.finalPrice * n, cur);
    };
    sel.addEventListener('change', sync);
    qty.addEventListener('input', sync);
    $$('[data-q]', panel).forEach((b) => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(20, (parseInt(qty.value, 10) || 1) + Number(b.dataset.q))); sync(); }));
    sync();
    $('[data-add]', panel).addEventListener('click', () => {
      const o = chosen();
      cart.add(p.slug, o.id, parseInt(qty.value, 10) || 1, o.kind);
      d.close();
      toast('Added to your cart');
      openCart();
    });
    $('[data-now]', panel).addEventListener('click', () => {
      const o = chosen();
      store.set('yw_buynow', [{ slug: p.slug, option: o.id, qty: o.kind === 'digital' ? 1 : parseInt(qty.value, 10) || 1 }]);
      location.href = 'checkout.html?now=1';
    });
  }

  /* ---------- cart drawer ---------- */
  async function openCart() {
    const d = layer('yw-drawer', `<div class="yw-drawer-head"><h3>Your cart</h3><button class="yw-x" type="button" data-close aria-label="Close">${ICON.close}</button></div><div class="yw-drawer-body"><p class="yw-muted">Loading…</p></div>`);
    const body = $('.yw-drawer-body', d.panel);
    const draw = async () => {
      const cat = await catalog();
      if (!cat) { body.innerHTML = `<p class="yw-muted">${esc(ERR.network)}</p>`; return; }
      const cur = cat.site.currency;
      const { lines, subtotal, hasPrint } = priced(cat, cart.items());
      if (lines.length !== cart.items().length) cart.save(lines.map((l) => ({ slug: l.slug, option: l.option, qty: l.qty })));
      if (!lines.length) {
        body.innerHTML = `<div class="yw-empty">${ICON.bag}<p>Your cart is empty.</p><a class="btn primary" href="shop.html">Browse the collection</a></div>`;
        return;
      }
      body.innerHTML = `<div class="yw-lines">${lines.map((l, i) => `<div class="yw-line">
          ${cover(l.product) ? `<img src="${esc(cover(l.product).thumb)}" alt="">` : '<span></span>'}
          <div><strong>${esc(l.product.name)}</strong><small>${esc(l.opt.label)}</small>
            ${l.opt.kind === 'print' ? `<div class="yw-qty sm"><button type="button" data-dq="${i}" data-step="-1" aria-label="Less">−</button><span>${l.qty}</span><button type="button" data-dq="${i}" data-step="1" aria-label="More">+</button></div>` : '<small class="yw-tag">Digital download</small>'}</div>
          <div class="yw-line-end"><strong>${esc(money(l.total, cur))}</strong><button type="button" class="yw-link" data-rm="${i}">Remove</button></div></div>`).join('')}</div>
        <div class="yw-sum"><span>Subtotal</span><strong>${esc(money(subtotal, cur))}</strong></div>
        ${hasPrint ? `<p class="yw-muted small">Prints are unframed. Delivery: ${esc(cat.site.localCourier || 'Domex')} in ${esc(cat.site.localCountry)} ${esc(feeTextOf(cat.site, cat.site.deliveryFee))}; ${esc(cat.site.intlCourier || 'DHL Express')} to Asia ${esc(feeTextOf(cat.site, cat.site.asiaDeliveryFee ?? cat.site.intlDeliveryFee))}, to Europe and the rest of the world ${esc(feeTextOf(cat.site, cat.site.intlDeliveryFee))}. Added at checkout.</p>` : ''}
        <a class="btn primary yw-block" href="checkout.html">Checkout</a>`;
      $$('[data-rm]', body).forEach((b) => b.addEventListener('click', () => { cart.remove(+b.dataset.rm); draw(); }));
      $$('[data-dq]', body).forEach((b) => b.addEventListener('click', () => { const it = cart.items()[+b.dataset.dq]; cart.setQty(+b.dataset.dq, it.qty + Number(b.dataset.step)); draw(); }));
    };
    draw();
  }

  /* ---------- "Which one?" picker for the Buy now / Add to cart buttons on a card ---------- */
  function chooseOption(cat, p, mode) {
    const cur = cat.site.currency;
    const opts = (p.options || []).filter((o) => o.available !== false);
    const img = cover(p);
    const d = layer('yw-modal yw-choose', `<button class="yw-x" type="button" data-close aria-label="Close">${ICON.close}</button>
      <div class="ch">
        ${img ? `<img class="ch-img" src="${esc(img.thumb)}" alt="" draggable="false">` : ''}
        <h3 class="ch-title">${esc(p.name)}</h3>
        <p class="ch-ask">${mode === 'buy' ? 'Which one would you like to buy?' : 'Which one should go in your cart?'}</p>
        <div class="ch-list" role="radiogroup" aria-label="Format and size">
          ${opts.map((o, k) => `<label class="ch-opt"><input type="radio" name="ch-opt" value="${esc(o.id)}" ${k === 0 ? 'checked' : ''}>
            <span class="ch-txt"><b>${esc(o.label)}</b><small>${esc(sizeText(p, o))}${o.kind === 'print' ? ' · unframed, delivered' : ' · instant download'}</small></span>
            <span class="ch-price">${esc(money(o.finalPrice, cur))}${cur === 'USD' ? `<small>${esc(lkr(o.finalPrice))}</small>` : ''}</span></label>`).join('')}
        </div>
        <div class="pv-qty ch-qty" hidden><button type="button" data-q="-1" aria-label="Less">−</button><input type="number" min="1" max="20" value="1" aria-label="Quantity"><button type="button" data-q="1" aria-label="More">+</button></div>
        <button class="pv-btn solid ch-go" type="button" data-go></button>
      </div>`);
    const panel = d.panel;
    const qty = $('.ch-qty input', panel);
    const chosen = () => opts.find((o) => o.id === ($('input[name=ch-opt]:checked', panel) || {}).value) || opts[0];
    const sync = () => {
      const o = chosen();
      const print = o.kind === 'print';
      $('.ch-qty', panel).hidden = !print;
      if (!print) qty.value = 1;
      const n = print ? Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1)) : 1;
      $('[data-go]', panel).textContent = `${mode === 'buy' ? 'Buy now' : 'Add to cart'} · ${money(o.finalPrice * n, cur)}`;
    };
    $$('input[name=ch-opt]', panel).forEach((r) => r.addEventListener('change', sync));
    qty.addEventListener('input', sync);
    $$('[data-q]', panel).forEach((b) => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(20, (parseInt(qty.value, 10) || 1) + Number(b.dataset.q))); sync(); }));
    sync();
    $('[data-go]', panel).addEventListener('click', () => {
      const o = chosen();
      const n = o.kind === 'print' ? Math.max(1, Math.min(20, parseInt(qty.value, 10) || 1)) : 1;
      if (mode === 'cart') { cart.add(p.slug, o.id, n, o.kind); d.close(); toast('Added to your cart'); openCart(); return; }
      store.set('yw_buynow', [{ slug: p.slug, option: o.id, qty: n }]);
      location.href = 'checkout.html?now=1';
    });
  }

  /* ---------- photo cards ---------- */
  function cardHtml(p, cur) {
    const img = cover(p);
    const o = !p.sold && firstOption(p);
    return `<article class="yw-card">
      <button type="button" class="yw-card-media protected" data-zoom="${esc(p.slug)}" aria-label="${esc(p.name)}: view">
        ${img ? `<img src="${esc(img.thumb)}" alt="${esc(p.name)}${p.category ? ', ' + esc(p.category.toLowerCase()) : ''} photographed in Sri Lanka" loading="lazy" draggable="false" width="${img.w || 800}" height="${img.h || 1000}">` : ''}
        ${p.sold ? '<span class="yw-badge">Not for sale</span>' : p.onRequest ? '<span class="yw-badge">On request</span>' : p.featured ? '<span class="yw-badge gold">Featured</span>' : ''}
        <span class="yw-card-cta">View</span>
      </button>
      <div class="yw-card-body"><div><h3><button type="button" class="yw-card-title" data-open="${esc(p.slug)}">${esc(p.name)}</button></h3><span class="yw-muted">${esc([p.category, (p.specs || []).find((s) => /location/i.test(s.label))?.value].filter(Boolean).join(' · '))}</span>
        ${o ? `<span class="yw-card-size">${esc(o.kind === 'digital' ? 'Digital' : 'Print')} · ${esc(sizeText(p, o))}</span>` : ''}</div>
        <strong>${esc(p.onRequest ? 'On request' : fromPrice(p, cur))}${o ? lkrTag(o.finalPrice, cur) : ''}</strong></div>
      ${p.onRequest ? `<div class="yw-card-actions"><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${esc(WHATSAPP)}?text=${encodeURIComponent(`Hello Yasiru, I'm interested in your photograph "${p.name}".`)}">Ask on WhatsApp</a></div>` : ''}
      ${o ? `<div class="yw-card-actions"><button type="button" class="btn" data-add-card="${esc(p.slug)}">Add to cart</button><button type="button" class="btn primary" data-buy-card="${esc(p.slug)}">Buy now</button></div>` : ''}
    </article>`;
  }
  function wireCards(root) {
    $$('[data-open]', root).forEach((b) => b.addEventListener('click', () => openProduct(b.dataset.open)));
    // Photos open the full-screen view, with arrows through the photos in the same block.
    const slugs = () => [...new Set($$('[data-zoom]', root).map((b) => b.dataset.zoom))];
    $$('[data-zoom]', root).forEach((b) => b.addEventListener('click', () => openProduct(b.dataset.zoom, slugs())));
    // Quick buttons on each card use the first way to buy (the digital file); the dialog offers every size.
    // Quick buttons ask every time which one the buyer wants (digital file, A4 colour or A4 black & white print).
    $$('[data-add-card], [data-buy-card]', root).forEach((b) => b.addEventListener('click', async () => {
      const cat = await catalog();
      const p = findProduct(cat, b.dataset.addCard || b.dataset.buyCard);
      if (!p || !firstOption(p)) return;
      chooseOption(cat, p, b.dataset.addCard ? 'cart' : 'buy');
    }));
  }

  async function renderShop() {
    const grid = $('[data-yw-shop]');
    if (!grid) return;
    let cat = await catalog();
    if (!cat && $('.static-card', grid)) {
      // The shop server is waking up (it sleeps when nobody visits). Keep the photos on the page; a tap on one
      // waits for the shop instead of reloading the page, then opens that photo.
      grid.insertAdjacentHTML('beforebegin', `<p class="yw-noscript yw-waking">Opening the shop… this can take up to a minute. You can tap a photo now, or <a href="https://wa.me/${esc(WHATSAPP)}?text=${encodeURIComponent('Hello Yasiru, I would like to buy a photo.')}" target="_blank" rel="noopener">buy on WhatsApp</a>.</p>`);
      let pending = new URLSearchParams(location.search).get('photo');
      let wait = null;
      const onTap = (e) => {
        const a = e.target.closest && e.target.closest('.static-card a[href*="photo="]');
        if (!a) return;
        e.preventDefault();
        pending = new URL(a.href, location.href).searchParams.get('photo');
        if (!wait) wait = layer('yw-modal yw-wait', `<button class="yw-x" type="button" data-close aria-label="Close">${ICON.close}</button><div class="yw-wait-in"><span class="yw-spin" aria-hidden="true"></span><p>Opening the shop for this photo…</p><small>The shop wakes up in under a minute. Please keep this page open.</small></div>`);
      };
      grid.addEventListener('click', onTap);
      cat = await catalogWait();
      grid.removeEventListener('click', onTap);
      if (wait) { wait.close(); wait = null; }
      if (!cat) {
        $('.yw-waking') && ($('.yw-waking').innerHTML = `The shop is busy right now. Please try again in a few minutes, or <a href="https://wa.me/${esc(WHATSAPP)}?text=${encodeURIComponent('Hello Yasiru, I would like to buy a photo.')}" target="_blank" rel="noopener">buy on WhatsApp</a>.`);
        return;
      }
      $('.yw-waking') && $('.yw-waking').remove();
      if (pending) { const u = new URL(location.href); u.searchParams.set('photo', pending); history.replaceState(null, '', u); }
    }
    if (!cat) {
      grid.innerHTML = `<div class="yw-offline glass"><h3>The online shop is opening soon.</h3><p>Message us to buy a print or the original file today.</p><a class="btn primary" href="https://wa.me/${esc(WHATSAPP)}?text=${encodeURIComponent('Hello Yasiru, I would like to buy a photo.')}" target="_blank" rel="noopener">Message on WhatsApp</a></div>`;
      return;
    }
    const cur = cat.site.currency;
    const limit = parseInt(grid.dataset.limit || '0', 10);
    let products = cat.products.filter((p) => p.category !== 'Postcards');
    const pcGrid = $('[data-yw-postcards]');
    if (pcGrid) {
      const pcs = cat.products.filter((p) => p.category === 'Postcards');
      if (pcs.length) { pcGrid.className = 'yw-grid'; pcGrid.innerHTML = pcs.map((p) => cardHtml(p, cur)).join(''); wireCards(pcGrid); }
    }
    const filters = $('[data-yw-filters]');
    const draw = (category) => {
      const list = products.filter((p) => !category || p.category === category);
      grid.innerHTML = list.length ? (limit ? list.slice(0, limit) : list).map((p) => cardHtml(p, cur)).join('') : '<p class="yw-muted">New photos are on their way.</p>';
      wireCards(grid);
    };
    if (filters) {
      const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
      filters.innerHTML = cats.length > 1 ? ['', ...cats].map((c, i) => `<button type="button" class="yw-chip ${i === 0 ? 'on' : ''}" data-c="${esc(c)}">${esc(c || 'All')}</button>`).join('') : '';
      $$('[data-c]', filters).forEach((b) => b.addEventListener('click', () => { $$('[data-c]', filters).forEach((x) => x.classList.toggle('on', x === b)); draw(b.dataset.c); }));
    }
    const want = new URLSearchParams(location.search).get('cat');
    const chip = want && filters && $$('[data-c]', filters).find((b) => b.dataset.c.toLowerCase() === want.toLowerCase());
    if (chip) chip.click(); else draw('');
    const open = new URLSearchParams(location.search).get('photo');
    if (open) openProduct(open, products.map((p) => p.slug));
  }

  /* ---------- guest checkout, log in, create account, forgotten password ---------- */
  // opts.guest: offer "Continue as guest" first (checkout). Guests get a private session for their order;
  // they can set a password later from the emailed link.
  function authForms(onDone, intro, opts = {}) {
    const box = document.createElement('div');
    box.className = 'yw-auth';
    const tabs = (opts.guest ? [['guest', 'Guest checkout']] : []).concat([['login', 'Log in'], ['signup', 'Create account']]);
    box.innerHTML = `${intro ? `<p class="yw-muted">${esc(intro)}</p>` : ''}
      <div class="yw-tabs" role="tablist">${tabs.map(([k, t], i) => `<button type="button" role="tab" class="${i === 0 ? 'on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
      ${opts.guest ? `<form data-f="guest" class="yw-form">
        <p class="yw-muted small">No account needed. Your receipt and download link go to this email.</p>
        <label>Full name<input type="text" name="name" autocomplete="name" required maxlength="80"></label>
        <label>Email<input type="email" name="email" autocomplete="email" required></label>
        ${window.YWPhone.html({ purpose: 'We only use it about your order.' })}
        <div class="yw-err" hidden></div><button class="btn primary yw-block">Continue as guest</button>
      </form>` : ''}
      <form data-f="login" class="yw-form" ${opts.guest ? 'hidden' : ''}>
        <label>Email<input type="email" name="email" autocomplete="email" required></label>
        <label>Password<input type="password" name="password" autocomplete="current-password" required></label>
        <div class="yw-err" hidden></div><button class="btn primary yw-block">Log in</button>
        <p class="yw-muted small"><button type="button" class="yw-link" data-forgot>Forgot your password?</button></p>
      </form>
      <form data-f="forgot" class="yw-form" hidden>
        <p class="yw-muted small">Enter your email. If it has an account or a guest order, we will email you a link to set a new password. The link works for one hour.</p>
        <label>Email<input type="email" name="email" autocomplete="email" required></label>
        <div class="yw-err" hidden></div><div class="yw-ok" hidden></div><button class="btn primary yw-block">Email me a link</button>
        <p class="yw-muted small"><button type="button" class="yw-link" data-back>Back to log in</button></p>
      </form>
      <form data-f="signup" class="yw-form" hidden>
        <label>Full name<input type="text" name="name" autocomplete="name" required maxlength="80"></label>
        <label>Email<input type="email" name="email" autocomplete="email" required></label>
        ${window.YWPhone.html({ purpose: 'We only use it about your orders.' })}
        <label>Password <small>(at least 8 characters)</small><input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
        <div class="yw-err" hidden></div><button class="btn primary yw-block">Create account</button>
      </form>`;
    window.YWPhone.wire(box);
    const show = (name) => {
      $$('[data-t]', box).forEach((x) => x.classList.toggle('on', x.dataset.t === name || (name === 'forgot' && x.dataset.t === 'login')));
      $$('[data-f]', box).forEach((f) => { f.hidden = f.dataset.f !== name; });
    };
    $$('[data-t]', box).forEach((b) => b.addEventListener('click', () => show(b.dataset.t)));
    $('[data-forgot]', box).addEventListener('click', () => {
      const email = $('[data-f=login] input[name=email]', box).value;
      if (email) $('[data-f=forgot] input[name=email]', box).value = email;
      show('forgot');
    });
    $('[data-back]', box).addEventListener('click', () => show('login'));
    const PATH = { guest: '/auth/guest', login: '/auth/login', signup: '/auth/signup', forgot: '/auth/forgot' };
    $$('form', box).forEach((f) => f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.yw-err', f), btn = $('button.primary', f), ok = $('.yw-ok', f);
      err.hidden = true;
      if (ok) ok.hidden = true;
      const bad = window.YWPhone.check(f);
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      btn.disabled = true;
      const data = Object.fromEntries([...new FormData(f)].filter(([k]) => !k.endsWith('_wa')));
      try {
        const r = await call('POST', PATH[f.dataset.f], data);
        if (f.dataset.f === 'forgot') {
          ok.textContent = 'If that email is in our shop, a link to set a new password is on its way. Check your inbox and spam folder.';
          ok.hidden = false;
          btn.disabled = false;
          return;
        }
        store.set('yw_token', r.token);
        store.set('yw_customer', r.customer);
        onDone(r.customer);
      } catch (ex) { err.textContent = errText(ex); err.hidden = false; btn.disabled = false; }
    }));
    return box;
  }

  // The page opened from the "set a new password" email.
  function resetForm(token) {
    const box = document.createElement('div');
    box.className = 'yw-auth glass yw-box';
    box.innerHTML = `<h3>Set a new password</h3>
      <form class="yw-form"><label>New password <small>(at least 8 characters)</small><input type="password" name="password" autocomplete="new-password" minlength="8" required></label>
      <div class="yw-err" hidden></div><button class="btn primary yw-block">Save and log in</button></form>`;
    const f = $('form', box);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.yw-err', f), btn = $('button', f);
      err.hidden = true; btn.disabled = true;
      try {
        const r = await call('POST', '/auth/reset', { token, password: f.password.value });
        store.set('yw_token', r.token);
        store.set('yw_customer', r.customer);
        history.replaceState(null, '', 'account.html');
        toast('Password saved. You are logged in.');
        renderAccount();
      } catch (ex) { err.textContent = errText(ex); err.hidden = false; btn.disabled = false; }
    });
    return box;
  }
  const loggedIn = () => Boolean(store.get('yw_token', ''));

  /* ---------- checkout ---------- */
  const COUNTRY_CODES = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
  function countryOptions(selected) {
    let names;
    try { const dn = new Intl.DisplayNames(['en'], { type: 'region' }); names = COUNTRY_CODES.map((c) => dn.of(c)); } catch { names = COUNTRY_CODES; }
    names.sort((a, b) => a.localeCompare(b));
    return `<option value="">Choose country</option>${names.map((n) => `<option ${n === selected ? 'selected' : ''}>${esc(n)}</option>`).join('')}`;
  }
  const PAY_INFO = {
    crypto: ['Cryptocurrency', 'USDT, Bitcoin, Ethereum and 300+ coins. Your download unlocks automatically once the payment confirms.'],
    wallet: ['Crypto (USDT, BNB, Bitcoin)', 'Send USDT, USDC or BNB on BNB Smart Chain (BEP-20), or Bitcoin, straight to our wallet. Then paste the transaction ID. Your download unlocks once we confirm it.'],
    payoneer: ['Payoneer', 'We email you a secure Payoneer payment request (pay by card or Payoneer balance). Your download unlocks as soon as we receive it.'],
    bank: ['Bank transfer', 'From Sri Lanka or any country (SWIFT). Our bank details appear after you place the order, together with your order number to use as the reference. Then upload the slip.'],
    card: ['Card (Visa, Mastercard, Amex)', 'Pay securely on the PayHere payment page. Your card details go to PayHere only, never to us. Your download unlocks automatically.'],
  };

  async function renderCheckout() {
    const root = $('[data-yw-checkout]');
    if (!root) return;
    const buyNow = new URLSearchParams(location.search).has('now');
    const items = buyNow ? store.get('yw_buynow', []) : cart.items();
    const cat = await catalog();
    if (!cat) { root.innerHTML = `<div class="yw-offline glass"><h3>The shop could not load.</h3><p>${esc(ERR.network)}</p></div>`; return; }
    const cur = cat.site.currency;
    const { lines, subtotal, hasPrint } = priced(cat, items);
    if (!lines.length) { root.innerHTML = `<div class="yw-empty glass">${ICON.bag}<p>There is nothing to check out yet.</p><a class="btn primary" href="shop.html">Browse the shop</a></div>`; return; }
    if (!loggedIn()) {
      root.innerHTML = '<div class="yw-checkout-auth glass"><h3>Check out</h3></div>';
      $('.yw-checkout-auth', root).appendChild(authForms(() => renderCheckout(), 'Buy as a guest, or log in to keep all your downloads and receipts in one place.', { guest: true }));
      return;
    }
    const me = store.get('yw_customer', {}) || {};
    const a = me.address || {};
    const methods = cat.site.payments || [];
    root.innerHTML = `<form class="yw-checkout" novalidate>
      <div class="yw-col">
        ${hasPrint ? `<section class="glass yw-box"><h3>Where should we send your print?</h3>
          <label>Full name<input name="name" required maxlength="80" value="${esc(me.name)}" autocomplete="name"></label>
          <label>Address<input name="address" required maxlength="300" value="${esc(a.line)}" autocomplete="street-address"></label>
          <div class="yw-grid2"><label>City<input name="city" required maxlength="80" value="${esc(a.city)}" autocomplete="address-level2"></label>
          <label>State / Province<input name="region" maxlength="80" value="${esc(a.region)}" autocomplete="address-level1"></label>
          <label>Postal code<input name="postal" maxlength="16" value="${esc(a.postal)}" autocomplete="postal-code"></label>
          <label>Country<select name="country" required autocomplete="country-name">${countryOptions(a.country || '')}</select></label></div></section>` : ''}
        <section class="glass yw-box"><h3>How can we reach you?</h3>
          ${window.YWPhone.html({ id: 'co', value: me.phone, whatsapp: me.whatsapp, purpose: hasPrint ? 'For your order updates and the courier.' : 'For your order updates.' })}</section>
        <section class="glass yw-box"><h3>How would you like to pay?</h3>
          ${methods.length ? methods.map((m, i) => `<label class="yw-opt"><input type="radio" name="payment" value="${m}" ${i === 0 ? 'checked' : ''}><span class="yw-opt-body"><span class="yw-opt-top"><strong>${esc(PAY_INFO[m][0])}</strong></span><small>${esc(PAY_INFO[m][1])}</small></span></label>`).join('') : '<p class="yw-muted">Online payment is being set up. Message us on WhatsApp to buy.</p>'}
        </section>
        <section class="glass yw-box"><label>Note for Yasiru <small>(optional)</small><textarea name="notes" maxlength="1000" rows="3" placeholder="Anything we should know about your order"></textarea></label></section>
      </div>
      <aside class="glass yw-box yw-summary"><h3>Order summary</h3>
        <div class="yw-lines">${lines.map((l) => `<div class="yw-line">${cover(l.product) ? `<img src="${esc(cover(l.product).thumb)}" alt="">` : '<span></span>'}<div><strong>${esc(l.product.name)}</strong><small>${esc(l.opt.label)}${l.qty > 1 ? ` × ${l.qty}` : ''}</small></div><div class="yw-line-end"><strong>${esc(money(l.total, cur))}</strong></div></div>`).join('')}</div>
        <div class="yw-sum"><span>Subtotal</span><span data-sub>${esc(money(subtotal, cur))}</span></div>
        ${hasPrint ? `<div class="yw-sum"><span data-fee-l>Print delivery</span><span data-fee>—</span></div>
        <p class="yw-muted small">Prints are unframed (without frame). ${esc(cat.site.localCourier || 'Domex')} delivers inside ${esc(cat.site.localCountry)}; ${esc(cat.site.intlCourier || 'DHL Express')} delivers worldwide with tracking. Import duties or taxes in your country, if any, are paid by the buyer.</p>` : ''}
        <div class="yw-sum total"><span>Total</span><strong data-total>${esc(money(subtotal, cur))}</strong></div>
        <p class="yw-muted small" data-fx-note hidden></p>
        <label class="yw-check"><input type="checkbox" name="agree"> I agree that digital files are for personal use (no resale or redistribution) and prints are made to order.</label>
        <div class="yw-err" hidden></div>
        <button class="btn primary yw-block" ${methods.length ? '' : 'disabled'}>Place order</button>
        <p class="yw-secure">${ICON.lock} ${me.guest ? 'Guest checkout' : 'Logged in'} as ${esc(me.email)}. We never ask for card numbers, passwords or one-time codes.</p>
      </aside></form>`;
    const form = $('form', root);
    window.YWPhone.wire(form);
    const fee = () => {
      if (!hasPrint) return 0;
      return zoneFee(cat.site, form.country.value);
    };
    const drawTotal = () => {
      const f = fee();
      if (hasPrint) {
        const c = form.country.value;
        const local = c && c.trim().toLowerCase() === String(cat.site.localCountry).toLowerCase();
        $('[data-fee-l]', root).textContent = !c ? 'Print delivery' : `Delivery by ${local ? cat.site.localCourier || 'Domex' : cat.site.intlCourier || 'DHL Express'}`;
      }
      const lc = cur === 'USD' && form.country && form.country.value ? currencyFor(form.country.value) : null;
      const show = (v) => (lc ? withLocal(v, lc) : money(v, cur));
      $('[data-sub]', root).textContent = show(subtotal);
      if (hasPrint) $('[data-fee]', root).textContent = f === null ? 'Choose country' : show(f);
      $('[data-total]', root).textContent = show(subtotal + (f || 0));
      const note = $('[data-fx-note]', root);
      if (note) { note.hidden = !lc || lc === 'USD'; note.textContent = lc && lc !== 'USD' ? `Amounts in ${lc} are approximate, at today's exchange rate. You pay the US dollar amount shown in brackets.` : ''; }
    };
    if (form.country) form.country.addEventListener('change', drawTotal);
    fxWaiters.push(drawTotal);
    drawTotal();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.yw-err', form), btn = $('button.primary', form);
      err.hidden = true;
      const f = new FormData(form);
      const badPhone = window.YWPhone.check(form);
      if (badPhone) { err.textContent = badPhone; err.hidden = false; return; }
      if (!f.get('agree')) { err.textContent = ERR.terms_required; err.hidden = false; return; }
      btn.disabled = true;
      btn.textContent = 'Placing order…';
      const body = { items: lines.map((l) => ({ slug: l.slug, option: l.option, qty: l.qty })), payment: f.get('payment'), agree: true, notes: f.get('notes') || '', phone: f.get('phone'), whatsapp: f.get('whatsapp') === '1' };
      if (hasPrint) ['name', 'address', 'city', 'region', 'postal', 'country'].forEach((k) => { body[k] = f.get(k) || ''; });
      try {
        const order = await call('POST', '/orders', body);
        store.set('yw_customer', { ...me, phone: body.phone, whatsapp: body.whatsapp });
        if (buyNow) store.del('yw_buynow'); else cart.clear();
        if (order.paymentMethod === 'card') {
          btn.textContent = 'Opening the secure card page…';
          try { payHere(await call('POST', `/orders/${order.no}/card`)); return; } catch { /* the account page offers a retry */ }
        }
        if (order.paymentMethod === 'crypto') {
          btn.textContent = 'Opening crypto payment…';
          try { const r = await call('POST', `/orders/${order.no}/crypto`); location.href = r.url; return; } catch { /* the account page offers a retry */ }
        }
        location.href = `account.html?order=${order.no}&new=1`;
      } catch (ex) {
        if (ex.code === 'item_unavailable' && ex.details) cart.save(cart.items().filter((i) => !ex.details.includes(i.slug)));
        err.textContent = errText(ex);
        err.hidden = false;
        btn.disabled = false;
        btn.textContent = 'Place order';
      }
    });
  }

  /* ---------- my account ---------- */
  const STATUS_CLASS = { placed: 'wait', processing: 'info', shipped: 'info', delivered: 'ok', cancelled: 'off' };
  async function renderAccount() {
    const root = $('[data-yw-account]');
    if (!root) return;
    if (!READY) { root.innerHTML = `<div class="yw-offline glass"><h3>Accounts open soon.</h3><p>${esc(ERR.network)}</p></div>`; return; }
    const resetToken = new URLSearchParams(location.search).get('reset');
    if (resetToken) { root.innerHTML = ''; root.appendChild(resetForm(resetToken)); return; }
    if (!loggedIn()) {
      root.innerHTML = `<div class="yw-account-grid"><section class="glass yw-box"><h3>Log in or create an account</h3></section>
        <section class="glass yw-box"><h3>Track an order</h3><p class="yw-muted">No account handy? Enter your order number and the email or phone you used.</p>
          <form class="yw-form" data-track><label>Order number<input name="orderNo" inputmode="numeric" required placeholder="1450"></label>
          <label>Email or phone<input name="contact" required></label><div class="yw-err" hidden></div><button class="btn yw-block">Track order</button></form><div data-track-out></div></section></div>`;
      $('.yw-box', root).appendChild(authForms(() => renderAccount()));
      wireTrack(root);
      return;
    }
    root.innerHTML = '<p class="yw-muted">Loading your account…</p>';
    let me, orders, cat;
    try { [me, orders, cat] = await Promise.all([call('GET', '/me'), call('GET', '/orders'), catalog()]); }
    catch (ex) { if (!loggedIn()) return renderAccount(); root.innerHTML = `<p class="yw-err">${esc(errText(ex))}</p>`; return; }
    store.set('yw_customer', me);
    const params = new URLSearchParams(location.search);
    const focus = parseInt(params.get('order'), 10);
    root.innerHTML = `<div class="yw-account-head"><div><div class="eyebrow">MY ACCOUNT</div><h2>Hello, ${esc(me.name.split(' ')[0])}</h2><p class="yw-muted">${esc(me.email)}</p></div>
        <div class="yw-tabs"><button type="button" class="on" data-p="orders">Orders &amp; downloads</button><button type="button" data-p="profile">Profile</button><button type="button" data-logout>Log out</button></div></div>
      ${params.has('new') ? '<div class="yw-banner ok">Thank you! Your order is placed. Follow the payment steps below. We have also emailed you the details.</div>' : ''}
      ${me.guest ? `<div class="yw-banner">You checked out as a guest. To open your orders later from any device, <button type="button" class="yw-link" data-set-pass>email me a link to set a password</button>.</div>` : ''}
      ${params.has('paid') ? '<div class="yw-banner ok">Thank you! We are confirming your payment. This usually takes a few minutes; this page updates by itself.</div>' : ''}
      <div data-pane="orders">${orders.length ? orders.map((o) => orderCard(o, o.no === focus)).join('') : '<div class="yw-empty glass"><p>No orders yet.</p><a class="btn primary" href="shop.html">Browse the collection</a></div>'}</div>
      <div data-pane="profile" hidden></div>`;
    $$('[data-p]', root).forEach((b) => b.addEventListener('click', () => {
      $$('[data-p]', root).forEach((x) => x.classList.toggle('on', x === b));
      $$('[data-pane]', root).forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.p; });
    }));
    const setPass = $('[data-set-pass]', root);
    if (setPass) setPass.addEventListener('click', async () => {
      setPass.disabled = true;
      try { await call('POST', '/auth/forgot', { email: me.email }); toast('Check your email for the link.'); } catch (ex) { toast(errText(ex)); setPass.disabled = false; }
    });
    $('[data-logout]', root).addEventListener('click', async () => { await call('POST', '/auth/logout').catch(() => {}); store.del('yw_token'); store.del('yw_customer'); renderAccount(); });
    drawProfile($('[data-pane=profile]', root), me);
    $$('.yw-order', root).forEach((card) => wireOrder(card, cat));
    if (focus) { const c = $(`.yw-order[data-no="${focus}"]`, root); if (c) { c.classList.add('open'); c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }
    // After a crypto payment, wait for the confirmation to arrive.
    if (params.has('paid') && focus) {
      let tries = 0;
      const timer = setInterval(async () => {
        tries++;
        const o = await call('GET', `/orders/${focus}`).catch(() => null);
        if ((o && o.paymentStatus === 'paid') || tries > 40) { clearInterval(timer); if (o && o.paymentStatus === 'paid') { history.replaceState(null, '', `account.html?order=${focus}`); renderAccount(); } }
      }, 15000);
    }
  }

  function orderCard(o, open) {
    const cur = o.currency;
    const pay = o.paymentStatus === 'paid' ? 'ok' : o.paymentStatus === 'failed' ? 'off' : 'wait';
    return `<article class="glass yw-order ${open ? 'open' : ''}" data-no="${o.no}">
      <button type="button" class="yw-order-head" data-toggle>
        <span><strong>Order #${o.no}</strong><small>${esc(dateText(o.createdAt))} · ${o.items.length} item${o.items.length > 1 ? 's' : ''}</small></span>
        <span class="yw-pills"><span class="yw-pill ${STATUS_CLASS[o.status]}">${esc(o.statusText)}</span><span class="yw-pill ${pay}">${esc(o.paymentText)}</span></span>
        <strong>${esc(money(o.total, cur))}</strong></button>
      <div class="yw-order-body" data-body><p class="yw-muted">Loading…</p></div></article>`;
  }

  async function wireOrder(card, cat) {
    const no = card.dataset.no;
    const body = $('[data-body]', card);
    let loaded = false;
    const load = async () => {
      let o;
      try { o = await call('GET', `/orders/${no}`); } catch (ex) { body.innerHTML = `<p class="yw-err">${esc(errText(ex))}</p>`; return; }
      loaded = true;
      const cur = o.currency;
      const unpaid = o.paymentStatus !== 'paid' && o.status !== 'cancelled';
      const methods = o.methods || [];
      body.innerHTML = `
        ${unpaid ? payBox(o, methods) : ''}
        <div class="yw-lines">${o.items.map((i) => `<div class="yw-line">${i.image ? `<img src="${esc(i.image)}" alt="">` : '<span></span>'}
          <div><strong>${esc(i.name)}</strong><small>${esc(i.option)}${i.qty > 1 ? ` × ${i.qty}` : ''}${i.size ? ` · ${esc(i.size)}` : ''}</small></div>
          <div class="yw-line-end">${i.preparing ? '<small class="yw-prep">Being prepared. We will email it to you shortly.</small>' : i.download ? (i.download.left > 0 ? `<button type="button" class="btn small primary" data-dl="${i.line}">${ICON.down} Download</button><small>${i.download.left} of ${i.download.limit} left</small>` : '<small>Download limit reached</small>') : i.kind === 'digital' ? '<small class="yw-muted">Unlocks after payment</small>' : `<strong>${esc(money(i.unitPrice * i.qty, cur))}</strong>`}</div></div>`).join('')}</div>
        <div class="yw-sum"><span>Subtotal</span><span>${esc(money(o.subtotal, cur))}</span></div>
        ${o.hasPrint ? `<div class="yw-sum"><span>Print delivery</span><span>${esc(money(o.deliveryFee, cur))}</span></div>` : ''}
        <div class="yw-sum total"><span>Total</span><strong>${esc(money(o.total, cur))}</strong></div>
        ${o.tracking ? `<div class="yw-track glass"><span class="eyebrow">TRACKING</span><strong>${esc(o.tracking)}</strong></div>` : ''}
        ${o.delivery ? `<p class="yw-muted small">Print goes to: ${esc([o.delivery.name, o.delivery.address, o.delivery.city, o.delivery.region, o.delivery.postal, o.delivery.country].filter(Boolean).join(', '))}</p>` : ''}
        <ol class="yw-timeline">${o.events.slice().reverse().map((e) => `<li><strong>${esc(e.statusText)}</strong><small>${esc(new Date(e.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }))}</small>${e.note ? `<span>${esc(e.note)}</span>` : ''}</li>`).join('')}</ol>`;
      $$('[data-dl]', body).forEach((b) => b.addEventListener('click', async () => {
        b.disabled = true;
        try { const r = await call('POST', `/orders/${no}/download/${b.dataset.dl}`); location.href = r.url; setTimeout(load, 4000); }
        catch (ex) { toast(errText(ex)); b.disabled = false; }
      }));
      const cryptoBtn = $('[data-crypto]', body);
      if (cryptoBtn) cryptoBtn.addEventListener('click', async () => {
        cryptoBtn.disabled = true;
        try { const r = await call('POST', `/orders/${no}/crypto`); location.href = r.url; } catch (ex) { toast(errText(ex)); cryptoBtn.disabled = false; }
      });
      const cardBtn = $('[data-card]', body);
      if (cardBtn) cardBtn.addEventListener('click', async () => {
        cardBtn.disabled = true;
        try { payHere(await call('POST', `/orders/${no}/card`)); } catch (ex) { toast(errText(ex)); cardBtn.disabled = false; }
      });
      $$('[data-method]', body).forEach((b) => b.addEventListener('click', async () => {
        try { await call('POST', `/orders/${no}/method`, { method: b.dataset.method }); if (b.dataset.method === 'crypto') { const r = await call('POST', `/orders/${no}/crypto`); location.href = r.url; return; } load(); }
        catch (ex) { toast(errText(ex)); }
      }));
      $$('[data-copy]', body).forEach((b) => b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(b.dataset.copy); toast('Address copied'); } catch { toast('Copy failed. Select the address and copy it.'); }
      }));
      const txf = $('[data-txform]', body);
      if (txf) txf.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const f = new FormData(txf);
        const btn = $('button', txf);
        btn.disabled = true;
        try { await call('POST', `/orders/${no}/tx`, { network: f.get('network'), tx: f.get('tx') }); toast('Thank you. We will confirm your payment soon.'); load(); }
        catch (ex) { toast(errText(ex)); btn.disabled = false; }
      });
      const slip = $('[data-slip]', body);
      if (slip) slip.addEventListener('change', async () => {
        const file = slip.files[0];
        if (!file) return;
        const label = slip.closest('label');
        label.classList.add('busy');
        try { await call('POST', `/orders/${no}/slip`, file, { raw: true }); toast('Uploaded. We will confirm soon.'); load(); }
        catch (ex) { toast(errText(ex)); label.classList.remove('busy'); }
      });
    };
    $('[data-toggle]', card).addEventListener('click', () => { card.classList.toggle('open'); if (card.classList.contains('open') && !loaded) load(); });
    if (card.classList.contains('open')) load();
  }

  // PayHere takes the customer to its own secure page with a signed form; the card is typed there, never here.
  function payHere(r) {
    const f = document.createElement('form');
    f.method = 'POST';
    f.action = r.url;
    for (const [k, v] of Object.entries(r.fields || {})) {
      const i = document.createElement('input');
      i.type = 'hidden'; i.name = k; i.value = v;
      f.appendChild(i);
    }
    document.body.appendChild(f);
    f.submit();
  }

  function payBox(o, methods) {
    const cur = o.currency;
    const others = methods.filter((m) => m !== o.paymentMethod);
    let main = '';
    if (o.paymentMethod === 'card') {
      main = `<p>Pay <strong>${esc(money(o.total, cur))}</strong> by card on the secure PayHere page. We never see or ask for your card number or one-time code.</p>
        <button type="button" class="btn primary" data-card>${o.paymentStatus === 'failed' ? 'Try the card payment again' : 'Pay by card'}</button>`;
    } else if (o.paymentMethod === 'crypto') {
      main = `<p>Pay <strong>${esc(money(o.total, cur))}</strong> with USDT, Bitcoin, Ethereum or another coin. Your download unlocks automatically.</p>
        <button type="button" class="btn primary" data-crypto>${o.paymentStatus === 'failed' ? 'Try the crypto payment again' : 'Pay with crypto'}</button>`;
    } else if (o.paymentMethod === 'payoneer') {
      main = o.payLink
        ? `<p>Your secure Payoneer payment request for <strong>${esc(money(o.total, cur))}</strong> is ready.</p><a class="btn primary" href="${esc(o.payLink)}" target="_blank" rel="noopener">Pay with Payoneer</a>`
        : `<p>We are preparing your Payoneer payment request for <strong>${esc(money(o.total, cur))}</strong>. It appears here and in your email, usually within a few hours.</p>`;
    } else if (o.paymentMethod === 'wallet') {
      const ws = o.wallets || [];
      main = `<p>Send <strong>${esc(money(o.total, cur))}</strong> in crypto to one of our wallets below, then paste the transaction ID so we can confirm it.</p>
        ${ws.map((w) => `<div class="yw-wallet"><img class="yw-qr" src="${esc(w.qr)}" alt="QR code for the ${esc(w.label)} address" width="132" height="132">
          <div class="yw-wallet-info"><strong>${esc(w.label)}</strong>
            <div class="yw-addr"><code>${esc(w.address)}</code><button type="button" class="btn small" data-copy="${esc(w.address)}">Copy</button></div>
            ${w.amounts.length ? `<small>Send: ${w.amounts.map((a) => `<b>${esc(a.amount)} ${esc(a.coin)}</b>`).join(' or ')}</small>` : `<small>Send <b>${esc(money(o.total, cur))}</b> worth at today's rate.</small>`}
            <small class="yw-warn">Only send on the ${esc(w.label)} network. Coins sent on another network are lost.</small></div></div>`).join('')}
        ${ws.some((w) => w.amounts.some((a) => a.coin !== 'USDT' && a.coin !== 'USDC')) ? '<p class="yw-muted small">Coin amounts use the live price and include rounding. Please cover the network fee so the full amount arrives.</p>' : ''}
        ${o.txHash ? `<p class="yw-muted">Transaction received, thank you. We will confirm it soon.<br><small>TxID: <code>${esc(o.txHash.slice(0, 18))}…</code></small></p>` : ''}
        <form class="yw-txform" data-txform>
          <label>Network you used<select name="network">${ws.map((w) => `<option value="${esc(w.network)}" ${o.txNetwork === w.network ? 'selected' : ''}>${esc(w.label)}</option>`).join('')}</select></label>
          <label>Transaction ID (TxID / hash)<input name="tx" required maxlength="120" spellcheck="false" autocomplete="off" placeholder="0x… or 64 characters"></label>
          <button class="btn primary">${o.txHash ? 'Update transaction ID' : 'I have paid'}</button>
        </form>
        <label class="btn yw-upload">Or upload a screenshot of the payment<input type="file" accept="image/*,application/pdf" data-slip hidden></label>`;
    } else if (o.paymentMethod === 'bank') {
      main = `<p>Transfer <strong>${esc(money(o.total, cur))}</strong> to one of these accounts. Use <strong>#${o.no}</strong> as the reference, then upload your slip.</p>
        ${(o.bankAccounts || []).map((b) => `<div class="yw-bank"><strong>${esc(b.bank)}</strong><span>Account no: ${esc(b.number)}</span><small>Account name: ${esc(b.name)}${b.branch ? ', ' + esc(b.branch) : ''}</small>${b.swift ? `<small>SWIFT / BIC (international transfers): <b>${esc(b.swift)}</b></small>` : ''}${b.address ? `<small>Bank address: ${esc(b.address)}</small>` : ''}</div>`).join('')}
        <p class="yw-muted small">Paying from abroad? Use the SWIFT code with your bank, Wise or Remitly. Please make sure the full amount arrives (choose "OUR" charges if your bank asks).</p>
        ${o.paymentStatus === 'slip_uploaded' ? '<p class="yw-muted">Slip received, thank you. We will confirm it soon.</p>' : ''}
        <label class="btn yw-upload">Upload payment slip<input type="file" accept="image/*,application/pdf" data-slip hidden></label>`;
    }
    return `<div class="yw-paybox"><div class="eyebrow">PAYMENT · ${esc(o.paymentMethodText)}</div>${main}
      ${others.length ? `<p class="yw-muted small">Prefer another way? ${others.map((m) => `<button type="button" class="yw-link" data-method="${m}">${esc(PAY_INFO[m][0])}</button>`).join(' · ')}</p>` : ''}</div>`;
  }

  function drawProfile(pane, me) {
    const a = me.address || {};
    pane.innerHTML = `<div class="yw-account-grid"><form class="glass yw-box yw-form" data-prof><h3>Your details</h3>
        <label>Full name<input name="name" required maxlength="80" value="${esc(me.name)}"></label>
        ${window.YWPhone.html({ id: 'pf', value: me.phone, whatsapp: me.whatsapp })}
        <label>Address<input name="line" maxlength="300" value="${esc(a.line)}"></label>
        <div class="yw-grid2"><label>City<input name="city" maxlength="80" value="${esc(a.city)}"></label><label>State / Province<input name="region" maxlength="80" value="${esc(a.region)}"></label>
        <label>Postal code<input name="postal" maxlength="16" value="${esc(a.postal)}"></label><label>Country<select name="country">${countryOptions(a.country || '')}</select></label></div>
        <div class="yw-err" hidden></div><button class="btn primary">Save details</button></form>
      <form class="glass yw-box yw-form" data-pw><h3>Change password</h3>
        <label>Current password<input type="password" name="current" autocomplete="current-password" required></label>
        <label>New password<input type="password" name="next" autocomplete="new-password" minlength="8" required></label>
        <div class="yw-err" hidden></div><button class="btn">Change password</button></form></div>`;
    window.YWPhone.wire(pane);
    $('[data-prof]', pane).addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.yw-err', e.target);
      err.hidden = true;
      const bad = window.YWPhone.check(e.target);
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      const f = new FormData(e.target);
      try {
        const r = await call('PATCH', '/me', { name: f.get('name'), phone: f.get('phone'), whatsapp: f.get('whatsapp') === '1', address: { line: f.get('line'), city: f.get('city'), region: f.get('region'), postal: f.get('postal'), country: f.get('country') } });
        store.set('yw_customer', r);
        toast('Details saved');
      } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
    });
    $('[data-pw]', pane).addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const err = $('.yw-err', e.target);
      err.hidden = true;
      try { await call('POST', '/me/password', { current: f.get('current'), next: f.get('next') }); e.target.reset(); toast('Password changed'); }
      catch (ex) { err.textContent = errText(ex); err.hidden = false; }
    });
  }

  function wireTrack(root) {
    const form = $('[data-track]', root);
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.yw-err', form), out = $('[data-track-out]', root);
      err.hidden = true;
      const f = new FormData(form);
      try {
        const o = await call('POST', '/track', { orderNo: f.get('orderNo'), contact: f.get('contact') });
        out.innerHTML = `<div class="yw-track glass"><span class="eyebrow">ORDER #${o.no}</span><strong>${esc(o.statusText)} · ${esc(o.paymentText)}</strong>${o.tracking ? `<span>Tracking: ${esc(o.tracking)}</span>` : ''}</div>
          <ol class="yw-timeline">${o.events.slice().reverse().map((ev) => `<li><strong>${esc(ev.statusText)}</strong><small>${esc(dateText(ev.at))}</small>${ev.note ? `<span>${esc(ev.note)}</span>` : ''}</li>`).join('')}</ol>`;
      } catch (ex) { err.textContent = errText(ex); err.hidden = false; }
    });
  }

  /* ---------- latest photos strip on the home page ---------- */
  async function renderLatest() {
    const box = $('[data-yw-latest]');
    if (!box) return;
    const section = box.closest('section');
    const cat = await catalog();
    if (!cat || !cat.products.length) { if (section) section.hidden = true; return; }
    box.innerHTML = cat.products.filter((p) => !p.sold && !p.onRequest && p.category !== 'Postcards').slice(0, parseInt(box.dataset.limit || '6', 10)).map((p) => cardHtml(p, cat.site.currency)).join('');
    wireCards(box);
  }

  /* ---------- home page: newest photo, three photographs, photograph of the month, featured work ---------- */
  async function renderHome() {
    const trio = $('[data-home-trio]');
    if (!trio) return;
    const cat = await catalog();
    const workSection = $('[data-home-work-section]');
    if (!cat || !cat.products.length) { if (workSection) workSection.hidden = true; return; }
    const cur = cat.site.currency;
    const list = cat.products.filter((p) => !p.sold && !p.onRequest && p.category !== 'Postcards' && cover(p));
    const price = (p) => fromPrice(p, cur);
    const byName = (n) => list.find((p) => p.name.trim().toLowerCase() === String(n || '').trim().toLowerCase());
    const latest = $('[data-home-latest]');
    if (latest && list[0]) {
      const p = byName(latest.dataset.pick) || list[0];
      latest.innerHTML = `<img src="${esc(cover(p).thumb)}" alt="" width="80" height="100" loading="lazy"><span><small>New in the shop</small><strong>${esc(p.name)}</strong><b>${esc(price(p))}</b></span>`;
      latest.classList.add('ready');
      latest.addEventListener('click', () => openProduct(p.slug));
    }
    // photos chosen for the home page (data-pick on the trio, names separated by |); otherwise the newest three
    const wanted = (trio.dataset.pick || '').split('|').map((n) => n.trim().toLowerCase()).filter(Boolean);
    const picked = wanted.map((n) => list.find((p) => p.name.trim().toLowerCase() === n)).filter(Boolean);
    const three = (picked.length === 3 ? picked : picked.concat(list.filter((p) => !picked.includes(p)))).slice(0, 3);
    if (three.length === 3) {
      trio.innerHTML = three.map((p) => `<button type="button" data-zoom="${esc(p.slug)}" class="protected" aria-label="${esc(p.name)}"><img src="${esc(cover(p).thumb)}" alt="${esc(p.name)} photographed in Sri Lanka" width="${cover(p).w || 800}" height="${cover(p).h || 1000}" loading="lazy" decoding="async" draggable="false"><span class="cap"><strong>${esc(p.name)}</strong><span>${esc(price(p))}</span></span></button>`).join('');
      wireCards(trio);
    }
    const potm = $('[data-home-potm]');
    const pick = (potm && byName(potm.dataset.pick)) || list.find((p) => p.featured) || list[0];
    if (potm && pick) {
      $('.potm-photo', potm).innerHTML = `<button type="button" class="potm-zoom" data-zoom="${esc(pick.slug)}" aria-label="${esc(pick.name)}: view full screen"><img src="${esc(cover(pick).thumb)}" alt="${esc(pick.name)} photographed in Sri Lanka" width="${cover(pick).w || 800}" height="${cover(pick).h || 1000}" loading="lazy" decoding="async" draggable="false"></button>`;
      $('.potm-photo', potm).classList.add('protected');
      $('[data-potm-when]', potm).textContent = new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' });
      $('[data-potm-title]', potm).textContent = pick.name;
      $('[data-potm-text]', potm).textContent = pick.description || '';
      const specs = (pick.specs || []).filter((s) => s.label && s.value).slice(0, 4);
      if (specs.length) $('[data-potm-text]', potm).insertAdjacentHTML('afterend', `<dl class="potm-specs">${specs.map((s) => `<dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd>`).join('')}</dl>`);
      $('.potm-buy', potm).innerHTML = `<span class="potm-price">${esc(price(pick))}${firstOption(pick) ? lkrTag(firstOption(pick).finalPrice, cur) : ''}</span><button type="button" class="btn light" data-open="${esc(pick.slug)}">${(pick.options || []).length ? 'Buy this photograph' : 'Enquire about this photograph'}</button>`;
      wireCards(potm);
    }
    const work = $('[data-home-work]');
    if (work) {
      work.innerHTML = list.map((p) => `<button type="button" class="work-item protected" data-zoom="${esc(p.slug)}" aria-label="${esc(p.name)}"><img src="${esc(cover(p).thumb)}" alt="${esc(p.name)} photographed in Sri Lanka" width="${cover(p).w || 800}" height="${cover(p).h || 1000}" loading="lazy" decoding="async" draggable="false"><span class="tag">${esc(p.name)} <b>${esc(price(p))}</b></span></button>`).join('');
      wireCards(work);
    }
  }

  /* ---------- start ---------- */
  function start() {
    buildHeader();
    renderLatest();
    renderHome();
    if (page === 'shop') renderShop();
    if (page === 'checkout') renderCheckout();
    if (page === 'account') renderAccount();
    // No right-click saving on shop photos.
    document.addEventListener('contextmenu', (e) => { if (e.target.closest('.protected, .yw-card-media')) e.preventDefault(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.YWShop = { openProduct, openCart, cart };
})();
