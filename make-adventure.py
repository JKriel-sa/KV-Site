#!/usr/bin/env python3
"""Generate the adventure pages: /adventure/ and its two sections.

    python3 make-adventure.py   # then ./build.sh

/adventure/                       a slideshow, then the door: pick a pace
/adventure/connect-to-the-land/   hiking stories, treks, long projects
/adventure/live-wild/             mountain biking, climbing, cliff jumping, døds

Same rules as make-pages.py: the estimator UI is built by pg.js into #pg-app,
but the Netlify form it submits must be in the static HTML, or Netlify never
registers it. The inline script must stay byte-identical to the one the CSP in
netlify.toml pins by hash.

Every price in EXAMPLES came out of the live configs (pg-land.js, pg-wild.js);
see proposal-generators/ADVENTURE.md for the inputs behind each one.
"""

import math
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
INLINE_JS = "document.documentElement.classList.add('js');"

NETLIFY_FIELDS = [
    "service", "client_name", "client_email", "client_phone", "client_company",
    "project_name", "target_date", "template", "estimate_low", "estimate_high",
    "confidence",
]

FONTS = {
    "land": "family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Rubik+Distressed&family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@600",
    "wild": "family=Rubik+Distressed&family=Fraunces:opsz,wght@9..144,400&family=Barlow:wght@500;600;700&family=Barlow+Condensed:ital,wght@0,600;0,800;1,800",
    "door": "family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Rubik+Distressed&family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@600;800",
}

# --- Drawn elements ----------------------------------------------------------

def topo(seed=1, rings=9, w=1200, h=800):
    """Contour lines: concentric, wobbly rings around two summits. Drawn
    rather than imported, so they cost a few kilobytes and scale cleanly."""
    paths = []
    for cx, cy, base, phase in ((w * 0.72, h * 0.38, 46, 0.0), (w * 0.22, h * 0.78, 30, 1.7)):
        for r in range(1, rings + 1):
            pts = []
            for i in range(73):
                a = i / 72 * 2 * math.pi
                wob = (1 + 0.16 * math.sin(3 * a + phase + r * 0.35)
                         + 0.09 * math.sin(5 * a - phase * 2 + r * 0.2)
                         + 0.05 * math.sin(9 * a + seed))
                rad = base * r * wob
                pts.append((cx + rad * 1.35 * math.cos(a), cy + rad * math.sin(a)))
            d = "M" + " L".join("%.0f %.0f" % p for p in pts) + " Z"
            paths.append('<path d="%s"/>' % d)
    return ('<svg class="topo" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid slice" '
            'aria-hidden="true" focusable="false">%s</svg>' % (w, h, "".join(paths)))


def profile():
    """An elevation profile: the line a trail makes on a GPS. Used as the rule
    between sections on Connect to the Land."""
    pts = []
    for i in range(121):
        x = i * 10
        # a long climb to a summit, a false top, then the descent, with
        # the small ups and downs of real ground on top
        y = (66 - 44 * math.sin(i / 120 * math.pi) ** 1.6
                - 10 * math.sin(i / 11.0) * math.sin(i / 29.0)
                - 4 * math.sin(i / 2.3 + 1) - 2.5 * math.sin(i / 1.1))
        pts.append("%d %.1f" % (x, y))
    d = "M" + " L".join(pts)
    return ('<svg class="profile" viewBox="0 0 1200 80" preserveAspectRatio="none" '
            'aria-hidden="true" focusable="false"><path d="%s"/></svg>' % d)


# --- Content -----------------------------------------------------------------

