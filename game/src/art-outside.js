// art-outside.js — the cliff yard in the rain and the boathouse interior.
// Shared storm dressing: sky, sea, rain, wet stone and puddles.

LK.art.yard = function (c, t) {
  var P = LK.paint;

  P.nightSky(c, 0, 0, 1280, 360, t);
  P.moon(c, 1120, 84, 34);
  // Sea beyond the cliff, and the ship's tiny lights far out.
  P.sea(c, 0, 300, 1280, 150, t, 1120);
  shipLights(c, 905 + Math.sin(t / 4000) * 14, 348, 0.55, t);
  // Rocky headland silhouette.
  c.fillStyle = '#1c2a38';
  c.beginPath();
  c.moveTo(0, 452);
  c.lineTo(300, 428); c.lineTo(620, 446); c.lineTo(940, 424); c.lineTo(1280, 448);
  c.lineTo(1280, 600); c.lineTo(0, 600);
  c.closePath(); c.fill();
  // Wet grass and the stone path between the doors.
  P.vgrad(c, 0, 446, 1280, 154, [[0, '#2c4638'], [1, '#1d3228']]);
  var rand = P.rng(61);
  c.strokeStyle = 'rgba(120,180,140,0.35)';
  c.lineWidth = 2;
  for (var i = 0; i < 130; i++) {
    var gx = rand() * 1280, gy = 452 + rand() * 140;
    var sway = Math.sin(t / 380 + i) * 3;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + sway - 4, gy - 11); c.stroke();
  }
  pathStones(c, t);

  boathouseOutside(c, t);
  lighthouseOutside(c, t);
  cottageOutside(c, t);
  woodpile(c);
  fenceAndGull(c, t);

  P.rain(c, t, 170, 0.42);
  lightning(c, t);
  var vg = c.createRadialGradient(640, 300, 430, 640, 300, 880);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.38)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 1280, 600);
};

function lightning(c, t) {
  // A far-off flash every nine seconds or so, never a jump scare.
  var cycle = (t % 9000) / 9000;
  if (cycle < 0.012 || (cycle > 0.03 && cycle < 0.042)) {
    c.fillStyle = 'rgba(210,228,255,0.16)';
    c.fillRect(0, 0, 1280, 600);
  }
}

function shipLights(c, x, y, s, t) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  var bob = Math.sin(t / 1100) * 3;
  c.translate(0, bob);
  c.fillStyle = '#0d1826';
  c.beginPath();
  c.moveTo(-95, 16); c.lineTo(95, 16); c.lineTo(72, 38); c.lineTo(-70, 38);
  c.closePath(); c.fill();
  c.fillRect(-58, -8, 74, 24);
  c.fillRect(24, -26, 12, 42);           // funnel
  c.fillRect(-84, -44, 5, 60);           // mast
  c.fillStyle = '#ffd98a';
  for (var i = 0; i < 6; i++) c.fillRect(-50 + i * 13, 0, 6, 6);
  c.fillStyle = '#fff3cf';
  c.beginPath(); c.arc(-81, -48, 5, 0, Math.PI * 2); c.fill();
  LK.paint.glow(c, -81, -48, 42, 'rgba(255,240,200,0.8)', 0.55);
  c.fillStyle = '#ff5a4e';
  c.beginPath(); c.arc(88, 10, 4, 0, Math.PI * 2); c.fill();
  c.restore();
}
LK.paint.ship = shipLights;

