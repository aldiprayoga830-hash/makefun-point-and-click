// input.js — mouse and keys: click floor to walk, click a hotspot to walk
// to it and act, verb bar + inventory selection, dialogue clicks.
// Walking itself (leg swing, arrival actions) updates here too.

LK.input = (function () {
  var VERBS = [
    { id: 'walk', label: 'Walk' },
    { id: 'look', label: 'Look' },
    { id: 'use', label: 'Use' },
    { id: 'talk', label: 'Talk' },
  ];
  LK.verbs = VERBS;
  LK.verbRect = function (i) { return { x: 24 + i * 104, y: 640, w: 96, h: 68 }; };
  LK.muteRect = { x: 1204, y: 640, w: 56, h: 68 };

  function inRect(mx, my, r) {
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  }
  LK.inRect = inRect;

  function hotspots() {
    var sc = LK.scenes[LK.S.scene];
    return sc ? sc.hotspots.filter(function (h) { return !h.gone || !h.gone(); }) : [];
  }

  function hotspotAt(mx, my) {
    var list = hotspots();
    for (var i = list.length - 1; i >= 0; i--) {
      var h = list[i];
      if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
    }
    return null;
  }
  LK.hotspotAt = hotspotAt;

  function walkTo(x, y, pending) {
    var sc = LK.scenes[LK.S.scene];
    var w = LK.S.wren;
    w.tx = Math.max(sc.walk.minX, Math.min(sc.walk.maxX, x));
    w.ty = Math.max(sc.walk.minY, Math.min(sc.walk.maxY, y));
    LK.S.pending = pending || null;
  }

  // Run the right verb on a hotspot once Wren is standing at it.
  function perform(hs) {
    var S = LK.S;
    if (S.selItem) {
      var item = S.selItem;
      S.selItem = null;
      if (hs.use && hs.use(item)) return;
      LK.say('Wren', 'That doesn\'t work on the ' + hs.name + '.');
      LK.audio.sfx.deny();
      return;
    }
    if (S.verb === 'look') { hs.look(); return; }
    if (S.verb === 'talk') {
      if (hs.talk) hs.talk();
      else LK.say('Wren', 'No answer from the ' + hs.name + '. Rude, honestly.');
      return;
    }
    if (S.verb === 'use') {
      if (hs.act) hs.act();
      return;
    }
    // Walk verb = smart act.
    if (hs.act) hs.act();
  }

  function clickScene(mx, my) {
    var S = LK.S;
    var hs = hotspotAt(mx, my);
    if (hs) {
      LK.audio.sfx.click();
      var dx = S.wren.x - hs.wx, dy = S.wren.y - hs.wy;
      if (dx * dx + dy * dy < 26 * 26) perform(hs);
      else walkTo(hs.wx, hs.wy, function () { perform(hs); });
      return;
    }
    if (my < LK.SCENE_H) {
      S.selItem = null;
      walkTo(mx, my, null);
    }
  }

  function clickUI(mx, my) {
    var S = LK.S;
    for (var i = 0; i < VERBS.length; i++) {
      if (inRect(mx, my, LK.verbRect(i))) {
        S.verb = VERBS[i].id;
        S.selItem = null;
        LK.audio.sfx.click();
        return true;
      }
    }
    if (inRect(mx, my, LK.muteRect)) {
      S.muted = !S.muted;
      LK.audio.setMuted(S.muted);
      LK.save();
      return true;
    }
    for (var j = 0; j < S.inv.length; j++) {
      if (inRect(mx, my, LK.invSlot(j))) {
        var id = S.inv[j];
        if (S.selItem && S.selItem !== id) {
          var a = S.selItem;
          S.selItem = null;
          LK.combine(a, id);
        } else if (S.selItem === id) {
          S.selItem = null;
        } else if (S.verb === 'look') {
          LK.say('Wren', lookAtItem(id));
        } else {
          S.selItem = id;
          LK.audio.sfx.click();
        }
        return true;
      }
    }
    return false;
  }

  function lookAtItem(id) {
    var lines = {
      matches: 'A box of matches, dry and ready. Keep away from gulls.',
      log: 'A dry log. It will burn beautifully in the cottage grate.',
      brassKey: 'Bram\'s brass key. It opens the red toolbox.',
      wrench: 'A heavy wrench. Stuck taps fear it.',
      oilCan: 'An empty oil can. The boathouse drum will fix that.',
      oilFull: 'A full can of lamp oil. Heavy, precious, slightly sloshy.',
      rag: 'A soft cleaning rag. For the lens, gentle as you like.',
      fish: 'One mackerel. Tribute for a certain gallery gull.',
      crank: 'The crank handle! It fits the socket on the lamp pedestal.',
    };
    return lines[id] || LK.itemName(id);
  }

  // The sentence line above the UI bar: what a click would do right now.
  LK.sentence = function () {
    var S = LK.S;
    if (S.dlg) return '';
    if (S.selItem) {
      return 'Use ' + LK.itemName(S.selItem) +
        (S.hover ? ' with ' + S.hover.name : S.hoverItem ? ' with ' + LK.itemName(S.hoverItem) : ' with…');
    }
    if (S.hoverItem) return (S.verb === 'look' ? 'Look at ' : 'Use ') + LK.itemName(S.hoverItem);
    if (S.hover) {
      var verb = { walk: 'Walk to', look: 'Look at', use: 'Use', talk: 'Talk to' }[S.verb];
      return verb + ' ' + S.hover.name;
    }
    return { walk: 'Walk', look: 'Look', use: 'Use', talk: 'Talk' }[S.verb];
  };

  function onMove(mx, my) {
    var S = LK.S;
    S.mouse.x = mx; S.mouse.y = my;
    S.hover = (S.screen === 'play' && my < LK.SCENE_H && !S.dlg) ? hotspotAt(mx, my) : null;
    S.hoverItem = null;
    if (S.screen === 'play') {
      for (var j = 0; j < S.inv.length; j++) {
        if (inRect(mx, my, LK.invSlot(j))) { S.hoverItem = S.inv[j]; break; }
      }
    }
  }

  function onClick(mx, my) {
    var S = LK.S;
    LK.audio.init();
    if (S.screen !== 'play') { LK.screenClick(mx, my); return; }
    if (S.dlg) {
      if (S.dlg.choices) {
        for (var i = 0; i < S.dlg.choices.length; i++) {
          if (inRect(mx, my, LK.choiceRect(i))) { LK.dlgChoose(i); return; }
        }
      } else LK.dlgAdvance();
      return;
    }
    if (my >= LK.SCENE_H) { clickUI(mx, my); return; }
    clickScene(mx, my);
  }

  function onKey(key) {
    var S = LK.S;
    LK.audio.init();
    if (key === 'm' || key === 'M') {
      S.muted = !S.muted;
      LK.audio.setMuted(S.muted);
      LK.save();
      return;
    }
    if (S.screen !== 'play') { LK.screenKey(key); return; }
    if (S.dlg) {
      if (key === 'Escape') LK.dlgClose();
      else if (S.dlg.choices && key >= '1' && key <= '3') LK.dlgChoose(Number(key) - 1);
      else if (key === ' ' || key === 'Enter') LK.dlgAdvance();
      return;
    }
    var verbKeys = { w: 'walk', l: 'look', u: 'use', t: 'talk' };
    if (verbKeys[key]) { S.verb = verbKeys[key]; S.selItem = null; }
    if (key === 'Escape') S.selItem = null;
  }

  // Walking: ease toward the target, swing legs, fire the pending action.
  var stepTimer = 0;
  function update(dt) {
    var S = LK.S, w = S.wren;
    if (S.fade > 0) S.fade = Math.max(0, S.fade - dt * 2.2);
    if (S.screen !== 'play' || S.dlg) { w.moving = false; return; }
    var dx = w.tx - w.x, dy = w.ty - w.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 4) {
      w.x = w.tx; w.y = w.ty;
      if (w.moving) {
        w.moving = false;
        if (S.pending) { var p = S.pending; S.pending = null; p(); }
      }
      return;
    }
    var speed = 265;
    var step = Math.min(dist, speed * dt);
    w.x += (dx / dist) * step;
    w.y += (dy / dist) * step;
    if (Math.abs(dx) > 6) w.facing = dx > 0 ? 1 : -1;
    w.moving = true;
    w.phase += dt * 11;
    stepTimer -= dt;
    if (stepTimer <= 0) {
      stepTimer = 0.34;
      LK.audio.sfx.step();
    }
  }

  return { onMove: onMove, onClick: onClick, onKey: onKey, update: update };
})();
