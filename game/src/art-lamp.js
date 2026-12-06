// art-lamp.js — the lamp room with its great Fresnel lens, the gallery
// balcony where the gull nests, and the title / ending paintings.

LK.art.lamp = function (c, t) {
  var P = LK.paint;
  var lit = LK.flag('lampLit');

  // Curved stone wall; a ring of storm windows above.
  P.stoneWall(c, 0, 0, 1280, 600, lit ? '#5d5648' : '#4c4a52', 53);
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.fillRect(0, 0, 90, 600);
  c.fillRect(1190, 0, 90, 600);
  // Floor: iron plates with rivets.
  P.vgrad(c, 0, 492, 1280, 108, [[0, '#3c4048'], [1, '#2a2e36']]);
  c.fillStyle = 'rgba(255,255,255,0.14)';
  for (var rx = 40; rx < 1280; rx += 92) {
    c.beginPath(); c.arc(rx, 516, 4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(rx, 576, 4, 0, Math.PI * 2); c.fill();
  }

  lampWindows(c, t, lit);
  stairsDown(c);
  galleryDoor(c, t);
  telescope(c);
  lensAssembly(c, t, lit);

  if (lit) {
    P.glow(c, 640, 300, 640, 'rgba(255,214,130,0.9)', 0.42 + Math.sin(t / 300) * 0.04);
  } else {
    P.vgrad(c, 0, 0, 1280, 600, [[0, 'rgba(8,14,26,0.30)'], [1, 'rgba(8,14,26,0.12)']]);
  }
  var vg = c.createRadialGradient(640, 300, 430, 640, 300, 880);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.45)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 1280, 600);
};

function lampWindows(c, t, lit) {
  var P = LK.paint;
  // Five tall panes following the curve of the room.
  var panes = [
    { x: 118, y: 74, w: 150, h: 252 }, { x: 300, y: 52, w: 170, h: 276 },
    { x: 502, y: 42, w: 276, h: 290 },
    { x: 810, y: 52, w: 170, h: 276 }, { x: 1012, y: 74, w: 150, h: 252 },
  ];
  panes.forEach(function (pn, i) {
    c.fillStyle = '#22262e';
    P.rr(c, pn.x - 8, pn.y - 8, pn.w + 16, pn.h + 16, 12); c.fill();
    c.save();
    P.rr(c, pn.x, pn.y, pn.w, pn.h, 8); c.clip();
    P.nightSky(c, pn.x, pn.y, pn.w, pn.h * 0.55, t + i * 700);
    if (i === 2) P.moon(c, pn.x + pn.w * 0.72, pn.y + 62, 24);
    P.sea(c, pn.x, pn.y + pn.h * 0.55, pn.w, pn.h * 0.45, t, i === 2 ? pn.x + pn.w * 0.72 : undefined);
    if (i === 3) shipLights(c, pn.x + 86, pn.y + pn.h * 0.62, 0.42, t);
    P.rain(c, t, 26, 0.5);
    if (lit) {
      c.fillStyle = 'rgba(255,220,150,0.20)';
      c.fillRect(pn.x, pn.y, pn.w, pn.h);
    }
    c.restore();
    c.strokeStyle = '#22262e'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(pn.x + pn.w / 2, pn.y); c.lineTo(pn.x + pn.w / 2, pn.y + pn.h); c.stroke();
  });
}

function stairsDown(c) {
  var P = LK.paint;
  // The stairwell dropping back to the yard door, rope handrail.
  c.fillStyle = '#14181f';
  c.beginPath();
  c.moveTo(52, 600); c.lineTo(52, 420); c.lineTo(238, 420); c.lineTo(238, 600);
  c.closePath(); c.fill();
  for (var i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#3c4048' : '#454a54';
    c.fillRect(58 + i * 6, 448 + i * 32, 174 - i * 12, 14);
  }
  c.strokeStyle = '#b39b6d'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(66, 404); c.quadraticCurveTo(150, 446, 230, 404); c.stroke();
  c.fillStyle = '#2c343e';
  c.fillRect(58, 392, 12, 66);
  c.fillRect(222, 392, 12, 66);
  c.fillStyle = '#e8dcc0';
  P.rr(c, 92, 352, 108, 30, 4); c.fill();
  c.fillStyle = '#3a2c1c';
  c.font = '700 16px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('STAIRS ↓', 146, 373);
}

