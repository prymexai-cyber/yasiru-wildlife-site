#!/usr/bin/env python3
"""Writes the blog: blog.html (all posts) and one page per post, plus the three newest posts on the home page.
To add a post: copy one entry in POSTS, change the words, then run
    python3 tools/blog.py && python3 tools/build.py
Banner photos come from tools/stock.py (Pexels). Newest post first."""
import html, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stock import banner, img, credit, credit_text
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

AUTHOR = 'Yasiru Gunasinghe'
WA = 'https://wa.me/94740875089'

POSTS = [
    dict(
        slug='blog-yala-leopards', cover='leopard-resting', date='December 2026', tag='Field guide',
        title='Leopards of Yala: when to go and how to wait',
        title_html='Leopards of <em>Yala.</em>',
        summary='Yala holds one of the densest leopard populations anywhere. Here is when to visit, how a safari day runs, and why patience gives better photographs than chasing.',
        body='''
<p>Yala National Park, on Sri Lanka's south-east coast, is the place most people picture when they think of a wild leopard. The Sri Lankan leopard (<em>Panthera pardus kotiya</em>) is a subspecies found only on this island, and with no tigers or lions to compete with, it is the top predator here. It hunts by day as well as night, which is why Yala gives photographers a real chance.</p>

<h2>When to go</h2>
<p>The drier months, roughly February to July, are usually the most rewarding. Water holes shrink, the bush thins out and animals come to fewer places to drink. Yala normally closes for several weeks around September and October, during the driest part of the year, so check the Department of Wildlife Conservation notices before you plan a trip in late summer.</p>
<p>Afternoons in the dry season can be harsh light, but they are also when leopards come down from rocks and trees to drink. Mornings bring the softest light and the most activity on the tracks.</p>

<h2>How a safari day runs</h2>
<ul>
<li>The gates open early, around 6 in the morning, and close in the evening. Most visitors choose a morning drive, an afternoon drive, or a full day with a break inside the park.</li>
<li>Jeeps must stay on the tracks and leave by closing time. A good driver who knows the park matters more than any lens.</li>
<li>Block 1 is the busiest area. Other blocks are quieter, with fewer jeeps and sometimes better behaviour from the animals.</li>
</ul>

<h2>Wait, do not chase</h2>
<p>The best leopard photographs I have seen were not made in a jam of twenty jeeps. They were made by someone who picked a likely spot, a water hole, a rock outcrop or a favourite tree, switched off the engine and waited. When a leopard walks into a scene on its own terms, it behaves naturally, and the photograph shows it.</p>
<blockquote>The animal should decide how close it comes. Our job is to be ready when it does.</blockquote>

<h2>Camera notes</h2>
<ul>
<li>A 100–400 mm or 150–600 mm lens covers most situations from the jeep. A beanbag on the door frame steadies it better than a tripod.</li>
<li>Use a shutter speed of at least 1/1000 s for a walking cat, faster if it runs. Let Auto ISO do the work.</li>
<li>Expose for the coat, not the bright sky behind it. Dial in some negative exposure compensation when a cat sits against pale rock.</li>
<li>Keep the engine off and voices low. A calm leopard gives you more time and better expressions.</li>
</ul>

<h2>Respect the rules</h2>
<p>Do not ask your driver to go off track, block an animal's path or race to a sighting. These habits stress the cats and they are against park rules. If you want to go with someone who works this way, <a href="expeditions.html">ask me about a private trip</a>.</p>
'''),
    dict(
        slug='blog-bundala-birding', cover='heron-portrait', date='December 2026', tag='Birds',
        title='Birding Bundala: a quiet guide to Sri Lanka\'s wetland park',
        title_html='Birding <em>Bundala.</em>',
        summary='Lagoons, salt pans and scrub full of herons, darters, storks and, in season, thousands of migrants. Where to look and how to photograph them.',
        body='''
<p>Bundala National Park sits on the southern coast, between Hambantota and Tissamaharama. It was the first wetland in Sri Lanka to be listed under the Ramsar Convention, and it is a place I keep coming back to. Several of the photographs in my <a href="shop.html">shop</a>, including the Oriental Darters and the Grey Heron, were made here.</p>

<h2>What you can see</h2>
<p>Resident water birds are here all year: Grey and Purple Herons, egrets, Painted Storks, Spot-billed Pelicans, Oriental Darters and cormorants. From about September to March the park fills with winter migrants: waders, terns and ducks from the north. Greater Flamingos visit some years, usually in the lagoons in the cooler months.</p>
<p>Away from the water, look for bee-eaters, kingfishers and the Indian peafowl that display on the open ground. Elephants, crocodiles and jackals live here too.</p>

<h2>When to be there</h2>
<p>Go early. The first two hours after sunrise give low, warm light across the lagoons and the birds are busy feeding. By late morning the heat shimmer over the water softens every distant photograph. The evening hour before the park closes is the second chance of the day.</p>

<h2>How to photograph wetland birds</h2>
<ul>
<li><strong>Get low.</strong> A lower angle puts the background further away and turns the water into a soft wash of colour.</li>
<li><strong>Watch the whites.</strong> Egrets, spoonbills and pelicans lose detail fast in bright light. Take exposure compensation down by a third to a full stop and check the highlights.</li>
<li><strong>Use the reflections.</strong> On still mornings a heron standing in shallow water gives you two birds for one.</li>
<li><strong>Wait for behaviour.</strong> A darter drying its wings or a heron striking at a fish says more than another bird standing still.</li>
</ul>

<h2>Practical notes</h2>
<p>Bundala is small and the jeep tracks are close to the water, so a 400–600 mm lens is enough. Bring water, a hat and a beanbag. The park is an easy drive from Tissamaharama, so you can combine it with a morning at Yala.</p>
'''),
    dict(
        slug='blog-minneriya-gathering', cover='elephants-grassland', date='December 2026', tag='Mammals',
        title='The Gathering: elephants at Minneriya in the dry season',
        title_html='The <em>Gathering.</em>',
        summary='Every dry season, Asian elephants come together on the grass of an ancient reservoir. Why it happens, when to go and how to watch without crowding them.',
        body='''
<p>In the dry months, the great reservoir (tank) at Minneriya, built many centuries ago, slowly shrinks. Fresh grass grows on the exposed bed, and elephants from the surrounding forests come to feed and drink. On a good evening you can see large herds spread across the plain, with calves, mothers and young bulls all in one view. It is often called The Gathering, and it is one of the great wildlife sights of Asia.</p>

<h2>When to go</h2>
<p>The peak is usually from about July to September, when the water is lowest, though it changes every year with the rain. Late afternoon is best: the herds come out of the forest as the heat drops, and the light turns gold behind them. If the elephants are not at Minneriya, ask about Kaudulla National Park or Hurulu Eco Park nearby; the herds move between them.</p>

<h2>Photographing a herd</h2>
<ul>
<li>Use a medium zoom, such as 70–200 mm or 100–400 mm, for groups and family moments, and a wide lens for the scale of the plain.</li>
<li>Look for stories: a calf under its mother, two young males testing each other, dust thrown over a back.</li>
<li>Keep the horizon straight and give the herd space in the frame. Landscape shots with small elephants can be more powerful than close-ups.</li>
<li>Stay for the last light. Backlit dust and silhouettes are what make Minneriya evenings special.</li>
</ul>

<h2>Give them space</h2>
<p>Too many jeeps can surround a herd and cut it off from water. Keep your distance, never get between a mother and a calf, and switch off the engine when you stop. Watch for warning signs: ears spread wide, a raised trunk, a sudden turn towards you. If an elephant is uneasy, back away slowly.</p>
<blockquote>A relaxed herd is the best photograph you can ask for.</blockquote>
<p>If you would like to see The Gathering with a local photographer, <a href="expeditions.html">plan a trip with me</a>.</p>
'''),
    dict(
        slug='blog-field-ethics', cover='bee-eater', date='December 2026', tag='Ethics',
        title='No baiting, no disturbance: how I work in the field',
        title_html='How I work <em>in the field.</em>',
        summary='The rules I follow as a member of the Wildlife & Nature Protection Society, and why an honest photograph matters more than a dramatic one.',
        body='''
<p>Every photograph on this website was made with natural light, at a respectful distance and without baiting. As a member of the Wildlife &amp; Nature Protection Society (WNPS), I try to follow its spirit in everything I do. These are the rules I work by.</p>

<h2>1. The animal comes first</h2>
<p>If an animal changes what it is doing because of me, I am too close. A bird that stops feeding, an elephant that turns towards the jeep or a leopard that leaves its kill are all signs to back away. No photograph is worth stress to the animal.</p>

<h2>2. No baiting and no calls near nests</h2>
<p>I never use live bait, food or recorded calls to bring an animal closer. Playing calls during the breeding season can pull birds away from their eggs and chicks. Baiting teaches predators to come to people, which often ends badly for them.</p>

<h2>3. Nests stay secret</h2>
<p>I do not share the location of nests, roosts or rare species online. A single shared location can bring crowds to a place that cannot take them.</p>

<h2>4. Follow the park rules</h2>
<p>Stay on the tracks, keep to the opening hours, keep noise down and take all rubbish home. Rangers and guides know the park; listen to them.</p>

<h2>5. Be honest about every photograph</h2>
<p>Some photographs show birds that live alongside people, such as the White Pekin Duck, or the Black Swan, which is not a wild Sri Lankan species. A captive or domestic animal should never be passed off as a wild one, and I do not add or remove animals in editing.</p>

<h2>6. Give something back</h2>
<p>Wildlife photography only exists because wild places still exist. Part of my work is documenting habitats and species for conservation groups and researchers. If your organisation needs photographs for conservation, <a href="contact.html">get in touch</a>.</p>
<blockquote>Nature doesn't pose. I wait for it.</blockquote>
'''),
    dict(
        slug='blog-bird-camera-settings', cover='kingfisher', date='December 2026', tag='Technique',
        title='Camera settings for birds in Sri Lanka\'s forest light',
        title_html='Settings for <em>forest birds.</em>',
        summary='Dark canopy, bright gaps and fast little birds. The settings I start with, and how I fix the light later in Lightroom.',
        body='''
<p>Sri Lanka's forests are hard places to photograph birds. The canopy is dark, the gaps between leaves are bright, and the birds you most want, a bulbul, a flycatcher or a kingfisher, rarely stay still for long. Here is where I start. Treat these as a starting point, not rules.</p>

<h2>Exposure</h2>
<ul>
<li><strong>Mode:</strong> manual exposure with Auto ISO. I choose the shutter speed and aperture, and the camera chooses the ISO.</li>
<li><strong>Shutter speed:</strong> 1/1000 s for small perched birds that keep moving, 1/2000 s or faster for birds in flight. For a still, large bird such as a heron, 1/500 s is often enough.</li>
<li><strong>Aperture:</strong> as wide as your lens allows, f/5.6 to f/6.3 on most zoom lenses. This lets in light and softens the background.</li>
<li><strong>ISO limit:</strong> set a maximum you are happy with. Modern cameras handle ISO 3200 to 6400 well, and noise is easier to fix than blur.</li>
<li><strong>Exposure compensation:</strong> around −0.3 to −1 for white birds, around +0.3 for a dark bird in shade.</li>
</ul>

<h2>Focus</h2>
<ul>
<li>Continuous autofocus (AI Servo on Canon) with animal or bird eye detection turned on.</li>
<li>A small zone or single point when the bird sits among branches, so the camera does not lock onto the leaves in front.</li>
<li>Back-button focus, so you can hold focus on a perched bird and recompose.</li>
<li>Burst mode, but in short bursts. Three or four frames at the peak of an action beat thirty frames of nothing.</li>
</ul>

<h2>In the field</h2>
<p>Find a spot with a clean background and wait for the bird to come to it, rather than following it through the branches. Light from behind you or from the side shows the colour of the feathers best. And always shoot in RAW: forest light is often green and flat, and RAW files give you room to fix it.</p>

<h2>In Lightroom</h2>
<ul>
<li>Set white balance first. Forest shade often needs a slightly warmer setting, around 5000–5600 K on a RAW file.</li>
<li>Use <em>Select Subject</em> to lift the bird a little: a touch more exposure, texture and clarity on the bird only.</li>
<li>Invert that mask to calm the background: lower the exposure slightly and reduce the clarity.</li>
<li>Use AI noise reduction before sharpening when you shot at a high ISO.</li>
</ul>
<p>Want to learn this in the field, side by side? <a href="expeditions.html">Ask me about a one-to-one photo walk</a>.</p>
'''),
]


