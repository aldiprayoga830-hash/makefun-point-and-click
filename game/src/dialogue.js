// dialogue.js — speech: floating observation lines, and proper dialogue
// boxes with a portrait, a name, and clickable choices. Bram remembers
// what Wren chose; the memory lives in state (tone, flags), not here.

LK.say = function (who, text, seconds) {
  LK.S.say = { who: who, text: text, until: performance.now() + (seconds || 3.6) * 1000 };
};

// Start a dialogue. node: {who, text, choices:[{label, fn}], next: fn|node}
// Plain nodes advance on click; choice nodes wait for a pick (or 1-3 keys).
LK.talk = function (node) {
  LK.S.dlg = node;
  LK.S.say = null;
};

LK.dlgAdvance = function () {
  var d = LK.S.dlg;
  if (!d || d.choices) return;
  var next = typeof d.next === 'function' ? d.next() : d.next;
  LK.S.dlg = next || null;
  if (LK.S.dlg) LK.audio.sfx.click();
};

LK.dlgChoose = function (i) {
  var d = LK.S.dlg;
  if (!d || !d.choices || !d.choices[i]) return;
  LK.S.choicesMade++;
  LK.audio.sfx.click();
  var next = d.choices[i].fn ? d.choices[i].fn() : null;
  LK.S.dlg = next || null;
  LK.save();
};

LK.dlgClose = function () { LK.S.dlg = null; };

// Choice button rectangles, shared by drawing and input.
LK.choiceRect = function (i) {
  var n = LK.S.dlg && LK.S.dlg.choices ? LK.S.dlg.choices.length : 0;
  var boxY = 600 - 12 - (124 + n * 40);
  return { x: 196, y: boxY + 112 + i * 40, w: 888, h: 36 };
};

