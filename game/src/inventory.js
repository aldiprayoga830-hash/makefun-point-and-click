// inventory.js — the things Wren can carry, their painted icons, and the
// inventory strip along the bottom of the screen.

LK.items = {
  matches: { name: 'box of matches' },
  log:     { name: 'dry log' },
  brassKey:{ name: 'brass key' },
  wrench:  { name: 'wrench' },
  oilCan:  { name: 'empty oil can' },
  oilFull: { name: 'full oil can' },
  rag:     { name: 'cleaning rag' },
  fish:    { name: 'mackerel' },
  crank:   { name: 'crank handle' },
};

LK.itemName = function (id) {
  return LK.items[id] ? LK.items[id].name : id;
};

// Icon painters, drawn centred at (x, y) inside a ~64px slot.
LK.drawItemIcon = function (c, id, x, y) {
  var P = LK.paint;
  c.save();
  c.translate(x, y);
  if (id === 'matches') {
    c.fillStyle = '#c23b2e';
    P.rr(c, -30, -14, 60, 30, 5); c.fill();
    c.fillStyle = '#f3e2c2';
    c.fillRect(-24, -8, 48, 18);
    c.fillStyle = '#7a241b';
    c.font = '700 10px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('MATCHES', 0, 5);
    c.strokeStyle = '#e8c98a'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(18, -16); c.lineTo(32, -32); c.stroke();
    c.fillStyle = '#c23b2e';
    c.beginPath(); c.arc(33, -33, 5.5, 0, Math.PI * 2); c.fill();
  } else if (id === 'log') {
    c.fillStyle = '#5d3a20';
    P.rr(c, -34, -15, 62, 30, 14); c.fill();
    c.fillStyle = '#c9a06a';
    c.beginPath(); c.ellipse(28, 0, 11, 15, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#a87f4c'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(28, 0, 6, 9, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(40,24,10,0.5)';
    c.beginPath(); c.moveTo(-28, -6); c.lineTo(16, -6); c.stroke();
    c.beginPath(); c.moveTo(-28, 6); c.lineTo(16, 6); c.stroke();
  } else if (id === 'brassKey') {
    c.strokeStyle = '#d9a92c'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(-18, 0, 14, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-5, 0); c.lineTo(34, 0); c.stroke();
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(24, 0); c.lineTo(24, 13); c.stroke();
    c.beginPath(); c.moveTo(34, 0); c.lineTo(34, 17); c.stroke();
    c.strokeStyle = 'rgba(255,240,190,0.8)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(-21, -4, 10, Math.PI * 0.8, Math.PI * 1.5); c.stroke();
  } else if (id === 'wrench') {
    c.rotate(-0.5);
    P.wrench(c, 0, 0, 0.95);
  } else if (id === 'oilCan' || id === 'oilFull') {
    P.oilCan(c, -4, 34, 0.92, id === 'oilFull');
    if (id === 'oilFull') {
      c.fillStyle = 'rgba(232,180,60,0.95)';
      c.beginPath(); c.ellipse(28, -34, 4, 6, 0, 0, Math.PI * 2); c.fill();
    }
  } else if (id === 'rag') {
    c.fillStyle = '#d8cfb8';
    c.beginPath();
    c.moveTo(-26, -24); c.lineTo(26, -24); c.lineTo(20, 26);
    c.quadraticCurveTo(6, 16, -4, 28);
    c.quadraticCurveTo(-18, 18, -26, -24);
    c.closePath(); c.fill();
    c.fillStyle = '#b8433a';
    c.fillRect(-26, -24, 52, 9);
    c.strokeStyle = 'rgba(140,125,95,0.7)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-10, -12); c.lineTo(-8, 20); c.stroke();
    c.beginPath(); c.moveTo(8, -12); c.lineTo(8, 16); c.stroke();
  } else if (id === 'fish') {
    P.fish(c, 2, 0, 0.85, -0.08);
  } else if (id === 'crank') {
    c.strokeStyle = '#c7d2dc'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-30, 12); c.lineTo(8, -14); c.stroke();
    c.strokeStyle = '#8a5f36'; c.lineWidth = 14;
    c.beginPath(); c.moveTo(8, -14); c.lineTo(36, -14); c.stroke();
    c.fillStyle = '#7d8894';
    c.save();
    c.translate(-32, 14); c.rotate(0.6);
    c.fillRect(-11, -11, 22, 22);
    c.restore();
  }
  c.restore();
};

// Strip geometry, shared by drawing (main.js) and clicking (input.js).
LK.invSlot = function (i) {
  return { x: 452 + i * 84, y: 640, w: 76, h: 68 };
};
LK.INV_MAX = 9;
