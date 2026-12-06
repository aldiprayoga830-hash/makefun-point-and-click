// scenes.js — hotspots, puzzle logic and Bram's memory. Each hotspot has a
// rectangle (matching the art), a walk-to point, and verbs: look / act
// (smart default) / use(item) / talk. The chain: warm Bram, earn the key,
// free the oil, clean the lens, bribe the gull, crank the beam alive.

(function () {
  var S = function () { return LK.S; };
  var say = function (text, secs) { LK.say('Wren', text, secs); };
  var sfx = function (name) { LK.audio.sfx[name](); };

  function go(scene, x, y) {
    LK.S.scene = scene;
    LK.S.wren.x = LK.S.wren.tx = x;
    LK.S.wren.y = LK.S.wren.ty = y;
    LK.S.wren.moving = false;
    LK.S.pending = null;
    LK.S.hover = null;
    LK.S.fade = 1;
    LK.audio.ambience();
    LK.save();
  }
  LK.goScene = go;

  function pickup(id, flag, line) {
    LK.setFlag(flag);
    LK.give(id);
    sfx('pickup');
    say(line);
  }

  // --- Bram: he remembers tone, kindness, and the gull ---------------------

  function bramTalk() {
    if (!LK.flag('metBram')) {
      LK.setFlag('metBram');
      LK.talk({
        who: 'Bram',
        text: 'Wren? That you, lass? Mind the rug — Miso\'s asleep on it, and she\'s the only one of us having a good night.',
        next: {
          who: 'Bram',
          text: 'Storm blew the lamp dark an hour ago and I went over on the gallery steps. Ankle\'s the size of a turnip. The mail ship\'s due past the rocks at midnight…',
          choices: [
            { label: '"Rest, Bram. I\'ll relight her. Tea first, then the lamp."', fn: function () {
                LK.S.tone = 'kind'; LK.save();
                return { who: 'Bram', text: 'Ha. Kind as your mother was. No tea, love — but stoke that fire before my toes give up entirely, and I\'ll put you right about the lamp.',
                  next: { who: 'Bram', text: 'Matches are on the mantel. Dry logs in the woodpile outside, under the tarp. Mind you don\'t take the wet ones.' } };
              } },
            { label: '"No time to fuss. Tell me what the lamp needs."', fn: function () {
                LK.S.tone = 'brisk'; LK.save();
                return { who: 'Bram', text: 'Brisk as a nor\'easter. Fine. Fire first — I\'m freezing in my own cottage — then I\'ll talk lamp.',
                  next: { who: 'Bram', text: 'Matches on the mantel, dry logs in the woodpile under the tarp. Go on, then. Chop chop.' } };
              } },
            { label: '"Can\'t the ship just… wait until morning?"', fn: function () {
                LK.S.tone = 'kind'; LK.save();
                return { who: 'Bram', text: 'She\'s running before the storm with the tide behind her, lass. No waiting in her. It\'s the lamp or the rocks.',
                  next: { who: 'Bram', text: 'Stoke the fire first, eh? Matches on the mantel, dry logs in the woodpile under the tarp. Then we\'ll see about the rest.' } };
              } },
          ],
        },
      });
      return;
    }

    if (!LK.flag('fireLit')) {
      LK.talk({ who: 'Bram', text: LK.has('log')
        ? 'That\'s a good dry log. In the grate with it, then a match. My toes are writing their wills.'
        : 'Fire, Wren. Matches on the mantel, dry log from the woodpile under the tarp. Even Miso\'s given up on me.' });
      return;
    }

    if (!LK.flag('gotKey')) {
      LK.setFlag('gotKey');
      LK.give('brassKey');
      sfx('pickup');
      LK.talk({
        who: 'Bram',
        text: LK.S.tone === 'brisk'
          ? 'There. Fire lit, toes saved, brisk as you like. Take my brass key — toolbox by the shelf. You\'ll want the wrench.'
          : 'Ahh, that\'s better. You\'re a good lass, Wren. Here — my brass key. Toolbox by the shelf; take the wrench out of it.',
        next: {
          who: 'Bram',
          text: 'The lamp wants three things: oil in her reservoir, a clean lens — soot blew back through the vent — and her crank handle turning. Oil drum\'s in the boathouse. Tap sticks. Hence the wrench.',
          next: { who: 'Bram', text: 'Empty oil can\'s on the shelf, rag\'s on the hook by the door. Off you go. And Wren — whatever\'s nesting on the gallery, don\'t argue with it. Nothing good comes of arguing with gulls.' },
        },
      });
      return;
    }

    // Progress-aware hints; Bram comments on what you've done.
    var line;
    if (LK.flag('gullFed') && !LK.flag('bramGullComment')) {
      LK.setFlag('bramGullComment');
      line = 'You smell of mackerel. Fed that gallery gull, did you? Hm. Her mother stole my sandwich in \'09. …Fair play, though. Bribery beats bandages.';
    } else if (LK.flag('triedGrab') && !LK.flag('gullFed')) {
      line = 'Let me guess. You tried to just take something off the gull. She\'s got a beak like a marlinspike, that one. Feed her instead — crate of mackerel in the boathouse.';
    } else if (!LK.flag('toolboxOpen')) {
      line = 'Toolbox, lass. Brass key, red box, by the shelf. The wrench is the whole point of the exercise.';
    } else if (!LK.flag('filledCan') && !LK.flag('oilPoured')) {
      line = LK.flag('tapFixed')
        ? 'Tap\'s free? Then fill the can, Wren. Oil doesn\'t walk up the tower by itself. I checked once.'
        : 'Boathouse oil drum, wrench on the tap, mind your knuckles. Can\'s on the shelf if you haven\'t taken it.';
    } else if (!LK.flag('lensClean')) {
      line = 'Lens wants a wipe with the rag, top to bottom, gentle. Soot\'s only skin deep. Like most of us.';
    } else if (!LK.flag('oilPoured')) {
      line = 'Pour the oil in her reservoir, by the pedestal. Sight-glass tells you when she\'s fed.';
    } else if (!LK.flag('crankFitted')) {
      line = LK.has('crank')
        ? 'That\'s her crank handle right enough. Socket\'s on the pedestal flank. Fit it, light her, and turn.'
        : 'Still no crank? Check the gallery. Things end up in that nest. Shiny things, mostly.';
    } else if (!LK.flag('lampLit')) {
      line = 'Crank\'s fitted. Now a match to the wick, gentle as you like, then turn her over.';
    } else {
      line = 'She\'s lit? Then crank, Wren, crank! Give that ship something to steer by!';
    }
    LK.talk({ who: 'Bram', text: line });
  }
  LK.bramTalk = bramTalk;

  // --- cottage ---------------------------------------------------------------

  var cottage = {
    walk: { minY: 478, maxY: 578, minX: 60, maxX: 1220 },
    hotspots: [
      { id: 'fireplace', name: 'fireplace', x: 84, y: 300, w: 232, h: 222, wx: 330, wy: 552,
        look: function () {
          say(LK.flag('fireLit') ? 'Crackling away. Bram\'s toes are saved, and so is Miso\'s evening.'
            : LK.flag('logInFire') ? 'A dry log in the grate, waiting for a match.'
            : 'Cold ash and last night\'s embers. It wants a dry log and a match.');
        },
        act: function () {
          if (LK.flag('fireLit')) { say('Warm enough to toast by. Back to work.'); return; }
          if (LK.has('log')) return useOnFire('log');
          if (LK.flag('logInFire') && LK.has('matches')) return useOnFire('matches');
          say(LK.flag('logInFire') ? 'It wants a match now. Mantel, top left.' : 'It wants a dry log first — woodpile outside, under the tarp.');
        },
        use: function (item) { return useOnFire(item); } },
      { id: 'matches', name: 'box of matches', x: 100, y: 196, w: 84, h: 48, wx: 250, wy: 530,
        gone: function () { return LK.flag('tookMatches'); },
        look: function () { say('Bram\'s matches. "Keep dry, keep handy, keep away from gulls."'); },
        act: function () { pickup('matches', 'tookMatches', 'Matches. Dry, thank goodness.'); } },
      { id: 'painting', name: 'painting', x: 142, y: 62, w: 186, h: 136, wx: 260, wy: 520,
        look: function () { say('The lamp at sunset, painted by Bram\'s wife. She made the light look easy.'); },
        act: function () { say('I\'d straighten it, but Bram says it\'s hung at "a jaunty angle" on purpose.'); } },
      { id: 'window', name: 'window', x: 418, y: 78, w: 190, h: 232, wx: 510, wy: 530,
        look: function () { say('Rain, sea, and somewhere out there a ship trusting us to do our job.'); },
        act: function () { say('Locked tight against the storm. Good window.'); } },
      { id: 'kettle', name: 'kettle', x: 336, y: 442, w: 86, h: 78, wx: 400, wy: 556,
        look: function () { say(LK.flag('fireLit') ? 'Steaming gently. Tea after. Lamp first.' : 'Cold. Everything\'s cold until that fire\'s lit.'); },
        act: function () { say('Tea is a reward for people whose lamp is lit.'); } },
      { id: 'bram', name: 'Bram', x: 676, y: 296, w: 176, h: 238, wx: 622, wy: 552,
        look: function () { say('Old Bram: forty years a keeper, one bad ankle, zero patience for fuss.'); },
        act: bramTalk, talk: bramTalk,
        use: function (item) {
          if (item === 'fish') { LK.talk({ who: 'Bram', text: 'I\'m injured, not a seal. Take that to the gull, it\'ll do more good.' }); return true; }
          say('Bram doesn\'t need that. Probably.'); return true;
        } },
      { id: 'cat', name: 'Miso the cat', x: 452, y: 500, w: 140, h: 62, wx: 520, wy: 586,
        look: function () { say('Miso, asleep through a storm, a dark lamp and a ship in peril. Goals.'); },
        act: function () { say('A gentle ear-scratch. She purrs in her sleep and judges me anyway.'); sfx('click'); } },
      { id: 'shelf', name: 'shelf', x: 898, y: 142, w: 204, h: 142, wx: 990, wy: 540,
        look: function () { say(LK.flag('tookOilCan') ? 'Jars, books, and Bram\'s tide tables going back to before I was born.' : 'Jars, books… and the empty oil can, right where Bram said.'); },
        act: function () {
          if (!LK.flag('tookOilCan')) pickup('oilCan', 'tookOilCan', 'Empty oil can. Lighter than it looks, heavier than it should be.');
          else say('Nothing else here I need. The jam is tempting, though.');
        } },
      { id: 'toolbox', name: 'toolbox', x: 950, y: 448, w: 180, h: 104, wx: 1010, wy: 572,
        look: function () {
          say(LK.flag('tookWrench') ? 'Bram\'s toolbox. Everything in its place, labelled twice.'
            : LK.flag('toolboxOpen') ? 'Open — and there\'s the wrench, glinting like it knows.'
            : 'Bram\'s red toolbox, padlocked. He keeps the key like it\'s a state secret.');
        },
        act: function () {
          if (LK.flag('tookWrench')) { say('Got the wrench already. The rest is Bram\'s mystery collection.'); return; }
          if (LK.flag('toolboxOpen')) { pickup('wrench', 'tookWrench', 'The wrench. Heavier than it looks. Perfect.'); return; }
          if (LK.has('brassKey')) return unlockToolbox();
          sfx('deny');
          say('Padlocked. Bram will have the key — if I can get him warm and talking.');
        },
        use: function (item) {
          if (item === 'brassKey' && !LK.flag('toolboxOpen')) return unlockToolbox();
          say('That won\'t open it. It wants its own key.'); return true;
        } },
      { id: 'rag', name: 'cleaning rag', x: 1086, y: 272, w: 56, h: 112, wx: 1072, wy: 548,
        gone: function () { return LK.flag('tookRag'); },
        look: function () { say('A clean rag on its hook. For the lens, Bram would say. "Gentle, mind."'); },
        act: function () { pickup('rag', 'tookRag', 'Rag. Soft, clean, lens-grade.'); } },
      { id: 'door', name: 'door to the yard', x: 1146, y: 158, w: 128, h: 378, wx: 1176, wy: 552,
        look: function () { say('The yard door. The storm is doing its best impression of a drum solo on it.'); },
        act: function () { sfx('creak'); go('yard', 1130, 556); } },
    ],
  };

  function useOnFire(item) {
    if (item === 'log') {
      LK.take('log');
      LK.setFlag('logInFire');
      sfx('click');
      say(LK.has('matches') ? 'Log in the grate. Now a match…' : 'Log in the grate. Now — matches. Mantel.');
      return true;
    }
    if (item === 'matches') {
      if (!LK.flag('logInFire')) { say('A match with nothing to light is just a tiny, sad torch. Log first.'); return true; }
      LK.setFlag('fireLit');
      sfx('match');
      setTimeout(function () { sfx('whoomph'); }, 260);
      LK.audio.ambience();
      say('There she goes. Oh, that\'s better already.', 3);
      setTimeout(function () {
        if (LK.S.scene === 'cottage' && !LK.S.dlg) {
          LK.talk({ who: 'Bram', text: 'Ahh. Hear that crackle? That\'s the sound of a cottage remembering itself. Come here, lass — talk to me properly now.' });
        }
      }, 3400);
      return true;
    }
    if (item === 'rag') { say('Absolutely not. Bram would rise from that chair out of sheer horror.'); return true; }
    if (item === 'fish') { say('Grilled mackerel is lovely, but this fish has a diplomatic mission.'); return true; }
    say('That doesn\'t belong in the fire.'); return true;
  }

  function unlockToolbox() {
    LK.setFlag('toolboxOpen');
    sfx('unlock');
    say('Click. The famous toolbox, open at last. There\'s the wrench…');
    return true;
  }

  // --- yard ------------------------------------------------------------------

  var yard = {
    walk: { minY: 486, maxY: 584, minX: 50, maxX: 1230 },
    hotspots: [
      { id: 'boathouseDoor', name: 'boathouse', x: 80, y: 318, w: 132, h: 222, wx: 180, wy: 556,
        look: function () { say('The boathouse. Oil drum, boat, and a crate of mackerel, if Bram\'s stores are honest.'); },
        act: function () { sfx('creak'); go('boathouse', 210, 556); } },
      { id: 'towerDoor', name: 'lighthouse door', x: 322, y: 360, w: 116, h: 186, wx: 380, wy: 560,
        look: function () { say('The tower door. Stairs inside go all the way up to the lamp room.'); },
        act: function () { sfx('creak'); go('lamp', 330, 556); } },
      { id: 'woodpile', name: 'woodpile', x: 792, y: 398, w: 186, h: 132, wx: 884, wy: 556,
        look: function () { say('Logs under a tarp, dry as Bram promised. The axe has seen things.'); },
        act: function () {
          if (LK.flag('fireLit')) { say('Fire\'s lit. Bram\'s toes are safe; leave the rest stacked.'); return; }
          if (LK.has('log')) { say('One log at a time. I\'m an apprentice, not a forklift.'); return; }
          pickup('log', 'tookLog', 'A good dry log. Back inside before I melt.');
        } },
      { id: 'yardGull', name: 'gull on a post', x: 608, y: 330, w: 120, h: 150, wx: 648, wy: 540,
        look: function () { say('A gull, supervising the storm. They all look like they know something.'); },
        act: function () { sfx('squawk'); say('It screams at me in fluent gull. Fair enough.'); },
        talk: function () { sfx('squawk'); LK.talk({ who: 'Gull', text: 'KRAA. (Translation: mine. All of it. Especially the shiny bits.)' }); },
        use: function (item) {
          if (item === 'fish') { say('This gull looks well-fed and smug. Save the fish — Bram hinted the gallery one\'s the negotiator.'); return true; }
          say('The gull is unimpressed.'); return true;
        } },
      { id: 'cliff', name: 'the cliff edge', x: 486, y: 392, w: 150, h: 96, wx: 560, wy: 536,
        look: function () { say('Black rocks, white water, and the mail ship\'s lights out there, coming on. Midnight. No pressure.'); },
        act: function () { say('Mind the edge, says the sign. The sign is correct.'); } },
      { id: 'cottageDoor', name: 'cottage door', x: 1144, y: 308, w: 120, h: 236, wx: 1156, wy: 556,
        look: function () { say(LK.flag('fireLit') ? 'Home, warm and firelit. Bram\'s probably talking to the cat.' : 'Home. Cold, dark, and full of a grumbling keeper.'); },
        act: function () { sfx('creak'); go('cottage', 1090, 556); } },
    ],
  };

  // --- boathouse -------------------------------------------------------------

  var boathouse = {
    walk: { minY: 492, maxY: 582, minX: 60, maxX: 1220 },
    hotspots: [
      { id: 'boatDoor', name: 'door to the yard', x: 30, y: 190, w: 120, h: 350, wx: 170, wy: 556,
        look: function () { say('Back out into the rain. Joy.'); },
        act: function () { sfx('creak'); go('yard', 210, 556); } },
      { id: 'crate', name: 'crate of mackerel', x: 200, y: 412, w: 200, h: 136, wx: 300, wy: 572,
        look: function () { say('Mackerel on ice, silver as coins. Bram says gulls can be bribed. Bram knows gulls.'); },
        act: function () {
          if (LK.has('fish')) { say('One fish is a bribe. Two is a buffet. Keep it professional.'); return; }
          if (LK.flag('gullFed')) { say('The gull\'s fed and the lamp\'s the priority. Leave the rest for Bram\'s supper.'); return; }
          pickup('fish', 'tookFish', 'One mackerel. Cold, slippery, diplomatically priceless.');
        } },
      { id: 'boat', name: 'the boat Moth', x: 350, y: 356, w: 492, h: 150, wx: 590, wy: 560,
        look: function () { say('Moth, Bram\'s rowing boat, up on stands for winter. She\'s older than me and better maintained.'); },
        act: function () { say('Not tonight, Moth. The sea\'s in a mood and so am I.'); } },
      { id: 'drum', name: 'oil drum', x: 878, y: 284, w: 182, h: 264, wx: 920, wy: 568,
        look: function () {
          say(LK.flag('filledCan') || LK.flag('oilPoured') ? 'Lamp oil, tapped and ready. The drum gurgles contentedly.'
            : LK.flag('tapFixed') ? 'The tap turns freely now. Fill the can, quick and careful.'
            : 'The great oil drum. Its tap is rusted stiff — Bram warned me. It wants a wrench.');
        },
        act: function () {
          if (LK.flag('filledCan') || LK.flag('oilPoured')) { say('Can\'s full already. Up the tower with it.'); return; }
          if (!LK.flag('tapFixed')) {
            if (LK.has('wrench')) return fixTap();
            sfx('deny');
            say('The tap won\'t budge by hand. It wants a wrench — toolbox in the cottage.');
            return;
          }
          if (LK.has('oilCan')) return fillCan();
          say('Tap\'s free, but I need the oil can. Shelf in the cottage.');
        },
        use: function (item) {
          if (item === 'wrench' && !LK.flag('tapFixed')) return fixTap();
          if (item === 'oilCan') {
            if (!LK.flag('tapFixed')) { say('Can under a stuck tap gets me nothing but exercise. Wrench first.'); return true; }
            return fillCan();
          }
          if (item === 'rag') { say('Wipe the drum? The drum is fine. The lens is the sooty one.'); return true; }
          say('That doesn\'t help with the drum.'); return true;
        } },
      { id: 'lifering', name: 'life ring', x: 216, y: 158, w: 104, h: 104, wx: 268, wy: 530,
        look: function () { say('For emergencies. Tonight\'s emergency is a lamp, not a swim. Let\'s keep it that way.'); },
        act: function () { say('Leave it hanging. It\'s doing its job by being there.'); } },
      { id: 'tidechart', name: 'tide chart', x: 170, y: 244, w: 96, h: 118, wx: 230, wy: 540,
        look: function () { say('High tide just after midnight. The ship comes in on it, lamp or no lamp. Lamp, then.'); },
        act: function () { say('Bram\'s handwriting: "MIDNIGHT — MIND HER." Underlined three times.'); } },
    ],
  };

  function fixTap() {
    LK.setFlag('tapFixed');
    sfx('ratchet');
    say('Wrench on, heave… there! The tap turns. Oil, sweet oil.');
    return true;
  }

  function fillCan() {
    LK.take('oilCan');
    LK.give('oilFull');
    LK.setFlag('filledCan');
    sfx('pour');
    say('Filled to the brim. Careful now — up the tower, no sloshing.');
    return true;
  }

  // --- lamp room ---------------------------------------------------------------

  var lamp = {
    walk: { minY: 500, maxY: 584, minX: 70, maxX: 1210 },
    hotspots: [
      { id: 'stairs', name: 'stairs down', x: 46, y: 392, w: 198, h: 208, wx: 270, wy: 556,
        look: function () { say('Ninety-eight steps down to the yard. I counted once. Never again.'); },
        act: function () { sfx('creak'); go('yard', 380, 560); } },
      { id: 'telescope', name: 'telescope', x: 272, y: 372, w: 150, h: 180, wx: 340, wy: 566,
        look: function () { say('Through the glass: the mail ship, riding the swell, lights bright. She\'s trusting us.'); },
        act: function () { say('She\'s closer than I\'d like. Lamp. Now.'); } },
      { id: 'lens', name: 'the great lens', x: 478, y: 150, w: 324, h: 282, wx: 640, wy: 566,
        look: function () {
          say(LK.flag('lampLit') ? 'She burns! Look at her — a small sun in a brass cage.'
            : LK.flag('lensClean') ? 'Clean as a window in spring. She\'s ready for oil and a match.'
            : 'The great lens, filmed with soot where the storm blew smoke back. It wants a gentle wipe.');
        },
        act: function () {
          if (LK.flag('lampLit')) { say('Burning bright. Now she wants cranking so the beam turns.'); return; }
          if (!LK.flag('lensClean') && LK.has('rag')) return cleanLens();
          if (LK.has('matches')) return lightLamp();
          say(LK.flag('lensClean') ? 'Clean and ready. Oil in the reservoir, then a match to the wick.'
            : 'Sooty. A rag would fix that — hook by the cottage door.');
        },
        use: function (item) {
          if (item === 'rag') return LK.flag('lensClean') ? (say('Already gleaming. Bram would approve.'), true) : cleanLens();
          if (item === 'matches') return lightLamp();
          if (item === 'oilFull') { say('Oil goes in the reservoir, not on the lens. Bram would faint.'); return true; }
          say('Not on the lens. Gentle, remember?'); return true;
        } },
      { id: 'reservoir', name: 'oil reservoir', x: 376, y: 404, w: 128, h: 164, wx: 470, wy: 572,
        look: function () {
          say(LK.flag('oilPoured') ? 'Sight-glass says full. She\'ll burn till dawn and beyond.'
            : 'The reservoir, sight-glass empty. It wants a full can of lamp oil.');
        },
        act: function () {
          if (LK.flag('oilPoured')) { say('Full already. No topping-up heroics tonight.'); return; }
          if (LK.has('oilFull')) return pourOil();
          say(LK.has('oilCan') ? 'The can\'s empty. Boathouse drum, wrench on the tap, fill her up.'
            : 'It wants lamp oil. Can\'s on the cottage shelf, drum\'s in the boathouse.');
        },
        use: function (item) {
          if (item === 'oilFull') return pourOil();
          if (item === 'oilCan') { say('Empty can, empty reservoir. The boathouse drum fixes one of those.'); return true; }
          say('That doesn\'t go in the reservoir.'); return true;
        } },
      { id: 'crankSocket', name: 'crank socket', x: 748, y: 442, w: 128, h: 120, wx: 800, wy: 572,
        look: function () {
          say(LK.flag('crankFitted') ? 'Crank fitted and ready. Turn her and the beam sweeps the sea.'
            : 'The crank socket, empty. The handle should be right here. It is very much not right here.');
        },
        act: function () {
          if (LK.flag('crankFitted')) return turnCrank();
          if (LK.has('crank')) return fitCrank();
          sfx('deny');
          say('No handle. Something shiny and crank-shaped is missing. Bram said check the gallery nest…');
        },
        use: function (item) {
          if (item === 'crank' && !LK.flag('crankFitted')) return fitCrank();
          if (item === 'wrench') { say('The socket isn\'t stuck, it\'s empty. It wants its handle.'); return true; }
          say('That doesn\'t fit the socket.'); return true;
        } },
      { id: 'galleryDoor', name: 'gallery door', x: 1066, y: 196, w: 154, h: 356, wx: 1040, wy: 556,
        look: function () { say('Out to the gallery balcony — wind, rain, and whatever\'s nesting out there.'); },
        act: function () { sfx('creak'); go('gallery', 330, 556); } },
    ],
  };

  function cleanLens() {
    LK.setFlag('lensClean');
    sfx('wipe');
    say('Top to bottom, gentle… there. The prisms shine like they remember the sun.');
    return true;
  }

  function pourOil() {
    LK.take('oilFull');
    LK.setFlag('oilPoured');
    sfx('pour');
    say('In it goes. Sight-glass rising… full. She\'s fed.');
    return true;
  }

  function lightLamp() {
    if (LK.flag('lampLit')) { say('Already lit. Crank her!'); return true; }
    if (!LK.flag('oilPoured')) { say('A match to a dry wick just makes smoke. Oil first — reservoir, full can.'); return true; }
    if (!LK.flag('lensClean')) { say('Light her sooty and she\'ll smoke worse. Rag first, gentle wipe.'); return true; }
    LK.setFlag('lampLit');
    sfx('match');
    setTimeout(function () { sfx('whoomph'); }, 300);
    say('She catches — oh, look at her burn! Now the crank, turn the beam!', 4);
    return true;
  }

  function fitCrank() {
    LK.take('crank');
    LK.setFlag('crankFitted');
    sfx('unlock');
    say(LK.flag('lampLit') ? 'Crank fitted! Now turn — turn!' : 'The crank slides home with a clunk. Light her, then turn.');
    return true;
  }

  function turnCrank() {
    if (!LK.flag('lampLit')) {
      sfx('ratchet');
      say('The lens turns, dark and stately. Pointless without a flame. Light her first.');
      return true;
    }
    sfx('ratchet');
    say('Round she goes — the beam sweeps out over the water!', 3);
    setTimeout(function () {
      sfx('horn');
      LK.S.screen = 'ending';
      LK.S.endingAt = performance.now();
      LK.S.finishedMs = Date.now() - (LK.S.startedAt || Date.now());
      LK.audio.ambience();
    }, 1500);
    return true;
  }

  // --- gallery -----------------------------------------------------------------

  var gallery = {
    walk: { minY: 500, maxY: 584, minX: 320, maxX: 1220 },
    hotspots: [
      { id: 'lampDoor', name: 'door to the lamp room', x: 68, y: 190, w: 150, h: 322, wx: 330, wy: 556,
        look: function () { say('Back inside, where it\'s merely freezing instead of horizontal-rain freezing.'); },
        act: function () { sfx('creak'); go('lamp', 1010, 556); } },
      { id: 'nest', name: 'gull\'s nest', x: 888, y: 356, w: 180, h: 110, wx: 920, wy: 556,
        look: function () {
          say(LK.flag('tookCrank') ? 'Twigs, rope, a bottle cap, and one very smug gull nearby.'
            : LK.flag('gullFed') ? 'The nest, unguarded at last — and there\'s the crank handle, glinting.'
            : 'A nest of twigs and stolen treasures. Something metal glints in it — crank-shaped!');
        },
        act: function () {
          if (LK.flag('tookCrank')) { say('Got the crank. The nest keeps its bottle cap. Fair trade.'); return; }
          if (LK.flag('gullFed')) {
            pickup('crank', 'tookCrank', 'The crank handle! Cold, heavy, and exactly where Bram said shiny things end up.');
            return;
          }
          LK.setFlag('triedGrab');
          sfx('squawk');
          say('OW — no. The gull defends her hoard like a tiny feathered dragon. Bribery, Wren. Fish.');
        },
        use: function (item) {
          if (item === 'fish') return feedGull();
          say('The gull eyes that with deep suspicion.'); return true;
        } },
      { id: 'galleryGull', name: 'the gallery gull', x: 900, y: 322, w: 150, h: 110, wx: 920, wy: 556,
        gone: function () { return LK.flag('gullFed'); },
        look: function () { say('Her ladyship. Keeper of the nest, thief of crank handles, undefeated.'); },
        act: function () { sfx('squawk'); say('She screams. I scream internally. We understand each other.'); },
        talk: function () { sfx('squawk'); LK.talk({ who: 'Gull', text: 'KRAA-KRAA. (Translation: the shiny is mine. Bring tribute.)' }); },
        use: function (item) {
          if (item === 'fish') return feedGull();
          say('She wants tribute, and tribute is fish. Boathouse crate.'); return true;
        } },
      { id: 'seaView', name: 'the sea', x: 430, y: 330, w: 380, h: 120, wx: 620, wy: 552,
        look: function () { say('The mail ship, rolling toward the rocks with the tide. Midnight, Wren. Move.'); },
        act: function () { say('Waving won\'t help her. The lamp will.'); } },
    ],
  };

  function feedGull() {
    LK.take('fish');
    LK.setFlag('gullFed');
    sfx('happyGull');
    say('One mackerel, your ladyship. …She\'s off to eat it on the rail. The nest is mine!', 4);
    setTimeout(function () { LK.setFlag('fishEaten'); }, 6000);
    return true;
  }

  LK.scenes = { cottage: cottage, yard: yard, boathouse: boathouse, lamp: lamp, gallery: gallery };

  // Item-on-item combinations (click an item, then another item).
  LK.combine = function (a, b) {
    var pair = [a, b].sort().join('+');
    if (pair === 'log+matches') { say('Not in my hands! Log in the grate first, then the match.'); return; }
    if (pair === 'fish+matches') { say('The fish has a diplomatic mission. No grilling the envoy.'); return; }
    if (pair === 'oilCan+wrench' || pair === 'oilFull+wrench') { say('The wrench is for the drum tap, not the can.'); return; }
    if (pair === 'brassKey+wrench') { say('Key opens toolbox, wrench comes out of toolbox. We\'ve done this dance.'); return; }
    say('Those two don\'t combine into anything useful. Yet.');
  };
})();
