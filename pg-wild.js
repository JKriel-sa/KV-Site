/* ==========================================================================
   Proposal generator — Adventure: Live Wild
   Mountain biking, climbing, cliff jumping and døds. Same engine and shape as
   the other configs. What is different here is the consequence of the line:
   a trail edit, a rigged climb and a 20-metre water entry need different crew,
   different cameras, and somebody whose only job is safety.
   See proposal-generators/ADVENTURE.md for the reasoning behind each rate.
   ========================================================================== */
(function () {
  'use strict';

  var R = {
    ACTION_DAY: 1500,         /* one shooter, stills and motion, first day */
    ACTION_DAY_MORE: 1300,    /* each day after the first */
    ATHLETE_EXTRA: 0.10,      /* each rider beyond the first, as a share of the shoot */
    SECOND_CAM_DAY: 700,
    RIGGER_DAY: 650,          /* rope access: fixed lines, top-down angles */
    ROPE_KIT_DAY: 250,
    SAFETY_DAY: 500,          /* water safety, spotter or trail medic */
    FPV_DAY: 900,             /* FPV pilot and drone */
    HIGH_SPEED_DAY: 450,      /* 240fps+ camera rental */
    POV_KIT: 180,
    WATER_HOUSING_DAY: 200,
    CHASE_DAY: 350,           /* follow-cam on a bike or a gimbal rig */
    IMAGE: 22,                /* action selects, per finished image */
    EDIT_30: 1600, EDIT_90: 3200, EDIT_5MIN: 6500,
    VERTICAL: 350,
    SELECTS_PACK: 400,
    SOUND_DESIGN: 600,
    MUSIC_LICENSED: 500, MUSIC_ORIGINAL: 2800,
    MILEAGE: 0.85, PER_DIEM: 90
  };

  window.PG_CONFIG = {
    service: 'Adventure — Live Wild',
    standardLeadDays: 21,
    taxRate: 0,

    leadDate: function (s) {
      return s.shoot_date || s.target_completion_date;
    },

    sections: [
      window.PG_INTAKE,

      { title: 'The send', short: 'Send',
        note: 'What you are riding, climbing or jumping, and how big the line is.',
        fields: [
          { id: 'sport', label: 'What are we shooting?', type: 'select', req: 1,
            opts: [
              ['mtb', 'Mountain biking'],
              ['climbing', 'Climbing'],
              ['cliff_jump', 'Cliff jumping or døds'],
              ['mixed', 'More than one'],
              ['other', 'Something else fast']
            ] },

          { id: 'project_type', label: 'What is it for?', type: 'select', req: 1,
            opts: [
              ['rider_edit', 'Your own edit — a reel for you or your crew'],
              ['sponsor_edit', 'An athlete edit for a sponsor'],
              ['brand_campaign', 'A brand campaign'],
              ['event', 'An event or competition']
            ] },

          { id: 'line', label: 'How big is the line?', type: 'select', req: 1,
            help: 'Honest answers keep everyone in one piece. This sets the crew.',
            opts: [['ground', 'Shootable from the ground — trail, crag base, a ledge'],
                   ['rigged', 'Needs rigging — rope access, fixed lines, top-down angles'],
                   ['high', 'High consequence — big drops, exposure, water entries']] },

          { id: 'shoot_days', label: 'How many days?', type: 'select', req: 1, half: 1,
            unsure: 1,
            opts: [['1', 'One day'], ['2', 'Two days'], ['3', 'Three days'],
                   ['5', 'Five days']] },

          { id: 'athletes', label: 'How many riders or athletes?', type: 'select', req: 1,
            half: 1,
            opts: [['1', 'Just one'], ['2', 'Two'], ['4', 'A crew of three to five'],
                   ['8', 'A group or a field']] },

          { id: 'location_city', label: 'Where?', type: 'text', req: 1, half: 1,
            placeholder: 'e.g. Jonkershoek, Rocklands, a quarry you know' },

          { id: 'travel_band', label: 'Roughly how far from us?', type: 'select',
            half: 1, unsure: 1,
            opts: [['0', 'Local — within about 40 km'],
                   ['150', 'A few hours’ drive'],
                   ['400', 'A long drive or a flight']] },

          { id: 'shoot_date', label: 'Is the day fixed?', type: 'date', half: 1,
            help: 'An event, a water level, a permit. If so, we price against it.' }
        ] },

      { title: 'The cameras', short: 'Cameras',
        note: 'Tick what the line needs. If you are not sure, leave it and we will say.',
        fields: [
          { id: 'cams', label: 'Which of these?', type: 'multi',
            opts: [
              ['second_cam', 'A second camera operator'],
              ['fpv', 'FPV drone, chasing the line'],
              ['high_speed', 'Proper slow motion, 240fps and up'],
              ['pov', 'POV and helmet cams'],
              ['chase', 'A follow-cam on a bike or gimbal'],
              ['water', 'Underwater and splash housings']
            ] }
        ] },

      { title: 'What you get back', short: 'Delivery',
        note: 'The edit, the stills, and where they are going to land.',
        fields: [
          { id: 'edit_length', label: 'How long is the edit?', type: 'select', req: 1,
            half: 1,
            opts: [['none', 'No edit, stills only'],
                   ['30', 'A hit — about 30 seconds'],
                   ['90', 'A full edit — 60 to 90 seconds'],
                   ['300', 'A short — 3 to 5 minutes']] },

          { id: 'image_band', label: 'How many finished stills?', type: 'select', req: 1,
            half: 1, unsure: 1,
            opts: [['0', 'None, video only'], ['10', 'A handful — around 10'],
                   ['30', 'A set — around 30'], ['60', 'Everything good — around 60']] },

          { id: 'post_extras', label: 'Anything on top?', type: 'multi',
            opts: [
              ['verticals', 'Vertical cutdowns for reels and TikTok'],
              ['selects', 'A pack of raw selects for the athlete'],
              ['sound', 'Designed sound — impacts, wind, the crunch'],
              ['music_licensed', 'A licensed track'],
              ['music_original', 'Original music']
            ] },

          { id: 'turnaround', label: 'How fast?', type: 'select', req: 1, half: 1,
            opts: [['standard', 'Two weeks'], ['fast', 'Within a week'],
                   ['rush', 'Next day — same-day selects, edit in 48 hours']] },

          { id: 'usage_rights', label: 'Where will it land?', type: 'multi', req: 1,
            help: 'A rider’s own Instagram and a national ad are very different ' +
                  'licences, even from the same day on the hill.',
            opts: [
              ['personal_only', 'Your own channels'],
              ['sponsor_social', 'A sponsor’s social channels'],
              ['website', 'A website'],
              ['event_screen', 'Event screens and premieres'],
              ['paid_digital_ads', 'Paid advertising'],
              ['ooh_billboard', 'Billboards and retail'],
              ['broadcast_tv', 'TV or streaming']
            ] },

          { id: 'usage_term', label: 'For how long?', type: 'select', req: 1, half: 1,
            opts: [['1_year', 'A year'], ['3_years', 'Three years'],
                   ['perpetual', 'Indefinitely']] }
        ] },

      { title: 'Last bits', short: 'Last',
        note: 'Optional, and quick.',
        fields: [
          { id: 'notes', label: 'Anything we should know?', type: 'textarea', rows: 3,
            placeholder: 'The trick, the drop height, the water depth, the sponsor’s brief…' },

          { id: 'template_choice', label: 'Proposal style', type: 'select', req: 1,
            opts: [['let_us_recommend', 'Pick one for me'],
                   ['rider', 'Rider — the day, the shots, the edit'],
                   ['commercial', 'Commercial — shot list, safety plan and licensing']] }
        ] }
    ],

    calc: function (s, h) {
      var flags = [], deferred = [], assumed = [];
      var cam = function (k) { return h.has('cams', k); };
      var px  = function (k) { return h.has('post_extras', k); };

      var days = h.num('shoot_days', 0);
      if (!days) { days = 1; flags.push('days_estimated'); }
      var riders = h.num('athletes', 1) || 1;

      var shoot = R.ACTION_DAY + (days - 1) * R.ACTION_DAY_MORE;
      var riderFee = shoot * R.ATHLETE_EXTRA * Math.min(riders - 1, 6);
      var lineMult = h.pick('line', { ground: 1, rigged: 1.15, high: 1.3 }, 1);
      var lineFee = (shoot + riderFee) * (lineMult - 1);

      var prod = [{ label: 'Shooting — stills and motion', qty: days, unit: 'days', amount: shoot }];
      if (riderFee) prod.push({ label: 'More riders on the hill', qty: riders, unit: 'athletes', amount: riderFee });
      if (lineFee) prod.push({ label: s.line === 'high' ? 'High-consequence line' : 'Rigged line',
                                qty: null, amount: lineFee });

      /* Safety and rigging. A high line always gets a safety person; a rigged
         or climbing line always gets a rigger. Neither is optional. */
      var rig = 0, safety = 0;
      if (s.line === 'rigged' || (s.line === 'high' && s.sport === 'climbing')) {
        rig = days * (R.RIGGER_DAY + R.ROPE_KIT_DAY);
        prod.push({ label: 'Rope-access rigger and kit', qty: days, unit: 'days', amount: rig });
      }
      if (s.line === 'high') {
        safety = days * R.SAFETY_DAY;
        prod.push({ label: s.sport === 'cliff_jump' ? 'Water safety' : 'Safety and medic',
                    qty: days, unit: 'days', amount: safety });
        assumed.push(s.sport === 'cliff_jump'
          ? 'a water-safety person on every jump day'
          : 'a safety person on every day');
        flags.push('safety_plan');
      }

      /* Cameras */
      var second = cam('second_cam') ? days * R.SECOND_CAM_DAY : 0;
      var fpv    = cam('fpv') ? days * R.FPV_DAY : 0;
      var hs     = cam('high_speed') ? days * R.HIGH_SPEED_DAY : 0;
      var pov    = cam('pov') ? R.POV_KIT : 0;
      var chase  = cam('chase') ? days * R.CHASE_DAY : 0;
      var water  = cam('water') ? days * R.WATER_HOUSING_DAY : 0;
      if (second) prod.push({ label: 'Second camera operator', qty: days, unit: 'days', amount: second });
      if (fpv)    prod.push({ label: 'FPV pilot and drone', qty: days, unit: 'days', amount: fpv });
      if (hs)     prod.push({ label: 'High-speed camera', qty: days, unit: 'days', amount: hs });
      if (pov)    prod.push({ label: 'POV and helmet cams', qty: null, amount: pov });
      if (chase)  prod.push({ label: 'Follow-cam rig', qty: days, unit: 'days', amount: chase });
      if (water)  prod.push({ label: 'Water housings', qty: days, unit: 'days', amount: water });

      var BASE = shoot + riderFee + lineFee + rig + safety + second + fpv + hs + pov + chase + water;

      /* Post */
      var post = [];
      var len = s.edit_length || 'none';
      var editFee = { none: 0, '30': R.EDIT_30, '90': R.EDIT_90, '300': R.EDIT_5MIN }[len] || 0;
      if (editFee) post.push({ label: h.pick('edit_length',
          { '30': 'Edit — about 30 seconds', '90': 'Edit — 60 to 90 seconds',
            '300': 'Edit — 3 to 5 minutes' }, 'Edit'), qty: null, amount: editFee });

      var n = h.num('image_band', -1);
      if (n < 0) { n = 10 * days; flags.push('image_count_estimated'); }
      var stills = n * R.IMAGE;
      if (stills) post.push({ label: n + ' finished stills', qty: n, unit: 'images', amount: stills });

      var verts = px('verticals') ? 3 * R.VERTICAL : 0;
      if (verts) { post.push({ label: 'Vertical cutdowns', qty: 3, unit: 'edits', amount: verts });
                   assumed.push('three vertical cutdowns'); }
      var selects = px('selects') ? R.SELECTS_PACK : 0;
      if (selects) post.push({ label: 'Raw selects pack', qty: null, amount: selects });
      var sound = px('sound') ? R.SOUND_DESIGN : 0;
      if (sound) post.push({ label: 'Designed sound', qty: null, amount: sound });
      var music = px('music_original') ? R.MUSIC_ORIGINAL : px('music_licensed') ? R.MUSIC_LICENSED : 0;
      if (music) post.push({ label: px('music_original') ? 'Original music' : 'Licensed track',
                             qty: null, amount: music });

      var work = editFee + stills + verts + selects + sound;
      var tmult = h.pick('turnaround', { standard: 1, fast: 1.25, rush: 1.6 }, 1);
      if (tmult > 1) post.push({ label: 'Faster turnaround', qty: null, amount: work * (tmult - 1) });
      var POST = work * tmult + music;

      if (len === 'none' && n === 0) flags.push('nothing_to_deliver');

      /* Licensing */
      var pts = { personal_only: 0, sponsor_social: 2, website: 1, event_screen: 1,
                  paid_digital_ads: 4, ooh_billboard: 6, broadcast_tv: 6 };
      var usage = 0;
      Object.keys(pts).forEach(function (k) { if (h.has('usage_rights', k)) usage += pts[k]; });
      var term = h.pick('usage_term', { '1_year': 1, '3_years': 1.5, perpetual: 2.2 }, 1);
      var lic = 1 + (usage * 0.06 * term);
      if (s.usage_term === 'perpetual' && usage >= 5) flags.push('perpetual_broad_usage_review');
      if (h.has('usage_rights', 'broadcast_tv')) {
        deferred.push({ label: 'Broadcast music clearance', reason:
          'TV and streaming need a different music licence from social. We clear it once ' +
          'we know the outlet, and it is not in the figure above.' });
      }

      /* Travel */
      var dist = h.num('travel_band', 0);
      var travel = dist > 40 ? (dist - 40) * R.MILEAGE * 2 : 0;
      var crew = 1 + (second ? 1 : 0) + (fpv ? 1 : 0) + (rig ? 1 : 0) + (safety ? 1 : 0);
      var lodging = 0;
      if (dist > 250 || (dist > 40 && days > 1)) {
        lodging = R.PER_DIEM * crew * Math.max(1, days);
        if (dist > 250) flags.push('travel_manual_review');
      }
      if (assumed.length) flags.push('assumptions_made');

      return {
        base: BASE, addOns: POST,
        rushableBase: BASE,
        licensableBase: BASE + POST - music,
        licenseMultiplier: lic,
        travel: travel, lodging: lodging,
        assumed: assumed,
        phases: [
          { name: 'On the hill', items: prod },
          { name: 'The edit', items: post }
        ],
        flags: flags, deferred: deferred,
        tiers: {
          good: ['One camera, no specialist rigs', 'A shorter edit', 'Your own channels only'],
          standard: ['Exactly as you have scoped it'],
          premium: ['FPV and high-speed on the line', 'A second camera',
                    'Vertical cutdowns', 'Designed sound']
        },
        excludes: [
          'Athlete fees, insurance and releases — those sit with the athlete or brand',
          'Venue, park and land-access fees',
          'Bike, rope and personal kit for the athletes',
          'Re-shoots for weather or a line that does not go',
          'Any use beyond the licence described above'
        ],
        timeline: [
          'Contract and deposit',
          'A recce and a safety call: the line, the fall zone, the plan B',
          'On the hill, ' + days + (days === 1 ? ' day' : ' days'),
          len === 'none' ? 'Stills' : 'First cut, then one round of notes',
          'Finals in ' + h.pick('turnaround',
            { standard: 'two weeks', fast: 'a week', rush: '48 hours' }, 'two weeks')
        ]
      };
    },

    flagNotes: {
      assumptions_made:
        'Where something needed a size we have assumed one and listed it above. Tell us ' +
        'if any of it is wrong and we will re-quote.',
      safety_plan:
        'High-consequence lines get a written safety plan and a recce before the day. ' +
        'If the line is not safe on the day, we shoot something else or come back.',
      days_estimated:
        'You were not sure how many days, so we have priced one. Most lines need a ' +
        'second day for the light or the stick.',
      image_count_estimated:
        'Still count was left open, so we have assumed about ten per day.',
      nothing_to_deliver:
        'You have picked no edit and no stills. We have priced the shoot only; tell us ' +
        'what you want back.',
      perpetual_broad_usage_review:
        'Broad use, indefinitely, is worth a conversation rather than a formula.',
      lead_time_infeasible:
        'The date is very close. The estimate includes a rush fee, but we need to confirm ' +
        'crew and safety before you rely on it.',
      travel_manual_review:
        'That distance means flights or overnights. The travel line is a placeholder until ' +
        'we know where.'
    },

    email: function (s, est, h) {
      var first = (s.client_name || '').split(' ')[0];
      var sport = { mtb: 'riding', climbing: 'climbing', cliff_jump: 'jumping',
                    mixed: 'shoot', other: 'shoot' }[s.sport] || 'shoot';
      var days = h.num('shoot_days', 1);
      return {
        subject: 'Your ' + sport + ' proposal — ' + (s.project_name || 'enquiry'),
        body:
          'Hi ' + first + ',\n\n' +
          'Thanks for the details on ' + (s.project_name || 'the shoot') +
          '. We are in.\n\n' +
          '  Where      ' + (s.location_city || 'to confirm') + '\n' +
          '  Days       ' + days + '\n' +
          '  Estimate   $' + Math.round(est.tiers.good.low || est.tiers.good.amount).toLocaleString('en-US') +
            ' – $' + Math.round(est.tiers.premium.high || est.tiers.premium.amount).toLocaleString('en-US') + '\n\n' +
          'Before anyone drops in we do a recce and a safety call. If the line is\n' +
          'not right on the day, we move the day, not the price.\n\n' +
          (est.confidence === 'preliminary'
            ? 'A few details were still open, so treat this as a range.\n\n' : '') +
          'Josh\nKriel Ventures\njosh@kriel.us'
      };
    }
  };
})();