function galleryDoor(c, t) {
  var P = LK.paint;
  // Iron door out to the gallery balcony, porthole streaming with rain.
  c.fillStyle = '#22262e';
  P.rr(c, 1072, 238, 142, 314, 10); c.fill();
  P.planks(c, 1082, 248, 122, 294, '#3f5a52', false, 59);
  c.fillStyle = '#101c2a';
  c.beginPath(); c.arc(1143, 322, 34, 0, Math.PI * 2); c.fill();
  c.save();
  c.beginPath(); c.arc(1143, 322, 34, 0, Math.PI * 2); c.clip();
  P.nightSky(c, 1109, 288, 68, 68, t);
  P.rain(c, t, 16, 0.6);
  c.restore();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 7;
  c.beginPath(); c.arc(1143, 322, 34, 0, Math.PI * 2); c.stroke();
  // Wheel handle.
  c.strokeStyle = '#c9a227'; c.lineWidth = 7;
  c.beginPath(); c.arc(1143, 448, 30, 0, Math.PI * 2); c.stroke();
  for (var i = 0; i < 3; i++) {
    var a = i * Math.PI / 3 + 0.4;
    c.beginPath();
    c.moveTo(1143 - Math.cos(a) * 30, 448 - Math.sin(a) * 30);
    c.lineTo(1143 + Math.cos(a) * 30, 448 + Math.sin(a) * 30);
    c.stroke();
  }
  c.fillStyle = '#e8dcc0';
  P.rr(c, 1086, 202, 114, 30, 4); c.fill();
  c.fillStyle = '#3a2c1c';
  c.font = '700 16px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('GALLERY →', 1143, 223);
}