LAND = {
    "slug": "connect-to-the-land",
    "theme": "land",
    "title": "Connect to the Land",
    "config": "pg-land.js",
    "meta": "Adventure photography and film from Kriel Ventures. Hiking stories, multi-day treks and long projects, shot in the field and brought home as images, film and words.",
    "eyebrow": "Hiking&nbsp;stories&nbsp;· Long&nbsp;projects&nbsp;· Landscape",
    "pitch": "We walk in with you, carry the kit, and come home with the pictures, the film and the story of the trip. For a weekend on the trail or a season spent going back to the same ridge.",
    "cta": "Price a trip",
    "what_title": "What we bring home.",
    "what": [
        ("Trail stories", "A day or a weekend on foot, told as a photo essay you will still look at in ten years. Written up, if you want the words too."),
        ("Multi-day treks and thru-hikes", "We carry stills and motion for a week or more, sleep where you sleep, and edit a short film from the whole route."),
        ("Long projects", "A season, a restoration, a year of going back. Several trips, one archive, and a film that shows the change."),
        ("Landscape and wildlife", "A library for a park, a lodge or an outdoor brand, shot at the right hour, in the right season, with the right lens."),
    ],
    "how_title": "How a trip works.",
    "how": [
        ("Route", "Where, when, and who is walking. The estimator asks this, so the first call is about the trip, not the paperwork."),
        ("Pack", "Permits, kit list, power, weather windows and a safety plan. Remote trips get a guide."),
        ("Walk", "We shoot the whole day, first light to stars, and stay out of the way of the reason you are there."),
        ("Bring it home", "Selects within a week, then the finished essay, film and words, ready for wherever they are going."),
    ],
    "examples_lede": "Three trips we have priced through the estimator below, so you have something to measure your own against.",
    "examples": [
        ("A day on the trail", "$2,953", "Day access",
         ["One field day, close to home", "20 finished images, sequenced as an essay",
          "Yours to keep and post, for good"]),
        ("A two-week thru-hike", "$43,009", "Backcountry",
         ["14 days, a long drive or a flight away", "50 images, a short film, three cutdowns",
          "Aerials and night sky, for a magazine and festivals"]),
        ("A season-long project", "$94,813", "Backcountry, six trips",
         ["30 field days across six trips", "120 images, a documentary, three cutdowns",
          "Aerials, night sky, permits handled"]),
    ],
    "est_title": "Price a trip.",
    "est_lede": "Answer a few questions about the route, how long you are out, and what you want back, and you'll get a costed estimate in about three minutes.",
    "other": ("live-wild", "Live Wild", "Faster? Mountain biking, climbing, cliff jumping and døds live on the other side."),
}

WILD = {
    "slug": "live-wild",
    "theme": "wild",
    "title": "Live Wild",
    "config": "pg-wild.js",
    "meta": "Action photography and film from Kriel Ventures. Mountain biking, climbing, cliff jumping and døds, shot with the right cameras and a real safety plan.",
    "eyebrow": "Mountain&nbsp;biking&nbsp;· Climbing&nbsp;· Cliff&nbsp;jumping&nbsp;&amp;&nbsp;døds",
    "pitch": "The send, from every angle that matters. Slow motion on the drop, FPV on the line, the stills your sponsor actually wants, and somebody on safety the whole time.",
    "cta": "Price a send",
    "what_title": "What we shoot.",
    "what": [
        ("Mountain biking", "Trail edits, gap jumps and race days. Follow-cam, FPV and the photo that catches the bike fully sideways."),
        ("Climbing", "Rigged from above on a fixed line, so the camera sees the hold, the face and the drop under them at once."),
        ("Cliff jumping and døds", "The run-up, the hang time and the slap, at 240 frames a second, with water safety on every jump."),
        ("Sponsor and brand edits", "Athlete edits cut to the length each platform wants, with stills, verticals and the licence the brand needs."),
    ],
    "how_title": "How a send works.",
    "how": [
        ("Recce", "We look at the line before anyone drops in: the fall zone, the water depth, the light, plan B."),
        ("Rig", "Ropes, anchors, FPV, high-speed and POV, sized to the line rather than packed by habit."),
        ("Send", "As many goes as it takes and no more than is safe. If it is not on today, we come back."),
        ("Cut", "Selects the same night on rush jobs, then the edit with designed sound, verticals and stills."),
    ],
    "examples_lede": "Three shoots we have priced through the estimator below. Real crew, real kit, real numbers.",
    "examples": [
        ("A rider edit", "$5,050", "From the ground",
         ["One day on your local trail", "A 30-second hit, three verticals, 10 stills",
          "POV cams and a licensed track"]),
        ("A døds edit for a sponsor", "$19,304", "High consequence",
         ["Two days, a crew of four jumpers", "High-speed, underwater housings, second camera",
          "Water safety on every jump, one-week turnaround"]),
        ("A climbing campaign", "$37,871", "Rigged",
         ["Three days on a fixed line, two climbers", "FPV, high-speed and a second camera",
          "A 3–5 minute film, original music, paid ads"]),
    ],
    "est_title": "Price a send.",
    "est_lede": "Tell us the sport, the line and what you want back, and you'll get a costed estimate, with the safety crew already in it, in about three minutes.",
    "other": ("connect-to-the-land", "Connect to the Land", "Slower? Hiking stories, long treks and season-long projects are on the other side."),
}


