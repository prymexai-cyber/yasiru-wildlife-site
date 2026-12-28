#!/usr/bin/env python3
"""Site build for yasirugunasinghe.space (GitHub Pages, no server).

Run from the repo root:   python3 tools/build.py
It is safe to run again and again. It:
  1. puts the same header, footer and <head> assets on every page (between <!-- @x --> markers),
  2. turns <img src="assets/photos/src/NAME.jpg"> or a known photo name into fast WebP <img srcset>,
  3. bundles + minifies CSS and JS (esbuild) and stamps a cache-busting version on the links.
Photos: put a JPEG in assets/photos/src/, run  NODE_PATH=... node tools/images.js, then this script.
"""
import hashlib, html, json, os, re, subprocess, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
ESBUILD = os.environ.get('ESBUILD', '/home/claude/tn/node_modules/.bin/esbuild')
SIZES = json.load(open('tools/photo-sizes.json'))
OLD = {k: v for k, v in json.load(open('tools/photo-names.json')).items()}
WA = '94740875089'

PAGES = {
    # file: (nav key, title used for active state)
    'index.html': 'home', 'about.html': 'about', 'what-we-do.html': 'what', 'shop.html': 'shop',
    'contact.html': 'contact', 'checkout.html': 'shop', 'account.html': '',
    'expeditions.html': 'what', 'faq.html': '', 'shipping-returns.html': '', 'refund-policy.html': '',
    'licensing.html': 'licensing', 'privacy-policy.html': '', 'terms.html': '', 'blog.html': 'blog',
    'species.html': 'species', 'publications.html': 'pubs', 'conservation.html': 'cons', 'awards.html': 'awards',
    'blog-yala-leopards.html': 'blog', 'blog-bundala-birding.html': 'blog', 'blog-minneriya-gathering.html': 'blog',
    'blog-field-ethics.html': 'blog', 'blog-bird-camera-settings.html': 'blog',
    'portfolio.html': 'portfolio', 'links.html': 'social',
}
CHEV = '<svg class="nav-chev" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
# Top-level menu: (label, href, [(key, href, title, Sinhala caption), ...]). A group with one item has no dropdown.
NAV = [
    ('Home', 'index.html', [('home', 'index.html', 'Home', 'හොඳම Wildlife Photos සහ හැඳින්වීම')]),
    ('Portfolio', 'portfolio.html', [('portfolio', 'portfolio.html', 'Portfolio', 'වෘත්තීය ඡායාරූප එකතුව'),
                                     ('species', 'species.html', 'Species Library', 'සතුන්ගේ විස්තර')]),
    ('Shop', 'shop.html', [('shop', 'shop.html', 'Fine Art Prints', 'මුද්‍රිත ඡායාරූප සහ shop එක'),
                           ('pubs', 'publications.html', 'Publications', 'පොත්, කැලැන්ඩර් සහ postcards'),
                           ('licensing', 'licensing.html', 'Licensing', 'ඡායාරූප භාවිත අයිතිය')]),
    ('Stories', 'blog.html', [('blog', 'blog.html', 'Stories', 'Wildlife articles'),
                              ('cons', 'conservation.html', 'Conservation', 'සංරක්ෂණ ව්‍යාපෘති')]),
    ('About', 'about.html', [('about', 'about.html', 'About Yasiru', 'වෘත්තීය හැඳින්වීම'),
                             ('awards', 'awards.html', 'Awards', 'සම්මාන සහ පිළිගැනීම්'),
                             ('what', 'what-we-do.html', 'What We Do', 'සේවාවන්')]),
    ('Contact', 'contact.html', [('contact', 'contact.html', 'Contact', 'වෘත්තීය සම්බන්ධතා'),
                                 ('social', 'links.html', 'Social Media', 'සමාජ මාධ්‍ය')]),
]

WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2.05 22l5.28-1.38a9.87 9.87 0 004.71 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2z"/></svg>'


def wa_link(msg):
    from urllib.parse import quote
    return f'https://wa.me/{WA}?text={quote(msg)}'


