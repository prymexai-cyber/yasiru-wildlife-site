"""Free stock photographs (Pexels licence) used for page banners, blog covers and the
Discover-more panels. They are served straight from the Pexels image CDN in WebP.
Yasiru's own photographs are used for everything that is sold in the shop.

To change a banner: find a photo on pexels.com, copy the number at the end of its address
(for example .../photo/leopard-on-a-tree-33130315/ -> 33130315) and put it here."""
import html

# key: (pexels id, photographer, alt text, width, height)
PHOTOS = {
    'leopard-branch':     (33130315, 'Rajee Kumar', 'A Sri Lankan leopard moving along a tree branch', 3600, 2400),
    'leopard-drinking':   (10607669, 'Janith Madhusanka', 'A Sri Lankan leopard drinking at a forest pool', 6000, 4000),
    'leopard-resting':    (37667900, 'Amit Rai', 'A leopard resting in green undergrowth', 4272, 2848),
    'elephants-feeding':  (31184355, 'Tamjeed A', 'Asian elephants feeding in the Sri Lankan jungle', 6000, 4000),
    'elephants-grassland':(41253359, 'ARTZ RooM', 'A herd of Asian elephants grazing on green grassland by the water', 7008, 4672),
    'elephants-river':    (322480, 'Atlantic Ambience', 'Elephants bathing in a river in Sri Lanka', 4256, 2832),
    'heron-walking':      (2570155, 'Dariusz Grosa', 'A Grey Heron walking slowly through a dark green wetland', 3000, 2000),
    'heron-portrait':     (624061, 'Frans van Heerden', 'Close portrait of a Grey Heron with its yellow eye and long bill', 4288, 2712),
    'rock-fortress':      (35606860, 'Marina Zvada', 'An ancient rock fortress rising above the forest at sunrise, Sri Lanka', 3931, 2948),
    'misty-hills':        (34218654, 'Malik Cil', 'Forested hills fading into mist', 4000, 2250),
    'misty-forest':       (8692685, 'Lena Goncharova', 'Mist drifting over a rainforest canopy', 5760, 3840),
    'forest-path':        (31001478, 'Thilina Alagiyawanna', 'A quiet path under tall trees in a Sri Lankan forest', 6000, 4000),
    'mono-forest':        (8294116, 'Amith Anuradha', 'Black and white mist over a mountain forest in Sri Lanka', 3888, 2592),
    'kingfishers':        (30174953, 'Quang Nguyen Vinh', 'Two kingfishers on a branch above dark water', 7008, 4672),
    'jeep-grassland':     (5780322, 'Naveen', 'A safari jeep on open grassland in a Sri Lankan national park', 5184, 3456),
    'jeep-ford':          (37526059, 'Orkhan Sweden', 'A safari jeep crossing a stream on a jungle track', 3982, 2644),
    'photographers':      (11845961, 'Alfred GF', 'Wildlife photographers with long lenses watching from a vehicle', 5153, 3435),
    'photographer-river': (31401383, 'Bao Minh', 'A photographer with a telephoto lens by a river', 5472, 3648),
    'photographer-hide':  (2313730, 'Lio Photography', 'A photographer with a camouflaged telephoto lens', 5760, 3840),
    'photographer-low':   (17590129, 'Ali Cobanoglu', 'A photographer lying low on the ground with a long lens', 7952, 5304),
    'peafowl':            (16721405, 'Rajukhan Pathan', 'Peafowl in a dry forest clearing', 3556, 2400),
}

WIDTHS = (640, 960, 1280, 1920, 2560)


def url(key, w):
    pid = PHOTOS[key][0]
    return f'https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w={w}&fm=webp'


def srcset(key, widths=WIDTHS):
    return ', '.join(f'{url(key, w)} {w}w' for w in widths)


def img(key, cls='', sizes='100vw', lazy=True, pos=None, widths=WIDTHS, default=1280):
    pid, by, alt, w, h = PHOTOS[key]
    a = html.escape
    return (f'<img{f" class=\"{cls}\"" if cls else ""} src="{a(url(key, default))}" srcset="{a(srcset(key, widths))}" sizes="{sizes}" '
            f'alt="{a(alt)}" width="{w}" height="{h}"'
            + (' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"')
            + (f' style="object-position:{pos};"' if pos else '') + '>')


def credit(key):
    pid, by, *_ = PHOTOS[key]
    return f'Photo: <a href="https://www.pexels.com/photo/{pid}/" target="_blank" rel="noopener">{html.escape(by)} / Pexels</a>'


def banner(key, label, title, sub='', pos=None):
    """Full-screen banner at the top of a page. title may contain <em>."""
    return f'''<section class="pban">
  {img(key, 'pban-img', lazy=False, pos=pos)}
  <div class="wrap pban-in">
    <p class="pban-label">{label}</p>
    <h1 class="pban-title">{title}</h1>
    {f'<p class="pban-sub">{sub}</p>' if sub else ''}
  </div>
  <span class="pban-credit">{credit(key)}</span>
  <span class="pban-down" aria-hidden="true"></span>
</section>'''