def words(s):
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def shell(file, title, desc, og, main, data_page='blog'):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)} | Yasiru Gunasinghe Wildlife Photography</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{og}">
<meta property="og:type" content="{'article' if file != 'blog.html' else 'website'}">
<link rel="canonical" href="https://yasirugunasinghe.space/{file}">
<!-- @head -->
<!-- /@head -->
</head>
<body data-page="{data_page}" data-whatsapp-number="94740875089">
<div class="bg-wash"></div>
<!-- @header -->
<header></header>
<div class="mobile-menu" id="mobileMenu"><div class="mm-foot"></div>
</div>
<!-- /@header -->

{main}

<!-- @footer -->
<footer class="ft"></footer>
<!-- /@footer -->
</body>
</html>
'''


def card(p):
    return (f'<a class="post-card" href="{p["slug"]}.html"><span class="post-media">{img(p["cover"], sizes="(max-width: 900px) 100vw, 33vw", widths=(640, 960, 1280), default=960)}<small class="post-cr">{credit_text(p["cover"])}</small></span>'
            f'<div><small>{p["tag"]} · {max(2, round(words(p["body"]) / 220))} min read</small><h3>{html.escape(p["title"])}</h3><p>{html.escape(p["summary"])}</p><b>Read the story &rarr;</b></div></a>')


def og(key):
    from stock import url
    return url(key, 1280).replace('&fm=webp', '')


# --- one page per post
for i, p in enumerate(POSTS):
    mins = max(2, round(words(p['body']) / 220))
    others = [q for q in POSTS if q is not p][:3]
    main = f'''{banner(p["cover"], p["tag"], p["title_html"], p["summary"])}