def header(active):
    def li(label, href, items):
        on = any(k == active for k, *_ in items)
        cur = ' class="active" aria-current="page"' if on and len(items) == 1 else (' class="active"' if on else '')
        if len(items) == 1:
            return f'<li><a href="{href}"{cur}>{label}</a></li>'
        subs = ''.join(
            f'<li><a href="{h}"{" class=\"active\" aria-current=\"page\"" if k == active else ""}><span class="sub-t">{t}</span></a></li>'
            for k, h, t, si in items)
        return f'<li class="has-sub"><a href="{href}"{cur}>{label}{CHEV}</a><ul class="sub" aria-label="{label}">{subs}</ul></li>'
    items = ''.join(li(*g) for g in NAV)
    return f'''<header>
  <div class="navbar glass">
    <a href="index.html" class="brand" aria-label="Yasiru Gunasinghe Wildlife Photography, home">
      <span class="logo-deer"><img src="assets/img/logo-deer.webp" alt="" width="34" height="45"></span>
      <span class="brand-name">Yasiru Gunasinghe <span>Wildlife Photography</span></span>
    </a>
    <nav aria-label="Main"><ul>{items}</ul></nav>
    <a href="{html.escape(wa_link("Hello Yasiru, I'd like to ask about your wildlife photography."))}" class="btn small primary nav-cta" target="_blank" rel="noopener">Enquire</a>
    <button class="nav-toggle" id="navToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu"><span></span></button>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu" hidden></div>'''


SOCIAL = '''<div class="ft-social">
          <a href="https://www.facebook.com/yasirugunasinghewildlife" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.2 2C11 2 10.3 4.4 10.3 6v2.5H8V12h2.3v10H14V12h2.8l.4-3.5H14z"/></svg></a>
          <a href="https://www.tiktok.com/@yasirunethshan3" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 11-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 105.3 6.2V8.6A7.9 7.9 0 0021 10V6.7a4.6 4.6 0 01-4.4-4.7z"/></svg></a>
          <a href="https://www.instagram.com/Yasiru_Gunasinghe" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://www.behance.net/yasirugunasin" target="_blank" rel="noopener" aria-label="Behance"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.2 11.4c.9-.4 1.5-1.2 1.5-2.4C9.7 6.9 8.2 6 6 6H1v12h5.2c2.3 0 4.2-1.1 4.2-3.5 0-1.5-.8-2.6-2.2-3.1zM3.6 8.1h2.1c.8 0 1.6.2 1.6 1.2 0 .9-.6 1.3-1.5 1.3H3.6V8.1zm2.3 7.8H3.6v-3.1h2.4c1 0 1.7.4 1.7 1.6 0 1.1-.8 1.5-1.8 1.5zM15.5 7.2h5v1.2h-5zM23 14c0-2.6-1.5-4.7-4.2-4.7-2.6 0-4.4 2-4.4 4.6 0 2.7 1.7 4.5 4.4 4.5 2 0 3.4-.9 4-2.9h-2.1c-.2.7-1.1 1.1-1.8 1.1-1.3 0-2-.8-2-2.1H23V14zm-6.1-1c.1-1.1.8-1.8 1.9-1.8 1.1 0 1.7.7 1.8 1.8h-3.7z"/></svg></a>
          <a href="https://www.youtube.com/@yasirugunasinghewildlife" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12a31 31 0 00.5 4.8 3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.8 15.1V8.9L15.5 12l-5.7 3.1z"/></svg></a>
          <a href="https://www.threads.com/@yasiru_gunasinghe" target="_blank" rel="noopener" aria-label="Threads"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.6-3.9-3 0-4.8 2.2-4.8 5.1 0 3.2 2 5.3 5.1 5.3 2.6 0 4.4-1.5 4.4-3.6 0-2.1-1.8-3-4-3-1.8 0-3 .9-3 2.1 0 1.1 1 1.8 2.2 1.8 2.2 0 3.3-1.9 3.3-4.9"/><path d="M12 21.5c5.6 0 8.6-3.7 8.6-9.5S17.6 2.5 12 2.5 3.4 6.2 3.4 12s3 9.5 8.6 9.5z"/></svg></a>
          <a href="https://www.flickr.com/photos/205300584@N06" target="_blank" rel="noopener" aria-label="Flickr"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6.5" cy="12" r="4.5"/><circle cx="17.5" cy="12" r="4.5" opacity=".6"/></svg></a>
          <a href="https://500px.com/p/yasirugunasinghe" target="_blank" rel="noopener" aria-label="500px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 15.5c1 1.4 2.4 2 4 2a4 4 0 100-8c-1.1 0-2.2.4-3 1.2V6.5h7"/></svg></a>
          <a href="https://www.pinterest.com/yasirugunasinghe/" target="_blank" rel="noopener" aria-label="Pinterest"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-3.6 19.3c-.1-.8-.2-2 0-2.9l1.3-5.4s-.3-.7-.3-1.6c0-1.5.9-2.7 2-2.7.9 0 1.4.7 1.4 1.6 0 1-.6 2.4-.9 3.7-.3 1.1.6 2 1.7 2 2 0 3.5-2.1 3.5-5.2 0-2.7-1.9-4.6-4.7-4.6-3.2 0-5.1 2.4-5.1 4.9 0 1 .4 2 .8 2.6.1.1.1.2.1.3l-.3 1.2c0 .2-.2.2-.4.1-1.4-.7-2.3-2.7-2.3-4.4 0-3.6 2.6-6.9 7.5-6.9 3.9 0 7 2.8 7 6.6 0 3.9-2.5 7.1-5.9 7.1-1.2 0-2.2-.6-2.6-1.3l-.7 2.7c-.3 1-1 2.2-1.4 3A10 10 0 1012 2z"/></svg></a>
          <a href="https://wa.me/94740875089" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2.05 22l5.28-1.38a9.87 9.87 0 004.71 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2z"/></svg></a>
        </div>'''


