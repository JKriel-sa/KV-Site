#!/usr/bin/env python3
"""Generate the portfolio: /portfolio/ and the rooms behind two of its doors.

    python3 make-portfolio.py   # then ./build.sh

/portfolio/            the record shop: the rack, and three doors
/portfolio/pro/        behind the frosted glass: commercial work
/portfolio/personal/   behind the wooden door: framed photographs
The Extreme door opens on /adventure/, which make-adventure.py writes.

To add a photograph, save images/portfolio-<name>-sleeve.jpg (640 square),
-1200.jpg and -2000.jpg (longest side, EXIF stripped), run make-sleeves.py, and
add a line to PHOTOS.
Every photograph goes on the rack; a "personal" one is also framed.
"""

import json
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
INLINE_JS = "document.documentElement.classList.add('js');"

# name, genre, size of the 2000 file, label colour, alt text
PHOTOS = [
    ("boat", "extreme", (2000, 1333), "#F2B632", "A rider leans back on a wakeboard, holding a yellow tow rope across green water"),
    ("moon", "personal", (1333, 2000), "#E9E4D4", "A young man in a work jacket, turned away toward a full moon in a black sky"),
    ("sled", "extreme", (2000, 1125), "#EE3B24", "A barefoot rider shouting as he slides down a white slope on a red sled"),
    ("catch", "extreme", (2000, 2000), "#6FB1D6", "A marlin on the deck of a boat, bill toward the camera"),
    ("city", "extreme", (2000, 1500), "#2F6FE0", "Two paragliders strapped together high above a coastal city"),
    ("headlights", "personal", (1333, 2000), "#8FC7D8", "A man crouched in the headlights of a car at night, holding a pistol"),
    ("trail", "extreme", (2000, 1125), "#A9C23F", "Two hikers picking their way down a steep, overgrown hillside"),
    ("pit", "extreme", (2000, 1500), "#EE3B24", "A Formula 1 car in the pit lane with its crew kneeling at each wheel"),
    ("light", "personal", (2000, 1036), "#E8793A", "Friends in camp chairs watching the sun go down over desert hills"),
    ("joy", "extreme", (2000, 1500), "#7FD0C8", "A fisherman in a white shirt seen from behind, looking out to sea"),
    ("rhino", "extreme", (2000, 1333), "#C9B48A", "A rhino facing the camera in long dry grass"),
]

# The lobby directory on /portfolio/pro/.
PRO = [
    ("Headshots", "Consistent, current, and shot where your team actually is. One look across the whole company page."),
    ("Menus", "Your dishes, photographed for the printed menu, the website and the delivery apps."),
    ("Products", "Clean cutouts for the store, styled sets for the campaign, both from the same session."),
    ("Events", "Full coverage of the day, selected and graded in house so the gallery lands while it still matters."),
]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Kriel Ventures, Austin</title>
<meta name="description" content="{meta}">
<meta name="theme-color" content="{color}">
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{up}favicon.jpg" type="image/jpeg" sizes="512x512">

<meta property="og:type" content="website">
<meta property="og:title" content="{title} | Kriel Ventures">
<meta property="og:description" content="{meta}">
<meta property="og:image" content="https://krielventures.com/images/{og}">
<meta name="twitter:card" content="summary_large_image">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}family=Covered+By+Your+Grace&amp;family=Space+Grotesk:wght@500;700&amp;display=swap" rel="stylesheet">
<link rel="preload" href="{up}fonts/stadium.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}portfolio.css">

<!-- Byte-identical to the script the CSP in netlify.toml pins by hash. -->
<script>{inline_js}</script>
</head>
<body{body}>

<a class="skip-link" href="#{skip}">{skip_label}</a>

<header class="top">
  <a class="top__mark" href="{up}">Kriel Ventures</a>
</header>

<button id="menu-toggle" class="menu-btn" aria-expanded="false" aria-controls="site-menu">
  <span class="menu-btn__label" data-open="Menu" data-close="Close">Menu</span>
