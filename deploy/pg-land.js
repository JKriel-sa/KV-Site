/* ==========================================================================
   Proposal generator — Adventure: Connect to the Land
   Hiking stories, multi-day treks and long projects that run over months.
   Same engine and the same shape as pg-photography.js: rate constants first,
   one-click bands rather than typed numbers, and a tick-list for the extras
   with sensible assumed quantities stated on the estimate.

   Why these rates are higher than a studio day: a field day is a 12-hour day
   that starts in the dark, carries the kit on our back, and has to come home
   with both the stills and the footage because there is no going back for a
   pickup. See proposal-generators/ADVENTURE.md for the reasoning.
   ========================================================================== */
(function () {
  'use strict';

  var R = {
    FIELD_DAY: 1400,          /* one shooter, stills and motion, first 3 days */
    FIELD_DAY_LONG: 1050,     /* every field day after the third */
    TRIP_PLANNING: 450,       /* route, permits, kit list, recce, per trip */
    GEAR_BACKCOUNTRY: 120,    /* per field day: batteries, solar, sat messenger */
    GEAR_EXPEDITION: 240,     /* per field day: the above plus rescue cover */
    SECOND_SHOOTER_DAY: 650,
    GUIDE_DAY: 450,
    DRONE_DAY: 350,
    ASTRO_NIGHT: 300,
    LONG_LENS_TRIP: 380,      /* super-tele rental for wildlife */
    PERMITS_TRIP: 600,        /* filming permits and park liaison */
    IMAGE: 18,                /* landscape grade, per finished image */
    ESSAY_SEQUENCE: 450,      /* sequencing a photo essay so it reads as a story */
    SHORT_FILM: 3800,         /* 2–5 minutes */
    DOC_FILM: 14000,          /* 15–30 minutes */
    CUTDOWN: 450,
    WRITTEN_STORY: 1200,      /* ~1,500 words, interviewed and written by us */
    PRINT_SET: 900,           /* 10 archival prints, A3 */
    BOOK: 4200,               /* photobook design and a first proof */
    MILEAGE: 0.85, PER_DIEM: 90
  };

  var LONG = ['long_project', 'documentary'];
  function isLong(s) { return LONG.indexOf(s.project_type) !== -1; }

  window.PG_CONFIG = {
    service: 'Adventure — Connect to the Land',
    standardLeadDays: 35,
    taxRate: 0,

    /* A weather window or a season is not a preference: if the larches turn in
       the first week of October, that is when we shoot. */
    leadDate: function (s) {
      return s.window_start || s.target_completion_date;
    },

    sections: [
      window.PG_INTAKE,

      { title: 'The journey', short: 'Journey',
        note: 'Where we are going, for how long, and how hard it is to get there.',
        fields: [
          { id: 'project_type', label: 'What are we making?', type: 'select', req: 1,
            opts: [
              ['trail_story', 'A hiking or trail story'],
              ['multi_day', 'A multi-day trek or thru-hike'],
              ['long_project', 'A long project, over months or a season'],
              ['documentary', 'A documentary'],
              ['brand_editorial', 'An outdoor brand campaign or catalogue'],
              ['destination', 'A destination or tourism story'],
              ['landscape_library', 'A landscape and wildlife library'],
              ['other', 'Something else']
            ] },

          { id: 'field_days', label: 'How many days in the field, in total?', type: 'select',
            req: 1, half: 1, unsure: 1,
            opts: [['1', 'One day'],
                   ['3', 'A long weekend, about 3 days'],
                   ['7', 'About a week'],
                   ['14', 'Two weeks or so'],
                   ['30', 'A month or more, spread out']] },

          { id: 'trips', label: 'Across how many trips?', type: 'select', req: 1, half: 1,
            help: 'A season-long project is several trips back to the same place.',
            opts: [['1', 'One trip'],
                   ['3', 'Two or three'],
                   ['6', 'Four to six'],
                   ['12', 'Monthly, for a year']] },

          { id: 'access', label: 'How hard is it to get to?', type: 'select', req: 1,
            help: 'This is what sets how much kit we carry and who comes with us.',
            opts: [['trailhead', 'Day access — drive, walk in, sleep at home'],
                   ['backcountry', 'Backcountry — overnights, carry everything'],
                   ['expedition', 'Remote — fly-in, glacier, or days from a road']] },

          { id: 'location_city', label: 'Where?', type: 'text', req: 1, half: 1,
            placeholder: 'e.g. Cederberg, Drakensberg, Big Bend' },

          { id: 'travel_band', label: 'Roughly how far from us?', type: 'select',
            half: 1, unsure: 1,
            opts: [['0', 'Local — within about 40 km'],
                   ['150', 'A few hours’ drive'],
                   ['400', 'A long drive or a flight']] },

          { id: 'window_start', label: 'When does the window open?', type: 'date', half: 1,
            help: 'Season, bloom, migration, snow. If the date is set by the land, put it here.' }
        ] },

      { title: 'What comes home', short: 'Delivery',
        note: 'Stills, film, words, or all three from the same trip.',
        fields: [
          { id: 'deliverables', label: 'What do you want back?', type: 'multi', req: 1,
            opts: [
              ['photo_essay', 'A photo essay'],
              ['short_film', 'A short film, 2 to 5 minutes'],
              ['doc_film', 'A longer film, 15 to 30 minutes'],
              ['cutdowns', 'Social cutdowns'],
              ['written', 'The written story'],
              ['prints', 'A set of archival prints'],
              ['book', 'A photobook']
            ] },

          { id: 'image_band', label: 'How many finished images?', type: 'select',
            req: 1, half: 1, unsure: 1,
            opts: [['20', 'A story — around 20'],
                   ['50', 'A body of work — around 50'],
                   ['120', 'A library — around 120'],
                   ['250', 'A season — 250 or more']] },

          { id: 'turnaround', label: 'How soon after the last trip?', type: 'select',
            req: 1, half: 1,
            opts: [['standard', 'Four weeks is fine'],
                   ['fast', 'Within two weeks'],
                   ['rush', 'Within a week']] },

          { id: 'usage_rights', label: 'Where will it be seen?', type: 'multi', req: 1,
            help: 'Tick everything. A personal story and a national campaign are ' +
                  'priced very differently, even from the same trip.',
            opts: [
              ['personal_only', 'Personal — your own story'],
              ['editorial', 'A magazine or publication'],
              ['organic_social', 'Social media'],
              ['website', 'A website'],
              ['film_festival', 'Film festivals'],
              ['tourism_campaign', 'A tourism campaign'],
              ['paid_digital_ads', 'Paid advertising'],
              ['print_retail', 'Retail, packaging or catalogue'],
              ['broadcast_tv', 'TV or streaming']
            ] },

          { id: 'usage_term', label: 'For how long?', type: 'select', req: 1, half: 1,
            opts: [['1_year', 'A year'], ['3_years', 'Three years'],
                   ['perpetual', 'Indefinitely']] },

          { id: 'usage_territory', label: 'Where in the world?', type: 'select',
            req: 1, half: 1,
            opts: [['local', 'Locally'], ['national', 'Nationally'],
                   ['worldwide', 'Worldwide']] }
        ] },

      { title: 'Anything else', short: 'Extras',
        note: 'All optional. Skip straight past if none apply.',
        fields: [
          { id: 'extras', label: 'Do you need any of these?', type: 'multi',
            opts: [
              ['second_shooter', 'A second shooter'],
              ['guide', 'A local guide or porter'],
              ['drone', 'Aerials'],
              ['astro', 'Night sky and timelapse'],
              ['long_lens', 'Wildlife, with a long lens'],
              ['permits', 'Filming permits handled for you']
            ] },

          { id: 'notes', label: 'Anything we should know?', type: 'textarea', rows: 3,
            placeholder: 'The route, who is coming, the one picture you can see already…' },

          { id: 'template_choice', label: 'Proposal style', type: 'select', req: 1,
            opts: [['let_us_recommend', 'Pick one for me'],
                   ['story', 'Story — route, days and what we bring home'],
                   ['project', 'Long project — trips, milestones and an archive'],
                   ['commercial', 'Commercial — shot list and licensing']] }
        ] }
    ],

    calc: function (s, h) {
      var flags = [], deferred = [], assumed = [];
      var ex = function (k) { return h.has('extras', k); };
      var dl = function (k) { return h.has('deliverables', k); };

      var days = h.num('field_days', 0);
      if (!days) { days = isLong(s) ? 14 : 3; flags.push('days_estimated'); }
      var trips = Math.min(h.num('trips', 1) || 1, days);

      /* Field days: the first three at the full rate, the rest at the long rate. */
      var fieldFee = Math.min(days, 3) * R.FIELD_DAY + Math.max(0, days - 3) * R.FIELD_DAY_LONG;
      var accessMult = h.pick('access', { trailhead: 1, backcountry: 1.2, expedition: 1.45 }, 1);
      var accessFee = fieldFee * (accessMult - 1);
      var gear = h.pick('access', { trailhead: 0, backcountry: R.GEAR_BACKCOUNTRY,
                                    expedition: R.GEAR_EXPEDITION }, 0) * days;
      var planning = trips * R.TRIP_PLANNING;

      var field = [
        { label: 'Field days — stills and motion', qty: days, unit: 'days', amount: fieldFee },
        { label: 'Trip planning and recce', qty: trips, unit: 'trips', amount: planning }
      ];
      if (accessFee) field.push({ label: h.pick('access',
          { backcountry: 'Backcountry days', expedition: 'Remote and expedition days' }, 'Access'),
          qty: null, amount: accessFee });
      if (gear) field.push({ label: 'Field kit, power and safety cover', qty: days, unit: 'days', amount: gear });

      /* Crew who walk in with us. */
      var second = ex('second_shooter') ? days * R.SECOND_SHOOTER_DAY : 0;
      var guide  = ex('guide') ? days * R.GUIDE_DAY : 0;
      if (!ex('guide') && s.access === 'expedition') {
        guide = days * R.GUIDE_DAY;
        assumed.push('a local guide, because the route is remote');
      }
      if (second) field.push({ label: 'Second shooter', qty: days, unit: 'days', amount: second });
      if (guide)  field.push({ label: 'Guide or porter', qty: days, unit: 'days', amount: guide });

      var BASE = fieldFee + accessFee + gear + planning + second + guide;

      /* What comes home */
      var n = h.num('image_band', 0);
      if (!n) { n = Math.round(days * 12); flags.push('image_count_estimated'); }
      var post = [];
      var edit = 0;
      if (dl('photo_essay') || !h.any('deliverables', ['short_film', 'doc_film'])) {
        edit += n * R.IMAGE + R.ESSAY_SEQUENCE;
        post.push({ label: n + ' finished images, sequenced', qty: n, unit: 'images', amount: n * R.IMAGE + R.ESSAY_SEQUENCE });
      }
      if (dl('short_film')) { edit += R.SHORT_FILM; post.push({ label: 'Short film, 2–5 minutes', qty: null, amount: R.SHORT_FILM }); }
      if (dl('doc_film'))   { edit += R.DOC_FILM;   post.push({ label: 'Long film, 15–30 minutes', qty: null, amount: R.DOC_FILM }); }
      if (dl('cutdowns'))   {
        edit += 3 * R.CUTDOWN; assumed.push('three social cutdowns');
        post.push({ label: 'Social cutdowns', qty: 3, unit: 'edits', amount: 3 * R.CUTDOWN });
      }
      if (dl('written')) { edit += R.WRITTEN_STORY; post.push({ label: 'The written story, about 1,500 words', qty: null, amount: R.WRITTEN_STORY }); }

      var tmult = h.pick('turnaround', { standard: 1, fast: 1.2, rush: 1.45 }, 1);
      if (tmult > 1) post.push({ label: 'Faster turnaround', qty: null, amount: edit * (tmult - 1) });
      var POST = edit * tmult;

      /* Extras */
      var extras = [];
      function add(label, amount, q, unit) {
        if (amount) extras.push({ label: label, qty: q != null ? q : null, unit: unit || '', amount: amount });
      }
      var droneDays = Math.min(days, Math.max(1, Math.ceil(days / 2)));
      var drone   = ex('drone') ? droneDays * R.DRONE_DAY : 0;
      var astroN  = Math.min(days, Math.max(1, Math.ceil(days / 3)));
      var astro   = ex('astro') ? astroN * R.ASTRO_NIGHT : 0;
      var lens    = ex('long_lens') ? trips * R.LONG_LENS_TRIP : 0;
      var permits = ex('permits') ? trips * R.PERMITS_TRIP : 0;
      var prints  = dl('prints') ? R.PRINT_SET : 0;
      var book    = dl('book') ? R.BOOK : 0;

      if (drone) assumed.push('aerials on ' + droneDays + (droneDays === 1 ? ' day' : ' days') + ', where it is legal to fly');
      if (astro) assumed.push(astroN + (astroN === 1 ? ' night' : ' nights') + ' of night sky work');
      if (prints) assumed.push('ten archival prints at A3');

      add('Aerials', drone, droneDays, 'days');
      add('Night sky and timelapse', astro, astroN, 'nights');
      add('Long-lens rental', lens, trips, 'trips');
      add('Filming permits', permits, trips, 'trips');
      add('Archival prints', prints, 10, 'prints');
      add('Photobook design and proof', book);

      var ADD_ONS = POST + drone + astro + lens + permits + prints + book;

      /* Licensing: same points system as photography, on the same base. */
      var pts = { personal_only: 0, editorial: 1, organic_social: 1, website: 1,
                  film_festival: 1, tourism_campaign: 4, paid_digital_ads: 4,
                  print_retail: 5, broadcast_tv: 6 };
      var usage = 0;
      Object.keys(pts).forEach(function (k) { if (h.has('usage_rights', k)) usage += pts[k]; });
      var term = h.pick('usage_term', { '1_year': 1, '3_years': 1.5, perpetual: 2.2 }, 1);
      var terr = h.pick('usage_territory', { local: 1, national: 1.3, worldwide: 1.6 }, 1);
      var lic = 1 + (usage * 0.05 * term * terr);
      if (s.usage_term === 'perpetual' && usage >= 5) flags.push('perpetual_broad_usage_review');
      if (h.has('usage_rights', 'broadcast_tv') && dl('doc_film')) {
        flags.push('broadcast_delivery');
        deferred.push({ label: 'Broadcast deliverables', reason:
          'Networks and streamers each have their own technical spec, music clearance ' +
          'and insurance needs. We quote those once we know the outlet.' });
      }

      /* Travel, per trip */
      var dist = h.num('travel_band', 0);
      var travel = dist > 40 ? (dist - 40) * R.MILEAGE * 2 * trips : 0;
      var crew = 1 + (second ? 1 : 0) + (guide ? 1 : 0);
      var lodging = 0;
      if (dist > 250) { lodging = R.PER_DIEM * crew * trips * 2; flags.push('travel_manual_review'); }
      if (assumed.length) flags.push('assumptions_made');
      if (s.access === 'expedition') flags.push('expedition_review');

      var long = isLong(s) || trips >= 3;
      return {
        base: BASE, addOns: ADD_ONS,
        rushableBase: BASE,
        licensableBase: BASE + POST,
        licenseMultiplier: lic,
        travel: travel, lodging: lodging,
        assumed: assumed,
        paymentSchedule: long
          ? [{ milestone: 'On signature', pct: 0.3 },
             { milestone: 'After the first trip', pct: 0.3 },
             { milestone: 'After the last trip', pct: 0.2 },
             { milestone: 'On delivery', pct: 0.2 }]
          : null,
        phases: [
          { name: 'In the field', items: field },
          { name: 'What comes home', items: post },
          { name: 'Extras', items: extras }
        ],
        flags: flags, deferred: deferred,
        tiers: {
          good: ['One fewer field day per trip', 'Stills or film, not both', 'A one-year licence'],
          standard: ['Exactly as you have scoped it'],
          premium: ['A second shooter on every day', 'Aerials and night sky work',
                    'A longer licence', 'Prints from the trip']
        },
        excludes: [
          'Flights, huts, park fees and food on the trail unless listed above',
          'Rescue and evacuation costs beyond our own cover',
          'RAW files and unedited footage',
          'Any use beyond the licence described above'
        ],
        timeline: long ? [
          'Contract and deposit',
          'Route, permits and kit planning',
          'Trip one, then a short edit so you can see where it is going',
          'The remaining trips, ' + trips + ' in all',
          'Final cut and images, ' + h.pick('turnaround',
            { standard: 'four weeks', fast: 'two weeks', rush: 'one week' }, 'four weeks') +
            ' after the last trip'
        ] : [
          'Contract and deposit',
          'A route call: where, when, who is walking',
          'In the field, ' + days + (days === 1 ? ' day' : ' days'),
          'Selects within a week of coming home',
          'Finals ' + h.pick('turnaround',
            { standard: 'four weeks', fast: 'two weeks', rush: 'one week' }, 'four weeks') +
            ' after you choose'
        ]
      };
    },

    flagNotes: {
      assumptions_made:
        'Where something needed a size we have assumed one and listed it above. ' +
        'Tell us if any of it is wrong and we will re-quote.',
      days_estimated:
        'You were not sure how many days, so we have assumed a typical trip for this kind ' +
        'of project. Days in the field move this total more than anything else.',
      image_count_estimated:
        'Image count was left open, so we have estimated it from the days in the field.',
      expedition_review:
        'Remote trips get a safety plan and a call before we commit to dates. The figure ' +
        'stands; the logistics need a person.',
      perpetual_broad_usage_review:
        'You have asked for broad use indefinitely. Glad to do it, but at that scope it is ' +
        'worth a conversation rather than a formula.',
      lead_time_infeasible:
        'The window is very close. The estimate includes a rush fee, but we need to confirm ' +
        'we can plan the trip safely before you rely on it.',
      travel_manual_review:
        'That distance means flights or overnight travel. The travel line is a placeholder ' +
        'until we know the route.',
      broadcast_delivery:
        'Broadcast delivery is quoted separately once we know the outlet.'
    },

    email: function (s, est, h) {
      var first = (s.client_name || '').split(' ')[0];
      var days = h.num('field_days', 3);
      return {
        subject: 'Your trip proposal — ' + (s.project_name || 'enquiry'),
        body:
          'Hi ' + first + ',\n\n' +
          'Thanks for sending the details for ' + (s.project_name || 'your project') +
          '. ' + (s.location_city || 'It') + ' is a good place to be\nwith a camera, and we would like to go.\n\n' +
          '  Where      ' + (s.location_city || 'to confirm') + '\n' +
          '  Field      ' + days + (days === 1 ? ' day' : ' days') + ' across ' +
            h.num('trips', 1) + (h.num('trips', 1) === 1 ? ' trip' : ' trips') + '\n' +
          '  Estimate   $' + Math.round(est.tiers.good.low || est.tiers.good.amount).toLocaleString('en-US') +
            ' – $' + Math.round(est.tiers.premium.high || est.tiers.premium.amount).toLocaleString('en-US') + '\n\n' +
          'Weather decides more of this than either of us. If a window closes, we\n' +
          'move the trip, not the price. We will confirm dates and a safety plan\n' +
          'within two working days.\n\n' +
          (est.confidence === 'preliminary'
            ? 'A few details were still open, so treat this as a range. A ten-minute\ncall usually tightens it.\n\n' : '') +
          'Josh\nKriel Ventures\njosh@kriel.us'
      };
    }
  };
})();