def footer(video_credit):
    credit = ''  # no third-party credits shown on the site
    return f'''<footer class="ft">
  <div class="wrap">
    <div class="ft-top">
      <div class="ft-mark ft-mark-logo"><img class="ft-logo-full" src="assets/img/logo-full-white.webp" alt="Yasiru Gunasinghe Wildlife Photography" width="900" height="721" loading="lazy"></div>
    </div>
    <div class="ft-grid">
      <div class="ft-about">
        <p>Wild Sri Lanka, photographed with patience, natural light and respect for every animal. Full-resolution digital art and unframed A4 prints for collectors around the world.</p>
        {SOCIAL}
      </div>
      <div class="footer-col">
        <h2 class="ft-h">Explore</h2>
        <a href="portfolio.html">Portfolio</a>
        <a href="shop.html">Shop &amp; fine art prints</a>
        <a href="publications.html">Books &amp; calendars</a>
        <a href="species.html">Species Library</a>
        <a href="expeditions.html">Expeditions</a>
        <a href="licensing.html">Licensing</a>
        <a href="account.html">My account &amp; orders</a>
      </div>
      <div class="footer-col">
        <h2 class="ft-h">Help</h2>
        <a href="faq.html">FAQ</a>
        <a href="shipping-returns.html">Shipping &amp; Returns</a>
        <a href="refund-policy.html">Refund Policy</a>
        <a href="privacy-policy.html">Privacy Policy</a>
        <a href="terms.html">Terms &amp; Conditions</a>
      </div>
      <div class="footer-col">
        <h2 class="ft-h">Get in touch</h2>
        <a href="https://wa.me/94740875089" target="_blank" rel="noopener">WhatsApp (Sri Lanka) +94 74 087 5089</a>
        <a href="https://wa.me/14028087890" target="_blank" rel="noopener">WhatsApp (USA) +1 (402) 808-7890</a>
        <a href="mailto:wild@yasirugunasinghe.space">wild@yasirugunasinghe.space</a>
      </div>
    </div>
    <div class="ft-partners">
      <span class="ft-plabel">Member &amp; gear</span>
      <div class="ft-partner">
        <img src="assets/photos/wnps-logo-386.webp" alt="Wildlife &amp; Nature Protection Society logo" width="386" height="430" loading="lazy">
        <div class="pw"><b>Wildlife &amp; Nature Protection Society</b>Official member, No. 14290</div>
      </div>
      <div class="ft-partner">
        <span class="canon-badge has-logo"><img src="canon-logo.png" alt="Canon" width="348" height="76" loading="lazy"></span>
        <div class="pw"><b>Shot on Canon</b></div>
      </div>
    </div>
    <div class="footer-note">&copy; <span class="js-year">{date.today().year}</span> Yasiru Gunasinghe Wildlife Photography. All images protected; unauthorised reproduction prohibited.{credit}</div>
  </div>
</footer>'''


def stamp(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]


def head_assets(page, body=''):
    css = 'assets/css/home.min.css' if page == 'index.html' else 'assets/css/site.min.css'
    hero = ''
    # the full-screen banner photo (Pexels CDN) is the largest thing on screen: connect early and load it first
    m = re.search(r'<img class="(?:pban-img|vhero-media)" src="([^"]+)" srcset="([^"]+)" sizes="([^"]+)"', body)
    if m:
        hero = (('\n<link rel="preconnect" href="https://images.pexels.com">' if 'pexels.com' in m.group(1) else '') +
                f'\n<link rel="preload" as="image" href="{m.group(1)}" imagesrcset="{m.group(2)}" imagesizes="{m.group(3)}" fetchpriority="high">')
    if page in ('shop.html', 'checkout.html', 'account.html', 'index.html', 'contact.html'):
        hero += '\n<link rel="preconnect" href="https://yash-wild-store.onrender.com" crossorigin>'
    return (f'''<link rel="icon" type="image/png" sizes="64x64" href="assets/img/favicon-64.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/fraunces-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{css}?v={stamp(css) if os.path.exists(css) else '0'}">{hero}
<script defer src="assets/js/app.min.js?v={stamp('assets/js/app.min.js') if os.path.exists('assets/js/app.min.js') else '0'}"></script>''')