# The slideshow at the top of /adventure/: name, alt text. The
# files are images/portfolio-<name>-1200.jpg and -2000.jpg.
SLIDES = [
    ("joy", "A fisherman in a white shirt seen from behind, looking out to sea"),
    ("catch", "A marlin on the deck of a boat, bill toward the camera"),
    ("boat", "A rider leans back on a wakeboard, holding a yellow tow rope"),
    ("city", "Two paragliders strapped together high above a coastal city"),
    ("rhino", "A rhino facing the camera in long dry grass"),
    ("sled", "A barefoot rider shouting as he slides down a white slope on a red sled"),
    ("trail", "Two hikers picking their way down a steep, overgrown hillside"),
]


def slides(up):
    """Only the first picture is in the markup; adventure.js fetches each of the
    others just before its turn."""
    out = []
    for i, (name, alt) in enumerate(SLIDES):
        files = "{u}-1200.jpg 1200w, {u}-2000.jpg 2000w".format(u=up + "images/portfolio-" + name)
        img = ('<img src="%simages/portfolio-%s-1200.jpg" srcset="%s" sizes="100vw" alt="%s" fetchpriority="high">'
               % (up, name, files, alt) if i == 0 else
               '<img data-srcset="%s" sizes="100vw" alt="%s">' % (files, alt))
        out.append('    <li class="adv-slide adv-slide--%s%s">%s</li>' % (name, " is-on" if i == 0 else "", img))
    return "\n".join(out)


# --- Shell -------------------------------------------------------------------

def head(title, meta, fonts, depth, theme):
    up = "../" * depth
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{meta}">
<meta name="theme-color" content="{theme_color}">
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{up}favicon.jpg" type="image/jpeg" sizes="512x512">

<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{meta}">
<meta property="og:image" content="{up}images/{og}-2000.jpg">
<meta name="twitter:card" content="summary_large_image">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}styles.css">
<link rel="stylesheet" href="{up}v2.css">
<link rel="stylesheet" href="{up}pg.css">
<link rel="stylesheet" href="{up}adventure.css">

<!-- Reveal animations only exist if JS does; without it everything is simply visible. -->
<script>{inline_js}</script>
</head>
<body class="adv adv--{theme}" data-theme="{theme}">

<a class="skip-link" href="#content">Skip to content</a>
""".format(title=title, meta=meta, fonts=FONTS[fonts], up=up, inline_js=INLINE_JS,
           theme=theme, og="wild-paraglide" if theme == "wild" else "land-rhino", theme_color="#0A0A0A" if theme == "wild" else "#1F211C")


def menu(depth, current):
    up = "../" * depth
    adv = "../" * (depth - 1) if depth > 1 else "./"
    items = [
        (adv, "Adventure", "door"),
        (adv + "connect-to-the-land/", "Connect to the Land", "land"),
        (adv + "live-wild/", "Live Wild", "wild"),
        (up, "Kriel Ventures", None),
        ("#contact", "Contact", None),
    ]
    lis = "\n".join(
        '      <li><a class="menu__%s" href="%s"%s>%s</a></li>' % (
            key if key in ("land", "wild") else "plain",
            "./" if key == current else href,
            ' aria-current="page"' if key == current else "", label)
        for href, label, key in items)
    return """
<button id="menu-toggle" class="menu-btn" aria-expanded="false" aria-controls="site-menu">
  <span class="menu-btn__label" data-open="Menu" data-close="Close">Menu</span>
</button>

<nav id="site-menu" class="menu" aria-label="Main" hidden>
  <div class="menu__inner">
    <p class="menu__eyebrow">Kriel Ventures — Adventure</p>
    <ul class="menu__list">
%s
    </ul>
    <div class="menu__foot">
      <a href="mailto:josh@kriel.us">josh@kriel.us</a>
    </div>
  </div>
</nav>
""" % lis


def contact(depth, cross):
    adv = "../" * (depth - 1) if depth > 1 else "./"
    cross_html = ""
    if cross:
        slug, name, line = cross
        cross_html = """
    <a class="adv-cross adv-cross--%s" href="%s%s/">
      <span class="adv-cross__line">%s</span>
      <span class="adv-cross__name">%s</span>
    </a>""" % ("wild" if slug == "live-wild" else "land", adv, slug, line, name)
    return """
