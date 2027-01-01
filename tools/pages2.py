"""Species Library, Publications, Conservation and Awards pages, and the shop's four boxes.
Run:  python3 tools/pages2.py && python3 tools/build.py"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from photo_info import SPECIES, PHOTOS, STATUS, ASTRONOMY, NOT_IDENTIFIED

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SIZES = json.load(open('tools/photo-sizes.json'))
STORE = 'https://yash-wild-store.onrender.com'
WA = 'https://wa.me/94740875089?text='
e = html.escape


def wa(msg):
    from urllib.parse import quote
    return WA + quote(msg)


def img(slug, alt, sizes='(max-width: 700px) 100vw, 33vw', cls='', eager=False):
    sz = SIZES[slug]
    ws = sz.get('widths') or [960]
    big = max(ws)
    src = 720 if 720 in ws else ws[0]
    srcset = ', '.join(f'assets/photos/{slug}-{w}.webp {w}w' for w in ws)
    return (f'<img{f" class=\"{cls}\"" if cls else ""} src="assets/photos/{slug}-{src}.webp" srcset="{srcset}" sizes="{sizes}" '
            f'alt="{e(alt)}" width="{sz["w"]}" height="{sz["h"]}" {"fetchpriority=\"high\"" if eager else "loading=\"lazy\""} decoding="async"'
            f' data-lightbox="1" data-full="assets/photos/{slug}-{big}.webp" data-title="{e(PHOTOS[slug][0])}" data-sub="{e(SPECIES[PHOTOS[slug][1]]["name"] if PHOTOS[slug][1] else "Sri Lanka")}">')


def banner(slug, label, title, sub, pos='50% 50%'):
    sz = SIZES[slug]
    ws = sz.get('widths') or [960]
    srcset = ', '.join(f'assets/photos/{slug}-{w}.webp {w}w' for w in ws)
    return f'''<section class="pban pban-short">
  <img class="pban-img" src="assets/photos/{slug}-{max(ws)}.webp" srcset="{srcset}" sizes="100vw" alt="" width="{sz["w"]}" height="{sz["h"]}" fetchpriority="high" style="object-position:{pos};">
  <div class="wrap pban-in">
    <p class="pban-label">{label}</p>
    <h1 class="pban-title">{title}</h1>
    <p class="pban-sub">{sub}</p>
  </div>
  <span class="pban-down" aria-hidden="true"></span>
</section>'''


def page(file, title, desc, ban, body, og='changeable-hawk-eagle'):
    out = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} | Yasiru Gunasinghe Wildlife Photography</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{title} | Yasiru Gunasinghe Wildlife Photography">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://yasirugunasinghe.space/assets/photos/{og}-1600.webp">
<link rel="canonical" href="https://yasirugunasinghe.space/{file}">
<!-- @head -->
<!-- /@head -->
</head>
<body data-whatsapp-number="94740875089">
<div class="bg-wash"></div>
<!-- @header -->
<header></header>
<div class="mobile-menu" id="mobileMenu"><div class="mm-foot"></div>
</div>
<!-- /@header -->

{ban}

<main class="xp">
{body}
</main>

<!-- @footer -->
<footer class="ft"></footer>
<!-- /@footer -->
</body>
</html>
'''
    open(file, 'w', encoding='utf-8').write(out)


def head(eyebrow, h2, p='', id_=''):
    return f'''<div class="xp-head reveal"{f' id="{id_}"' if id_ else ''}><div class="eyebrow">{eyebrow}</div><h2>{h2}</h2>{f"<p>{p}</p>" if p else ""}</div>'''


# ---------------------------------------------------------------- publications (shared with the shop)
BOOK_IMG = '<img src="assets/photos/hooked-on-the-wild-book.webp" srcset="assets/photos/hooked-on-the-wild-book-480.webp 480w, assets/photos/hooked-on-the-wild-book.webp 1200w" sizes="(max-width: 700px) 90vw, 360px" alt="Hooked on the Wild, a wildlife photo book by Yasiru Gunasinghe" loading="lazy" decoding="async">'


def css_cover(slug, kicker, title, foot, kind='book', pos='50% 50%'):
    """A cover drawn in CSS over one of the photos (for titles that are still being made)."""
    sz = SIZES[slug]
    return (f'<div class="xcover xcover-{kind}"><img src="assets/photos/{slug}-{720 if 720 in sz["widths"] else sz["widths"][0]}.webp" alt="" loading="lazy" decoding="async" style="object-position:{pos}">'
            f'<div class="xcover-in"><span class="xcover-k">{kicker}</span><strong>{title}</strong><span class="xcover-f">{foot}</span></div></div>')


def item(media, tag, title, text, buttons, status=''):
    btns = ''.join(f'<a class="btn {c}" href="{h}"{" target=\"_blank\" rel=\"noopener\"" if h.startswith("http") else ""}>{t}</a>' for t, h, c in buttons)
    return (f'<article class="xitem reveal"><div class="xitem-media">{media}{f"<span class=\"xitem-status\">{status}</span>" if status else ""}</div>'
            f'<div class="xitem-body"><span class="xitem-tag">{tag}</span><h3>{title}</h3><p>{text}</p><div class="xitem-btns">{btns}</div></div></article>')


def books():
    return ''.join([
        item(css_cover('red-wattled-lapwing', 'Volume 2', 'Birds of the Island', 'Yasiru Gunasinghe'), 'Volume 2 · In progress', 'Birds of the Island',
             'A closer look at the birds of Sri Lanka, from garden visitors to wetland hunters, with notes on where and how each photograph was made.',
             [('Get notified on WhatsApp', wa('Hello Yasiru, please tell me when Volume 2, Birds of the Island, is ready.'), '')], 'Coming soon'),
        item(css_cover('orion-night-sky', 'Volume 3', 'After Dark', 'Yasiru Gunasinghe', pos='50% 40%'), 'Volume 3 · Planned', 'After Dark',
             'The Moon, the stars and the animals of the night, photographed from Sri Lanka.',
             [('Get notified on WhatsApp', wa('Hello Yasiru, please tell me when Volume 3, After Dark, is ready.'), '')], 'Coming soon'),
    ])


def product(cover, kicker, title, lead, facts, buttons, previews, pid):
    """A product box: cover, details, buttons and a strip of preview pages (open in the lightbox)."""
    rows = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in facts)
    btns = ''.join(f'<a class="btn {c}" href="{h}"' + (' target="_blank" rel="noopener"' if h.startswith('http') else '') + f'>{t}</a>' for t, h, c in buttons)
    pv = ''.join(f'<button type="button" class="xprod-pv" aria-label="Preview page {n} of {e(title)}"><img src="{src}" alt="{e(title)}: preview page {n}" loading="lazy" decoding="async" data-lightbox="1" data-full="{src}" data-title="{e(title)}" data-sub="Preview, page {n}"></button>' for src, n in previews)
    return f'''<article class="xprod reveal" id="{pid}">
  <div class="xprod-cover">{cover}</div>
  <div class="xprod-info">
    <span class="xitem-tag">{kicker}</span>
    <h3>{title}</h3>
    <p class="xprod-lead">{lead}</p>
    <dl class="xprod-dl">{rows}</dl>
    <div class="xitem-btns">{btns}</div>
  </div>
  <div class="xprod-pvs"><span class="xprod-pvh">Look inside</span><div class="xprod-pvrow">{pv}</div></div>
</article>'''


def book_product():
    return product(BOOK_IMG, 'Wildlife Photography Book Series · Volume 1', 'Hooked on the Wild',
        'How a hobby became an obsession. My favourite photographs of Sri Lanka’s birds, mammals and night skies, with short stories from the field, species notes and the camera settings I use. Free to download and read on any phone, tablet or computer.',
        [('Published', 'December 2026'), ('Pages', '48'), ('Format', 'PDF, square 21 × 21 cm'), ('Language', 'English'), ('Chapters', '6, plus field tips and an index'), ('Price', 'Free')],
        [('Download free (PDF)', f'{STORE}/free/wildlife-book', 'primary'), ('Ask about a printed copy', wa('Hello Yasiru, I would like to ask about a printed copy of Hooked on the Wild.'), '')],
        [(f'assets/previews/book-p{n:02d}.webp', n) for n in (1, 3, 4, 9, 25, 41)], 'hooked-on-the-wild')


DIARY_IMG = '<img src="assets/photos/wild-diary-2026-cover.webp" srcset="assets/photos/wild-diary-2026-cover-480.webp 480w, assets/photos/wild-diary-2026-cover.webp 1200w" sizes="(max-width: 700px) 90vw, 360px" alt="Cover of Wild Diary 2026 by Yasiru Gunasinghe" loading="lazy" decoding="async">'


def diary_product():
    return product(DIARY_IMG, 'Wild Diary · 2026', 'Wild Diary 2026',
        'My year in wildlife. Eighteen of my top photographs from 2026, each on its own page beside notes on the animal: its name in English, Sinhala and Latin, whether it is endemic, native or from abroad, its conservation status, and the story behind the picture. A bonus page opens 2027. Free to download.',
        [('Published', 'January 2027'), ('Pages', '22'), ('Format', 'PDF, landscape A4'), ('Language', 'English, with Sinhala names'), ('Species', '18 from 2026, plus a bonus page for 2027'), ('Price', 'Free')],
        [('Download free (PDF)', f'{STORE}/free/wild-diary-2026', 'primary')],
        [(f'assets/previews/diary-p{n:02d}.webp', n) for n in (1, 2, 3, 8, 21, 22)], 'wild-diary-2026')


def calendar_product():
    cal = '<img src="assets/photos/calendar-2027-cover.webp" srcset="assets/photos/calendar-2027-cover-500.webp 500w, assets/photos/calendar-2027-cover.webp 990w" sizes="(max-width: 700px) 80vw, 340px" alt="Cover of the 2027 wildlife calendar by Yasiru Gunasinghe" loading="lazy" decoding="async">'
    return product(cal, 'Wildlife Calendar · 2027', 'Wildlife &amp; Birds of the Year 2027',
        'Twelve of my favourite photographs with moon phases. The International edition marks world wildlife and nature days; the Sri Lankan edition marks all public and Poya holidays. Print it at home or at any print shop.',
        [('Published', 'December 2026'), ('Pages', '15 (cover, 12 months, about and back)'), ('Format', 'PDF, A3 portrait, prints well on A4'), ('Editions', 'International · Sri Lankan'), ('Language', 'English'), ('Price', 'Free')],
        [('International edition (PDF)', f'{STORE}/free/calendar-2027-world', 'primary'), ('Sri Lankan edition (PDF)', f'{STORE}/free/calendar-2027', '')],
        [(f'assets/previews/calendar-p{n:02d}.webp', n) for n in (1, 3, 6, 15)], 'calendar-2027')


def calendars():
    cal = '<img src="assets/photos/calendar-2027-cover.webp" srcset="assets/photos/calendar-2027-cover-500.webp 500w, assets/photos/calendar-2027-cover.webp 990w" sizes="(max-width: 700px) 90vw, 360px" alt="Cover of the 2027 wildlife calendar by Yasiru Gunasinghe" loading="lazy" decoding="async">'
    return item(cal, '2027 · 12 photographs · Free PDF', 'Wildlife Calendar 2027',
                'Twelve of my favourite photographs with moon phases. The International edition shows world wildlife and nature days; the Sri Lankan edition shows all public and Poya holidays. Print it on A3 or A4.',
                [('International edition', f'{STORE}/free/calendar-2027-world', 'primary'), ('Sri Lankan edition', f'{STORE}/free/calendar-2027', '')], 'Free')


FREE_PC = [('puffed-up', 'All Puffed Up'), ('lunar-portrait', 'Lunar Portrait'), ('bad-hair-day', 'Bad Hair Day'), ('toco-toucan', 'Toco Toucan')]
PAID_PC = [('quiet-queen', 'The Quiet Queen'), ('hidden-hunter', 'Hidden Hunter'), ('the-songster', 'The Songster'), ('two-of-a-kind', 'Two of a Kind')]


def pc_img(k, t):
    return f'<img src="assets/postcards/{k}-front.webp" alt="Postcard: {e(t)}" loading="lazy" decoding="async" data-lightbox="1" data-full="assets/postcards/{k}-front.webp" data-title="{e(t)}" data-sub="Wildlife Postcard Collection">'


def postcards(shop=False):
    free = ''.join(f'<figure class="xpc">{pc_img(k, t)}<figcaption>{t}<small>Free</small></figcaption></figure>' for k, t in FREE_PC)
    paid = ''.join(f'<figure class="xpc">{pc_img(k, t)}<figcaption>{t}<small>US$2 · printable</small></figcaption></figure>' for k, t in PAID_PC)
    return f'''<div class="xpcs reveal">
  <div class="xpcs-head"><div><span class="xitem-tag">Free set · 4 postcards · PDF</span><h3>Four free postcards</h3><p>Fronts and printable backs with a stamp box and address lines. Print them on A6 card (148 × 105 mm) at home or at any print shop, and send a little of Sri Lanka’s wildlife to someone.</p></div>
  <a class="btn primary" href="{STORE}/free/postcards-free">Download the free set (PDF)</a></div>
  <div class="xpc-row">{free}</div>
  <div class="xpcs-head"><div><span class="xitem-tag">Collector cards · US$2 each</span><h3>More postcards to collect</h3><p>Each one is a full-resolution printable file, delivered instantly after payment.{"" if shop else " Buy them in the shop."}</p></div>
  {"" if shop else '<a class="btn" href="shop.html#postcards">Buy in the shop</a>'}</div>
  {"<div class=\"yw-grid\" data-yw-postcards>" + paid.replace("<figure class=\"xpc\">", "<figure class=\"xpc\">") + "</div>" if shop else f"<div class=\"xpc-row\">{paid}</div>"}
</div>'''


def magazine():
    return item(css_cover('toco-toucan', 'Issue 01 · 2027', 'WILD<br>LANKA', 'Stories · Photo tips · Species', kind='mag', pos='40% 50%'),
                'Wildlife Magazine · Issue 01', 'Wild Lanka Magazine',
                'A short digital magazine with new photographs, field stories, photography tips for beginners and a species to know in every issue. The first issue is being made now.',
                [('Get notified on WhatsApp', wa('Hello Yasiru, please tell me when Wild Lanka Magazine Issue 01 is ready.'), 'primary')], 'Coming soon')


def buying_guide():
    return f'''<section class="xbox" id="buying-guide"><div class="wrap">
  {head('BUYING GUIDE', 'Digital file or <em>fine art print?</em>', 'Every photograph in the shop comes in two forms. Choose what suits you.')}
  <div class="xcards">
    <div class="xcard glass reveal"><span class="xitem-tag">Digital photography</span><h3>Full-resolution digital file</h3><p>The clean original file, without the watermark, delivered by email and in My account as soon as your payment is confirmed. Print it at any size for your home, or use it as a wallpaper.</p><ul class="xticks"><li>Instant delivery after payment</li><li>Full resolution, no watermark</li><li>Personal licence included</li></ul></div>
    <div class="xcard glass reveal"><span class="xitem-tag">Fine art prints</span><h3>Unframed A4 print</h3><p>A4 (21 × 29.7 cm), in colour or black &amp; white, printed to order and sent unframed in a protective sleeve with tracking. Larger sizes (A3 and A2) are coming soon.</p><ul class="xticks"><li>Domex in Sri Lanka, DHL Express worldwide</li><li>Delivery charge shown at checkout</li><li>Damaged prints replaced free</li></ul></div>
  </div>
  <div class="xlic reveal">
    <h3>Personal use or commercial use?</h3>
    <div class="xlic-grid">
      <div><span class="xitem-tag">Personal licence · included</span><ul class="xticks"><li>Print and display at home or in your office</li><li>Wallpaper or screensaver on your own devices</li><li>Give a print as a personal gift</li><li>Not for resale, products, advertising or business promotion</li></ul></div>
      <div><span class="xitem-tag">Commercial licence · on request</span><ul class="xticks"><li>Business websites, brochures and social media</li><li>Magazines, newspapers and blog articles</li><li>Products and advertising, with exclusive use available</li><li>Reduced rates for conservation and education</li></ul></div>
    </div>
    <div class="xitem-btns"><a class="btn" href="licensing.html">Read the licence terms</a><a class="btn" href="shipping-returns.html">Shipping &amp; returns</a><a class="btn" href="refund-policy.html">Refund policy</a><a class="btn primary" href="contact.html#message">Ask about a commercial licence</a></div>
  </div>
</div></section>'''


# ---------------------------------------------------------------- shop.html: the four boxes
def shop_boxes():
    s = open('shop.html', encoding='utf-8').read()
    tabs = '''<nav class="xtabs" aria-label="Shop sections"><a href="#photos">Photos</a><a href="#books">Wildlife Photography Books</a><a href="#postcards">Wildlife Postcards</a><a href="#magazine">Wildlife Magazine</a></nav>'''
    pc_static = ''.join(f'<figure class="xpc">{pc_img(k, t)}<figcaption>{t}<small>US$2 · printable</small></figcaption></figure>' for k, t in PAID_PC)
    rest = f'''<!-- @shop-boxes -->
{buying_guide()}
<section class="xbox" id="books"><div class="wrap">
  {head('WILDLIFE PHOTOGRAPHY BOOKS', 'The book <em>series.</em>', 'Photo books you can read on any phone or computer. Volume 1 is free.')}
  {book_product()}{diary_product()}
  <h3 class="xsub">Next in the series</h3>
  <div class="xitems xitems-two">{books()}</div>
</div></section>
<section class="xbox" id="postcards"><div class="wrap">
  {head('WILDLIFE POSTCARD COLLECTION', 'Send the <em>wild.</em>', 'Postcards I designed from my own photographs. Four are free; the rest are US$2 each as printable files.')}
  {postcards(shop=True).replace('<div class="yw-grid" data-yw-postcards>' + pc_static + '</div>', '<div class="xpc-row" data-yw-postcards>' + pc_static + '</div>')}
</div></section>
<section class="xbox" id="magazine"><div class="wrap">
  {head('WILDLIFE MAGAZINE', 'Wild Lanka <em>Magazine.</em>', '')}
  <div class="xitems xitems-one">{magazine()}</div>
</div></section>
<!-- /@shop-boxes -->'''
    # The photos box keeps the live shop grid.
    s = re.sub(r'\n<!-- @shop-boxes -->.*?<!-- /@shop-boxes -->', '', s, flags=re.S)
    s = s.replace('<section class="section-pad">\n  <div class="wrap">\n    <div class="section-head reveal">\n      <div class="eyebrow">THE COLLECTION</div>',
                  f'<section class="section-pad xbox" id="photos">\n  <div class="wrap">\n    {tabs}\n    <div class="section-head reveal">\n      <div class="eyebrow">PHOTOS · FINE ART PRINTS</div>', 1)
    s = re.sub(r'<nav class="xtabs".*?</nav>\n    <nav class="xtabs"', '<nav class="xtabs"', s, flags=re.S)
    s = s.replace('<div class="eyebrow">THE COLLECTION</div>', '<div class="eyebrow">PHOTOS · FINE ART PRINTS</div>')
    s = s.replace('When fine art prints launch, you will track them there too.', 'Track your A4 print orders there too.')
    s = s.replace('<p class="pban-label">Shop</p>', '<p class="pban-label">Fine Art Prints &amp; Shop</p>')
    # Insert the other boxes right after the photos section (before the footer).
    s = s.replace('\n<!-- ============ FOOTER', '\n' + rest + '\n\n<!-- ============ FOOTER', 1)
    s = s.replace('<title>Shop |', '<title>Fine Art Prints &amp; Shop |') if '<title>Shop |' in s else s
    open('shop.html', 'w', encoding='utf-8').write(s)


# ---------------------------------------------------------------- species.html
def species():
    groups = {}
    for k, sp in SPECIES.items():
        if k in NOT_IDENTIFIED: continue
        groups.setdefault('Astronomy' if k in ASTRONOMY else sp['group'], []).append(k)
    order = ['Birds', 'Birds of the world', 'Mammals', 'Reptiles', 'Astronomy']
    blurbs = {'Birds': 'Birds I have photographed in Sri Lanka, from garden visitors to forest eagles.',
              'Birds of the world': 'Birds from other parts of the world that I photographed in Sri Lanka.',
              'Mammals': 'Monkeys and squirrels that share our forests, villages and gardens.',
              'Reptiles': 'Lizards from Sri Lankan gardens and forests.',
              'Astronomy': 'Not species, but part of nature too: the Moon and the stars, photographed from Sri Lanka.'}
    titles = {'Astronomy': 'Night Sky &amp; Astronomy'}
    ids = {'Birds': 'birds', 'Birds of the world': 'world-birds', 'Mammals': 'mammals', 'Reptiles': 'reptiles', 'Astronomy': 'astronomy'}
    n_species = sum(len(v) for g, v in groups.items() if g != 'Astronomy')
    jump = ''.join(f'<a href="#{ids[g]}">{titles.get(g, g)} <span>{len(groups[g])}</span></a>' for g in order if g in groups)
    body = [f'<div class="wrap"><nav class="xtabs" aria-label="Groups">{jump}</nav></div>']
    for g in order:
        if g not in groups: continue
        cards = []
        for k in groups[g]:
            sp = SPECIES[k]
            photos = [x for x, p in PHOTOS.items() if p[1] == k]
            facts = ''.join(f'<li>{e(f)}</li>' for f in sp['facts'])
            st = STATUS.get(k)
            cls = {'Least Concern': 'lc', 'Near Threatened': 'nt', 'Vulnerable': 'vu', 'Endangered': 'en'}.get(st.split(' (')[0] if st else '', 'na')
            rows = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in [
                ('English name', e(sp['name'])),
                ('Scientific name', f'<i>{e(sp["sci"])}</i>' if sp['sci'] else ''),
                ('Sinhala name', f'<span lang="si">{sp["si"]}</span>' if sp['si'] else '<span class="xsp-na">Not listed yet</span>'),
                ('IUCN status', f'<span class="xst xst-{cls}">{e(st)}</span>' if st else ''),
            ] if b)
            cards.append(f'''<article class="xsp reveal" id="{k}">
  <div class="xsp-media protected">{img(photos[0], f"{sp['name']} photographed by Yasiru Gunasinghe", '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw')}</div>
  <div class="xsp-body">
    <h3>{e(sp['name'])}</h3>
    {f'<dl class="xsp-dl">{rows}</dl>' if g != 'Astronomy' else ''}
    <p>{e(sp['about'])}</p>
    <ul class="xsp-facts">{facts}</ul>
    <p class="xsp-photo">In my photo: <b>{e(PHOTOS[photos[0]][0])}</b>. {e(PHOTOS[photos[0]][2])}</p>
    {f'<p class="xsp-more">More photos: {", ".join(e(PHOTOS[x][0]) for x in photos[1:])}</p>' if photos[1:] else ''}
  </div>
</article>''')
        body.append(f'<section class="xbox" id="{ids[g]}"><div class="wrap">{head(g.upper(), titles.get(g, e(g)), blurbs[g])}<div class="xsp-grid">{"".join(cards)}</div></div></section>')
    body.append('<section class="xbox"><div class="wrap"><p class="xnote">Conservation status is the global IUCN Red List category, checked in December 2026. Sinhala names are added only where I am sure of them.</p><div class="xcta glass reveal"><h2>Want one of these on your wall?</h2><p>Every photograph here is in the shop as a full-resolution file or an A4 print.</p><a class="btn primary" href="shop.html">Visit the shop</a></div></div></section>')
    page('species.html', 'Species Library', 'The wild species in Yasiru Gunasinghe’s photographs, with English, Sinhala and scientific names, IUCN conservation status and facts.',
         banner('oriental-magpie-robin-perch', 'Species Library', 'Meet the <em>wild.</em>', f'{n_species} species from my photographs, with their English, Sinhala and scientific names, conservation status and a few things worth knowing.', '60% 45%'),
         '\n'.join(body), og='oriental-magpie-robin-perch')


# ---------------------------------------------------------------- publications.html
def publications():
    body = f'''<div class="wrap"><nav class="xtabs" aria-label="Publications"><a href="#books">Book series</a><a href="#calendars">Calendars</a><a href="#postcards">Postcards</a><a href="#magazine">Magazine</a></nav></div>
<section class="xbox" id="books"><div class="wrap">{head('WILDLIFE PHOTOGRAPHY BOOK SERIES', 'Books', 'A series of photo books about Sri Lanka’s wildlife. Volume 1 and the Wild Diary 2026 are out now and free.')}{book_product()}{diary_product()}<h3 class="xsub">Next in the series</h3><div class="xitems xitems-two">{books()}</div></div></section>
<section class="xbox" id="calendars"><div class="wrap">{head('CALENDARS', 'Calendars', 'A new wildlife calendar every year, free to print.')}{calendar_product()}</div></section>
<section class="xbox" id="postcards"><div class="wrap">{head('WILDLIFE POSTCARD COLLECTION', 'Postcards', 'Designed from my own photographs.')}{postcards()}</div></section>
<section class="xbox" id="magazine"><div class="wrap">{head('WILDLIFE MAGAZINE', 'Magazine', '')}<div class="xitems xitems-one">{magazine()}</div></div></section>'''
    page('publications.html', 'Publications: Books, Calendars & Postcards', 'Wildlife photo books, free calendars, postcards and the Wild Lanka magazine by Sri Lankan wildlife photographer Yasiru Gunasinghe.',
         banner('western-crowned-pigeon', 'Publications', 'Books, calendars <em>&amp; postcards.</em>', 'My photographs in pages you can keep: a free photo book, a free calendar, postcards to send and a magazine on the way.'),
         body, og='western-crowned-pigeon')


# ---------------------------------------------------------------- conservation.html
def conservation():
    cards = [
        ('Member of the Wildlife &amp; Nature Protection Society', 'I am a member of the Wildlife and Nature Protection Society of Sri Lanka (WNPS), membership number 14290. WNPS has worked to protect Sri Lanka’s wildlife and wild places since 1894.'),
        ('Animals come first', 'No baiting, no chasing and no disturbing nests. I keep my distance, use a long lens and leave when an animal shows it is stressed. A photograph is never worth an animal’s safety.'),
        ('Free learning for everyone', 'My photo book, calendars and four postcards are free, and the Species Library gives the names and facts of every animal I photograph, so more people learn to notice and care about the wildlife around them.'),
        ('Common birds matter too', 'Many of my photographs are of everyday birds: sparrows, bulbuls, mynas and magpie-robins. House sparrows have declined in many cities, and showing these birds reminds people to protect the life right outside their door.'),
    ]
    grid = ''.join(f'<div class="xcard glass reveal"><h3>{t}</h3><p>{p}</p></div>' for t, p in cards)
    helps = ['Plant native trees and flowering shrubs; they feed sunbirds, bulbuls and butterflies.', 'Put out a shallow bowl of clean water for birds in the dry months.', 'Never feed monkeys or wild animals by the roadside; it puts them in danger.', 'Keep your distance from nests and young animals, and keep the noise down in national parks.', 'Take your rubbish home, especially plastic, from forests, lakes and beaches.', 'Support and join groups that protect wildlife, such as WNPS.']
    body = f'''<section class="xbox"><div class="wrap">{head('CONSERVATION', 'Photography with <em>respect.</em>', 'I photograph wildlife to share it, and sharing it should help protect it. This is how I work, and how you can help.')}
<div class="xcards">{grid}</div></div></section>
<section class="xbox"><div class="wrap">{head('HOW YOU CAN HELP', 'Small things that <em>matter.</em>')}<ol class="xlist reveal">{''.join(f'<li>{h}</li>' for h in helps)}</ol></div></section>
<section class="xbox"><div class="wrap"><div class="xcta glass reveal"><h2>Working on a conservation project?</h2><p>I am happy to share photographs with conservation groups, schools and researchers. Tell me about your project.</p><a class="btn primary" href="contact.html">Get in touch</a></div></div></section>'''
    page('conservation.html', 'Conservation', 'How wildlife photographer Yasiru Gunasinghe works with respect for animals, his WNPS membership, free educational resources, and how you can help Sri Lanka’s wildlife.',
         banner('tufted-grey-langur', 'Conservation', 'Protect what <em>we love.</em>', 'Wildlife photography should leave nothing behind but footprints, and help more people care about the wild.', '50% 35%'),
         body, og='tufted-grey-langur')


# ---------------------------------------------------------------- awards.html
def awards():
    def sec(id_, eyebrow, title, intro, rows, empty=''):
        tl = ''.join(f'<li class="reveal"><span class="xtl-y">{y}</span><div><h3>{t}</h3><p>{p}</p></div></li>' for y, t, p in rows)
        inner = f'<ol class="xtl">{tl}</ol>' if rows else f'<div class="xempty reveal"><p>{empty}</p></div>'
        return f'<section class="xbox" id="{id_}"><div class="wrap">{head(eyebrow, title, intro)}{inner}</div></section>'
    jump = '<div class="wrap"><nav class="xtabs" aria-label="Sections"><a href="#photography-awards">Photography awards</a><a href="#publications">Publications</a><a href="#memberships">Memberships</a><a href="#exhibitions">Exhibitions</a><a href="#milestones">Milestones</a></nav></div>'
    body = jump + sec('photography-awards', 'PHOTOGRAPHY AWARDS', 'Photography <em>awards.</em>', 'Awards from photography competitions.', [],
                      'No competition awards yet. Results will be listed here, with the competition name and year, as they come.') + \
        sec('publications', 'PUBLICATIONS', 'Published <em>work.</em>', 'Books and printed work I have created and published.', [
            ('Dec 2026', 'Hooked on the Wild', 'Wildlife photography book, Volume 1. 48 pages, published free online. <a href="publications.html#books">See the book</a>'),
            ('Dec 2026', 'Wildlife &amp; Birds of the Year 2027', 'Printable wildlife calendar in International and Sri Lankan editions. <a href="publications.html#calendars">See the calendar</a>'),
            ('Dec 2026', 'Wildlife Postcard Collection', 'Eight postcards designed from my photographs; four free. <a href="publications.html#postcards">See the postcards</a>'),
        ]) + \
        sec('memberships', 'MEMBERSHIPS', 'Member<em>ships.</em>', '', [
            ('Member', 'Wildlife &amp; Nature Protection Society of Sri Lanka (WNPS)', 'Membership number 14290.'),
        ]) + \
        sec('exhibitions', 'EXHIBITIONS', 'Exhi<em>bitions.</em>', 'Exhibitions where my photographs have been shown.', [],
            'No exhibitions yet. If you are organising one, <a href="contact.html#message">I would love to hear from you</a>.') + \
        sec('milestones', 'PROFESSIONAL MILESTONES', 'Mile<em>stones.</em>', '', [
            ('2026', 'Online shop opened', 'Full-resolution digital files and A4 prints available to buyers worldwide.'),
            ('2026', 'Portfolio published worldwide', 'Photographs shared on Behance, Flickr, 500px, Instagram, Facebook, Threads, TikTok and YouTube.'),
        ]) + \
        '<section class="xbox"><div class="wrap"><div class="xcta glass reveal"><h2>Organising a competition or exhibition?</h2><p>I would love to take part. Send me the details.</p><a class="btn primary" href="contact.html#message">Contact me</a></div></div></section>'
    page('awards.html', 'Awards & Achievements', 'Photography awards, publications, memberships, exhibitions and milestones of Sri Lankan wildlife photographer Yasiru Gunasinghe.',
         banner('changeable-hawk-eagle-2024', 'Awards &amp; Achievements', 'Milestones <em>so far.</em>', 'A young photographer’s path, one photograph at a time. Only real results are listed here.'),
         body, og='changeable-hawk-eagle-2024')


if __name__ == '__main__':
    species(); publications(); conservation(); awards(); shop_boxes()
    print('pages written')