def srcset(slug):
    s = SIZES[slug]
    return ', '.join(f'assets/photos/{slug}-{w}.webp {w}w' for w in s['widths'])


def sizes_for(context, attrs):
    own = attrs.get('class', '').lower()
    if 'cine-blur' in own: return None
    if 'cine-photo' in own: return '(max-width: 900px) 90vw, 44vw'
    # the nearest class names written before the photo tell where it sits
    near = ' '.join(re.findall(r'class="([^"]*)"', context)[-2:])
    c = (own + ' ' + near).lower()
    if 'cine-blur' in c: return None
    if 'cine-photo' in c: return '(max-width: 900px) 100vw, 44vw'
    if any(k in c for k in ('trio', 'explore', 'tile', 'yw-card', 'static-card')): return '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw'
    if any(k in c for k in ('feature', 'closing', 'phero', 'page-hero', 'hero')): return '100vw'
    if 'way' in c: return '(max-width: 900px) 100vw, 60vw'
    return '(max-width: 900px) 100vw, 50vw'


def parse_attrs(tag):
    return {m.group(1): html.unescape(m.group(3)) for m in re.finditer(r'([\w-]+)=(["\'])(.*?)\2', tag)}


def build_img(tag, context):
    a = parse_attrs(tag)
    if 'data-src' in a and 'src' not in a:
        return tag
    src = a.get('src', '')
    slug = None
    name = os.path.basename(src.replace('%20', ' '))
    if name in OLD: slug = OLD[name]
    m = re.match(r'assets/photos/(?:src/)?([a-z0-9-]+?)(?:-\d+)?\.(?:jpg|webp)$', src)
    if m and m.group(1) in SIZES: slug = m.group(1)
    if not slug: return tag
    s = SIZES[slug]
    sz = sizes_for(context, a)
    small = min(s['widths'])
    if a.get('data-size') == 'small' or slug == 'wnps-logo':
        sz = None
    mid = 960 if 960 in s['widths'] else max(s['widths'])
    a['src'] = f'assets/photos/{slug}-{small if sz is None else mid}.webp'
    if sz:
        a['srcset'] = srcset(slug)
        a['sizes'] = sz
    else:
        a.pop('srcset', None); a.pop('sizes', None)
    a['width'] = str(s['w']); a['height'] = str(s['h'])
    a.setdefault('decoding', 'async')
    a.setdefault('loading', 'lazy')
    order = ['class', 'src', 'srcset', 'sizes', 'alt', 'width', 'height', 'loading', 'fetchpriority', 'decoding']
    keys = order + [k for k in a if k not in order]
    return '<img ' + ' '.join(f'{k}="{html.escape(a[k], quote=True)}"' for k in keys if k in a) + '>'


def replace_block(s, start, end, new, marker):
    """Replace s[start:end] by a marked block, or the existing marked block."""
    tag = f'<!-- @{marker} -->'
    endtag = f'<!-- /@{marker} -->'
    if tag in s:
        i = s.index(tag); j = s.index(endtag) + len(endtag)
        return s[:i] + tag + '\n' + new + '\n' + endtag + s[j:]
    i = s.index(start); j = s.index(end, i) + len(end)
    return s[:i] + tag + '\n' + new + '\n' + endtag + s[j:]


VIDEO_CREDIT = os.environ.get('VIDEO_CREDIT', 'Nature video: wild elephant in Sri Lanka by <a href="https://www.pexels.com/video/an-elephant-is-walking-through-the-brush-17222994/" target="_blank" rel="noopener">Hampie on Pexels</a> (Pexels licence).')