<section class="kv-section adv-contact" id="contact">
  <div class="kv-wrap">%s
    <h2 class="kv-h2">Start with a number, or a conversation.</h2>
    <div class="kv-contact">
      <div class="kv-contact__col">
        <h3 class="kv-h3">Price it yourself</h3>
        <p class="kv-p">Both sides have an estimator. Answer a few questions and get a costed range in about three minutes, before you've talked to anyone.</p>
        <div class="kv-contact__list">
          <a href="%sconnect-to-the-land/#estimate">Connect to the Land</a>
          <a href="%slive-wild/#estimate">Live Wild</a>
        </div>
      </div>
      <div class="kv-contact__col">
        <h3 class="kv-h3">Or just write</h3>
        <p class="kv-p">Tell us where you're going. A person reads it, and a person replies.</p>
        <a class="kv-email" href="mailto:josh@kriel.us">josh@kriel.us</a>
        <div class="kv-social">
          <a href="https://www.instagram.com/jkriel_/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.linkedin.com/in/josh-kriel-aaa353429/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </div>
    <div class="kv-foot">
      <p>&copy; <span id="year">2026</span> Kriel Ventures</p>
      <p><a href="#top">Back to top</a></p>
    </div>
  </div>
</section>
""" % (cross_html, adv, adv)


# --- Section pages -----------------------------------------------------------

def section_page(c):
    depth = 2
    up = "../" * depth
    theme = c["theme"]

    if theme == "land":
        hero_art = """  <img class="adv-hero__img" src="{up}images/land-rhino-2000.jpg"
       srcset="{up}images/land-rhino-1200.jpg 1200w, {up}images/land-rhino-2000.jpg 2000w"
       sizes="100vw" alt="A white rhino walking towards the camera through long dry grass" fetchpriority="high" decoding="async">
  <div class="adv-hero__scrim" aria-hidden="true"></div>
  {topo}""".format(up=up, topo=topo())
        title_html = '<span class="rise"><span>Connect</span></span><span class="rise"><span><em>to the</em> Land</span></span>'
    else:
        hero_art = """  <img class="adv-hero__img adv-hero__img--wild" src="{up}images/wild-paraglide-2000.jpg"
       srcset="{up}images/wild-paraglide-1200.jpg 1200w, {up}images/wild-paraglide-2000.jpg 2000w"
       sizes="100vw" alt="Tandem paragliding high above a coastal city, in black and white" fetchpriority="high" decoding="async">
  <div class="adv-hero__scrim adv-hero__scrim--wild" aria-hidden="true"></div>
  <div class="adv-grain" aria-hidden="true"></div>""".format(up=up)
        title_html = ('<span class="rise"><span>Live</span></span>'
                      '<span class="rise"><span>Wild</span></span>')

    what = "\n".join(
        '      <div><h3 class="kv-h3">%s</h3><p>%s</p></div>' % (h, p) for h, p in c["what"])
    how = "\n".join(
        '      <li class="kv-step"><h3 class="kv-h3">%s</h3><p>%s</p></li>' % (h, p)
        for h, p in c["how"])
    prices = "\n".join(
        '      <li class="kv-price adv-price"><p class="adv-price__grade">%s</p>'
        '<p class="kv-price__name">%s</p><p class="kv-price__num">%s</p><ul>%s</ul></li>'
        % (grade, name, price, "".join("<li>%s</li>" % b for b in bullets))
        for name, price, grade, bullets in c["examples"])
    fields = "\n".join('      <input type="hidden" name="%s">' % f for f in NETLIFY_FIELDS)

    # Two identical halves on one track, moved by exactly one half, so the
    # loop joins with no jump.
    tape_set = "".join('<span>%s</span>' % w for w in ("Recce", "Rig", "Send", "Cut") * 4)
    rule = profile() if theme == "land" else (
        '<div class="adv-tape-wrap"><div class="adv-tape" aria-hidden="true">'
        '<div class="adv-tape__track"><div class="adv-tape__set">%s</div>'
        '<div class="adv-tape__set">%s</div></div></div></div>' % (tape_set, tape_set))

    safety = ""
    if theme == "wild":
        safety = """
<section class="kv-section adv-safety">
  <div class="kv-wrap adv-safety__grid">
    <h2 class="kv-h2">Nobody drops in without a plan.</h2>
    <div>
      <p class="kv-lede">Every high-consequence line gets a recce, a written safety plan and a person whose only job is safety: a water-safety swimmer on døds days, a rigger on any rope, a medic on the big trail days. It is in the estimate from the start, not added when something goes wrong.</p>
      <p class="kv-p adv-safety__small">If the line is not safe on the day, we shoot something else or come back. The day moves. The price does not.</p>
    </div>
  </div>
