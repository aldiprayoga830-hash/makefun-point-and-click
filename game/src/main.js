// main.js — boot, the render loop, the bottom UI bar (verbs, sentence,
// inventory), and the title / ending screens with their buttons.

(function () {
  var canvas = document.getElementById('game');
  var c = canvas.getContext('2d');
  var P = LK.paint;

  // Screenshot staging (?shot=cover etc.) before anything else.
  var shot = new URLSearchParams(location.search).get('shot');
  if (shot) LK.stageShot(shot);

  function toGame(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * LK.W / r.width,
      y: (ev.clientY - r.top) * LK.H / r.height,
    };
  }
  canvas.addEventListener('mousemove', function (ev) {
    var p = toGame(ev);
    LK.input.onMove(p.x, p.y);
  });
  canvas.addEventListener('click', function (ev) {
    var p = toGame(ev);
    LK.input.onClick(p.x, p.y);
  });
  canvas.addEventListener('touchstart', function (ev) {
    var p = toGame(ev.touches[0]);
    LK.input.onMove(p.x, p.y);
  }, { passive: true });
  window.addEventListener('keydown', function (ev) {
    if (ev.key === ' ') ev.preventDefault();
    LK.input.onKey(ev.key);
  });

  // --- title / ending buttons ------------------------------------------------

  LK.titleButtons = function () {
    var hasSave = !!LK.loadSave();
    var btns = [{ id: 'start', label: '▶  Start the night', x: 830, y: 470, w: 360, h: 62 }];
    if (hasSave) btns.push({ id: 'continue', label: '↻  Continue', x: 830, y: 546, w: 360, h: 62 });
    return btns;
  };

  LK.screenClick = function (mx, my) {
    var S = LK.S;
    if (S.screen === 'title') {
      LK.titleButtons().forEach(function (b) {
        if (!LK.inRect(mx, my, b)) return;
        LK.audio.sfx.click();
        if (b.id === 'start') {
          LK.newGame();
          LK.audio.ambience();
          setTimeout(function () {
            if (LK.S.screen === 'play' && !LK.flag('metBram')) {
              LK.say('Wren', 'The lamp\'s dark and the storm\'s up. Bram first — he\'ll know what to do.', 4.5);
            }
          }, 700);
        } else {
          LK.applySave(LK.loadSave());
          LK.audio.ambience();
        }
      });
    } else if (S.screen === 'ending') {
      var again = { x: 460, y: 612, w: 360, h: 60 };
      if (LK.inRect(mx, my, again)) {
        LK.audio.sfx.click();
        LK.newGame();
        LK.audio.ambience();
      }
    }
  };

  LK.screenKey = function (key) {
    if (LK.S.screen === 'title' && (key === 'Enter' || key === ' ')) {
      var save = LK.loadSave();
      if (save) LK.applySave(save); else LK.newGame();
      LK.audio.ambience();
    }
  };

  // --- drawing -----------------------------------------------------------------

  function drawTitle(t) {
    LK.art.title(c, t);
    c.save();
    c.textAlign = 'left';
    c.shadowColor = 'rgba(0,0,0,0.8)';
    c.shadowBlur = 16;
    c.fillStyle = '#ffe9bd';
    c.font = '700 60px Georgia, serif';
    c.fillText('The Lampkeeper\'s', 664, 150);
    c.fillText('Storm', 664, 224);
    c.shadowBlur = 8;
    c.fillStyle = '#dbe7f5';
    c.font = 'italic 26px Georgia, serif';
    var lines = [
      'A storm has blown the great lamp dark.',
      'Old Bram has twisted his ankle, and the',
      'mail ship is due past the rocks at midnight.',
      'You are Wren, the apprentice. Relight her.',
    ];
    lines.forEach(function (line, i) { c.fillText(line, 670, 292 + i * 36); });
    c.restore();

    LK.titleButtons().forEach(function (b) {
      var hover = LK.inRect(LK.S.mouse.x, LK.S.mouse.y, b);
      c.save();
      c.shadowColor = 'rgba(0,0,0,0.6)';
      c.shadowBlur = 14;
      c.shadowOffsetY = 5;
      P.rr(c, b.x, b.y, b.w, b.h, 14);
      c.fillStyle = hover ? '#f2b33d' : 'rgba(13,22,36,0.92)';
      c.fill();
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      c.strokeStyle = '#f2b33d';
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = hover ? '#2a1c05' : '#ffe9bd';
      c.font = '700 28px Georgia, serif';
      c.textAlign = 'center';
      c.fillText(b.label, b.x + b.w / 2, b.y + 40);
      c.restore();
    });
    c.fillStyle = 'rgba(219,231,245,0.75)';
    c.font = '19px Georgia, serif';
    c.textAlign = 'left';
    c.fillText('Click to walk and use · Look / Talk verbs below · M mutes', 670, 656);
  }

  function drawEnding(t) {
    var S = LK.S;
    var elapsed = t - S.endingAt;
    LK.art.ending(c, t, elapsed);

    // Bram's remembered line, the summary, and play again.
    var bramLine = S.tone === 'brisk'
      ? '"Brisk as a nor\'easter, and she did it. That\'s my keeper." — Bram'
      : '"Kind hands, steady heart. That\'s my keeper." — Bram';
    var gullLine = LK.flag('gullFed')
      ? 'The gull, bribed and content, keeps her bottle cap.'
      : 'The gull keeps her secrets.';
    var mins = Math.floor(S.finishedMs / 60000);
    var secs = Math.floor((S.finishedMs % 60000) / 1000);

    c.save();
    c.shadowColor = 'rgba(0,0,0,0.65)';
    c.shadowBlur = 18;
    c.shadowOffsetY = 6;
    P.rr(c, 240, 392, 800, 204, 18);
    c.fillStyle = 'rgba(13,22,36,0.88)';
    c.fill();
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.strokeStyle = '#f2b33d';
    c.lineWidth = 2.5;
    c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#ffe9bd';
    c.font = '700 44px Georgia, serif';
    c.fillText('The lamp burns again', 640, 452);
    c.fillStyle = '#f6efdd';
    c.font = 'italic 24px Georgia, serif';
    c.fillText('The mail ship sounds her horn and turns for safe water.', 640, 492);
    c.font = '23px Georgia, serif';
    c.fillText(bramLine, 640, 530);
    c.fillStyle = '#bcd2e8';
    c.font = '20px Georgia, serif';
    c.fillText(gullLine + '   ·   ' + mins + 'm ' + (secs < 10 ? '0' : '') + secs +
      's   ·   ' + S.choicesMade + ' choices made', 640, 566);
    c.restore();

    var again = { x: 460, y: 612, w: 360, h: 60 };
    var hover = LK.inRect(S.mouse.x, S.mouse.y, again);
    c.save();
    P.rr(c, again.x, again.y, again.w, again.h, 14);
    c.fillStyle = hover ? '#f2b33d' : 'rgba(13,22,36,0.92)';
    c.fill();
    c.strokeStyle = '#f2b33d';
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = hover ? '#2a1c05' : '#ffe9bd';
    c.font = '700 27px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('↻  Play again', 640, 651);
    c.restore();
  }

  function drawUI(t) {
    var S = LK.S;
    // Bar background: dark wood and brass trim.
    P.vgrad(c, 0, LK.SCENE_H, LK.W, LK.H - LK.SCENE_H, [[0, '#1c2a3c'], [1, '#101a28']]);
    c.fillStyle = '#f2b33d';
    c.fillRect(0, LK.SCENE_H, LK.W, 3);

    // Sentence line.
    c.fillStyle = '#ffe9bd';
    c.font = 'italic 700 24px Georgia, serif';
    c.textAlign = 'left';
    c.fillText(LK.sentence(), 26, LK.SCENE_H + 30);

    // Verb buttons.
    LK.verbs.forEach(function (verb, i) {
      var r = LK.verbRect(i);
      var active = S.verb === verb.id && !S.selItem;
      var hover = LK.inRect(S.mouse.x, S.mouse.y, r);
      P.rr(c, r.x, r.y, r.w, r.h, 12);
      c.fillStyle = active ? '#f2b33d' : hover ? 'rgba(242,179,61,0.30)' : 'rgba(255,255,255,0.07)';
      c.fill();
      c.strokeStyle = active ? '#fff3d6' : 'rgba(242,179,61,0.5)';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = active ? '#2a1c05' : '#ffe9bd';
      c.font = '700 23px Georgia, serif';
      c.textAlign = 'center';
      c.fillText(verb.label, r.x + r.w / 2, r.y + 43);
    });

    // Inventory slots.
    for (var i = 0; i < LK.INV_MAX; i++) {
      var slot = LK.invSlot(i);
      if (slot.x + slot.w > 1196) break;
      var id = S.inv[i];
      var selected = id && S.selItem === id;
      var hovered = id && S.hoverItem === id;
      P.rr(c, slot.x, slot.y, slot.w, slot.h, 12);
      c.fillStyle = selected ? 'rgba(242,179,61,0.35)' : hovered ? 'rgba(242,179,61,0.18)' : 'rgba(255,255,255,0.05)';
      c.fill();
      c.strokeStyle = selected ? '#f2b33d' : 'rgba(242,179,61,0.35)';
      c.lineWidth = selected ? 3 : 1.8;
      c.stroke();
      if (id) LK.drawItemIcon(c, id, slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
    if (S.inv.length === 0) {
      c.fillStyle = 'rgba(219,231,245,0.45)';
      c.font = 'italic 20px Georgia, serif';
      c.textAlign = 'left';
      c.fillText('pockets empty', 470, 680);
    }

    // Mute button.
    var mr = LK.muteRect;
    P.rr(c, mr.x, mr.y, mr.w, mr.h, 12);
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fill();
    c.strokeStyle = 'rgba(242,179,61,0.5)';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = '#ffe9bd';
    c.font = '26px Georgia, serif';
    c.textAlign = 'center';
    c.fillText(S.muted ? '✕' : '♪', mr.x + mr.w / 2, mr.y + 44);
  }

  function drawPlay(t) {
    var S = LK.S;
    LK.art[S.scene](c, t);

    // Hotspot highlights: hovered one, plus forced labels for screenshots.
    var sc = LK.scenes[S.scene];
    sc.hotspots.forEach(function (hs) {
      if (hs.gone && hs.gone()) return;
      var labelled = S.shotLabels && S.shotLabels.indexOf(hs.id) >= 0;
      if (S.hover === hs || labelled) {
        P.hotspotGlow(c, hs, t);
        P.labelTag(c, hs.name, hs.x + hs.w / 2, hs.y - 50, S.hover === hs);
      }
    });

    // Wren, scaled by depth in the scene.
    var w = S.wren;
    var scale = 0.82 + (w.y - 470) / 130 * 0.30;
    LK.cast.wren(c, w.x, w.y, Math.max(0.72, Math.min(1.14, scale)), w.facing, w.phase, w.moving, t);

    if (S.fade > 0) {
      c.fillStyle = 'rgba(5,9,16,' + S.fade + ')';
      c.fillRect(0, 0, LK.W, LK.SCENE_H);
    }
    drawUI(t);
    LK.drawSay(c, t);
    LK.drawDialogue(c, t);
  }

  // --- loop --------------------------------------------------------------------

  var last = performance.now();
  var ambienceTimer = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!LK.S.shotFrozen) LK.input.update(dt);
    else if (LK.S.fade > 0) LK.S.fade = 0;

    var S = LK.S;
    if (S.screen === 'title') drawTitle(now);
    else if (S.screen === 'ending') drawEnding(now);
    else drawPlay(now);

    // Cursor tells the story: pointer over anything usable.
    var pointer = S.screen !== 'play' || S.dlg || S.hover || S.hoverItem ||
      LK.S.mouse.y >= LK.SCENE_H;
    canvas.style.cursor = pointer ? 'pointer' : 'crosshair';

    ambienceTimer -= dt;
    if (ambienceTimer <= 0) {
      ambienceTimer = 1.2;
      LK.audio.ambience();
      // Occasional distant thunder outdoors.
      if (S.screen === 'play' && (S.scene === 'yard' || S.scene === 'gallery') &&
          Math.random() < 0.05) LK.audio.sfx.thunder();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