def portfolio_blocks(s):
    """Fill <!-- @pf-KEY --> blocks on portfolio.html from tools/portfolio.json.
    Each slug's figure is copied from the About-page gallery, so a photo is described in one place."""
    cfg = json.load(open('tools/portfolio.json'))
    a = open('about.html', encoding='utf-8').read()
    figs = {m.group(1): m.group(0) for m in re.finditer(r'<figure><img src="assets/photos/([a-z0-9-]+)-\d+\.webp".*?</figure>', a)}
    empty = {'top': 'Yasiru\u2019s favourite photographs are being chosen. They will appear here soon.',
             '2027': 'The 2027 season is about to begin. New photographs will appear here through the year.',
             'reptiles': 'No reptile or amphibian photographs yet. New ones will appear here as I take them.',
             'insects': 'No butterfly or insect photographs yet. New ones will appear here as I take them.'}
    for key in [k for k in cfg if not k.startswith('_')]:
        if f'<!-- @pf-{key} -->' not in s:
            continue
        def own(e):
            # a photo listed with its own files (e.g. the watermarked Top Photos), not from the About gallery
            sl = e['slug']; sz = SIZES[sl]; big = max(sz['widths'])
            mid = 960 if 960 in sz['widths'] else big
            ss = ', '.join(f'assets/photos/{sl}-{w}.webp {w}w' for w in sz['widths'])
            return (f'<figure><img src="assets/photos/{sl}-{mid}.webp" srcset="{ss}" sizes="(max-width: 900px) 50vw, 33vw" '
                    f'alt="{html.escape(e["alt"])}" width="{sz["w"]}" height="{sz["h"]}" loading="lazy" decoding="async" data-lightbox="1" '
                    f'data-full="assets/photos/{sl}-{big}.webp" data-title="{html.escape(e["title"])}" data-sub="{html.escape(e["sub"])}"></figure>')
        items = [own(x) if isinstance(x, dict) else figs[x] for x in cfg[key] if isinstance(x, dict) or x in figs]
        missing = [x for x in cfg[key] if not isinstance(x, dict) and x not in figs]
        if missing:
            print('portfolio: not in the About gallery, skipped:', ', '.join(missing))
        if items:
            new = '<div class="pf-grid">\n' + '\n'.join('  ' + f for f in items) + '\n</div>'
        else:
            new = f'<p class="pf-empty">{empty.get(key, "Photographs coming soon.")}</p>'
        s = replace_block(s, None, None, new, f'pf-{key}')
        label = f'{len(items)} photograph{"s" if len(items) != 1 else ""}' if items else 'Coming soon'
        s = re.sub(rf'(<a class="pf-card"[^>]*data-pf="{re.escape(key)}"[^>]*>.*?<span class="pf-n">)[^<]*(</span>)', rf'\g<1>{label}\2', s, count=1, flags=re.S)
    return s


def process(page):
    s = open(page, encoding='utf-8').read()
    if page == 'portfolio.html':
        s = portfolio_blocks(s)
    active = PAGES[page]
    # head assets
    if '<!-- @head -->' not in s:
        s = re.sub(r'<link rel="icon"[^>]*>\n', '', s)
        s = re.sub(r'<link rel="preconnect"[^>]*>\n', '', s)
        s = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\n', '', s)
        s = re.sub(r'<link rel="stylesheet" href="assets/css/[^"]*">\n', '', s)
        s = re.sub(r'<link rel="preload" as="image"[^>]*>\n', '', s)
        s = re.sub(r'\s*<script async src="https://pagead2[^>]*>\s*</script>\n', '\n', s, flags=re.S)
        s = s.replace('</head>', '<!-- @head -->\n<!-- /@head -->\n</head>')
    i = s.index('<!-- @head -->'); j = s.index('<!-- /@head -->') + len('<!-- /@head -->')
    s = s[:i] + '<!-- @head -->\n' + head_assets(page, s[j:]) + '\n<!-- /@head -->' + s[j:]
    # body: scripts at the end are now one deferred bundle in <head>
    s = re.sub(r'<script src="assets/js/main\.js[^"]*"></script>\n<script src="yashwild\.js[^"]*"></script>\n<script src="assets/js/shop\.js[^"]*"></script>\n', '', s)
    s = re.sub(r'<div class="cursor-ring"[^>]*></div>\n<div class="cursor-dot"[^>]*></div>\n', '', s)
    if page == 'index.html' and 'data-adsense' not in s:
        s = s.replace('<body data-whatsapp-number="94740875089">', '<body data-whatsapp-number="94740875089" data-adsense="ca-pub-1196212015785900">')
    # header + footer
    if '<!-- @header -->' in s:
        s = replace_block(s, None, None, header(active), 'header')
    else:
        s = replace_block(s, '<header>', '</div>\n\n', header(active) + '\n', 'header') if False else s
        i = s.index('<header>')
        j = s.index('id="mobileMenu"')
        j = s.index('</div>\n</div>', j) + len('</div>\n</div>')
        s = s[:i] + '<!-- @header -->\n' + header(active) + '\n<!-- /@header -->' + s[j:]
    if '<!-- @footer -->' in s:
        s = replace_block(s, None, None, footer(VIDEO_CREDIT), 'footer')
    else:
        i = s.index('<footer class="ft">'); j = s.index('</footer>') + len('</footer>')
        s = s[:i] + '<!-- @footer -->\n' + footer(VIDEO_CREDIT) + '\n<!-- /@footer -->' + s[j:]
    # photos
    out, pos = [], 0
    for m in re.finditer(r'<img\b[^>]*>', s):
        out.append(s[pos:m.start()])
        out.append(build_img(m.group(0), s[max(0, m.start() - 400):m.start()]))
        pos = m.end()
    out.append(s[pos:])
    s = ''.join(out)
    # Home banner: only the first photograph loads with the page; the others load when the banner moves on.
    def defer_slide(fm):
        fig = fm.group(0)
        if 'cine-slide on' in fig:
            # the first photograph is the largest thing on screen: load it at once, first
            fig = re.sub(r'(<img class="cine-photo"[^>]*?) loading="lazy"', r'\1 fetchpriority="high"', fig.replace(' fetchpriority="high"', ''))
            return re.sub(r'(<img class="cine-photo"[^>]*?) decoding="async"', r'\1', fig)
        # only real src/srcset attributes (a space before them), so running the build again changes nothing
        return fig.replace(' srcset="', ' data-srcset="').replace(' src="', ' data-src="')
    s = re.sub(r'<figure class="cine-slide[^"]*"[^>]*>.*?</figure>', defer_slide, s, flags=re.S)
    # social preview images
    def og(mm):
        name = os.path.basename(mm.group(1).replace('%20', ' '))
        return f'content="https://yasirugunasinghe.space/assets/photos/{OLD[name]}.jpg"' if name in OLD else mm.group(0)
    s = re.sub(r'content="https://yasirugunasinghe\.space/([^"]+\.jpe?g)"', og, s)
    open(page, 'w', encoding='utf-8').write(s)