</button>
<nav id="site-menu" class="menu" aria-label="Main" hidden>
  <ul>
    <li><a href="{up}">Home</a></li>
    <li><a href="{up}photography/">Photography</a></li>
    <li><a href="{up}videography/">Videography</a></li>
    <li><a href="{up}web-design/">Web design</a></li>
    <li><a href="{up}audio/">Audio</a></li>
    <li><a href="{up}portfolio/"{current}>Portfolio</a></li>
    <li><a href="{up}#contact">Contact</a></li>
  </ul>
</nav>
"""

FOOT = """
<footer class="counter">
  <div class="counter__in">
    <div>
      <h2 class="h2">Want one with your name on it?</h2>
      <p class="counter__p">Tell us what you're making. You can price it yourself in about three minutes, or write and Josh will write back.</p>
      <p class="counter__go">
        <a class="btn" href="{up}#contact">Get an estimate</a>
        <a class="counter__mail" href="mailto:josh@kriel.us">josh@kriel.us</a>
      </p>
    </div>
    <div class="counter__end">
      <p>&copy; <span id="year">2026</span> Kriel Ventures</p>
      <p><span id="clock" hidden></span> Austin, Texas</p>
      <p><a href="https://www.instagram.com/jkriel_/" target="_blank" rel="noopener noreferrer">Instagram</a>
      <a href="https://www.linkedin.com/in/josh-kriel-aaa353429/" target="_blank" rel="noopener noreferrer">LinkedIn</a></p>
    </div>
  </div>
</footer>
"""

VIEWER = """
<dialog class="deck" id="deck" aria-label="Photograph">
  <div class="deck__pull" id="pull">
{disc}    <img class="deck__img" id="deck-img" src="data:," alt="">
  </div>
  <div class="deck__bar">
    <button type="button" id="prev">Previous</button>
    <button type="button" id="next">Next</button>
    <button type="button" id="shut">Put it back</button>
  </div>
</dialog>
"""
DISC = '    <div class="deck__disc" aria-hidden="true"><div class="vinyl"></div></div>\n'


def scripts(up, *names):
    return "\n" + "".join('<script src="%s%s"></script>\n' % (up, n) for n in names) + "</body>\n</html>\n"


def head(depth, title, meta, og, body="", color="#0E0907", fonts="", skip="doors", skip_label="Skip to the doors"):
    return HEAD.format(up="../" * depth, title=title, meta=meta, og=og, color=color, fonts=fonts,
                       body=' class="%s"' % body if body else "", inline_js=INLINE_JS,
                       skip=skip, skip_label=skip_label,
                       current=' aria-current="page"' if depth == 1 else "")


def shop():
    up = "../"
    rack = [{"art": up + "images/portfolio-%s-lp.jpg" % n,
             "small": up + "images/portfolio-%s-1200.jpg" % n,
             "full": up + "images/portfolio-%s-2000.jpg" % n,
             "w": w, "h": h, "label": c, "alt": alt}
            for n, _g, (w, h), c, alt in PHOTOS]
    doors = [("pro/", "commercial", "Commercial: a frosted glass office door"),
             (up + "adventure/", "extreme", "Extreme: a submarine air-lock door with the word sprayed across it"),
             ("personal/", "personal", "Personal: a wooden front door with a brass name plate")]
    door_html = "\n".join(
        '  <a href="%s"><img src="%simages/door-%s-1200.jpg" width="1200" height="1992" alt="%s" loading="lazy" decoding="async"></a>'
        % (href, up, name, alt) for href, name, alt in doors)
    return (head(1, "Portfolio", "Photographs by Josh Kriel of Kriel Ventures, racked like records. Spin the rack and pull one out.",
                 "portfolio-light-2000.jpg") + """
<main>

