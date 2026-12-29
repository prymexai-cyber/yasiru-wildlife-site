"""Adds the 'browse by subject' category cards and panels to portfolio.html (safe to run again).
The photos in each category are listed in tools/portfolio.json and filled in by tools/build.py."""
import json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SIZES = json.load(open('tools/photo-sizes.json'))
CATS = [
 ('birds', 'Wild Birds', 'Birds of Sri Lanka and beyond, from garden songbirds to forest eagles.', 'oriental-magpie-robin-perch',
  ['red-vented-bulbul-puffed-up', 'indian-peahen', 'toco-toucan', 'changeable-hawk-eagle', 'changeable-hawk-eagle-2024', 'red-vented-bulbul-curious', 'red-vented-bulbul-rain',
   'oriental-magpie-robin-wire', 'oriental-magpie-robin-perch', 'house-sparrow-male', 'house-sparrow-female', 'common-myna-rooftop', 'western-crowned-pigeon', 'storm-tree-parakeets',
   'red-wattled-lapwing', 'purple-rumped-sunbird-female', 'oriental-darters-pair', 'oriental-darter', 'muscovy-duck', 'white-pekin-duck', 'the-morning-catch']),
 ('mammals', 'Wild Mammals', 'Monkeys and squirrels that share our forests, villages and gardens.', 'tufted-grey-langur',
  ['toque-macaque-bad-hair-day', 'toque-macaque', 'tufted-grey-langur', 'palm-squirrel-wires']),
 ('reptiles', 'Reptiles & Amphibians', 'Lizards, snakes, frogs and more.', 'oriental-garden-lizard', ['oriental-garden-lizard']),
 ('insects', 'Butterflies & Insects', 'Butterflies, dragonflies and the small life of the forest.', None, []),
 ('behaviour', 'Wildlife Behaviour', 'Moments that show how animals live: feeding, resting and keeping warm.', 'the-morning-catch',
  ['the-morning-catch', 'red-vented-bulbul-puffed-up', 'oriental-darters-pair', 'red-vented-bulbul-rain']),
 ('landscapes', 'Nature & Landscapes', 'Storms, drowned forests, lakes and mountains.', 'dimbulagala-mountain-view',
  ['dimbulagala-mountain-view', 'drowned-trees-storm', 'lone-fisherman', 'storm-tree-parakeets']),
 ('night-sky', 'Night Sky & Astrophotography', 'The Moon and the stars, photographed from Sri Lanka.', 'orion-night-sky',
  ['full-moon-lunar-portrait', 'orion-night-sky']),
 ('culture', 'Cultural Photography', 'Festivals and traditions of Sri Lanka.', 'kataragama-wasana-matugama-1',
  ['kataragama-wasana-matugama-3', 'kataragama-wasana-matugama-1', 'kataragama-wasana-matugama-2']),
]

def cover(slug, alt):
    if not slug:
        return '<span class="pf-card-img pf-card-empty" aria-hidden="true"><span>Coming soon</span></span>'
    sz = SIZES[slug]; ws = sz['widths']
    mid = 960 if 960 in ws else max(ws)
    ss = ', '.join(f'assets/photos/{slug}-{w}.webp {w}w' for w in ws)
    return (f'<span class="pf-card-img"><img src="assets/photos/{slug}-{mid}.webp" srcset="{ss}" sizes="(max-width: 700px) 100vw, 25vw" '
            f'alt="{alt}" width="{sz["w"]}" height="{sz["h"]}" loading="lazy" decoding="async"></span>')

cfg = json.load(open('tools/portfolio.json'))
for key, t, d, c, slugs in CATS: cfg[key] = slugs
cfg['_note'] = 'Photo slugs shown on portfolio.html, in order. The photo must also be in the About-page gallery. top/2026/2027 are collections; the rest are subject categories.'
json.dump(cfg, open('tools/portfolio.json', 'w'), ensure_ascii=False, indent=1)

s = open('portfolio.html', encoding='utf-8').read()
s = re.sub(r'\n<!-- @pf-cats-cards -->.*?<!-- /@pf-cats-cards -->', '', s, flags=re.S)
s = re.sub(r'\n<!-- @pf-cats-panels -->.*?<!-- /@pf-cats-panels -->', '', s, flags=re.S)
cards = ''.join(f'''
      <a class="pf-card" href="#{k}" data-pf="{k}" aria-controls="pf-{k}">
        {cover(c, t + " collection cover")}
        <span class="pf-card-t">{t.replace("&", "&amp;")}</span><span class="pf-n">{len(sl)} photographs</span>
      </a>''' for k, t, d, c, sl in CATS)
block_cards = f'''
<!-- @pf-cats-cards -->
    <div class="pf-sub-head"><h2>Browse by subject</h2></div>
    <div class="pf-cards pf-cards-cats">{cards}
    </div>
<!-- /@pf-cats-cards -->'''
panels = ''.join(f'''
    <div class="pf-panel" id="pf-{k}" hidden>
      <a class="pf-back" href="#collections" data-pf-back>&larr; All collections</a>
      <div class="pf-head"><h2>{t.replace("&", "&amp;")}</h2><p>{d}</p></div>
<!-- @pf-{k} -->
<!-- /@pf-{k} -->
    </div>''' for k, t, d, c, sl in CATS)
block_panels = f'\n<!-- @pf-cats-panels -->{panels}\n<!-- /@pf-cats-panels -->'
# cards right after the collection cards; panels after the 2027 panel
i = s.index('<div class="pf-cards" id="collections">'); j = s.index('</div>', s.index('data-pf="2027"')) + len('</div>')
s = s[:j] + block_cards + s[j:]
k = s.index('<!-- /@pf-2027 -->'); k = s.index('</div>', k) + len('</div>')
s = s[:k] + block_panels + s[k:]
s = s.replace('<div class="pf-cards" id="collections">', '<div class="pf-sub-head"><h2>Collections</h2></div>\n    <div class="pf-cards" id="collections">', 1) if 'pf-sub-head"><h2>Collections' not in s else s
open('portfolio.html', 'w', encoding='utf-8').write(s)
print('ok')
