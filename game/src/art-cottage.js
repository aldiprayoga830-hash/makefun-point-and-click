// art-cottage.js — the keeper's cottage interior: fireplace, Bram's chair,
// shelf, toolbox and the door to the yard. Hotspot rectangles live in
// scenes.js and mirror the coordinates painted here.

LK.art = LK.art || {};

LK.art.cottage = function (c, t) {
  var P = LK.paint, S = LK.S;
  var lit = LK.flag('fireLit');

  // Walls: warm plaster above, dark wainscot below; floorboards underfoot.
  P.vgrad(c, 0, 0, 1280, 440, [[0, lit ? '#5a4232' : '#4a3a30'], [1, lit ? '#6e5138' : '#57453a']]);
  P.planks(c, 0, 440, 1280, 160, '#5d4028', true, 31);
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.fillRect(0, 434, 1280, 8);
  // Ceiling beams.
  c.fillStyle = '#3a281a';
  [120, 470, 820, 1140].forEach(function (x) { c.fillRect(x, 0, 34, 54); });
  c.fillRect(0, 0, 1280, 16);

  window_(c, t);
  painting(c);
  cottageFireplace(c, t, lit);
  cottageShelf(c);
  cottageToolbox(c);
  cottageDoor(c, t);
  cottageRug(c);

  // Bram in his chair, Miso asleep on the rug.
  LK.cast.bram(c, 762, 528, 1.06, t);
  LK.cast.cat(c, 520, 556, 1.05, t);

  // Firelight (or its absence) washes the room.
  if (lit) {
    var flick = 0.30 + Math.sin(t / 130) * 0.035 + Math.sin(t / 47) * 0.02;
    P.glow(c, 195, 420, 560, 'rgba(255,160,60,0.85)', flick);
    P.glow(c, 195, 430, 240, 'rgba(255,205,110,0.9)', 0.4);
  } else {
    P.vgrad(c, 0, 0, 1280, 600, [[0, 'rgba(10,16,28,0.28)'], [1, 'rgba(10,16,28,0.10)']]);
    P.glow(c, 512, 190, 300, 'rgba(150,180,225,0.5)', 0.16); // cold window light
  }
  // Vignette.
  P.glow(c, 640, 300, 900, 'rgba(0,0,0,0)', 0);
  var vg = c.createRadialGradient(640, 300, 420, 640, 300, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 1280, 600);

  function window_(c, t) {
    // Arched window: storm sea beyond, rain streaking the glass.
    c.fillStyle = '#2e2015';
    P.rr(c, 418, 78, 190, 232, 16); c.fill();
    c.save();
    P.rr(c, 430, 90, 166, 208, 10); c.clip();
    P.nightSky(c, 430, 90, 166, 120, t);
    P.moon(c, 548, 128, 17);
    P.sea(c, 430, 196, 166, 102, t, 548);
    P.rain(c, t, 40, 0.5);
    c.restore();
    c.strokeStyle = '#2e2015'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(513, 90); c.lineTo(513, 298); c.stroke();
    c.beginPath(); c.moveTo(430, 194); c.lineTo(596, 194); c.stroke();
    c.fillStyle = '#3d2b1a';
    c.fillRect(408, 306, 210, 14);
    // A plant on the sill, bravely alive.
    c.fillStyle = '#a8502f';
    c.beginPath(); c.moveTo(552, 306); c.lineTo(584, 306); c.lineTo(578, 282); c.lineTo(558, 282); c.closePath(); c.fill();
    c.strokeStyle = '#3f7a3a'; c.lineWidth = 4; c.lineCap = 'round';
    [[-14, -26], [0, -34], [14, -24]].forEach(function (d) {
      c.beginPath(); c.moveTo(568, 284);
      c.quadraticCurveTo(568 + d[0] * 0.5, 284 + d[1] * 0.6, 568 + d[0], 284 + d[1]); c.stroke();
    });
  }

  function painting(c) {
    // The great lamp in better weather, painted by Bram's late wife.
    c.fillStyle = '#8a6a2f';
    P.rr(c, 142, 62, 186, 136, 6); c.fill();
    c.save();
    c.beginPath(); c.rect(154, 74, 162, 112); c.clip();
    P.vgrad(c, 154, 74, 162, 112, [[0, '#f7c873'], [0.55, '#e8875a'], [1, '#7a4a63']]);
    c.fillStyle = '#fff2cf';
    c.beginPath(); c.arc(268, 118, 17, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a5a75';
    c.fillRect(154, 148, 162, 38);
    // lighthouse silhouette
    c.fillStyle = '#2c3242';
    c.beginPath();
    c.moveTo(196, 186); c.lineTo(204, 104); c.lineTo(222, 104); c.lineTo(230, 186);
    c.closePath(); c.fill();
    c.fillRect(200, 92, 26, 14);
    c.fillStyle = '#ffe9a8';
    c.beginPath(); c.arc(213, 99, 6, 0, Math.PI * 2); c.fill();
    c.restore();
  }
};

function cottageFireplace(c, t, lit) {
  var P = LK.paint;
  // Stone chimney breast and hearth.
  P.stoneWall(c, 56, 196, 288, 330, '#6b5a4e', 5);
  c.fillStyle = '#57473c';
  c.fillRect(40, 512, 320, 20);
  // Mantel beam with matches, a clock and a photograph.
  c.fillStyle = '#4a3421';
  c.fillRect(44, 238, 312, 20);
  c.fillStyle = '#5d422a';
  c.fillRect(44, 238, 312, 6);
  if (!LK.flag('tookMatches')) {
    c.fillStyle = '#c23b2e';
    P.rr(c, 108, 214, 58, 26, 4); c.fill();
    c.fillStyle = '#f3e2c2';
    c.fillRect(114, 220, 46, 14);
    c.fillStyle = '#7a241b';
    c.font = '700 11px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('MATCHES', 137, 231);
    c.strokeStyle = '#e8c98a'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(158, 214); c.lineTo(172, 198); c.stroke();
    c.fillStyle = '#c23b2e';
    c.beginPath(); c.arc(173, 197, 4.5, 0, Math.PI * 2); c.fill();
  }
  // Clock, stopped at eleven — midnight is coming either way.
  c.fillStyle = '#3a281a';
  c.beginPath(); c.arc(282, 212, 27, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f3ead2';
  c.beginPath(); c.arc(282, 212, 22, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#33302a'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(282, 212); c.lineTo(282, 196); c.stroke();
  c.beginPath(); c.moveTo(282, 212); c.lineTo(271, 205); c.stroke();
  // Framed photograph of a younger Bram and a woman laughing.
  c.fillStyle = '#8a6a2f';
  P.rr(c, 196, 196, 44, 42, 3); c.fill();
  c.fillStyle = '#cfe0ea';
  c.fillRect(200, 200, 36, 34);
  c.fillStyle = '#33526b';
  c.beginPath(); c.arc(212, 218, 7, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#a8502f';
  c.beginPath(); c.arc(227, 219, 6.5, 0, Math.PI * 2); c.fill();

  // Firebox: arched opening, logs, flames when lit.
  c.fillStyle = '#17100b';
  c.beginPath();
  c.moveTo(104, 512);
  c.lineTo(104, 372);
  c.quadraticCurveTo(200, 306, 296, 372);
  c.lineTo(296, 512);
  c.closePath(); c.fill();
  var hasLog = LK.flag('logInFire') || lit;
  if (hasLog) {
    c.fillStyle = '#4a2f1a';
    P.rr(c, 138, 472, 124, 26, 12); c.fill();
    c.fillStyle = '#5d3a20';
    P.rr(c, 156, 448, 104, 24, 11); c.fill();
    c.fillStyle = '#c9a06a';
    c.beginPath(); c.arc(262, 485, 12, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(260, 460, 11, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = '#8d8578';
    c.beginPath(); c.ellipse(200, 500, 74, 14, 0, 0, Math.PI * 2); c.fill();
  }
  if (lit) {
    for (var i = 0; i < 7; i++) {
      var fx = 148 + i * 17;
      var fh = 74 + Math.sin(t / 140 + i * 2.1) * 20 + Math.sin(t / 53 + i) * 9;
      flame(c, fx, 478, 17, fh, '#f2762e');
      flame(c, fx, 478, 10, fh * 0.68, '#f9b23e');
      flame(c, fx, 478, 5.5, fh * 0.42, '#ffe9a8');
    }
    // Rising sparks.
    c.fillStyle = 'rgba(255,190,90,0.9)';
    for (var k = 0; k < 12; k++) {
      var sx = 140 + ((k * 47 + t * 0.03) % 120);
      var sy = 460 - ((k * 83 + t * 0.09) % 150);
      c.fillRect(sx, sy, 3, 3);
    }
  }
  // Kettle on the hearth edge.
  c.fillStyle = '#2c343e';
  c.beginPath(); c.ellipse(372, 494, 30, 24, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2c343e'; c.lineWidth = 6;
  c.beginPath(); c.arc(372, 478, 20, Math.PI, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(398, 486); c.lineTo(418, 472); c.stroke();
  if (lit) {
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(420, 466);
    c.quadraticCurveTo(412, 448, 422, 432 + Math.sin(t / 280) * 4);
    c.stroke();
  }
}

function flame(c, x, baseY, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - w, baseY);
  c.quadraticCurveTo(x - w * 0.7, baseY - h * 0.55, x, baseY - h);
  c.quadraticCurveTo(x + w * 0.7, baseY - h * 0.55, x + w, baseY);
  c.quadraticCurveTo(x, baseY - h * 0.16, x - w, baseY);
  c.fill();
}

function cottageShelf(c) {
  var P = LK.paint;
  // Two shelves: jars, books, and the empty oil can (until taken).
  [196, 268].forEach(function (y) {
    c.fillStyle = '#4a3421';
    c.fillRect(898, y, 204, 12);
    c.fillStyle = '#5d422a';
    c.fillRect(898, y, 204, 4);
  });
  var jarCols = ['#7a9a5b', '#b87333', '#5b7a9a', '#9a5b6e'];
  jarCols.forEach(function (col, i) {
    var x = 916 + i * 44;
    c.fillStyle = col;
    P.rr(c, x, 158, 32, 38, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(x + 5, 163, 6, 28);
    c.fillStyle = '#3a281a';
    c.fillRect(x + 3, 150, 26, 9);
  });
  // Books leaning on the lower shelf.
  var bookCols = ['#8a3324', '#2e5a4c', '#33526b', '#7a5a1e', '#5d2f33'];
  bookCols.forEach(function (col, i) {
    c.save();
    c.translate(922 + i * 24, 268);
    if (i === 4) c.rotate(0.22);
    c.fillStyle = col;
    c.fillRect(0, -52, 19, 52);
    c.fillStyle = 'rgba(255,240,200,0.7)';
    c.fillRect(2, -46, 15, 4);
    c.restore();
  });
  if (!LK.flag('tookOilCan')) {
    oilCanShape(c, 1046, 268, 1, false);
  }
}

// The oil can, drawn both on the shelf and (smaller) as an inventory icon.
function oilCanShape(c, x, baseY, s, full) {
  var P = LK.paint;
  c.save();
  c.translate(x, baseY);
  c.scale(s, s);
  c.fillStyle = full ? '#8a6a1e' : '#7d8894';
  P.rr(c, -24, -52, 48, 52, 7); c.fill();
  c.fillStyle = full ? '#a8822a' : '#98a4b0';
  P.rr(c, -24, -52, 48, 14, 7); c.fill();
  c.strokeStyle = full ? '#6e5516' : '#5d6874';
  c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(16, -48); c.lineTo(38, -72); c.stroke();  // spout
  c.beginPath(); c.arc(-24, -34, 13, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); // handle
  c.fillStyle = '#f3ead2';
  P.rr(c, -15, -36, 30, 22, 3); c.fill();
  c.fillStyle = '#7a4a12';
  c.font = '700 12px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('OIL', 0, -21);
  c.restore();
}
LK.paint.oilCan = oilCanShape;

function cottageToolbox(c) {
  var P = LK.paint;
  var open = LK.flag('toolboxOpen');
  LK.cast.shadow(c, 1040, 548, 92);
  // Red steel box; lid swings up once unlocked.
  c.fillStyle = '#8f2f26';
  P.rr(c, 958, 486, 164, 62, 8); c.fill();
  c.fillStyle = '#a83a2f';
  P.rr(c, 958, 486, 164, 16, 8); c.fill();
  if (open) {
    c.save();
    c.translate(958, 486);
    c.rotate(-1.85);
    c.fillStyle = '#8f2f26';
    P.rr(c, 0, -34, 164, 34, 8); c.fill();
    c.restore();
    c.fillStyle = '#2c1c14';
    c.fillRect(966, 478, 148, 12);
    if (!LK.flag('tookWrench')) {
      // The wrench glints inside, waiting.
      c.save();
      c.translate(1040, 474);
      c.rotate(-0.16);
      wrenchShape(c, 0, 0, 1);
      c.restore();
    }
  } else {
    c.fillStyle = '#a83a2f';
    P.rr(c, 958, 456, 164, 34, 9); c.fill();
    c.strokeStyle = '#5d1d16'; c.lineWidth = 5;
    c.beginPath(); c.arc(1040, 456, 26, Math.PI, Math.PI * 2); c.stroke();
    // Padlock.
    c.fillStyle = '#c9a227';
    P.rr(c, 1026, 478, 28, 26, 5); c.fill();
    c.strokeStyle = '#8a6f16'; c.lineWidth = 5;
    c.beginPath(); c.arc(1040, 480, 10, Math.PI, Math.PI * 2); c.stroke();
    c.fillStyle = '#4a3808';
    c.beginPath(); c.arc(1040, 490, 4.5, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fillRect(966, 506, 148, 5);
}

// A wrench, shared by the toolbox and the inventory icon.
function wrenchShape(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#aeb9c4';
  c.beginPath();
  c.arc(-34, 0, 15, 0.7, Math.PI * 2 - 0.7);
  c.lineTo(-8, -6);
  c.lineTo(44, -6);
  c.quadraticCurveTo(56, 0, 44, 6);
  c.lineTo(-8, 6);
  c.closePath(); c.fill();
  c.fillStyle = '#7d8894';
  c.beginPath(); c.arc(38, 0, 4, 0, Math.PI * 2); c.fill();
  c.restore();
}
LK.paint.wrench = wrenchShape;

function cottageDoor(c, t) {
  var P = LK.paint;
  // Heavy door to the yard; storm light leaks under it, rain rattles it.
  var rattle = Math.sin(t / 90) * (Math.sin(t / 1700) > 0.6 ? 1.2 : 0.25);
  c.save();
  c.translate(rattle, 0);
  c.fillStyle = '#33241a';
  c.fillRect(1146, 158, 128, 378);
  P.planks(c, 1156, 168, 108, 368, '#4f6b4a', false, 17);
  c.strokeStyle = '#2c3d2a'; c.lineWidth = 7;
  c.strokeRect(1172, 196, 76, 120);
  c.strokeRect(1172, 348, 76, 140);
  c.fillStyle = '#c9a227';
  c.beginPath(); c.arc(1182, 362, 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a6f16';
  c.beginPath(); c.arc(1182, 362, 4.5, 0, Math.PI * 2); c.fill();
  // Porthole window with rain beyond.
  c.fillStyle = '#14273e';
  c.beginPath(); c.arc(1210, 232, 27, 0, Math.PI * 2); c.fill();
  c.save();
  c.beginPath(); c.arc(1210, 232, 27, 0, Math.PI * 2); c.clip();
  P.rain(c, t, 22, 0.55);
  c.restore();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 6;
  c.beginPath(); c.arc(1210, 232, 27, 0, Math.PI * 2); c.stroke();
  c.restore();
  c.fillStyle = 'rgba(170,200,235,0.35)';
  c.fillRect(1152, 534, 116, 4);

  // Hook by the door with the cleaning rag (until taken).
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.arc(1112, 292, 10, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
  if (!LK.flag('tookRag')) {
    c.fillStyle = '#d8cfb8';
    c.beginPath();
    c.moveTo(1092, 296);
    c.lineTo(1132, 296);
    c.lineTo(1126, 372);
    c.quadraticCurveTo(1112, 360, 1102, 376);
    c.quadraticCurveTo(1094, 340, 1092, 296);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(140,125,95,0.7)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(1104, 300); c.lineTo(1106, 362); c.stroke();
    c.beginPath(); c.moveTo(1118, 300); c.lineTo(1118, 356); c.stroke();
    c.fillStyle = '#b8433a';
    c.fillRect(1092, 296, 40, 9);
  }
}

function cottageRug(c) {
  c.save();
  c.translate(520, 552);
  c.scale(1, 0.30);
  var rings = ['#7a3b34', '#a8563e', '#d8b98a', '#5d6e52', '#8a4a3a'];
  rings.forEach(function (col, i) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(0, 0, 210 - i * 34, 0, Math.PI * 2);
    c.fill();
  });
  c.restore();
}
