#!/usr/bin/env python3
"""Redraws the full-screen banner at the top of the hand-written pages from tools/stock.py.
Change a photo here, then run  python3 tools/banners.py && python3 tools/build.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stock import banner
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

PAGES = {  # page: (photo, focus point)
    'about.html': ('leopard-branch', '50% 45%'), 'what-we-do.html': ('jeep-grassland', '50% 55%'),
    'shop.html': ('leopard-drinking', '50% 50%'), 'contact.html': ('misty-hills', '50% 50%'),
    'checkout.html': ('mono-forest', '50% 50%'), 'account.html': ('mono-forest', '50% 50%'),
}
for f, (key, pos) in PAGES.items():
    s = open(f, encoding='utf-8').read()
    m = re.search(r'<section class="pban( pban-short)?">.*?</section>', s, re.S)
    sec = m.group(0)
    get = lambda c: (re.search(rf'<(?:p|h1) class="{c}">(.*?)</(?:p|h1)>', sec, re.S) or [None, ''])[1]
    b = banner(key, get('pban-label'), get('pban-title'), get('pban-sub'), pos)
    if m.group(1): b = b.replace('<section class="pban">', '<section class="pban pban-short">')
    open(f, 'w', encoding='utf-8').write(s[:m.start()] + b + s[m.end():])
print('banners redrawn')