function pathStones(c, t) {
  var P = LK.paint;
  var stones = [
    [150, 556, 96], [300, 566, 110], [462, 556, 100], [620, 568, 112],
    [782, 556, 100], [940, 566, 108], [1096, 556, 104],
  ];
  stones.forEach(function (st, i) {
    c.fillStyle = i % 2 ? '#4c5a66' : '#55636f';
    c.beginPath();
    c.ellipse(st[0], st[1], st[2] / 2, 17, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(190,220,250,0.20)';
    c.beginPath();
    c.ellipse(st[0] - 8, st[1] - 5, st[2] / 3.2, 8, 0, 0, Math.PI * 2);
    c.fill();
  });
  // Puddles rippling in the rain.
  [[540, 522, 64], [1010, 528, 78], [220, 516, 52]].forEach(function (pd, i) {
    c.fillStyle = 'rgba(90,130,175,0.5)';
    c.beginPath(); c.ellipse(pd[0], pd[1], pd[2] / 2, 10, 0, 0, Math.PI * 2); c.fill();
    for (var r = 0; r < 3; r++) {
      var ph = ((t / 700) + r / 3 + i * 0.37) % 1;
      c.strokeStyle = 'rgba(210,232,255,' + (0.55 * (1 - ph)) + ')';
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(pd[0], pd[1], 6 + ph * pd[2] * 0.42, 2 + ph * 7, 0, 0, Math.PI * 2);
      c.stroke();
    }
  });
}

function boathouseOutside(c, t) {
  var P = LK.paint;
  // Weathered boathouse on the left, warm crack of light at the door.
  P.planks(c, 18, 300, 248, 240, '#4c5a63', false, 21);
  c.fillStyle = '#2c343c';
  c.beginPath();
  c.moveTo(-6, 308); c.lineTo(142, 214); c.lineTo(290, 308);
  c.closePath(); c.fill();
  c.fillStyle = '#39454f';
  c.beginPath();
  c.moveTo(14, 302); c.lineTo(142, 224); c.lineTo(270, 302);
  c.closePath(); c.fill();
  // Big sliding door, slightly ajar.
  P.planks(c, 86, 330, 118, 210, '#5d4a33', false, 23);
  c.strokeStyle = '#3a2c1c'; c.lineWidth = 7;
  c.strokeRect(92, 336, 106, 198);
  c.beginPath(); c.moveTo(92, 336); c.lineTo(198, 534); c.stroke();
  c.fillStyle = 'rgba(255,190,100,0.85)';
  c.fillRect(202, 336, 5, 198);
  P.glow(c, 208, 436, 90, 'rgba(255,180,90,0.7)', 0.35);
  c.fillStyle = '#22282f';
  c.beginPath(); c.arc(188, 438, 8, 0, Math.PI * 2); c.fill();
  // Sign.
  c.fillStyle = '#e8dcc0';
  P.rr(c, 96, 288, 100, 30, 4); c.fill();
  c.fillStyle = '#3a2c1c';
  c.font = '700 17px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('BOATHOUSE', 146, 309);
  // Buoys and a coiled rope by the wall.
  [[38, 496, '#c23b2e'], [66, 512, '#e8e2d2']].forEach(function (b) {
    c.fillStyle = b[2];
    c.beginPath(); c.arc(b[0], b[1], 17, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(b[0] - 17, b[1] - 4, 34, 8);
  });
}

function lighthouseOutside(c, t) {
  var P = LK.paint;
  // The tower rises out of frame; its lamp window is dark (or lit, late).
  var lit = LK.flag('lampLit');
  c.save();
  c.beginPath();
  c.moveTo(292, 545); c.lineTo(322, 60); c.lineTo(438, 60); c.lineTo(468, 545);
  c.closePath(); c.clip();
  P.stoneWall(c, 286, 40, 190, 510, '#8d949c', 9);
  // Red bands, the keeper's pride.
  c.fillStyle = '#a83a2f';
  c.fillRect(286, 150, 190, 74);
  c.fillRect(286, 330, 190, 74);
  c.fillStyle = 'rgba(0,0,0,0.20)';
  c.fillRect(286, 40, 44, 510);
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.fillRect(400, 40, 34, 510);
  c.restore();
  // Lamp-room window near the top.
  c.fillStyle = '#2c343e';
  P.rr(c, 352, 84, 56, 76, 8); c.fill();
  c.fillStyle = lit ? '#ffe9a8' : '#101c2a';
  P.rr(c, 358, 90, 44, 64, 6); c.fill();
  if (lit) P.glow(c, 380, 122, 190, 'rgba(255,220,140,0.9)', 0.55);
  c.strokeStyle = '#2c343e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(380, 90); c.lineTo(380, 154); c.stroke();
  // Arched tower door with a lantern beside it.
  c.fillStyle = '#33241a';
  c.beginPath();
  c.moveTo(330, 545); c.lineTo(330, 402);
  c.quadraticCurveTo(380, 352, 430, 402);
  c.lineTo(430, 545); c.closePath(); c.fill();
  P.planks(c, 338, 392, 84, 153, '#4a5d3a', false, 27);
  c.fillStyle = '#c9a227';
  c.beginPath(); c.arc(408, 472, 9, 0, Math.PI * 2); c.fill();
  lantern(c, 478, 420, t);
}

function lantern(c, x, y, t) {
  var P = LK.paint;
  var sway = Math.sin(t / 800) * 3;
  c.strokeStyle = '#22282f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x, y - 34); c.lineTo(x + sway, y - 12); c.stroke();
  P.glow(c, x + sway, y + 8, 96, 'rgba(255,190,100,0.85)', 0.5);
  c.fillStyle = '#2c343e';
  P.rr(c, x + sway - 15, y - 14, 30, 8, 3); c.fill();
  c.fillStyle = '#ffd98a';
  P.rr(c, x + sway - 12, y - 6, 24, 30, 4); c.fill();
  var fl = Math.sin(t / 120) * 2;
  c.fillStyle = '#fff3cf';
  c.beginPath(); c.ellipse(x + sway, y + 10 + fl * 0.4, 5, 9 + fl, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2c343e'; c.lineWidth = 3;
  P.rr(c, x + sway - 12, y - 6, 24, 30, 4); c.stroke();
  c.fillStyle = '#2c343e';
  P.rr(c, x + sway - 15, y + 24, 30, 7, 3); c.fill();
}
LK.paint.lantern = lantern;

function cottageOutside(c, t) {
  var P = LK.paint;
  // Cottage wall on the right, firelit window, green door.
  P.stoneWall(c, 972, 252, 308, 292, '#6e5c4c', 11);
  c.fillStyle = '#2c343c';
  c.beginPath();
  c.moveTo(948, 262); c.lineTo(1126, 158); c.lineTo(1304, 262);
  c.closePath(); c.fill();
  // Chimney with smoke when the fire is lit.
  c.fillStyle = '#5d4c3e';
  c.fillRect(1186, 128, 46, 92);
  if (LK.flag('fireLit')) {
    for (var i = 0; i < 5; i++) {
      var ph = ((t / 2600) + i / 5) % 1;
      c.fillStyle = 'rgba(200,212,226,' + (0.34 * (1 - ph)) + ')';
      c.beginPath();
      c.arc(1209 + ph * 90, 118 - ph * 84, 13 + ph * 30, 0, Math.PI * 2);
      c.fill();
    }
  }
  // Window glowing if the fire is lit, cold if not.
  var lit = LK.flag('fireLit');
  c.fillStyle = '#2e2015';
  P.rr(c, 1006, 322, 104, 122, 8); c.fill();
  c.fillStyle = lit ? '#ffca6a' : '#16283e';
  P.rr(c, 1014, 330, 88, 106, 5); c.fill();
  if (lit) P.glow(c, 1058, 384, 150, 'rgba(255,180,90,0.8)', 0.45);
  c.strokeStyle = '#2e2015'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(1058, 330); c.lineTo(1058, 436); c.stroke();
  c.beginPath(); c.moveTo(1014, 383); c.lineTo(1102, 383); c.stroke();
  // Door.
  P.planks(c, 1152, 320, 104, 224, '#4f6b4a', false, 29);
  c.strokeStyle = '#2c3d2a'; c.lineWidth = 6;
  c.strokeRect(1166, 344, 76, 82);
  c.strokeRect(1166, 448, 76, 80);
  c.fillStyle = '#c9a227';
  c.beginPath(); c.arc(1174, 442, 9, 0, Math.PI * 2); c.fill();
  lantern(c, 1132, 330, t);
}

function woodpile(c) {
  var P = LK.paint;
  // Neatly stacked logs under a tarpaulin corner.
  LK.cast.shadow(c, 888, 528, 86);
  var rows = [5, 5, 4, 4, 3];
  rows.forEach(function (n, r) {
    for (var i = 0; i < n; i++) {
      var x = 824 + i * 33 + (r % 2) * 15;
      var y = 500 - r * 27;
      c.fillStyle = '#5d3a20';
      c.beginPath(); c.arc(x, y, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c9a06a';
      c.beginPath(); c.arc(x, y, 12.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#a87f4c'; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.stroke();
    }
  });
  c.fillStyle = 'rgba(52,84,74,0.92)';
  c.beginPath();
  c.moveTo(796, 420); c.lineTo(962, 404); c.lineTo(972, 452); c.lineTo(806, 470);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.beginPath();
  c.moveTo(796, 420); c.lineTo(962, 404); c.lineTo(966, 424); c.lineTo(800, 442);
  c.closePath(); c.fill();
  // Chopping block with an axe resting in it.
  c.fillStyle = '#6e4a2a';
  c.beginPath(); c.ellipse(782, 522, 30, 12, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(752, 522, 60, 22);
  c.save();
  c.translate(786, 516); c.rotate(0.6);
  c.fillStyle = '#8a5f36';
  c.fillRect(-4, -58, 8, 58);
  c.fillStyle = '#9aa6b2';
  c.beginPath();
  c.moveTo(-4, -58); c.lineTo(26, -50); c.lineTo(26, -32); c.lineTo(-4, -38);
  c.closePath(); c.fill();
  c.restore();
}

function fenceAndGull(c, t) {
  var P = LK.paint;
  // Cliff fence running toward the sea; a gull owns the middle post.
  c.strokeStyle = '#3d2f22';
  c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(512, 452); c.lineTo(786, 436); c.stroke();
  c.beginPath(); c.moveTo(512, 488); c.lineTo(786, 474); c.stroke();
  [524, 596, 668, 742].forEach(function (x, i) {
    var top = 424 - i * 3;
    c.fillStyle = '#4a3826';
    c.fillRect(x - 7, top, 14, 96);
    c.fillStyle = '#5d4832';
    c.fillRect(x - 9, top - 6, 18, 10);
  });
  var mode = LK.flag('yardGullFed') ? 'eat' : 'sit';
  LK.cast.gull(c, 668, 386, 0.92, t, mode, -1);
  // A sign nailed to the fence, pointing at the view.
  c.fillStyle = '#e8dcc0';
  P.rr(c, 528, 458, 128, 30, 4); c.fill();
  c.fillStyle = '#3a2c1c';
  c.font = '700 16px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('MIND THE EDGE', 592, 479);
}

LK.art.boathouse = function (c, t) {
  var P = LK.paint;

  // Tarred plank walls, rafters, packed-earth floor.
  P.planks(c, 0, 0, 1280, 452, '#4a3d30', false, 37);
  P.vgrad(c, 0, 452, 1280, 148, [[0, '#4c4034'], [1, '#38302a']]);
  c.fillStyle = 'rgba(0,0,0,0.3)';
  c.fillRect(0, 446, 1280, 8);
  c.fillStyle = '#2e241a';
  [60, 420, 780, 1140].forEach(function (x) { c.fillRect(x, 0, 30, 452); });
  c.fillRect(0, 0, 1280, 26);
  // Roof beams angling in.
  c.strokeStyle = '#2e241a'; c.lineWidth = 20;
  c.beginPath(); c.moveTo(0, 120); c.lineTo(420, 8); c.stroke();
  c.beginPath(); c.moveTo(1280, 120); c.lineTo(860, 8); c.stroke();

  // High window, rain hammering it.
  c.fillStyle = '#241a10';
  P.rr(c, 560, 66, 170, 130, 8); c.fill();
  c.save();
  P.rr(c, 570, 76, 150, 110, 5); c.clip();
  P.nightSky(c, 570, 76, 150, 110, t);
  P.rain(c, t, 34, 0.55);
  c.restore();
  c.strokeStyle = '#241a10'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(645, 76); c.lineTo(645, 186); c.stroke();

  // Door back to the yard, storm light underneath.
  P.planks(c, 36, 196, 108, 342, '#5d4a33', false, 39);
  c.strokeStyle = '#3a2c1c'; c.lineWidth = 7;
  c.strokeRect(44, 206, 92, 322);
  c.beginPath(); c.moveTo(44, 206); c.lineTo(136, 528); c.stroke();
  c.fillStyle = '#22282f';
  c.beginPath(); c.arc(122, 372, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(170,200,235,0.4)';
  c.fillRect(36, 536, 108, 5);

  boatOnStands(c, t);
  fishCrate(c);
  oilDrum(c, t);
  wallDressing(c, t);

  // Lantern light pools in the middle of the room.
  P.lantern(c, 640, 252, t);
  P.glow(c, 640, 300, 520, 'rgba(255,180,90,0.55)', 0.30);
  var vg = c.createRadialGradient(640, 300, 400, 640, 300, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  c.fillStyle = vg;
  c.fillRect(0, 0, 1280, 600);
};

function boatOnStands(c, t) {
  var P = LK.paint;
  // 'Moth', the keeper's rowing boat, up on stands for the winter.
  LK.cast.shadow(c, 590, 528, 230);
  c.fillStyle = '#3a2c1c';
  [[420, 470], [740, 470]].forEach(function (st) {
    c.beginPath();
    c.moveTo(st[0] - 34, 528); c.lineTo(st[0], st[1]); c.lineTo(st[0] + 34, 528);
    c.lineTo(st[0] + 18, 528); c.lineTo(st[0], st[1] + 26); c.lineTo(st[0] - 18, 528);
    c.closePath(); c.fill();
  });
  // Hull: deep green outside, pale strake, name on the bow.
  c.fillStyle = '#2e5a4c';
  c.beginPath();
  c.moveTo(356, 368);
  c.quadraticCurveTo(380, 470, 500, 492);
  c.lineTo(700, 492);
  c.quadraticCurveTo(806, 466, 836, 362);
  c.quadraticCurveTo(760, 396, 600, 400);
  c.quadraticCurveTo(440, 396, 356, 368);
  c.closePath(); c.fill();
  c.fillStyle = '#e8dcc0';
  c.beginPath();
  c.moveTo(356, 368);
  c.quadraticCurveTo(440, 396, 600, 400);
  c.quadraticCurveTo(760, 396, 836, 362);
  c.lineTo(828, 384);
  c.quadraticCurveTo(752, 418, 600, 422);
  c.quadraticCurveTo(448, 418, 366, 390);
  c.closePath(); c.fill();
  c.fillStyle = '#f3ead2';
  c.font = 'italic 700 30px Georgia, serif';
  c.textAlign = 'center';
  c.save();
  c.translate(742, 452); c.rotate(-0.10);
  c.fillText('Moth', 0, 0);
  c.restore();
  // Thwarts and oars inside.
  c.fillStyle = '#6e4a2a';
  c.fillRect(478, 388, 90, 12);
  c.fillRect(636, 388, 90, 12);
  c.strokeStyle = '#8a5f36'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(430, 404); c.lineTo(700, 378); c.stroke();
  c.fillStyle = '#a87f4c';
  c.beginPath(); c.ellipse(716, 376, 26, 9, -0.12, 0, Math.PI * 2); c.fill();
  // A coil of rope in the stern.
  c.strokeStyle = '#b39b6d'; c.lineWidth = 7;
  [24, 17, 10].forEach(function (r) {
    c.beginPath(); c.arc(452, 392, r, 0, Math.PI * 2); c.stroke();
  });
}

function fishCrate(c) {
  var P = LK.paint;
  // Slatted crate of mackerel on ice; one fish is very takeable.
  LK.cast.shadow(c, 300, 548, 104);
  P.planks(c, 206, 446, 188, 98, '#7a5a36', true, 43);
  c.strokeStyle = '#4a3421'; c.lineWidth = 8;
  c.strokeRect(206, 446, 188, 98);
  c.fillStyle = '#dcebf5';
  c.beginPath(); c.ellipse(300, 448, 88, 17, 0, 0, Math.PI * 2); c.fill();
  if (!LK.flag('tookFish')) {
    fishShape(c, 262, 440, 1.05, -0.16);
    fishShape(c, 336, 446, 0.92, 0.22);
  } else {
    fishShape(c, 300, 446, 0.9, 0.1);
  }
  c.fillStyle = '#3a2c1c';
  c.font = '700 17px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('MACKEREL', 300, 500);
}

// A mackerel, shared by the crate and the inventory icon.
function fishShape(c, x, y, s, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  c.scale(s, s);
  var g = c.createLinearGradient(0, -16, 0, 16);
  g.addColorStop(0, '#2e6b7a');
  g.addColorStop(0.55, '#7fb3c4');
  g.addColorStop(1, '#e8f2f5');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-52, 0);
  c.quadraticCurveTo(-20, -19, 26, -13);
  c.quadraticCurveTo(52, -5, 56, 0);
  c.quadraticCurveTo(52, 6, 26, 13);
  c.quadraticCurveTo(-20, 19, -52, 0);
  c.closePath(); c.fill();
  c.fillStyle = '#2e6b7a';   // tail and stripes
  c.beginPath();
  c.moveTo(-50, 0); c.lineTo(-72, -16); c.lineTo(-66, 0); c.lineTo(-72, 16);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,60,74,0.65)'; c.lineWidth = 4;
  [-26, -8, 10, 26].forEach(function (sx) {
    c.beginPath(); c.moveTo(sx, -13); c.quadraticCurveTo(sx + 5, 0, sx, 12); c.stroke();
  });
  c.fillStyle = '#14222c';
  c.beginPath(); c.arc(40, -4, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(41.5, -5.5, 1.4, 0, Math.PI * 2); c.fill();
  c.restore();
}
LK.paint.fish = fishShape;

function oilDrum(c, t) {
  var P = LK.paint;
  // The great oil drum on its cradle, tap at the front — stuck, until not.
  LK.cast.shadow(c, 968, 548, 110);
  c.fillStyle = '#3a2c1c';
  c.fillRect(884, 500, 168, 16);
  c.fillRect(900, 516, 16, 30);
  c.fillRect(1020, 516, 16, 30);
  var g = c.createLinearGradient(884, 0, 1052, 0);
  g.addColorStop(0, '#5d4a2a');
  g.addColorStop(0.35, '#8a6f3a');
  g.addColorStop(0.6, '#a8822a');
  g.addColorStop(1, '#54401f');
  c.fillStyle = g;
  P.rr(c, 884, 292, 168, 214, 16); c.fill();
  c.strokeStyle = 'rgba(40,28,10,0.55)'; c.lineWidth = 6;
  [348, 420].forEach(function (y) {
    c.beginPath(); c.moveTo(888, y); c.lineTo(1048, y); c.stroke();
  });
  c.fillStyle = '#f3ead2';
  P.rr(c, 922, 366, 92, 44, 5); c.fill();
  c.fillStyle = '#6e4a12';
  c.font = '700 21px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('LAMP OIL', 968, 394);
  // Tap assembly at the front, with a drip tray beneath.
  c.fillStyle = '#7d8894';
  c.fillRect(952, 452, 32, 18);
  c.fillRect(960, 470, 16, 26);
  c.fillStyle = LK.flag('tapFixed') ? '#3f7a3a' : '#a83a2f';
  c.save();
  c.translate(968, 452);
  c.rotate(LK.flag('tapFixed') ? 0.5 : 0);
  P.rr(c, -26, -7, 52, 14, 7); c.fill();
  c.restore();
  c.fillStyle = '#4c4238';
  c.beginPath(); c.ellipse(968, 536, 52, 10, 0, 0, Math.PI * 2); c.fill();
  if (LK.flag('tapFixed') && !LK.flag('filledCan')) {
    // A slow, promising drip.
    var ph = (t / 900) % 1;
    c.fillStyle = 'rgba(232,180,60,0.9)';
    c.beginPath();
    c.ellipse(968, 500 + ph * 30, 3.5, 5.5, 0, 0, Math.PI * 2);
    c.fill();
  }
  // Funnel and spare cans beside the drum.
  c.fillStyle = '#98a4b0';
  c.beginPath();
  c.moveTo(1096, 470); c.lineTo(1152, 470); c.lineTo(1130, 506); c.lineTo(1118, 506);
  c.closePath(); c.fill();
  c.fillRect(1120, 506, 8, 26);
}

function wallDressing(c, t) {
  var P = LK.paint;
  // Oars crossed on the wall, a life ring, nets, and the tide chart.
  c.strokeStyle = '#8a5f36'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(1078, 120); c.lineTo(1206, 330); c.stroke();
  c.beginPath(); c.moveTo(1206, 120); c.lineTo(1078, 330); c.stroke();
  c.fillStyle = '#a87f4c';
  c.beginPath(); c.ellipse(1214, 344, 30, 11, 0.9, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(1070, 344, 30, 11, -0.9, 0, Math.PI * 2); c.fill();
  // Life ring.
  c.save();
  c.translate(268, 210);
  c.fillStyle = '#e8e2d2';
  c.beginPath(); c.arc(0, 0, 46, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#c23b2e';
  for (var i = 0; i < 4; i++) {
    c.save();
    c.rotate(i * Math.PI / 2 + 0.4);
    c.fillRect(-13, -46, 26, 22);
    c.restore();
  }
  c.fillStyle = '#4a3d30';
  c.beginPath(); c.arc(0, 0, 25, 0, Math.PI * 2); c.fill();
  c.restore();
  // Tide chart pinned by the door.
  c.fillStyle = '#e8dcc0';
  P.rr(c, 176, 250, 84, 108, 3); c.fill();
  c.fillStyle = '#33526b';
  c.font = '700 14px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('TIDES', 218, 272);
  c.strokeStyle = '#7a9ab5'; c.lineWidth = 2.5;
  c.beginPath();
  for (var x = 0; x <= 64; x += 4) {
    var y = 316 + Math.sin(x / 10) * 16;
    if (x === 0) c.moveTo(186 + x, y); else c.lineTo(186 + x, y);
  }
  c.stroke();
  c.fillStyle = '#a83a2f';
  c.beginPath(); c.arc(218, 252, 5, 0, Math.PI * 2); c.fill();
  // Fishing net draped over a beam.
  c.strokeStyle = 'rgba(190,175,140,0.5)';
  c.lineWidth = 2;
  for (var nx = 0; nx < 7; nx++) {
    c.beginPath();
    c.moveTo(806 + nx * 22, 60);
    c.quadraticCurveTo(812 + nx * 22, 150, 806 + nx * 22, 226);
    c.stroke();
  }
  for (var ny = 0; ny < 6; ny++) {
    c.beginPath();
    c.moveTo(800, 76 + ny * 30);
    c.quadraticCurveTo(872, 92 + ny * 30, 946, 76 + ny * 30);
    c.stroke();
  }
}
