// paint.js — shared canvas painting helpers for the scene artists:
// gradients, stone, planks, rain, sea, glow, and hotspot label tags.
// Everything is drawn with paths; there are no image assets anywhere.

LK.paint = (function () {
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function vgrad(c, x, y, w, h, stops) {
    var g = c.createLinearGradient(0, y, 0, y + h);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  }

  function glow(c, x, y, r, color, alpha) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  // Deterministic pseudo-random from a seed, so stonework and rain do not
  // reshuffle between frames (only the animated parts move).
  function rng(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function stoneWall(c, x, y, w, h, base, seed) {
    c.fillStyle = base;
    c.fillRect(x, y, w, h);
    var rand = rng(seed || 7);
    var rowH = 44;
    for (var ry = y; ry < y + h; ry += rowH) {
      var off = ((ry - y) / rowH) % 2 ? -50 : 0;
      for (var rx = x + off; rx < x + w; rx += 104) {
        var tone = 0.9 + rand() * 0.22;
        c.fillStyle = shade(base, tone);
        rr(c, rx + 3, ry + 3, 98, rowH - 6, 9);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.05)';
        rr(c, rx + 3, ry + 3, 98, 10, 5);
        c.fill();
      }
    }
  }

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.round(((n >> 16) & 255) * f));
    var g = Math.min(255, Math.round(((n >> 8) & 255) * f));
    var b = Math.min(255, Math.round((n & 255) * f));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function planks(c, x, y, w, h, base, horizontal, seed) {
    c.fillStyle = base;
    c.fillRect(x, y, w, h);
    var rand = rng(seed || 13);
    var step = 46;
    var span = horizontal ? h : w;
    for (var p = 0; p < span; p += step) {
      c.fillStyle = shade(base, 0.92 + rand() * 0.16);
      if (horizontal) c.fillRect(x, y + p, w, step - 3);
      else c.fillRect(x + p, y, step - 3, h);
      c.fillStyle = 'rgba(0,0,0,0.28)';
      if (horizontal) c.fillRect(x, y + p + step - 3, w, 3);
      else c.fillRect(x + p + step - 3, y, 3, h);
    }
  }

  // Animated rain: slanted streaks wrapping over the scene.
  function rain(c, t, count, alpha) {
    c.save();
    c.strokeStyle = 'rgba(190,215,240,' + (alpha || 0.4) + ')';
    c.lineWidth = 2;
    c.lineCap = 'round';
    var rand = rng(99);
    c.beginPath();
    for (var i = 0; i < (count || 130); i++) {
      var rx = rand() * 1400 - 60;
      var speed = 620 + rand() * 380;
      var ry = ((rand() * 700 + t * speed / 1000) % 640) - 20;
      c.moveTo(rx, ry);
      c.lineTo(rx - 7, ry + 26);
    }
    c.stroke();
    c.restore();
  }

  // Night sea with moving wave crests and foam near the rocks.
  function sea(c, x, y, w, h, t, moonX) {
    vgrad(c, x, y, w, h, [[0, '#16324a'], [0.4, '#10273c'], [1, '#0a1a2c']]);
    if (moonX !== undefined) {
      var g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(220,235,255,0.30)');
      g.addColorStop(1, 'rgba(220,235,255,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(moonX - 26, y);
      c.lineTo(moonX + 26, y);
      c.lineTo(moonX + 90, y + h);
      c.lineTo(moonX - 90, y + h);
      c.closePath();
      c.fill();
    }
    var rand = rng(41);
    c.lineCap = 'round';
    for (var i = 0; i < 90; i++) {
      var wx = x + rand() * w;
      var wy = y + 8 + rand() * (h - 16);
      var len = 18 + rand() * 46;
      var drift = Math.sin(t / 900 + i * 1.7) * 7;
      c.strokeStyle = 'rgba(170,205,235,' + (0.10 + rand() * 0.22) + ')';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(wx + drift, wy);
      c.quadraticCurveTo(wx + drift + len / 2, wy - 4, wx + drift + len, wy);
      c.stroke();
    }
  }

  function nightSky(c, x, y, w, h, t) {
    vgrad(c, x, y, w, h, [[0, '#0b1626'], [0.55, '#14273e'], [1, '#1d3550']]);
    var rand = rng(23);
    for (var i = 0; i < 110; i++) {
      var sx = x + rand() * w, sy = y + rand() * h * 0.8;
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(t / 1400 + i));
      c.fillStyle = 'rgba(230,240,255,' + (0.5 * tw) + ')';
      c.fillRect(sx, sy, 2, 2);
    }
    // Storm clouds scudding across.
    c.fillStyle = 'rgba(16,28,44,0.75)';
    for (var k = 0; k < 6; k++) {
      var cx = ((k * 290 + t * 0.018) % (w + 420)) - 210 + x;
      var cy = y + 26 + (k % 3) * 34;
      blob(c, cx, cy, 150 + (k % 3) * 40, 30);
    }
  }

  function blob(c, x, y, w, h) {
    c.beginPath();
    c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    c.ellipse(x - w / 4, y + 6, w / 3, h / 2.4, 0, 0, Math.PI * 2);
    c.ellipse(x + w / 4, y + 8, w / 3.2, h / 2.6, 0, 0, Math.PI * 2);
    c.fill();
  }

  function moon(c, x, y, r) {
    glow(c, x, y, r * 3.4, 'rgba(210,228,255,0.55)', 0.5);
    c.fillStyle = '#e8f0fa';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(180,198,220,0.6)';
    c.beginPath(); c.arc(x - r * 0.35, y - r * 0.2, r * 0.18, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + r * 0.3, y + r * 0.35, r * 0.13, 0, Math.PI * 2); c.fill();
  }

  // A floating name tag with a pointer, used for hovered / labelled hotspots.
  function labelTag(c, text, cx, topY, accent) {
    c.save();
    c.font = '700 21px Georgia, serif';
    var w = c.measureText(text).width + 30;
    var x = Math.max(8, Math.min(LK.W - w - 8, cx - w / 2));
    var y = Math.max(8, topY);
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 3;
    rr(c, x, y, w, 38, 10);
    c.fillStyle = accent ? '#f2b33d' : 'rgba(14,24,38,0.92)';
    c.fill();
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.strokeStyle = accent ? '#fff3d6' : '#f2b33d';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = accent ? '#2a1c05' : '#ffe9bd';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x + w / 2, y + 20);
    c.restore();
  }

  function hotspotGlow(c, hs, t) {
    c.save();
    var pulse = 0.55 + 0.3 * Math.sin(t / 260);
    c.strokeStyle = 'rgba(242,179,61,' + pulse + ')';
    c.lineWidth = 3.5;
    c.setLineDash([12, 8]);
    c.lineDashOffset = -t / 40;
    rr(c, hs.x, hs.y, hs.w, hs.h, 14);
    c.stroke();
    c.fillStyle = 'rgba(242,179,61,0.10)';
    c.fill();
    c.restore();
  }

  return {
    rr: rr, vgrad: vgrad, glow: glow, rng: rng, stoneWall: stoneWall,
    shade: shade, planks: planks, rain: rain, sea: sea, nightSky: nightSky,
    blob: blob, moon: moon, labelTag: labelTag, hotspotGlow: hotspotGlow,
  };
})();
