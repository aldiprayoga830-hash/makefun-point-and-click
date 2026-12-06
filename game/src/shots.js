// shots.js — staged states for the entry screenshots (?shot=cover|yard|
// lamp|ending). Same render code as the real game; only the state is
// preset, so every screenshot is an honest frame of play.

LK.stageShot = function (name) {
  var S = LK.S;
  S.shotMode = true;
  S.startedAt = Date.now() - 1000 * 60 * 7;

  if (name === 'cover') {
    // Cottage: fire lit, Bram mid-sentence, matches + brass key carried,
    // fireplace / toolbox / door labelled as usable.
    S.screen = 'play';
    S.scene = 'cottage';
    S.flags = { metBram: true, tookMatches: true, logInFire: true, fireLit: true, gotKey: true };
    S.inv = ['matches', 'brassKey'];
    S.tone = 'kind';
    S.wren.x = S.wren.tx = 520;
    S.wren.y = S.wren.ty = 556;
    S.wren.facing = 1;
    S.shotLabels = ['fireplace', 'toolbox', 'door'];
    S.dlg = {
      who: 'Bram',
      text: 'There\'s my brass key, lass. Toolbox by the shelf — take the wrench. The lamp wants oil, a clean lens, and her crank turning before midnight.',
    };
  } else if (name === 'yard') {
    // Rainy yard: Wren mid-stride with a log and the oil can.
    S.screen = 'play';
    S.scene = 'yard';
    S.flags = { metBram: true, tookMatches: true, tookOilCan: true };
    S.inv = ['log', 'oilCan'];
    S.wren.x = S.wren.tx = 618;
    S.wren.y = S.wren.ty = 560;
    S.wren.facing = 1;
    S.wren.moving = true;
    S.wren.phase = 2.2;
    S.shotFrozen = true;
    S.shotLabels = ['boathouseDoor', 'towerDoor', 'woodpile'];
    LK.say('Wren', 'Rain sideways, ship coming, lamp dark. Lovely night for it.', 60);
  } else if (name === 'lamp') {
    // Lamp room: sooty lens, wrench + rag + full oil can carried.
    S.screen = 'play';
    S.scene = 'lamp';
    S.flags = { metBram: true, fireLit: true, gotKey: true, toolboxOpen: true, tookWrench: true, tookRag: true, tapFixed: true, filledCan: true };
    S.inv = ['wrench', 'rag', 'oilFull'];
    S.wren.x = S.wren.tx = 470;
    S.wren.y = S.wren.ty = 566;
    S.wren.facing = 1;
    S.shotLabels = ['lens', 'reservoir', 'crankSocket'];
    LK.say('Wren', 'Soot on the lens, oil in the can. Gentle wipe first, Bram said.', 60);
  } else if (name === 'ending') {
    S.screen = 'ending';
    S.flags = { fireLit: true, lampLit: true, crankFitted: true, gullFed: true };
    S.tone = 'kind';
    S.choicesMade = 4;
    S.finishedMs = 1000 * 60 * 9 + 42000;
    S.endingAt = performance.now() - 2600;
    S.shotEnding = true;
  }
  S.fade = 0;
};
