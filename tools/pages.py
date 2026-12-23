#!/usr/bin/env python3
"""Writes the information pages (FAQ, policies, licensing, expeditions). Edit the text here, then run
   python3 tools/pages.py && python3 tools/build.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stock import banner, img as stock_img, credit_text
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPDATED = '4 December 2026'
EMAIL = 'wild@yasirugunasinghe.space'
WA = 'https://wa.me/94740875089'


BANNER = {'faq.html': 'forest-path', 'shipping-returns.html': 'elephants-river', 'refund-policy.html': 'misty-forest',
          'licensing.html': 'kingfishers', 'privacy-policy.html': 'rock-fortress', 'terms.html': 'elephants-feeding',
          'expeditions.html': 'leopard-resting'}


def page(file, title, desc, eyebrow, h1, lede, body, data_page=''):
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} | Yasiru Gunasinghe Wildlife Photography</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title} | Yasiru Gunasinghe Wildlife Photography">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://yasirugunasinghe.space/assets/photos/changeable-hawk-eagle.jpg">
<link rel="canonical" href="https://yasirugunasinghe.space/{file}">
<!-- @head -->
<!-- /@head -->
</head>
<body{f' data-page="{data_page}"' if data_page else ''} data-whatsapp-number="94740875089">
<div class="bg-wash"></div>
<!-- @header -->
<header></header>
<div class="mobile-menu" id="mobileMenu"><div class="mm-foot"></div>
</div>
<!-- /@header -->

{banner(BANNER.get(file, 'forest-path'), eyebrow, h1, lede)}

<main class="info-page">
  <div class="wrap">
{body}
    <p class="updated">Last updated {UPDATED}</p>
  </div>
</main>

<!-- @footer -->
<footer class="ft"></footer>
<!-- /@footer -->
</body>
</html>
'''
    open(file, 'w', encoding='utf-8').write(html)


ACTIONS = f'''    <div class="info-actions"><a class="btn primary" href="{WA}?text=Hello%20Yasiru%2C%20I%20have%20a%20question." target="_blank" rel="noopener">Message on WhatsApp</a><a class="btn" href="mailto:{EMAIL}">Email {EMAIL}</a></div>'''

# ---------------------------------------------------------------- FAQ
page('faq.html', 'FAQ', 'Answers about buying wildlife photographs from Yasiru Gunasinghe: downloads, prices in USD and LKR, guest checkout, bank transfer, Payoneer, crypto and card payments, licensing and expeditions.',
 'Help', 'Frequently asked questions', 'Everything about buying a photograph, paying, downloading your file and joining an expedition. Still unsure? Message me and I will answer personally.', f'''
    <div class="faq">
    <h2>Buying a photograph</h2>
    <details open><summary>What exactly do I get when I buy?</summary><p>A clean, full-resolution digital file of the photograph, without the watermark you see on the website, plus a PDF with the photo and your personal licence. You download it from My account, and we also email it to you. Each photo card in the shop shows the file size in pixels and the price.</p></details>
    <details><summary>Do you sell printed photographs?</summary><p>Yes. Every photograph in the shop can be ordered as an unframed A4 print (21 × 29.7 cm) in colour or black &amp; white. Delivery is by Domex inside Sri Lanka and DHL Express worldwide; the charge is shown at checkout. For other sizes, <a href="{WA}" target="_blank" rel="noopener">message me</a>.</p></details>
    <details><summary>Why are prices in US dollars, with rupees shown too?</summary><p>The shop charges in US dollars so buyers anywhere pay the same price. The amount in Sri Lankan rupees (LKR) is a guide using today's exchange rate; your bank or provider may use a slightly different rate.</p></details>
    <details><summary>Do I need an account?</summary><p>No. Choose <strong>Guest checkout</strong> and enter only your name and email. Your receipt and download link go to that email. You can set a password later with the "Forgot your password?" link, and your guest orders stay in your account.</p></details>
    <details><summary>I forgot my password.</summary><p>On the <a href="account.html">My account</a> page choose Log in, then <strong>Forgot your password?</strong>. Enter your email and we will send a link that works once, for one hour.</p></details>

    <h2 id="how-to-pay">Paying</h2>
    <details open><summary>Which payment methods do you accept?</summary><p>Bank transfer (from Sri Lanka or any country), Payoneer, cryptocurrency and, where shown at checkout, cards through PayHere. We never ask for your card number, password or a one-time code (OTP) by email, phone or WhatsApp. If anyone does, it is not us.</p></details>
    <details id="pay-bank"><summary>How do I pay by bank transfer?</summary>
      <ol class="steps"><li>Add a photo to your cart and choose <strong>Bank transfer</strong> at checkout.</li><li>Place the order. Our bank account details appear on your order page and in the order email (they are not published on the website).</li><li>Transfer the exact amount and use your order number (for example #1450) as the reference. From abroad, use the SWIFT code with your bank, Wise or Remitly and choose "OUR" charges so the full amount arrives.</li><li>Upload a photo or PDF of the slip in My account. We confirm it, usually the same day, and your download unlocks.</li></ol></details>
    <details id="pay-payoneer"><summary>How do I pay with Payoneer?</summary>
      <ol class="steps"><li>Choose <strong>Payoneer</strong> at checkout and place the order.</li><li>Within a few hours we send a secure Payoneer payment request to your email. It also appears on your order page.</li><li>Open the request and pay with your Payoneer balance or a card on Payoneer's own page.</li><li>When the payment arrives we confirm it and your download unlocks in My account and by email.</li></ol></details>
    <details id="pay-crypto"><summary>How do I pay with crypto?</summary>
      <ol class="steps"><li>Choose <strong>Crypto</strong> at checkout and place the order.</li><li>Your order page shows our wallet address and a QR code for each network (for example USDT on BNB Smart Chain, BEP-20, or Bitcoin), with the exact amount to send.</li><li>Send the payment from your wallet or exchange <strong>on the same network that is shown</strong>. Coins sent on a different network cannot be recovered.</li><li>Copy the transaction ID (TxID / hash) from your wallet and paste it on your order page, then press "I have paid".</li><li>We check the transaction on the blockchain and unlock your download.</li></ol></details>
    <details id="pay-card"><summary>How do I pay by card?</summary><p>When card payment is shown at checkout, choose it and you are taken to PayHere's secure page to enter your card. Your card details go only to PayHere, a licensed Sri Lankan payment provider; we never see them. Your download unlocks automatically when the payment succeeds.</p></details>

    <h2>Downloads and licensing</h2>
    <details><summary>How many times can I download my file?</summary><p>Up to 10 times from My account. If you run out or lose the file, message us and we will help.</p></details>
    <details><summary>Can I use the photo for my business?</summary><p>The standard purchase is a personal licence: print and display it at home or in your office, or use it as a wallpaper. Commercial, editorial and advertising use need a separate licence. See <a href="licensing.html">Licensing</a>.</p></details>

    <h2>Expeditions</h2>
    <details><summary>Can I join you on a safari?</summary><p>Yes. I guide small private photography trips to Yala, Wilpattu and Minneriya. See <a href="expeditions.html">Expeditions</a> for seasons, what is included and how to book.</p></details>
    </div>
{ACTIONS}''')

# ---------------------------------------------------------------- Shipping
page('shipping-returns.html', 'Shipping & Returns', 'How digital photographs are delivered, and shipping, charges and times for unframed A4 prints from Yasiru Gunasinghe Wildlife Photography.',
 'Help', 'Shipping &amp; Returns', 'Digital photographs arrive by download and email. Unframed A4 prints are shipped by courier with tracking.', f'''
    <h2>Digital photographs</h2>
    <p>There is nothing to ship. As soon as your payment is confirmed, the full-resolution file appears in <a href="account.html">My account</a> and is emailed to you. Card and crypto payments unlock at once; bank transfers and Payoneer are usually confirmed the same day.</p>
    <h2>Unframed A4 prints</h2>
    <p>Prints are A4 (21 × 29.7 cm), in colour or black &amp; white, and sent without a frame in a protective sleeve with tracking. The delivery charge is added at checkout:</p>
    <table class="info-table"><thead><tr><th>Destination</th><th>Courier</th><th>Delivery charge</th><th>Time</th></tr></thead><tbody>
      <tr><td>Sri Lanka</td><td>Domex</td><td>Rs 500</td><td>About 3–5 working days to print and pack, then 1–3 days by courier</td></tr>
      <tr><td>Asia</td><td>DHL Express</td><td>Rs 1,000</td><td>About 3–5 working days to print and pack, then 3–7 days</td></tr>
      <tr><td>Europe and the rest of the world</td><td>DHL Express</td><td>Rs 1,500</td><td>About 3–5 working days to print and pack, then 4–10 days</td></tr>
    </tbody></table>
    <p class="small">Charges are set in Sri Lankan rupees and shown in US dollars at checkout at the day's exchange rate.</p>
    <p>Import duties or taxes in your country, if any, are paid by the buyer. If we cannot ship to your country, we will tell you before you pay.</p>
    <h2>Returns</h2>
    <p><strong>Digital files</strong> cannot be returned once downloaded, because a copy cannot be given back. If a file is faulty or is not the photo you ordered, see the <a href="refund-policy.html">Refund Policy</a>.</p>
    <p><strong>Prints</strong> that arrive damaged or with a printing fault will be reprinted and sent again free of charge. Send a photo of the print and the packaging within 7 days of delivery. Prints are made to order, so they cannot be returned for a change of mind.</p>
{ACTIONS}''')

# ---------------------------------------------------------------- Refund
page('refund-policy.html', 'Refund Policy', 'When and how refunds are given for photographs bought from Yasiru Gunasinghe Wildlife Photography.',
 'Help', 'Refund Policy', 'I want every buyer to be happy with their photograph. Here is when a refund is given and how it works.', f'''
    <h2>Digital photographs</h2>
    <p>Because a digital file cannot be returned, purchases are final once the file has been downloaded. You can ask for a full refund within <strong>14 days</strong> of payment if:</p>
    <ul><li>the file is faulty, damaged or will not open, and we cannot send a working copy;</li><li>you received a different photograph from the one you ordered and we cannot correct it;</li><li>you were charged twice for the same order;</li><li>you paid but have not downloaded the file and the photo has not been emailed to you yet.</li></ul>
    <h2>Unframed A4 prints</h2>
    <p>A damaged or faulty print is reprinted free of charge (see <a href="shipping-returns.html">Shipping &amp; Returns</a>). If a reprint is not possible, you get a full refund including delivery.</p>
    <h2>How to ask for a refund</h2>
    <ol class="steps"><li>Email <a href="mailto:{EMAIL}">{EMAIL}</a> or WhatsApp us with your order number and the reason.</li><li>We reply within 2 working days.</li><li>Approved refunds go back the way you paid: bank transfer to your account, Payoneer to your Payoneer account, card through PayHere, and crypto to a wallet address you give us (in the same coin, at the USD amount paid). Bank and international transfer charges may be deducted when they are outside our control.</li></ol>
    <p>Refunds are usually sent within 7 working days of approval; card refunds can take longer to appear, depending on your bank.</p>
{ACTIONS}''')

# ---------------------------------------------------------------- Licensing
page('licensing.html', 'Licensing', 'How you may use a photograph bought from Yasiru Gunasinghe Wildlife Photography, and how to licence a photo for commercial, editorial or advertising use.',
 'Licensing', 'How you can use your photograph', 'Every photograph stays the work and copyright of Yasiru Gunasinghe. When you buy one, you receive a licence to use it, as below.', f'''
    <h2>Personal licence (included with every purchase)</h2>
    <p>You may:</p>
    <ul><li>print the photograph, at any size, for your own home or office;</li><li>use it as a wallpaper or screensaver on your own devices;</li><li>give a print as a personal gift.</li></ul>
    <p>You may not:</p>
    <ul><li>sell, share or give away the digital file, or upload it for others to download;</li><li>use it in advertising, on products for sale, in marketing, or on a business website or social media page;</li><li>edit it and present it as your own work, or remove the photographer's name;</li><li>use it to train or feed artificial intelligence systems.</li></ul>
    <h2>Commercial, editorial and advertising licences</h2>
    <p>For magazines, books, tourism, websites, product packaging, advertising, NGOs and research, I offer licences priced by use, size, territory and time. Tell me which photograph you want and how you will use it, and I will send a quote.</p>
    <table class="info-table"><thead><tr><th>Use</th><th>Typical licence</th></tr></thead><tbody>
      <tr><td>Editorial (magazine, newspaper, blog article)</td><td>One article, credited, for an agreed period</td></tr>
      <tr><td>Commercial (website, brochure, social media of a business)</td><td>Agreed channels, territory and period</td></tr>
      <tr><td>Products and advertising</td><td>Quoted individually; exclusive use available</td></tr>
      <tr><td>Conservation and education</td><td>Reduced rates for registered non-profits and researchers</td></tr>
    </tbody></table>
    <p>Credit line: <em>© Yasiru Gunasinghe Wildlife Photography</em>.</p>
{ACTIONS}''')

# ---------------------------------------------------------------- Privacy
page('privacy-policy.html', 'Privacy Policy', 'What personal information yasirugunasinghe.space collects, why, who it is shared with, and your choices.',
 'Legal', 'Privacy Policy', 'This policy explains what information this website and its shop collect, why, and what you can do about it.', f'''
    <h2>Who we are</h2>
    <p>yasirugunasinghe.space is run by Yasiru Gunasinghe, a wildlife photographer in Sri Lanka. Contact: <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
    <h2>What we collect</h2>
    <ul><li><strong>When you buy or create an account:</strong> your name, email, and optionally your phone number; for prints, your delivery address. Passwords are stored only as a secure one-way hash.</li><li><strong>About your orders:</strong> what you bought, the amount, the payment method, and payment proof you upload (a bank slip or transaction ID).</li><li><strong>When you message us:</strong> what you send on WhatsApp or by email.</li></ul>
    <p>We never collect or store card numbers, card security codes or one-time passwords. Card payments are handled entirely by PayHere.</p>
    <h2>Why we use it</h2>
    <ul><li>to process your order, deliver your files and send receipts;</li><li>to help you with questions, refunds and password resets;</li><li>to keep the shop secure and prevent fraud;</li><li>to meet legal and tax duties.</li></ul>
    <h2>Who we share it with</h2>
    <p>Only the services that run the shop, for those purposes: our hosting and database providers (Render, Neon), email delivery (Google), payment providers you choose (your bank, Payoneer, PayHere, or a crypto payment service), and couriers for prints. We do not sell your information.</p>
    <h2>Cookies and storage in your browser</h2>
    <p>The site keeps your cart, your login session and the daily exchange rate in your browser's local storage, so they work across pages. The home page shows Google AdSense advertising; Google and its partners may use cookies to show ads based on your visits to this and other websites. You can turn off personalised advertising at <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ads Settings</a> or learn more at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">How Google uses cookies in advertising</a>.</p>
    <h2>How long we keep it</h2>
    <p>Order records are kept for as long as tax law requires (normally up to 7 years). Accounts you close and messages you send are deleted when they are no longer needed.</p>
    <h2>Your choices</h2>
    <p>You can ask to see, correct or delete your information, or close your account, by emailing <a href="mailto:{EMAIL}">{EMAIL}</a>. We reply within 30 days.</p>
{ACTIONS}''')

# ---------------------------------------------------------------- Terms
page('terms.html', 'Terms & Conditions', 'The terms for using yasirugunasinghe.space and buying photographs and expeditions from Yasiru Gunasinghe Wildlife Photography.',
 'Legal', 'Terms &amp; Conditions', 'By using this website or buying from it, you agree to these terms. Please read them with the Licensing, Refund and Privacy pages.', f'''
    <h2>The seller</h2>
    <p>The shop is run by Yasiru Gunasinghe, Sri Lanka (<a href="mailto:{EMAIL}">{EMAIL}</a>, WhatsApp +94 74 087 5089).</p>
    <h2>Photographs and copyright</h2>
    <p>All photographs on this website are © Yasiru Gunasinghe. They may not be copied, downloaded, screenshotted for reuse, or used without a licence. Buying a photograph gives you the licence described on the <a href="licensing.html">Licensing</a> page; copyright stays with the photographer.</p>
    <h2>Orders and prices</h2>
    <ul><li>Prices are in US dollars. Amounts in Sri Lankan rupees are a guide only.</li><li>An order is accepted when payment is confirmed. We may cancel and refund an order if a price was shown wrongly or a photo is no longer available.</li><li>Prints are unframed A4 (colour or black &amp; white), made to order. The delivery charge is shown at checkout before you pay.</li></ul>
    <h2>Payments</h2>
    <p>You can pay by bank transfer, Payoneer, cryptocurrency or, where offered, card through PayHere. You are responsible for any fees your bank or wallet charges, and for sending crypto on the network shown. We never ask for card numbers, passwords or one-time codes.</p>
    <h2>Accounts</h2>
    <p>Keep your password private. You can buy as a guest; guest orders are linked to your email address. We may close accounts used for fraud or abuse.</p>
    <h2>Expeditions</h2>
    <p>Trips are confirmed in writing (WhatsApp or email) with the price, dates and what is included. Park entry, jeep and lodging arrangements follow the rules of the Department of Wildlife Conservation. Wildlife sightings cannot be guaranteed. Deposit and cancellation terms are given with each quote.</p>
    <h2>Liability</h2>
    <p>We take care to keep the website and files working, but cannot be responsible for losses caused by internet outages, third-party services or misuse of a file. Nothing in these terms limits rights you have under consumer law.</p>
    <h2>Law</h2>
    <p>These terms are governed by the laws of Sri Lanka.</p>
{ACTIONS}''')

# ---------------------------------------------------------------- Expeditions
def trip(img, w, h, alt, name, where, season, see, msg):
    from urllib.parse import quote
    pic = stock_img(img, sizes='(max-width: 900px) 100vw, 33vw', widths=(640, 960), default=960) if not w else f'<img src="assets/photos/{img}-960.webp" alt="{alt}" width="{w}" height="{h}" loading="lazy">'
    return f'''      <article class="trip">{pic}
        <div class="trip-body"><h3>{name}</h3><p>{where}</p>
          <dl><dt>Best season</dt><dd>{season}</dd><dt>Highlights</dt><dd>{see}</dd><dt>Length</dt><dd>1–3 days</dd><dt>Price</dt><dd>On request</dd></dl>
          <a class="btn primary" href="{WA}?text={quote(msg)}" target="_blank" rel="noopener">Ask for dates &amp; price</a></div></article>'''

page('expeditions.html', 'Expeditions', 'Small private wildlife photography expeditions in Sri Lanka with Yasiru Gunasinghe: Yala leopards, Wilpattu villus and the Minneriya elephant gathering. Seasons, what is included and how to book.',
 'Expeditions', 'Photograph wild Sri Lanka with a local photographer', 'Small private trips, never more than four photographers to a jeep, planned around the best light and the seasons of each park. I know where the animals move and how to wait for them without disturbing them.', f'''
    <div class="trip-grid">
{trip('leopard-branch', 0, 0, '', 'Yala National Park', 'Southeast coast. Leopards, sloth bears, elephants, crocodiles and birds of the dry zone.', 'February – July', 'Leopard, sloth bear, elephant', 'Hello Yasiru, I would like to know the dates and price for a Yala photography expedition.')}
{trip('forest-path', 0, 0, '', 'Wilpattu National Park', "Sri Lanka's largest park, with natural lakes (villus), quiet forest roads and far fewer jeeps.", 'February – October', 'Leopard, sloth bear, painted stork', 'Hello Yasiru, I would like to know the dates and price for a Wilpattu photography expedition.')}
{trip('elephants-grassland', 0, 0, '', 'Minneriya &amp; Kaudulla', 'The Gathering: hundreds of wild elephants come to the shrinking tank in the dry season.', 'July – October', 'Elephant herds, wetland birds', 'Hello Yasiru, I would like to know the dates and price for a Minneriya elephant gathering expedition.')}
    </div>
    <div class="info-note"><strong>Prices and dates:</strong> every trip is planned for you, so prices depend on the park, the number of days and people, and where you stay. Send a message with your dates and group size and you will get a written quote within a day. Yala Block 1 usually closes for about two months each year in the dry season (around September–October); I will suggest the best alternative if your dates fall then.</div>
    <h2>What is included</h2>
    <ul><li>Planning around light, season and recent sightings</li><li>A private safari jeep with an experienced driver, and park entry arranged for you</li><li>Guidance on settings, fieldcraft and ethical distance throughout the trip</li><li>Pick-up from your hotel near the park; lodging can be arranged on request</li></ul>
    <h2>How to book</h2>
    <ol class="steps"><li>Message me on WhatsApp or email with the park, your dates and how many people.</li><li>I reply with a written plan and price.</li><li>You confirm and pay the deposit stated in the quote (bank transfer, Payoneer or crypto).</li><li>We meet at your hotel on the first morning, before sunrise.</li></ol>
    <p>Every trip follows the field code of the Wildlife &amp; Nature Protection Society: no baiting, no calling, no chasing and no off-road driving.</p>
{ACTIONS}''')
print('pages written')