<section class="shop" id="shop">
  <picture>
    <source media="(max-width: 700px)" srcset="../images/portfolio-shop-1000.jpg">
    <img class="shop__wall" src="../images/portfolio-shop-2400.jpg" alt="" width="2400" height="1500" fetchpriority="high">
  </picture>

  <h1 class="sign">What we make</h1>

  <!-- portfolio.js builds the rack here. Mouse and touch only: the pages
       behind the doors are the keyboard and screen reader route. -->
  <div class="stage" id="stage" aria-hidden="true"></div>

  <a class="hook hook--camera" href="../photography/">
    <img src="../images/portfolio-camera.webp" width="760" height="1240" alt="" draggable="false">
    <span class="tag">Photography</span>
  </a>
  <a class="hook hook--phones" href="../audio/">
    <img src="../images/portfolio-headphones.webp" width="760" height="1240" alt="" draggable="false">
    <span class="tag">Audio</span>
  </a>

  <div class="shop__foot">
    <nav class="genres" aria-label="Kinds of work">
      <a class="tag" href="pro/">Pro</a>
      <a class="tag" href="../adventure/">Extreme</a>
      <a class="tag" href="personal/">Personal</a>
    </nav>
    <button class="shop__stop" id="stop" type="button" hidden>Stop the rack</button>
  </div>
</section>

<nav class="doors" id="doors" aria-label="Doors to each kind of work" tabindex="-1">
""" + door_html + """
</nav>

</main>
""" + FOOT.format(up=up) + VIEWER.format(disc=DISC)
        + '\n<script type="application/json" id="rack-photos">\n%s\n</script>\n' % json.dumps(rack, indent=1)
        + scripts(up, "main.js", "viewer.js", "portfolio.js"))


def pro():
    up = "../../"
    rows = "\n".join('    <li><h2>%s</h2><p>%s</p></li>' % r for r in PRO)
    return (head(2, "Commercial", "Commercial photography from Kriel Ventures in Austin: headshots, menus, products and events.",
                 "door-commercial-1200.jpg", "lobby", "#C3CED1", skip="board", skip_label="Skip to the services") + """
<main>
<section class="lobby__glass">
  <div>
    <h1>Commercial</h1>
    <div class="lobby__say">
      <p>Headshots, menus and everything else a business needs photographed, by the person who answers your email.</p>
      <a class="btn" href="../../photography/#costs">Price a shoot</a>
    </div>
  </div>
</section>

<section class="board" id="board" tabindex="-1">
  <ul>
""" + rows + """
  </ul>
  <p class="board__note">These walls are new. Client photographs will hang here as they're finished.</p>
</section>
</main>
""" + FOOT.format(up=up) + scripts(up, "main.js", "viewer.js"))


def personal():
    up = "../../"
    frames = "\n".join(
        '    <li><a class="hung" href="{u}-2000.jpg" data-small="{u}-1200.jpg" data-w="{w}" data-h="{h}">'
        '<img src="{u}-1200.jpg" width="{w}" height="{h}" alt="{alt}" decoding="async"></a></li>'.format(
            u=up + "images/portfolio-" + n, w=w, h=h, alt=alt)
        for n, g, (w, h), _c, alt in PHOTOS if g == "personal")
    return (head(2, "Personal", "What Josh Kriel photographs off the clock.",
                 "door-personal-1200.jpg", "home", "#7D8F7A", fonts="family=Cinzel:wght@700&amp;",
                 skip="frames", skip_label="Skip to the photographs") + """
<main class="home__wall">
  <h1 class="plate">Personal</h1>
  <p class="home__say">What Josh shoots off the clock. There's more on <a href="https://www.instagram.com/jkriel_/" target="_blank" rel="noopener noreferrer">Instagram</a>.</p>
  <ul class="frames" id="frames" tabindex="-1">
""" + frames + """
  </ul>
</main>
""" + FOOT.format(up=up) + VIEWER.format(disc="").replace("Put it back", "Hang it back up")
        + scripts(up, "main.js", "viewer.js"))


def write(path, html):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w") as fh:
        fh.write(html)
    print("wrote", path)


write("portfolio/index.html", shop())
write("portfolio/pro/index.html", pro())
write("portfolio/personal/index.html", personal())
