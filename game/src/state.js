// state.js — the whole game state in one object, plus save/load.
// Every other file reads and writes LK.S; nothing keeps private copies,
// so saving is just serialising the interesting fields of LK.S.

window.LK = window.LK || {};

LK.W = 1280;          // logical canvas size; CSS scales it to the window
LK.H = 720;
LK.SCENE_H = 600;     // painted scene occupies y 0..600, UI bar below

LK.freshState = function () {
  return {
    screen: 'title',            // 'title' | 'play' | 'ending'
    scene: 'cottage',           // cottage | yard | boathouse | lamp | gallery
    flags: {},                  // puzzle progress, see scenes.js
    inv: [],                    // item ids, in pickup order
    tone: null,                 // 'kind' | 'brisk' — Bram remembers this
    choicesMade: 0,
    startedAt: 0,               // ms epoch when the run began
    finishedMs: 0,
    muted: false,
    verb: 'walk',               // walk | look | use | talk
    selItem: null,              // selected inventory item id
    hover: null,                // hotspot under the cursor
    hoverItem: null,
    mouse: { x: 0, y: 0 },
    wren: { x: 430, y: 540, tx: 430, ty: 540, facing: 1, phase: 0, moving: false },
    pending: null,              // action to run when Wren arrives
    dlg: null,                  // active dialogue node (dialogue.js)
    say: null,                  // floating observation line {who, text, until}
    fade: 0,                    // scene-change fade, 1 -> 0
    shotLabels: null,           // hotspot ids forced labelled (screenshots)
    endingAt: 0,
  };
};

LK.S = LK.freshState();

LK.has = function (id) { return LK.S.inv.indexOf(id) >= 0; };
LK.flag = function (id) { return !!LK.S.flags[id]; };
LK.setFlag = function (id, v) { LK.S.flags[id] = v === undefined ? true : v; LK.save(); };

LK.give = function (id) {
  if (!LK.has(id)) LK.S.inv.push(id);
  LK.save();
};

LK.take = function (id) {
  var i = LK.S.inv.indexOf(id);
  if (i >= 0) LK.S.inv.splice(i, 1);
  if (LK.S.selItem === id) LK.S.selItem = null;
  LK.save();
};

// --- persistence -----------------------------------------------------------
// Only durable progress is saved; transient UI (hover, dialogue) is not.

var SAVE_KEY = 'lampkeepers-storm-save-v1';

LK.save = function () {
  if (LK.S.shotMode) return;               // screenshots never touch the save
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      scene: LK.S.scene,
      flags: LK.S.flags,
      inv: LK.S.inv,
      tone: LK.S.tone,
      choicesMade: LK.S.choicesMade,
      startedAt: LK.S.startedAt,
      muted: LK.S.muted,
      wren: { x: LK.S.wren.x, y: LK.S.wren.y },
    }));
  } catch (e) { /* private mode etc. — the game still plays */ }
};

LK.loadSave = function () {
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
};

LK.applySave = function (data) {
  var S = LK.S;
  S.scene = data.scene || 'cottage';
  S.flags = data.flags || {};
  S.inv = data.inv || [];
  S.tone = data.tone || null;
  S.choicesMade = data.choicesMade || 0;
  S.startedAt = data.startedAt || Date.now();
  S.muted = !!data.muted;
  if (data.wren) {
    S.wren.x = S.wren.tx = data.wren.x;
    S.wren.y = S.wren.ty = data.wren.y;
  }
  S.screen = 'play';
  S.fade = 1;
};

LK.newGame = function () {
  var muted = LK.S.muted;
  LK.S = LK.freshState();
  LK.S.muted = muted;
  LK.S.screen = 'play';
  LK.S.startedAt = Date.now();
  LK.S.fade = 1;
  LK.save();
};