<article class="article">
  <p class="article-meta">{p["date"]} · {mins} min read · By {AUTHOR}</p>
  <h2 style="margin-top:0">{html.escape(p["title"])}</h2>
{p["body"].strip()}
  <div class="article-foot"><a class="btn primary" href="shop.html">See the photographs</a><a class="btn" href="blog.html">All stories</a><a class="btn" href="{WA}?text={html.escape('Hello Yasiru, I read your story: ' + p['title'])}" target="_blank" rel="noopener">Ask me a question</a></div>
</article>

<section class="more-posts">
  <div class="wrap">
    <p class="v3-label" style="margin-bottom:24px">More stories</p>
    <div class="posts">{''.join(card(q) for q in others)}</div>
  </div>
</section>'''
    open(p['slug'] + '.html', 'w', encoding='utf-8').write(shell(p['slug'] + '.html', p['title'], p['summary'], og(p['cover']), main))

# --- the blog index
main = f'''{banner('peafowl', 'Journal', 'Stories from <em>the field.</em>', 'Field guides, techniques and honest notes from the forests, wetlands and national parks of Sri Lanka.', '50% 55%')}

<section class="section-pad">
  <div class="wrap">
    <div class="posts feat">{''.join(card(p) for p in POSTS)}</div>
  </div>
</section>'''
open('blog.html', 'w', encoding='utf-8').write(shell('blog.html', 'Blog: stories from the field', 'Wildlife photography stories, field guides and camera tips from Sri Lanka by Yasiru Gunasinghe.', og('peafowl'), main))

# --- three newest posts on the home page
s = open('index.html', encoding='utf-8').read()
block = f'''<!-- @blog-latest -->
<section class="home-sec">
  <div class="wrap">
    <div class="work-head">
      <div>
        <p class="home-kicker">Journal</p>
        <h2 class="home-title">Stories from the field</h2>
      </div>
      <a class="btn" href="blog.html">Read all stories</a>
    </div>
    <div class="posts">{''.join(card(p) for p in POSTS[:3])}</div>
  </div>
</section>
<!-- /@blog-latest -->'''
if '<!-- @blog-latest -->' in s:
    s = re.sub(r'<!-- @blog-latest -->.*?<!-- /@blog-latest -->', lambda m: block, s, flags=re.S)
    open('index.html', 'w', encoding='utf-8').write(s)
print('blog written:', ', '.join(p['slug'] for p in POSTS))