function telescope(c) {
  // Bram's telescope on its tripod, aimed at the shipping lane.
  c.strokeStyle = '#5d422a'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(330, 452); c.lineTo(296, 548); c.stroke();
  c.beginPath(); c.moveTo(330, 452); c.lineTo(368, 548); c.stroke();
  c.beginPath(); c.moveTo(330, 452); c.lineTo(332, 548); c.stroke();
  c.save();
  c.translate(330, 446);
  c.rotate(-0.42);
  c.fillStyle = '#8a6a2f';
  P_rr(c, -16, -15, 118, 30, 12); c.fill();
  c.fillStyle = '#c9a227';
  P_rr(c, 66, -18, 40, 36, 10); c.fill();
  c.fillStyle = '#7fb3c4';
  c.beginPath(); c.ellipse(106, 0, 7, 14, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5d4a1e';
  P_rr(c, -34, -9, 20, 18, 6); c.fill();
  c.restore();
  function P_rr(c2, x, y, w, h, r) { LK.paint.rr(c2, x, y, w, h, r); }
}

function lensAssembly(c, t, lit) {
  var P = LK.paint;
  var clean = LK.flag('lensClean');
  var cx = 640;

  LK.cast.shadow(c, cx, 566, 210);
  // Pedestal: riveted iron column with a brass collar.
  var g = c.createLinearGradient(cx - 120, 0, cx + 120, 0);
  g.addColorStop(0, '#33383f');
  g.addColorStop(0.5, '#4c525c');
  g.addColorStop(1, '#2c3038');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx - 128, 566); c.lineTo(cx - 92, 438); c.lineTo(cx + 92, 438); c.lineTo(cx + 128, 566);
  c.closePath(); c.fill();
  c.fillStyle = '#8a6a2f';
  c.fillRect(cx - 100, 424, 200, 18);
  c.fillStyle = '#c9a227';
  c.fillRect(cx - 100, 424, 200, 6);

  oilReservoir(c, cx - 196, 566);
  crankSocket(c, cx + 168, 500, t);

  // The great lens: brass frame, stacked prism rings, burner at its heart.
  var ly = 292, lw = 150, lh = 128;
  c.fillStyle = '#6e5516';
  P.rr(c, cx - lw - 16, ly - lh - 22, (lw + 16) * 2, 26, 10); c.fill();   // top cap
  c.beginPath();                                                          // finial
  c.moveTo(cx - 26, ly - lh - 22); c.lineTo(cx, ly - lh - 62); c.lineTo(cx + 26, ly - lh - 22);
  c.closePath(); c.fill();
  c.fillStyle = '#8a6a2f';
  P.rr(c, cx - lw - 16, ly + lh - 4, (lw + 16) * 2, 26, 10); c.fill();    // base ring
  [-1, 1].forEach(function (side) {                                       // frame uprights
    c.fillStyle = '#7a5f1e';
    c.fillRect(cx + side * (lw + 4) - 8, ly - lh, 16, lh * 2);
  });

  // Glass body.
  var glass = c.createLinearGradient(cx - lw, 0, cx + lw, 0);
  if (lit) {
    glass.addColorStop(0, '#f9b23e');
    glass.addColorStop(0.5, '#fff3cf');
    glass.addColorStop(1, '#f2762e');
  } else if (clean) {
    glass.addColorStop(0, '#7fa8bc');
    glass.addColorStop(0.5, '#cfe6f2');
    glass.addColorStop(1, '#5d8698');
  } else {
    glass.addColorStop(0, '#6e6a5c');
    glass.addColorStop(0.5, '#8d8878');
    glass.addColorStop(1, '#57544a');
  }
  c.fillStyle = glass;
  c.beginPath();
  c.moveTo(cx - lw, ly - lh + 18);
  c.quadraticCurveTo(cx - lw - 14, ly, cx - lw, ly + lh - 18);
  c.lineTo(cx + lw, ly + lh - 18);
  c.quadraticCurveTo(cx + lw + 14, ly, cx + lw, ly - lh + 18);
  c.closePath(); c.fill();

  // Prism rings catching the light.
  for (var i = -3; i <= 3; i++) {
    var ry = ly + i * 34;
    var rw = lw - Math.abs(i) * 9;
    c.strokeStyle = lit ? 'rgba(255,255,240,0.85)' : clean ? 'rgba(255,255,255,0.55)' : 'rgba(30,28,22,0.5)';
    c.lineWidth = i === 0 ? 13 : 8;
    c.beginPath();
    c.moveTo(cx - rw, ry);
    c.quadraticCurveTo(cx, ry + 13, cx + rw, ry);
    c.stroke();
  }
  // Vertical facet lines.
  c.strokeStyle = lit ? 'rgba(200,120,30,0.35)' : 'rgba(20,30,40,0.28)';
  c.lineWidth = 3;
  [-96, -48, 0, 48, 96].forEach(function (dx) {
    c.beginPath();
    c.moveTo(cx + dx, ly - lh + 22);
    c.quadraticCurveTo(cx + dx * 1.08, ly, cx + dx, ly + lh - 22);
    c.stroke();
  });

  if (!clean && !lit) {
    // Soot smudges: the storm blew smoke back through the vent.
    var rand = P.rng(71);
    for (var s = 0; s < 30; s++) {
      var sx = cx - lw + 18 + rand() * (lw * 2 - 36);
      var sy = ly - lh + 30 + rand() * (lh * 2 - 60);
      c.fillStyle = 'rgba(24,20,14,' + (0.13 + rand() * 0.22) + ')';
      c.beginPath();
      c.ellipse(sx, sy, 12 + rand() * 26, 8 + rand() * 15, rand(), 0, Math.PI * 2);
      c.fill();
    }
  }

  // Burner flame at the heart of the lens.
  if (lit) {
    var fh = 92 + Math.sin(t / 110) * 9;
    flame(c, cx, ly + 58, 34, fh, '#f2762e');
    flame(c, cx, ly + 58, 21, fh * 0.72, '#f9b23e');
    flame(c, cx, ly + 58, 11, fh * 0.46, '#fff6d8');
  } else {
    c.fillStyle = '#2c2620';
    P.rr(c, cx - 17, ly + 30, 34, 34, 6); c.fill();
    c.fillStyle = '#171310';
    c.fillRect(cx - 5, ly + 12, 10, 20);   // unlit wick
  }
}