# ---------- photo descriptions on every gallery photo, and the gallery list the shop uses ----------
# Store product names that are the same photograph under another title (so the shop doesn't show it twice).
ALIASES = {
    'changeable-hawk-eagle': ['Changeable Hawk-Eagle', 'Changeable Hawk Eagle'],
    'oriental-darters-pair': ['Oriental Darters'],
    'white-pekin-duck': ['White Pekin Duck'],
    'toque-macaque': ['Toque Macaque'],
    'dimbulagala-mountain-view': ['Dimbulagala Mountain View', 'Dimbulagala'],
    'oriental-darter': ['Oriental Darter'],
    'common-myna-rooftop': ['Common Myna'],
    'changeable-hawk-eagle-2024': ['Changeable Hawk-Eagle 2024'],
    'the-morning-catch': ['Common Tailorbird', 'Tailorbird'],
    'house-sparrow-male': ['House Sparrow'],
    'palm-squirrel-wires': ['Palm Squirrel'],
    'red-vented-bulbul-curious': ['Red Vented Bulbul', 'Red-vented Bulbul'],
}
GROUP_OF = {'kataragama': 'Culture', 'dimbulagala': 'Landscapes', 'drowned-trees': 'Landscapes', 'lone-fisherman': 'Landscapes', 'storm-tree': 'Birds'}

def annotate_gallery():
    import json, html as _h
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from photo_info import PHOTOS, SPECIES
    sizes = json.load(open('tools/photo-sizes.json'))
    items, seen = [], set()
    for page in ('about.html', 'index.html', 'portfolio.html'):
        if not os.path.exists(page): continue
        s = open(page, encoding='utf-8').read()
        def fix(m):
            tag = m.group(0)
            f = re.search(r'data-full="assets/photos/([a-z0-9-]+?)-\d+\.webp"', tag)
            if not f or f.group(1) not in PHOTOS: return tag
            slug = f.group(1); title, sp, desc = PHOTOS[slug]
            old = re.search(r'data-title="([^"]*)"', tag)
            oldt = _h.unescape(old.group(1)) if old else ''
            tag = re.sub(r' data-desc="[^"]*"', '', tag)
            if old: tag = tag.replace(old.group(0), f'data-title="{_h.escape(title)}"')
            tag = tag.replace(' data-lightbox=', f' data-desc="{_h.escape(desc)}" data-lightbox=', 1)
            if page == 'about.html' and slug not in seen:
                seen.add(slug)
                sub = re.search(r'data-sub="([^"]*)"', tag)
                spn = SPECIES[sp]['name'] if sp else ''
                grp = SPECIES[sp]['group'] if sp else next((v for k, v in GROUP_OF.items() if slug.startswith(k)), 'Sri Lanka')
                sz = sizes.get(slug, {})
                ws = sz.get('widths') or []
                items.append(dict(s=slug, t=title, sp=spn, c=grp, d=desc, sub=_h.unescape(sub.group(1)) if sub else spn,
                                  a=sorted({x for x in [oldt, title] + ALIASES.get(slug, []) if x}),
                                  img=f.group(0)[len('data-full="'):-1], th=f'assets/photos/{slug}-{720 if 720 in ws else min(ws)}.webp' if ws else f.group(0)[len('data-full="'):-1],
                                  w=sz.get('w', 1000), h=sz.get('h', 1000)))
            return tag
        s2 = re.sub(r'<img [^>]*data-lightbox[^>]*>', fix, s)
        if s2 != s: open(page, 'w', encoding='utf-8').write(s2)
    with open('assets/js/gallery-data.js', 'w', encoding='utf-8') as fh:
        fh.write('window.YW_GALLERY=' + json.dumps(items, ensure_ascii=False, separators=(',', ':')) + ';\n')