</section>
"""

    html = head("%s — Kriel Ventures Adventure" % c["title"], c["meta"], theme, depth, theme)
    html += menu(depth, theme)
    html += """
<header class="adv-hero adv-hero--{theme}" id="top">
{hero_art}
  <p class="opening__mark adv-mark"><a href="../">Kriel Ventures <span>Adventure</span></a></p>
  <div class="adv-hero__body">
    <p class="adv-eyebrow">{eyebrow}</p>
    <h1 class="adv-hero__title{clawed}">{title_html}</h1>
    <div class="adv-hero__foot">
      <p class="adv-hero__pitch">{pitch}</p>
      <div class="kv-actions">
        <a class="kv-btn kv-btn--primary" href="#costs">{cta}</a>
        <a class="kv-btn kv-btn--ghost" href="mailto:josh@kriel.us">Email Josh</a>
      </div>
    </div>
  </div>
</header>

<main id="content">

<section class="kv-section adv-what">
  <div class="kv-wrap">
    <h2 class="kv-h2">{what_title}</h2>
    <div class="kv-list">
{what}
    </div>
  </div>
</section>

{rule}

<section class="kv-section adv-how">
  <div class="kv-wrap">
    <h2 class="kv-h2">{how_title}</h2>
    <ol class="kv-steps">
{how}
    </ol>
  </div>
</section>
{safety}
<section class="kv-section kv-section--dark adv-costs" id="costs">
  <div class="kv-wrap">
    <div class="kv-head">
      <h2 class="kv-h2">What this usually costs.</h2>
      <p class="kv-lede">{examples_lede}</p>
    </div>
    <ul class="kv-prices">
{prices}
    </ul>
    <p class="kv-prices-foot">Each is the middle of three options and assumes a comfortable lead time. Your own answers below will move it.</p>
  </div>
</section>

<!-- ── Proposal generator ───────────────────────────────────────────────
     pg.js builds the estimator into #pg-app. The form below is deliberately
     in the static markup: Netlify registers forms by parsing deployed HTML,
     so one created by script would never receive a submission.
     ------------------------------------------------------------------- -->
<section class="kv-section kv-section--dark adv-estimate" id="estimate" data-key="{theme}" aria-labelledby="pg-title">
  <div class="kv-wrap">
    <div class="kv-head">
      <h2 class="kv-h2" id="pg-title">{est_title}</h2>
      <p class="kv-lede">{est_lede}</p>
    </div>

    <div class="pg__app" id="pg-app">
      <noscript>
        <p class="pg__noscript">The estimator needs JavaScript, which is off in
        this browser. Email <a href="mailto:josh@kriel.us">josh@kriel.us</a> with
        what you have in mind and you'll get the same answer from a person,
        usually within a day.</p>
      </noscript>
    </div>

    <form id="pg-form" name="proposal" method="POST" data-netlify="true"
          netlify-honeypot="bot-field" hidden>
      <input type="hidden" name="form-name" value="proposal">
      <p hidden><label>Leave this empty: <input name="bot-field"></label></p>
{fields}
      <textarea name="summary"></textarea>
      <textarea name="thankyou_email"></textarea>
    </form>
  </div>
</section>

</main>
""".format(theme=theme, hero_art=hero_art, eyebrow=c["eyebrow"], title_html=title_html, clawed=" adv-clawed" if theme == "wild" else "",
           pitch=c["pitch"], cta=c["cta"], what_title=c["what_title"], what=what,
           rule=rule, how_title=c["how_title"], how=how, safety=safety,
           examples_lede=c["examples_lede"], prices=prices, est_title=c["est_title"],
           est_lede=c["est_lede"], fields=fields)
    html += contact(depth, c["other"])
    html += """
<script src="{up}main.js"></script>
<script src="{up}pg-intake.js"></script>
<script src="{up}{config}"></script>
<script src="{up}pg.js"></script>
</body>
</html>
""".format(up=up, config=c["config"])
    return html


def door_page():
    depth = 1
    up = "../"
    html = head("Adventure — Kriel Ventures",
                "Adventure photography and film from Kriel Ventures. Two ways outside: slow, long stories on foot, or fast, high-consequence action.",
                "door", depth, "door")
    html += menu(depth, "door")
    html += """