function oilReservoir(c, x, baseY) {
  var P = LK.paint;
  var hasOil = LK.flag('oilPoured');
  LK.cast.shadow(c, x, baseY, 66);
  var g = c.createLinearGradient(x - 56, 0, x + 56, 0);
  g.addColorStop(0, '#5d4a2a');
  g.addColorStop(0.5, '#97793c');
  g.addColorStop(1, '#4c3c20');
  c.fillStyle = g;
  P.rr(c, x - 56, baseY - 132, 112, 132, 14); c.fill();
  c.strokeStyle = 'rgba(40,28,10,0.5)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x - 56, baseY - 92); c.lineTo(x + 56, baseY - 92); c.stroke();
  // Filler cap on top, sight-glass on the front showing the level.
  c.fillStyle = '#7a5f1e';
  P.rr(c, x - 20, baseY - 152, 40, 22, 6); c.fill();
  c.fillStyle = '#c9a227';
  P.rr(c, x - 20, baseY - 152, 40, 8, 4); c.fill();
  c.fillStyle = '#1c2733';
  P.rr(c, x - 13, baseY - 112, 26, 86, 8); c.fill();
  if (hasOil) {
    c.fillStyle = '#e8b43c';
    P.rr(c, x - 9, baseY - 66, 18, 36, 5); c.fill();
  }
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 4;
  P.rr(c, x - 13, baseY - 112, 26, 86, 8); c.stroke();
  c.fillStyle = '#f3ead2';
  c.font = '700 15px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('OIL', x, baseY - 140 + 26);
  // Feed pipe running to the pedestal.
  c.strokeStyle = '#7a5f1e'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + 56, baseY - 44);
  c.quadraticCurveTo(x + 96, baseY - 40, x + 118, baseY - 78);
  c.stroke();
}

function crankSocket(c, x, y, t) {
  var P = LK.paint;
  var fitted = LK.flag('crankFitted');
  // Gear housing on the pedestal's flank.
  c.fillStyle = '#3c4048';
  c.beginPath(); c.arc(x, y, 44, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, 44, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.15)';
  for (var i = 0; i < 6; i++) {
    var a = i * Math.PI / 3;
    c.beginPath();
    c.arc(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 4, 0, Math.PI * 2);
    c.fill();
  }
  if (fitted) {
    // The crank itself, slowly turning if the lamp is lit and winding.
    var ang = LK.flag('lampLit') ? t / 900 : 0.7;
    c.strokeStyle = '#aeb9c4'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang) * 58, y + Math.sin(ang) * 58);
    c.stroke();
    c.strokeStyle = '#8a5f36'; c.lineWidth = 15;
    c.beginPath();
    c.moveTo(x + Math.cos(ang) * 58, y + Math.sin(ang) * 58);
    c.lineTo(x + Math.cos(ang) * 58 + 34, y + Math.sin(ang) * 58);
    c.stroke();
    c.fillStyle = '#7d8894';
    c.beginPath(); c.arc(x, y, 13, 0, Math.PI * 2); c.fill();
  } else {
    // Empty square socket, waiting for its handle.
    c.fillStyle = '#14181f';
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    c.fillRect(-13, -13, 26, 26);
    c.restore();
    c.strokeStyle = '#c9a227'; c.lineWidth = 3.5;
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    c.strokeRect(-13, -13, 26, 26);
    c.restore();
  }
}