def bundle():
    css_common = ['assets/css/fonts.css', 'assets/css/style.css', 'assets/css/shop.css', 'assets/css/v3.css', 'assets/css/v4.css', 'assets/css/v5.css', 'assets/css/v6.css', 'assets/css/v7.css']
    css_home = css_common[:3] + ['assets/css/home.css'] + css_common[3:]
    for out, files in (('assets/css/site.min.css', css_common), ('assets/css/home.min.css', css_home)):
        src = '\n'.join(open(f).read() for f in files)
        open('/tmp/_b.css', 'w').write(src)
        subprocess.run([ESBUILD, '/tmp/_b.css', '--minify', '--outfile=' + out, '--log-level=warning'], check=True)
        # esbuild keeps url() paths relative to the input; fonts.css uses ../fonts which is right for assets/css/
    js = '\n;'.join(open(f).read() for f in ['yashwild.js', 'assets/js/gallery-data.js', 'assets/js/main.js', 'assets/js/shop.js'])
    open('/tmp/_b.js', 'w').write(js)
    subprocess.run([ESBUILD, '/tmp/_b.js', '--minify', '--target=es2019', '--outfile=assets/js/app.min.js', '--log-level=warning'], check=True)


# ---------- clean addresses: yasirugunasinghe.space/about instead of /about.html ----------
LOCAL = None
def clean_links(page):
    global LOCAL
    if LOCAL is None:
        LOCAL = {f[:-5] for f in os.listdir('.') if f.endswith('.html')}
    s = open(page, encoding='utf-8').read()
    def fix(m):
        attr, dom, name, rest = m.group(1), m.group(2) or '', m.group(3), m.group(4) or ''
        if name not in LOCAL: return m.group(0)
        base = 'https://yasirugunasinghe.space' if dom.startswith('https') else ''
        return f'{attr}="{base}{"/" if name == "index" else "/" + name}{rest}"'
    s2 = re.sub(r'\b(href|content)="(https://yasirugunasinghe\.space/|/|\./)?([a-z0-9-]+)\.html([?#][^"]*)?"', fix, s)
    s2 = re.sub(r'\b(href|content)="/(about|shop|index)?"', lambda m: m.group(0), s2)
    s2 = re.sub(r'https://yasirugunasinghe\.space/([a-z0-9-]+)\.html', lambda m: 'https://yasirugunasinghe.space/' + ('' if m.group(1) == 'index' else m.group(1)) if m.group(1) in LOCAL else m.group(0), s2)
    # Old .html links (emails, bookmarks) still open; the address bar is tidied without a reload.
    tidy = '<script>(function(){var p=location.pathname;if(/\\.html$/.test(p)){history.replaceState(null,"",(p.replace(/(^|\\/)index\\.html$/,"$1").replace(/\\.html$/,""))+location.search+location.hash);}})();</script>'
    if 'id="yw-clean-url"' not in s2:
        s2 = s2.replace('<!-- @head -->', '<!-- @head -->\n' + tidy.replace('<script>', '<script id="yw-clean-url">'), 1)
    if s2 != s: open(page, 'w', encoding='utf-8').write(s2)

def sitemap():
    skip = {'checkout', 'account', 'gallery', '404'}
    urls = []
    for p in PAGES:
        n = p[:-5]
        if n in skip or not os.path.exists(p): continue
        urls.append(f'  <url><loc>https://yasirugunasinghe.space/{"" if n == "index" else n}</loc><lastmod>{date.today().isoformat()}</lastmod></url>')
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls) + '\n</urlset>\n')