<header class="adv-show" id="top">
  <ul class="adv-slides" id="slides">
{slides}
  </ul>
  <p class="opening__mark adv-mark"><a href="{up}">Kriel Ventures</a></p>
  <h1 class="adv-show__title">Adventure</h1>
  <div class="adv-show__bar" id="slide-bar" hidden>
    <button type="button" id="slide-prev">Previous</button>
    <button type="button" id="slide-stop">Pause</button>
    <button type="button" id="slide-next">Next</button>
  </div>
</header>

<section class="adv-door" aria-label="Pick a pace: Connect to the Land, or Live Wild">

  <a class="adv-door__half adv-door__half--land" href="connect-to-the-land/">
    <img src="{up}images/land-rhino-1200.jpg"
         srcset="{up}images/land-rhino-1200.jpg 1200w, {up}images/land-rhino-2000.jpg 2000w"
         sizes="(min-width: 900px) 50vw, 100vw" alt="" loading="lazy" decoding="async">
    {topo}
    <span class="adv-door__text">
      <span class="adv-eyebrow">Hiking&nbsp;stories&nbsp;· Long&nbsp;projects&nbsp;· Landscape</span>
      <span class="adv-door__title adv-door__title--land"><span>Connect</span> <span><em>to the</em> Land</span></span>
      <span class="adv-door__go">Slow down</span>
    </span>
  </a>

  <a class="adv-door__half adv-door__half--wild" href="live-wild/">
    <img src="{up}images/wild-paraglide-1200.jpg"
         srcset="{up}images/wild-paraglide-1200.jpg 1200w, {up}images/wild-paraglide-2000.jpg 2000w"
         sizes="(min-width: 900px) 50vw, 100vw" alt="" decoding="async">
    <span class="adv-grain" aria-hidden="true"></span>
    <span class="adv-door__text">
      <span class="adv-eyebrow">Mountain&nbsp;biking&nbsp;· Climbing&nbsp;· Cliff&nbsp;jumping&nbsp;&amp;&nbsp;døds</span>
      <span class="adv-door__title adv-door__title--wild adv-clawed"><span>Live</span> <span>Wild</span></span>
      <span class="adv-door__go">Send it</span>
    </span>
  </a>
</section>

<main id="content">
<section class="kv-section adv-intro">
  <div class="kv-wrap adv-intro__grid">
    <h2 class="kv-h2">Photo and film for people who go outside.</h2>
    <div>
      <p class="kv-lede">Same studio, two speeds. One side walks for a week to get the light right. The other hangs off a rope to get the shot of you hanging off a rope. Both come home with stills and film from the same day, and both have an estimator, so you can see the price before you call.</p>
      <div class="kv-actions">
        <a class="kv-btn kv-btn--primary" href="connect-to-the-land/#estimate">Price a trip</a>
        <a class="kv-btn kv-btn--ghost" href="live-wild/#estimate">Price a send</a>
      </div>
    </div>
  </div>
</section>

<section class="adv-cars" id="cars">
  <img src="{up}images/portfolio-pit-1200.jpg"
       srcset="{up}images/portfolio-pit-1200.jpg 1200w, {up}images/portfolio-pit-2000.jpg 2000w"
       sizes="(min-width: 900px) 62vw, 100vw" width="2000" height="1500" loading="lazy" decoding="async"
       alt="A Formula 1 car in the pit lane with its crew kneeling at each wheel">
  <div class="adv-cars__text">
    <h2 class="adv-cars__title">Cars</h2>
    <p class="kv-lede">Race weekends, track days, and the build you've had in the garage for three years.</p>
    <div class="kv-actions">
      <a class="kv-btn kv-btn--primary" href="{up}photography/#costs">Price a shoot</a>
      <a class="kv-btn kv-btn--ghost" href="mailto:josh@kriel.us">Email Josh</a>
    </div>
  </div>
</section>
</main>
""".format(up=up, topo=topo(), slides=slides(up))
    html += contact(depth, None)
    html += """
<script src="{up}main.js"></script>
<script src="{up}adventure.js"></script>
</body>
</html>
""".format(up=up)
    return html


def write(path, html):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as fh:
        fh.write(html)
    print("wrote", path)


write("adventure/index.html", door_page())
for c in (LAND, WILD):
    write("adventure/%s/index.html" % c["slug"], section_page(c))
