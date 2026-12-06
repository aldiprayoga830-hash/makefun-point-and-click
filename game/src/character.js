// character.js — the cast, painted from shapes: Wren in her yellow
// raincoat and red scarf (with a leg-swing walk cycle), old Bram seated
// in his armchair under a blanket, and the gallery gull with opinions.

LK.cast = (function () {
  var P = LK.paint;

  function shadow(c, x, y, w) {
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath();
    c.ellipse(x, y + 4, w, w * 0.24, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Wren: feet at (x, y), height ~168*s. facing = 1 right, -1 left.
  // phase advances while walking and drives legs, arm swing and bob.
  function wren(c, x, y, s, facing, phase, moving, t) {
    shadow(c, x, y, 34 * s);
    var bob = moving ? Math.abs(Math.sin(phase)) * 5 * s : Math.sin(t / 700) * 1.6 * s;
    var hipY = y - 74 * s - bob;
    var swing = moving ? Math.sin(phase) : 0;

    c.save();
    c.translate(x, 0);
    c.scale(facing, 1);

    // Legs in dark boots, swinging opposite each other.
    c.lineCap = 'round';
    [-1, 1].forEach(function (side) {
      var sw = swing * side;
      var footX = sw * 30 * s;
      var lift = moving ? Math.max(0, Math.cos(phase) * side) * 13 * s : 0;
      c.strokeStyle = side < 0 ? '#2c3e55' : '#364e6b';
      c.lineWidth = 15 * s;
      c.beginPath();
      c.moveTo(side * 8 * s, hipY);
      c.lineTo(footX * 0.55, (hipY + y) / 2 - lift * 0.4);
      c.lineTo(footX, y - lift - 6 * s);
      c.stroke();
      // boot
      c.fillStyle = '#1d2735';
      P.rr(c, footX - 6 * s, y - lift - 13 * s, 30 * s, 13 * s, 5 * s);
      c.fill();
    });

    // Raincoat body: a flared trapezoid with a darker belt line.
    var coatTop = hipY - 58 * s;
    var g = c.createLinearGradient(0, coatTop, 0, hipY + 16 * s);
    g.addColorStop(0, '#ffd23e');
    g.addColorStop(1, '#e8a812');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-21 * s, coatTop);
    c.lineTo(21 * s, coatTop);
    c.lineTo(30 * s, hipY + 18 * s);
    c.lineTo(-30 * s, hipY + 18 * s);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(146,90,0,0.55)';
    c.fillRect(-25 * s, hipY - 6 * s, 50 * s, 6 * s);
    c.fillStyle = '#fff6d8';
    [-40, -22].forEach(function (dy) {
      c.beginPath(); c.arc(3 * s, hipY + dy * s, 3.2 * s, 0, Math.PI * 2); c.fill();
    });

    // Far arm, then near arm swinging against the legs.
    arm(c, -14 * s, coatTop + 8 * s, -swing, s, '#d99a10');
    arm(c, 15 * s, coatTop + 8 * s, swing, s, '#f4b91e');

    // Head, hair bun, and the red scarf that streams when she walks.
    var headY = coatTop - 26 * s;
    var flutter = moving ? Math.sin(phase * 1.4) * 5 * s : Math.sin(t / 500) * 2.5 * s;
    c.fillStyle = '#c22f2f';
    c.beginPath();
    c.moveTo(-6 * s, headY + 16 * s);
    c.quadraticCurveTo(-34 * s, headY + 22 * s + flutter, -46 * s, headY + 40 * s + flutter * 1.6);
    c.quadraticCurveTo(-26 * s, headY + 38 * s, -4 * s, headY + 30 * s);
    c.closePath();
    c.fill();

    c.fillStyle = '#f2c49b';
    c.beginPath(); c.arc(2 * s, headY, 21 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a2c17';
    c.beginPath(); c.arc(-2 * s, headY - 8 * s, 20 * s, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    c.beginPath(); c.arc(-17 * s, headY - 16 * s, 9 * s, 0, Math.PI * 2); c.fill(); // bun
    c.fillStyle = '#26303c';
    c.beginPath(); c.arc(12 * s, headY + 1 * s, 2.6 * s, 0, Math.PI * 2); c.fill(); // eye
    c.strokeStyle = '#a86a44';
    c.lineWidth = 2 * s;
    c.beginPath(); c.arc(11 * s, headY + 8 * s, 6 * s, 0.15, Math.PI * 0.6); c.stroke();

    // Scarf wrap around the neck.
    c.fillStyle = '#d63a3a';
    P.rr(c, -14 * s, headY + 14 * s, 34 * s, 13 * s, 6 * s);
    c.fill();
    c.restore();
  }

  function arm(c, x, y, swing, s, color) {
    var handX = x + swing * 20 * s + 4 * s;
    var handY = y + 52 * s;
    c.strokeStyle = color;
    c.lineWidth = 14 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + swing * 10 * s, y + 30 * s, handX, handY);
    c.stroke();
    c.fillStyle = '#f2c49b';
    c.beginPath(); c.arc(handX, handY + 3 * s, 7 * s, 0, Math.PI * 2); c.fill();
  }

  // Bram: seated in a wingback chair, grey beard, blanket over his knees,
  // bandaged ankle up on a stool. Feet of the chair at (x, y).
  function bram(c, x, y, s, t) {
    shadow(c, x, y, 86 * s);
    var breathe = Math.sin(t / 900) * 2 * s;

    // Wingback chair.
    c.fillStyle = '#5d2f33';
    P.rr(c, x - 62 * s, y - 196 * s, 124 * s, 196 * s, 26 * s); c.fill();
    c.fillStyle = '#6e3a3f';
    P.rr(c, x - 50 * s, y - 184 * s, 100 * s, 150 * s, 20 * s); c.fill();
    c.fillStyle = '#4c2529';
    P.rr(c, x - 74 * s, y - 108 * s, 34 * s, 96 * s, 14 * s); c.fill();
    P.rr(c, x + 40 * s, y - 108 * s, 34 * s, 96 * s, 14 * s); c.fill();

    // Sweater torso.
    c.fillStyle = '#33526b';
    P.rr(c, x - 38 * s, y - 158 * s + breathe, 76 * s, 92 * s, 22 * s); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.10)';
    for (var i = 0; i < 4; i++) c.fillRect(x - 38 * s, y - (140 - i * 20) * s + breathe, 76 * s, 5 * s);

    // Arms resting on the chair arms; one holds a mug.
    c.strokeStyle = '#2b465e';
    c.lineWidth = 20 * s;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 34 * s, y - 140 * s); c.lineTo(x - 56 * s, y - 96 * s); c.stroke();
    c.beginPath(); c.moveTo(x + 34 * s, y - 140 * s); c.lineTo(x + 56 * s, y - 96 * s); c.stroke();
    c.fillStyle = '#e8b98d';
    c.beginPath(); c.arc(x - 57 * s, y - 92 * s, 10 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 57 * s, y - 92 * s, 10 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#b8433a';
    P.rr(c, x + 46 * s, y - 112 * s, 24 * s, 22 * s, 4 * s); c.fill();
    if (LK.flag('fireLit')) {  // steam once the cottage is warm
      c.strokeStyle = 'rgba(255,255,255,0.55)';
      c.lineWidth = 2.4 * s;
      c.beginPath();
      c.moveTo(x + 58 * s, y - 116 * s);
      c.quadraticCurveTo(x + 52 * s, y - 132 * s, x + 60 * s, y - 146 * s + Math.sin(t / 300) * 3 * s);
      c.stroke();
    }

    // Blanket over the knees, checked pattern.
    c.fillStyle = '#7a4a2b';
    P.rr(c, x - 52 * s, y - 84 * s, 104 * s, 66 * s, 14 * s); c.fill();
    c.fillStyle = 'rgba(255,220,170,0.25)';
    for (var bx = 0; bx < 4; bx++) c.fillRect(x + (-52 + bx * 26) * s, y - 84 * s, 7 * s, 66 * s);
    for (var by = 0; by < 3; by++) c.fillRect(x - 52 * s, y + (-84 + by * 22) * s, 104 * s, 6 * s);

    // Bandaged ankle propped on a stool to his left.
    c.fillStyle = '#4a3421';
    c.fillRect(x - 118 * s, y - 34 * s, 52 * s, 10 * s);
    c.fillRect(x - 112 * s, y - 24 * s, 9 * s, 24 * s);
    c.fillRect(x - 76 * s, y - 24 * s, 9 * s, 24 * s);
    c.strokeStyle = '#2c3e55';
    c.lineWidth = 17 * s;
    c.beginPath(); c.moveTo(x - 40 * s, y - 56 * s); c.lineTo(x - 92 * s, y - 42 * s); c.stroke();
    c.fillStyle = '#efe6d4';
    P.rr(c, x - 122 * s, y - 58 * s, 36 * s, 22 * s, 8 * s); c.fill();
    c.strokeStyle = '#c9b995'; c.lineWidth = 2.4 * s;
    c.beginPath(); c.moveTo(x - 114 * s, y - 58 * s); c.lineTo(x - 104 * s, y - 36 * s); c.stroke();
    c.beginPath(); c.moveTo(x - 100 * s, y - 58 * s); c.lineTo(x - 92 * s, y - 36 * s); c.stroke();

    // Head: bald crown, white side hair, big grey beard, kind eyes.
    var hy = y - 186 * s + breathe;
    c.fillStyle = '#eebd94';
    c.beginPath(); c.arc(x, hy, 27 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d8dde2';
    c.beginPath(); c.arc(x - 25 * s, hy - 4 * s, 10 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 25 * s, hy - 4 * s, 10 * s, 0, Math.PI * 2); c.fill();
    c.beginPath();
    c.moveTo(x - 24 * s, hy + 6 * s);
    c.quadraticCurveTo(x - 26 * s, hy + 58 * s, x, hy + 66 * s);
    c.quadraticCurveTo(x + 26 * s, hy + 58 * s, x + 24 * s, hy + 6 * s);
    c.quadraticCurveTo(x, hy + 26 * s, x - 24 * s, hy + 6 * s);
    c.fill();
    c.fillStyle = '#26303c';
    c.beginPath(); c.arc(x - 10 * s, hy - 3 * s, 3 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 10 * s, hy - 3 * s, 3 * s, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f4f6f8'; c.lineWidth = 4.5 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 17 * s, hy - 12 * s); c.lineTo(x - 4 * s, hy - 10 * s); c.stroke();
    c.beginPath(); c.moveTo(x + 4 * s, hy - 10 * s); c.lineTo(x + 17 * s, hy - 12 * s); c.stroke();
    c.fillStyle = '#e0a878';
    c.beginPath(); c.arc(x, hy + 7 * s, 6 * s, 0, Math.PI * 2); c.fill(); // nose
  }

  // The gull: white body, grey wings, orange beak, unimpressed eye.
  // mode: 'sit' on nest/post, 'eat' head down pecking, 'fly' wings up.
  function gull(c, x, y, s, t, mode, facing) {
    c.save();
    c.translate(x, y);
    c.scale((facing || 1) * s, s);
    var flap = mode === 'fly' ? Math.sin(t / 90) * 0.9 : 0;
    var peck = mode === 'eat' ? Math.abs(Math.sin(t / 160)) * 14 : Math.sin(t / 800) * 2;

    c.fillStyle = '#5a6a78';   // tail
    c.beginPath();
    c.moveTo(-26, -6); c.lineTo(-52, -14); c.lineTo(-48, 2); c.lineTo(-24, 4);
    c.closePath(); c.fill();

    c.fillStyle = '#f4f7fa';   // body
    c.beginPath(); c.ellipse(0, 0, 34, 22, -0.12, 0, Math.PI * 2); c.fill();

    c.save();                  // wing
    c.translate(-4, -8);
    c.rotate(-0.25 - flap);
    c.fillStyle = '#b9c6d2';
    c.beginPath(); c.ellipse(-8, 4, 30, 13, 0.25, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8fa2b2';
    c.beginPath(); c.ellipse(-24, 10, 15, 7, 0.4, 0, Math.PI * 2); c.fill();
    c.restore();

    // Head on a short neck; pecks down when eating.
    var hx = 30, hy = -20 + peck;
    c.strokeStyle = '#f4f7fa';
    c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(20, -8); c.lineTo(hx, hy + 6); c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(hx, hy, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f59a23';   // beak
    c.beginPath();
    c.moveTo(hx + 11, hy - 3); c.lineTo(hx + 34, hy + 3 + peck * 0.4); c.lineTo(hx + 10, hy + 7);
    c.closePath(); c.fill();
    c.fillStyle = '#c22f2f';
    c.beginPath(); c.arc(hx + 24, hy + 4 + peck * 0.3, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1c2733';   // eye with a judgemental brow
    c.beginPath(); c.arc(hx + 5, hy - 4, 3.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7d8fa0'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(hx - 2, hy - 11); c.lineTo(hx + 11, hy - 8); c.stroke();

    c.strokeStyle = '#f59a23'; // legs
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(-4, 18); c.lineTo(-4, 32); c.stroke();
    c.beginPath(); c.moveTo(10, 18); c.lineTo(10, 32); c.stroke();
    c.restore();
  }

  // Miso the cat, asleep wherever cats choose (on the rug, obviously).
  function cat(c, x, y, s, t) {
    var breathe = Math.sin(t / 1100) * 1.6 * s;
    shadow(c, x, y, 42 * s);
    c.fillStyle = '#3d4654';
    c.beginPath(); c.ellipse(x, y - 14 * s + breathe * 0.3, 44 * s, 20 * s, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 38 * s, y - 18 * s, 16 * s, 0, Math.PI * 2); c.fill();
    c.beginPath();  // ears
    c.moveTo(x + 28 * s, y - 30 * s); c.lineTo(x + 31 * s, y - 44 * s); c.lineTo(x + 39 * s, y - 32 * s);
    c.moveTo(x + 42 * s, y - 32 * s); c.lineTo(x + 49 * s, y - 44 * s); c.lineTo(x + 52 * s, y - 29 * s);
    c.fill();
    c.strokeStyle = '#333c48';   // tail curling round, tip twitching
    c.lineWidth = 9 * s; c.lineCap = 'round';
    var tw = Math.sin(t / 600) * 4 * s;
    c.beginPath();
    c.moveTo(x - 40 * s, y - 10 * s);
    c.quadraticCurveTo(x - 58 * s, y - 26 * s, x - 46 * s + tw, y - 40 * s);
    c.stroke();
    c.strokeStyle = '#222a34'; c.lineWidth = 2.4 * s;  // closed eye
    c.beginPath(); c.arc(x + 44 * s, y - 18 * s, 5 * s, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = 'rgba(200,220,245,0.8)';
    c.font = 'italic 700 ' + Math.round(17 * s) + 'px Georgia, serif';
    var zz = (t / 900) % 1;
    c.globalAlpha = 1 - zz;
    c.fillText('z', x + 52 * s + zz * 12 * s, y - 44 * s - zz * 22 * s);
    c.globalAlpha = 1;
  }

  return { wren: wren, bram: bram, gull: gull, cat: cat, shadow: shadow };
})();