function wrapText(c, text, maxWidth) {
  var words = text.split(' ');
  var lines = [], line = '';
  words.forEach(function (word) {
    var test = line ? line + ' ' + word : word;
    if (c.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}
LK.wrapText = wrapText;

// Portrait silhouettes: Wren's bun and scarf, Bram's beard, the gull.
function portrait(c, who, x, y, r) {
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  var g = c.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, '#2c4258');
  g.addColorStop(1, '#16283e');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  if (who === 'Bram') {
    c.fillStyle = '#33526b';
    c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.85, r * 0.6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eebd94';
    c.beginPath(); c.arc(x, y - r * 0.18, r * 0.52, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d8dde2';
    c.beginPath();
    c.moveTo(x - r * 0.48, y - r * 0.05);
    c.quadraticCurveTo(x - r * 0.5, y + r * 0.75, x, y + r * 0.85);
    c.quadraticCurveTo(x + r * 0.5, y + r * 0.75, x + r * 0.48, y - r * 0.05);
    c.quadraticCurveTo(x, y + r * 0.3, x - r * 0.48, y - r * 0.05);
    c.fill();
    c.fillStyle = '#26303c';
    c.beginPath(); c.arc(x - r * 0.19, y - r * 0.26, r * 0.06, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + r * 0.19, y - r * 0.26, r * 0.06, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e0a878';
    c.beginPath(); c.arc(x, y - r * 0.08, r * 0.11, 0, Math.PI * 2); c.fill();
  } else if (who === 'Gull') {
    LK.cast.gull(c, x - r * 0.2, y + r * 0.1, r / 52, performance.now(), 'sit', 1);
  } else {
    // Wren (and narration fallback).
    c.fillStyle = '#f4b91e';
    c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.8, r * 0.62, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f2c49b';
    c.beginPath(); c.arc(x, y - r * 0.2, r * 0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a2c17';
    c.beginPath(); c.arc(x - r * 0.06, y - r * 0.38, r * 0.48, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    c.beginPath(); c.arc(x - r * 0.44, y - r * 0.56, r * 0.22, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#d63a3a';
    LK.paint.rr(c, x - r * 0.42, y + r * 0.18, r * 0.84, r * 0.3, r * 0.14); c.fill();
    c.fillStyle = '#26303c';
    c.beginPath(); c.arc(x - r * 0.18, y - r * 0.2, r * 0.055, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + r * 0.18, y - r * 0.2, r * 0.055, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.strokeStyle = '#f2b33d';
  c.lineWidth = 3.5;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}
LK.portrait = portrait;

// The dialogue box sits above the UI bar; choices stack beneath the line.
LK.drawDialogue = function (c, t) {
  var d = LK.S.dlg;
  if (!d) return;
  var P = LK.paint;
  var boxY = d.choices ? 600 - 12 - (124 + d.choices.length * 40) : 468;
  var boxH = d.choices ? 124 + d.choices.length * 40 : 124;

  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 18;
  c.shadowOffsetY = 6;
  P.rr(c, 150, boxY, 980, boxH, 18);
  c.fillStyle = 'rgba(13,22,36,0.94)';
  c.fill();
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.strokeStyle = '#f2b33d';
  c.lineWidth = 2.5;
  c.stroke();

  portrait(c, d.who, 222, boxY + 58, 46);

  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#f2b33d';
  c.font = '700 23px Georgia, serif';
  c.fillText(d.who, 288, boxY + 42);
  c.fillStyle = '#f6efdd';
  c.font = '25px Georgia, serif';
  var lines = wrapText(c, d.text, 800);
  lines.slice(0, 3).forEach(function (line, i) {
    c.fillText(line, 288, boxY + 76 + i * 31);
  });

  if (d.choices) {
    d.choices.forEach(function (choice, i) {
      var r = LK.choiceRect(i);
      var hover = LK.S.mouse.x >= r.x && LK.S.mouse.x <= r.x + r.w &&
                  LK.S.mouse.y >= r.y && LK.S.mouse.y <= r.y + r.h;
      P.rr(c, r.x, r.y, r.w, r.h, 10);
      c.fillStyle = hover ? '#f2b33d' : 'rgba(242,179,61,0.14)';
      c.fill();
      c.strokeStyle = hover ? '#fff3d6' : 'rgba(242,179,61,0.55)';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = hover ? '#2a1c05' : '#ffe9bd';
      c.font = '700 22px Georgia, serif';
      c.fillText((i + 1) + '.  ' + choice.label, r.x + 22, r.y + 26);
    });
  } else {
    var pulse = 0.55 + 0.45 * Math.sin(t / 320);
    c.fillStyle = 'rgba(255,233,189,' + pulse + ')';
    c.font = 'italic 19px Georgia, serif';
    c.textAlign = 'right';
    c.fillText('click to continue ▸', 1096, boxY + boxH - 16);
  }
  c.restore();
};

// Floating observation line above Wren's head (or centred for narration).
LK.drawSay = function (c, t) {
  var s = LK.S.say;
  if (!s) return;
  if (performance.now() > s.until) { LK.S.say = null; return; }
  var P = LK.paint;
  c.save();
  c.font = 'italic 700 25px Georgia, serif';
  var lines = wrapText(c, s.text, 760);
  var w = 0;
  lines.forEach(function (l) { w = Math.max(w, c.measureText(l).width); });
  w += 44;
  var h = lines.length * 32 + 30;
  var cx = LK.S.wren.x;
  var x = Math.max(12, Math.min(LK.W - w - 12, cx - w / 2));
  var y = Math.max(14, LK.S.wren.y - 252 - h);
  c.shadowColor = 'rgba(0,0,0,0.55)';
  c.shadowBlur = 12;
  c.shadowOffsetY = 4;
  P.rr(c, x, y, w, h, 14);
  c.fillStyle = s.who === 'Wren' ? 'rgba(255,246,220,0.96)' : 'rgba(13,22,36,0.94)';
  c.fill();
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.strokeStyle = '#f2b33d';
  c.lineWidth = 2.5;
  c.stroke();
  // Little tail pointing down at Wren.
  c.fillStyle = s.who === 'Wren' ? 'rgba(255,246,220,0.96)' : 'rgba(13,22,36,0.94)';
  c.beginPath();
  c.moveTo(cx - 11, y + h - 2);
  c.lineTo(cx + 11, y + h - 2);
  c.lineTo(cx, y + h + 16);
  c.closePath(); c.fill();
  c.fillStyle = s.who === 'Wren' ? '#3a2c14' : '#f6efdd';
  c.textAlign = 'center';
  lines.forEach(function (line, i) {
    c.fillText(line, x + w / 2, y + 38 + i * 32);
  });
  c.restore();
};
