# Adventure pricing

The two estimators under `/adventure/`: `pg-land.js` (Connect to the Land) and
`pg-wild.js` (Live Wild). Both run on the same engine as the four service
pages (`pg.js`), so the rush fee, the returning-client and non-profit
discounts, the Good / Standard / Premium tiers and the "preliminary" range all
behave exactly as they do there. Rates live in the `R = { … }` block at the
top of each file.

## Why the rates are what they are

A studio photography day here is $1,600 for 8 hours. A field day is priced
differently, because it is a different job:

- **One shooter covers stills and motion.** On a trail there is no second trip
  for the video. $1,400 a field day for the first three days, $1,050 after
  that, because a two-week trek has rest and walking days in it.
- **Access sets the risk and the kit.** Backcountry adds 20% to field days plus
  $120 a day for power, solar and a satellite messenger. Remote and expedition
  trips add 45% plus $240 a day (rescue cover), and always get a guide.
- **Live Wild starts higher and scales with consequence.** $1,500 for the first
  day, $1,300 after. A rigged line adds 15% and a rope-access rigger; a
  high-consequence line adds 30% and a safety person on every day. Those two
  are not optional and the estimator adds them itself.
- **Licensing uses the same points system as photography**, so a personal
  story costs nothing extra and a tourism campaign or paid ads moves the price
  the way it should.

Published adventure and commercial day rates mostly sit between $1,000 and
$3,000 for a working pro, before licensing. These sit at the lower end of that
on purpose, for a new studio. Check them against what you actually want to
earn before launch.

## Worked examples

Every figure below came out of the live estimator: each was entered through
the page in a browser and matches what is printed on it. Standard tier,
comfortable lead time, no discount.

### Connect to the Land

| Example | Inputs | Standard | Range |
|---|---|---|---|
| **A day on the trail** | 1 field day, day access, local; photo essay of 20 images; personal and social use, indefinitely | **$2,953** | $2,510 – $3,838 |
| **A two-week thru-hike** | 14 days, 1 trip, backcountry, a long drive or flight; essay of 50 images, short film, 3 cutdowns; aerials, night sky; editorial, social, web and festivals, 3 years, national | **$43,009** | $36,557 – $55,911 |
| **A season-long project** | 30 field days across 6 trips, backcountry, a few hours away; 120 images, documentary, 3 cutdowns; aerials, night sky, permits; web, social and festivals, 3 years, national | **$94,813** | $80,591 – $123,257 |

### Live Wild

| Example | Inputs | Standard | Range |
|---|---|---|---|
| **A rider edit** | MTB, own edit, from the ground, 1 day, 1 rider, local; POV cams; 30-second edit, 10 stills, 3 verticals, licensed track; own channels | **$5,050** | $4,293 – $6,565 |
| **A døds edit for a sponsor** | Cliff jumping, sponsor edit, high consequence, 2 days, a crew of 4, a few hours away; second camera, high-speed, water housings; 60–90 second edit, 30 stills, verticals, designed sound, licensed track, within a week; sponsor social and web, 1 year | **$19,304** | $16,408 – $25,095 |
| **A climbing campaign** | Climbing, brand campaign, rigged, 3 days, 2 climbers, a flight away; second camera, FPV, high-speed; 3–5 minute film, 60 stills, verticals, designed sound, original music; web, sponsor social and paid ads, 1 year | **$37,871** | $32,191 – $49,233 |

If you change a rate, re-run these through the page and update both this file
and the `examples` in `make-adventure.py`.