LK.art.gallery = function (c, t) {
  var P = LK.paint;
  var lit = LK.flag('lampLit');

  P.nightSky(c, 0, 0, 1280, 330, t);
  P.moon(c, 1058, 92, 38);
  P.sea(c, 0, 318, 1280, 282, t, 1058);
  shipLights(c, 838 + Math.sin(t / 4200) * 12, 392, 0.85, t);
  // Rocks and foam below the tower.
  c.fillStyle = '#16222f';
  [[90, 566, 190, 60], [330, 584, 240, 52], [1080, 578, 260, 58]].forEach(function (r) {
    c.beginPath();
    c.moveTo(r[0] - r[2] / 2, 600);
    c.lineTo(r[0] - r[2] / 4, r[1]);
    c.lineTo(r[0] + r[2] / 5, r[1] - 16);
    c.lineTo(r[0] + r[2] / 2, 600);
    c.closePath(); c.fill();
  });
  c.strokeStyle = 'rgba(220,238,255,0.5)';
  c.lineWidth = 3; c.lineCap = 'round';
  for (var i = 0; i < 8; i++) {
    var fx = 60 + i * 160 + Math.sin(t / 700 + i * 2) * 12;
    c.beginPath();
    c.moveTo(fx, 574 + (i % 3) * 8);
    c.quadraticCurveTo(fx + 34, 564 + (i % 3) * 8, fx + 72, 574 + (i % 3) * 8);
    c.stroke();
  }

  // The lamp-room wall behind us, with the door back inside.
  P.stoneWall(c, 0, 40, 300, 470, '#5a565e', 67);
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.fillRect(282, 40, 18, 470);
  c.fillStyle = '#22262e';
  P.rr(c, 74, 196, 138, 314, 10); c.fill();
  P.planks(c, 84, 206, 118, 294, '#3f5a52', false, 59);
  c.fillStyle = lit ? '#ffe9a8' : '#101c2a';
  c.beginPath(); c.arc(143, 286, 32, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6a2f'; c.lineWidth = 7;
  c.beginPath(); c.arc(143, 286, 32, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#c9a227'; c.lineWidth = 6;
  c.beginPath(); c.arc(143, 412, 27, 0, Math.PI * 2); c.stroke();
  // Glowing lamp window above the door when lit.
  c.fillStyle = '#22262e';
  P.rr(c, 84, 66, 118, 104, 10); c.fill();
  c.fillStyle = lit ? '#ffdf94' : '#101c2a';
  P.rr(c, 92, 74, 102, 88, 7); c.fill();
  if (lit) P.glow(c, 143, 118, 240, 'rgba(255,220,140,0.9)', 0.6);

  // Gallery deck and railing.
  P.planks(c, 0, 508, 1280, 92, '#3c4048', true, 73);
  c.fillStyle = 'rgba(190,220,250,0.10)';
  c.fillRect(0, 508, 1280, 10);
  railing(c, t);
  gullNest(c, t);

  P.rain(c, t, 150, 0.4);
  lightning(c, t);
  var vg = c.createRadialGradient(640, 300, 440, 640, 300, 880);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.36)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 1280, 600);
};

function railing(c, t) {
  // Iron railing along the deck edge; the nest sits on a corner post.
  c.strokeStyle = '#22262e';
  c.lineCap = 'round';
  c.lineWidth = 10;
  c.beginPath(); c.moveTo(300, 448); c.lineTo(1280, 448); c.stroke();
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(300, 492); c.lineTo(1280, 492); c.stroke();
  c.lineWidth = 6;
  for (var x = 322; x < 1280; x += 54) {
    c.beginPath(); c.moveTo(x, 448); c.lineTo(x, 512); c.stroke();
  }
  [306, 640, 974, 1258].forEach(function (x) {
    c.fillStyle = '#2c3038';
    c.fillRect(x - 9, 430, 18, 86);
    c.beginPath(); c.arc(x, 428, 12, 0, Math.PI * 2); c.fill();
  });
  c.fillStyle = 'rgba(210,232,255,0.35)';
  c.fillRect(300, 443, 980, 3);
}