# ---------- SEO: every page gets a tidy title, description, Open Graph and Twitter tags ----------
DESC = {
    'index.html': 'Wildlife photography from Sri Lanka by Yasiru Gunasinghe, WNPS member: birds, mammals and night skies as digital files and A4 prints, plus a free photo book and calendar.',
    'expeditions.html': 'Wildlife photography trips in Sri Lanka with Yasiru Gunasinghe: Yala, Wilpattu and Minneriya. Seasons, what is included and how to book.',
    'faq.html': 'Answers about buying photographs from Yasiru Gunasinghe: downloads, A4 prints, prices in USD and LKR, payments, licensing and delivery.',
    'shop.html': 'Buy wildlife photographs by Yasiru Gunasinghe as full-resolution digital files or unframed A4 prints, plus photo books, postcards and calendars.',
    'account.html': 'Your Yasiru Gunasinghe Wildlife Photography account: orders, digital downloads and print tracking in one place.',
    'checkout.html': 'Secure checkout for digital photographs and A4 prints from Yasiru Gunasinghe Wildlife Photography. No account needed.',
    'links.html': 'All of Yasiru Gunasinghe’s links in one place: website, shop, free photo book and calendar, and every social media profile.',
}
TITLE = {'index.html': 'Yasiru Gunasinghe | Wildlife Photographer, Sri Lanka'}
NOINDEX = {'account.html', 'checkout.html'}
OG_DEFAULT = 'https://yasirugunasinghe.space/assets/photos/oriental-darter.jpg'

def seo(page):
    s = open(page, encoding='utf-8').read()
    if 'http-equiv="refresh"' in s: return
    s0 = s
    if page in TITLE: s = re.sub(r'<title>.*?</title>', f'<title>{html.escape(TITLE[page], quote=False)}</title>', s, count=1, flags=re.S)
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    if t and len(html.unescape(t.group(1))) > 65:
        s = s.replace(t.group(0), t.group(0).replace(' | Yasiru Gunasinghe Wildlife Photography', ' | Yasiru Gunasinghe'), 1)
        t = re.search(r'<title>(.*?)</title>', s, re.S)
    title = html.unescape(t.group(1)).strip() if t else 'Yasiru Gunasinghe Wildlife Photography'
    if page in DESC:
        s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(DESC[page])}">', s, count=1)
    d = re.search(r'<meta name="description" content="([^"]*)">', s)
    desc = html.unescape(d.group(1)) if d else ''
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', s)
    url = canon.group(1) if canon else 'https://yasirugunasinghe.space/' + ('' if page == 'index.html' else page[:-5])
    if not canon:
        s = s.replace('<!-- @head -->', f'<link rel="canonical" href="{url}">\n<!-- @head -->', 1)
    img = re.search(r'<meta property="og:image" content="([^"]+)"', s)
    image = img.group(1) if img else OG_DEFAULT
    while html.unescape(image) != image: image = html.unescape(image)
    # rebuild the social tags in one block
    s = re.sub(r'\n?<meta (?:property="og:[a-z_:]+"|name="twitter:[a-z]+") content="[^"]*">', '', s)
    s = re.sub(r'\n?<meta name="robots" content="[^"]*">', '', s)
    tags = [('property', 'og:type', 'website'), ('property', 'og:site_name', 'Yasiru Gunasinghe Wildlife Photography'),
            ('property', 'og:title', title), ('property', 'og:description', desc), ('property', 'og:url', url),
            ('property', 'og:image', image), ('property', 'og:locale', 'en_GB'),
            ('name', 'twitter:card', 'summary_large_image'), ('name', 'twitter:title', title),
            ('name', 'twitter:description', desc), ('name', 'twitter:image', image)]
    # image URLs are written exactly as they were (no re-encoding)
    block = '\n'.join(f'<meta {a}="{k}" content="{v.replace(chr(34), "%22") if k.endswith(":image") else html.escape(v)}">' for a, k, v in tags)
    if page in NOINDEX: block += '\n<meta name="robots" content="noindex">'
    s = s.replace('<!-- @head -->', block + '\n<!-- @head -->', 1)
    if s != s0: open(page, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    annotate_gallery()
    bundle()
    for p in PAGES:
        if os.path.exists(p):
            process(p)
    bundle()  # again so the stamps match the final files
    for p in PAGES:
        if os.path.exists(p):
            process(p)
    for p in PAGES:
        if os.path.exists(p):
            clean_links(p)
            seo(p)
    sitemap()
    print('built', ', '.join(p for p in PAGES if os.path.exists(p)))
