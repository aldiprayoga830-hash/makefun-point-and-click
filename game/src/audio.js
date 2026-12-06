// audio.js — every sound is synthesized with WebAudio; no audio files.
// Loops (rain, fire, sea, pad) run through gain nodes whose levels follow
// the current scene; one-shots are tiny oscillator/noise recipes.

LK.audio = (function () {
  var ctx = null, master = null, loops = {}, started = false;

  function noiseBuffer(seconds) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function loopNoise(filterType, freq, q) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(2.7);
    src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = filterType; f.frequency.value = freq; f.Q.value = q || 0.6;
    var g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
    return g;
  }

  function pad() {
    // Slow minor pad: two detuned triangles through a soft lowpass,
    // chord changes every 8 seconds (Am - F - C - G, stormy but warm).
    var g = ctx.createGain(); g.gain.value = 0;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 720;
    f.connect(g); g.connect(master);
    var chords = [[110, 164.8, 261.6], [87.3, 130.8, 220], [98, 146.8, 246.9], [82.4, 123.5, 196]];
    var oscs = chords[0].map(function (fr) {
      var o = ctx.createOscillator();
      o.type = 'triangle'; o.frequency.value = fr;
      o.connect(f); o.start();
      return o;
    });
    var step = 0;
    setInterval(function () {
      if (!ctx) return;
      step = (step + 1) % chords.length;
      var t = ctx.currentTime;
      oscs.forEach(function (o, i) {
        o.frequency.linearRampToValueAtTime(chords[step][i], t + 2.4);
      });
    }, 8000);
    return g;
  }

  function init() {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = LK.S.muted ? 0 : 0.9;
    master.connect(ctx.destination);
    loops.rain = loopNoise('bandpass', 1500, 0.35);
    loops.sea = loopNoise('lowpass', 420, 0.4);
    loops.fire = loopNoise('lowpass', 900, 0.5);
    loops.pad = pad();
    started = true;
    crackle();
  }

  // Fire crackle: random short pops while the fire loop is audible.
  function crackle() {
    setTimeout(crackle, 90 + Math.random() * 420);
    if (!ctx || !loops.fire || loops.fire.gain.value < 0.01) return;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(0.05);
    var f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 1800;
    var g = ctx.createGain();
    var t = ctx.currentTime;
    g.gain.setValueAtTime(0.12 + Math.random() * 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
  }

  function setLoop(name, level) {
    if (!loops[name]) return;
    loops[name].gain.linearRampToValueAtTime(level, ctx.currentTime + 0.9);
  }

  // Ambience follows the scene: rain loud outside, muffled indoors,
  // fire only in the cottage once lit, sea near the gallery.
  function ambience() {
    if (!started) return;
    var S = LK.S, sc = S.screen === 'play' ? S.scene : S.screen;
    var outside = sc === 'yard' || sc === 'gallery' || sc === 'title' || sc === 'ending';
    setLoop('rain', outside ? 0.14 : sc === 'lamp' ? 0.05 : 0.035);
    setLoop('sea', sc === 'gallery' || sc === 'ending' ? 0.16 : outside ? 0.07 : 0.02);
    setLoop('fire', sc === 'cottage' && LK.flag('fireLit') ? 0.11 : 0);
    setLoop('pad', S.screen === 'title' || S.screen === 'ending' ? 0.05 : 0.028);
  }

  // --- one-shot recipes ----------------------------------------------------

  function tone(type, from, to, dur, vol, delay) {
    if (!started) return;
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function burst(dur, freq, vol, type, delay) {
    if (!started) return;
    var t = ctx.currentTime + (delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.05);
    var f = ctx.createBiquadFilter();
    f.type = type || 'bandpass'; f.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  var sfx = {
    click:   function () { tone('square', 880, 660, 0.06, 0.05); },
    step:    function () { burst(0.07, 300, 0.05, 'lowpass'); },
    pickup:  function () { tone('sine', 520, 780, 0.14, 0.12); tone('sine', 780, 1040, 0.16, 0.08, 0.07); },
    deny:    function () { tone('square', 180, 140, 0.16, 0.06); },
    unlock:  function () { burst(0.05, 2400, 0.12, 'highpass'); tone('square', 1200, 900, 0.08, 0.05, 0.06); },
    creak:   function () { tone('sawtooth', 90, 160, 0.5, 0.045); tone('sawtooth', 140, 95, 0.4, 0.03, 0.18); },
    match:   function () { burst(0.18, 3200, 0.16, 'highpass'); },
    whoomph: function () { burst(0.7, 500, 0.32, 'lowpass'); tone('sine', 70, 45, 0.7, 0.2); },
    pour:    function () { burst(0.9, 900, 0.1, 'bandpass'); burst(0.7, 1400, 0.06, 'bandpass', 0.15); },
    wipe:    function () { burst(0.35, 1100, 0.09, 'bandpass'); burst(0.3, 900, 0.08, 'bandpass', 0.3); },
    squawk:  function () {
      tone('sawtooth', 1500, 700, 0.22, 0.11);
      tone('sawtooth', 1700, 800, 0.2, 0.1, 0.16);
      tone('sawtooth', 1300, 650, 0.28, 0.09, 0.34);
    },
    happyGull: function () { tone('sawtooth', 900, 1400, 0.16, 0.07); tone('sawtooth', 1100, 1600, 0.18, 0.06, 0.14); },
    ratchet: function () {
      for (var i = 0; i < 9; i++) burst(0.04, 2000, 0.1, 'highpass', i * 0.13);
      tone('sine', 60, 90, 1.2, 0.12);
    },
    horn: function () {
      [98, 147, 196].forEach(function (fr) { tone('sawtooth', fr, fr * 0.99, 2.6, 0.09); });
      burst(2.4, 300, 0.03, 'lowpass');
    },
    thunder: function () { burst(2.2, 110, 0.3, 'lowpass'); burst(1.4, 70, 0.22, 'lowpass', 0.25); },
    chime:   function () { [659, 784, 988, 1319].forEach(function (fr, i) { tone('sine', fr, fr, 0.7, 0.09, i * 0.16); }); },
  };

  function setMuted(m) {
    if (master) master.gain.linearRampToValueAtTime(m ? 0 : 0.9, ctx.currentTime + 0.15);
  }

  return { init: init, ambience: ambience, sfx: sfx, setMuted: setMuted };
})();