function gullNest(c, t) {
  var P = LK.paint;
  var fed = LK.flag('gullFed');
  var tookCrank = LK.flag('tookCrank');
  // A driftwood-and-rope nest wedged on the railing post.
  c.save();
  c.translate(974, 436);
  c.fillStyle = '#6e5636';
  c.beginPath(); c.ellipse(0, 6, 74, 26, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6f45'; c.lineWidth = 5; c.lineCap = 'round';
  var rand = P.rng(83);
  for (var i = 0; i < 22; i++) {
    var a = rand() * Math.PI * 2;
    var r1 = 30 + rand() * 40;
    c.beginPath();
    c.moveTo(Math.cos(a) * r1 * 0.5, Math.sin(a) * 10);
    c.lineTo(Math.cos(a) * r1, Math.sin(a) * 18 - 4);
    c.stroke();
  }
  c.fillStyle = '#4c3a22';
  c.beginPath(); c.ellipse(0, -2, 46, 15, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  if (!tookCrank) {
    // The missing crank handle, glinting among the twigs.
    c.save();
    c.translate(946, 420);
    c.rotate(0.5);
    c.strokeStyle = '#c7d2dc'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(44, 0); c.stroke();
    c.strokeStyle = '#8a5f36'; c.lineWidth = 13;
    c.beginPath(); c.moveTo(44, 0); c.lineTo(76, 0); c.stroke();
    c.fillStyle = '#7d8894';
    c.fillRect(-12, -10, 20, 20);
    c.restore();
    var glint = 0.5 + 0.5 * Math.sin(t / 420);
    P.glow(c, 952, 414, 44, 'rgba(255,240,190,0.95)', 0.35 + glint * 0.4);
    c.strokeStyle = 'rgba(255,246,210,' + (0.4 + glint * 0.6) + ')';
    c.lineWidth = 2.5;
    var gs = 8 + glint * 8;
    c.beginPath();
    c.moveTo(952 - gs, 414); c.lineTo(952 + gs, 414);
    c.moveTo(952, 414 - gs); c.lineTo(952, 414 + gs);
    c.stroke();
  }

  if (fed) {
    // The gull has moved along the rail to enjoy its fish in peace.
    LK.cast.gull(c, 1136, 404, 1.0, t, 'eat', -1);
    if (!LK.flag('fishEaten')) fishShape(c, 1096, 438, 0.8, 0.2);
  } else {
    LK.cast.gull(c, 974, 392, 1.05, t, 'sit', -1);
  }
}

// Title painting: the tower on its cliff, lamp dark, storm rolling in.
LK.art.title = function (c, t) {
  var P = LK.paint;
  P.nightSky(c, 0, 0, 1280, 430, t);
  P.moon(c, 1086, 104, 42);
  P.sea(c, 0, 408, 1280, 312, t, 1086);
  shipLights(c, 1010 + Math.sin(t / 4200) * 10, 478, 0.8, t);

  // Cliff and cottage.
  c.fillStyle = '#1a2836';
  c.beginPath();
  c.moveTo(0, 720); c.lineTo(0, 520); c.lineTo(240, 452); c.lineTo(560, 486);
  c.lineTo(760, 560); c.lineTo(880, 720);
  c.closePath(); c.fill();
  c.fillStyle = '#22364a';
  c.beginPath();
  c.moveTo(0, 560); c.lineTo(240, 492); c.lineTo(560, 522); c.lineTo(720, 590);
  c.lineTo(800, 720); c.lineTo(0, 720);
  c.closePath(); c.fill();
  // Cottage with one warm window.
  P.stoneWall(c, 120, 420, 190, 120, '#5d4c3e', 11);
  c.fillStyle = '#232d38';
  c.beginPath();
  c.moveTo(104, 428); c.lineTo(215, 356); c.lineTo(326, 428);
  c.closePath(); c.fill();
  c.fillStyle = '#ffca6a';
  P.rr(c, 168, 452, 44, 54, 4); c.fill();
  P.glow(c, 190, 480, 120, 'rgba(255,180,90,0.8)', 0.5);
  c.strokeStyle = '#2e2015'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(190, 452); c.lineTo(190, 506); c.stroke();

  // The tower, lamp dark against the storm.
  c.save();
  c.beginPath();
  c.moveTo(430, 540); c.lineTo(472, 150); c.lineTo(572, 150); c.lineTo(614, 540);
  c.closePath(); c.clip();
  P.stoneWall(c, 424, 140, 196, 410, '#7d858f', 9);
  c.fillStyle = '#8f3229';
  c.fillRect(424, 248, 196, 66);
  c.fillRect(424, 404, 196, 66);
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.fillRect(424, 140, 48, 410);
  c.restore();
  // Gallery and lamp room, unlit.
  c.fillStyle = '#22262e';
  c.fillRect(448, 132, 148, 14);
  P.rr(c, 472, 62, 100, 72, 8); c.fill();
  c.fillStyle = '#101c2a';
  P.rr(c, 480, 70, 84, 56, 6); c.fill();
  c.strokeStyle = '#22262e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(522, 70); c.lineTo(522, 126); c.stroke();
  c.fillStyle = '#2c343e';
  c.beginPath();
  c.moveTo(462, 64); c.lineTo(522, 18); c.lineTo(582, 64);
  c.closePath(); c.fill();

  // Foam at the rocks.
  c.strokeStyle = 'rgba(220,238,255,0.55)';
  c.lineWidth = 3.5; c.lineCap = 'round';
  for (var i = 0; i < 7; i++) {
    var fx = 620 + i * 96 + Math.sin(t / 650 + i * 2.2) * 14;
    c.beginPath();
    c.moveTo(fx, 636 + (i % 3) * 18);
    c.quadraticCurveTo(fx + 36, 624 + (i % 3) * 18, fx + 76, 636 + (i % 3) * 18);
    c.stroke();
  }
  P.rain(c, t, 150, 0.38);
  lightning(c, t);
};

// Ending painting: the beam sweeping the sea, the ship answering.
LK.art.ending = function (c, t, elapsed) {
  var P = LK.paint;
  P.nightSky(c, 0, 0, 1280, 380, t);
  P.moon(c, 1140, 88, 36);
  P.sea(c, 0, 360, 1280, 360, t, 1140);

  // Cliff, cottage (firelit now), tower with the lamp burning.
  c.fillStyle = '#1a2836';
  c.beginPath();
  c.moveTo(0, 720); c.lineTo(0, 540); c.lineTo(260, 470); c.lineTo(540, 500);
  c.lineTo(720, 580); c.lineTo(820, 720);
  c.closePath(); c.fill();
  P.stoneWall(c, 96, 448, 176, 108, '#6e5c4c', 11);
  c.fillStyle = '#232d38';
  c.beginPath();
  c.moveTo(82, 456); c.lineTo(184, 390); c.lineTo(286, 456);
  c.closePath(); c.fill();
  c.fillStyle = '#ffca6a';
  P.rr(c, 140, 478, 42, 50, 4); c.fill();
  P.rr(c, 206, 478, 34, 50, 4); c.fill();
  P.glow(c, 184, 504, 150, 'rgba(255,180,90,0.85)', 0.55);

  c.save();
  c.beginPath();
  c.moveTo(392, 556); c.lineTo(432, 178); c.lineTo(528, 178); c.lineTo(568, 556);
  c.closePath(); c.clip();
  P.stoneWall(c, 386, 168, 188, 392, '#8d949c', 9);
  c.fillStyle = '#a83a2f';
  c.fillRect(386, 272, 188, 62);
  c.fillRect(386, 424, 188, 62);
  c.restore();
  c.fillStyle = '#22262e';
  c.fillRect(410, 160, 140, 14);
  P.rr(c, 432, 94, 96, 68, 8); c.fill();
  c.fillStyle = '#fff0bc';
  P.rr(c, 440, 102, 80, 52, 6); c.fill();
  c.fillStyle = '#2c343e';
  c.beginPath();
  c.moveTo(422, 96); c.lineTo(480, 52); c.lineTo(538, 96);
  c.closePath(); c.fill();
  P.glow(c, 480, 128, 260, 'rgba(255,224,150,0.95)', 0.75);

  // The rotating beam, sweeping out over the water.
  var sweep = Math.sin(elapsed / 2600) * 0.42;
  c.save();
  c.translate(480, 128);
  c.rotate(0.30 + sweep);
  var bg = c.createLinearGradient(0, 0, 980, 0);
  bg.addColorStop(0, 'rgba(255,238,180,0.55)');
  bg.addColorStop(1, 'rgba(255,238,180,0)');
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(980, -120);
  c.lineTo(980, 190);
  c.closePath(); c.fill();
  c.restore();
  c.save();
  c.translate(480, 128);
  c.rotate(Math.PI + 0.30 + sweep);
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(700, -90);
  c.lineTo(700, 140);
  c.closePath(); c.fill();
  c.restore();

  // The ship, turning away from the rocks, lights bright.
  shipLights(c, 1108 + Math.sin(elapsed / 3000) * 12, 486, 1.15, t);
  P.glow(c, 1108, 474, 180, 'rgba(255,230,170,0.7)', 0.35);

  // Rain easing off as the storm passes.
  P.rain(c, t, 60, 0.26);
};
