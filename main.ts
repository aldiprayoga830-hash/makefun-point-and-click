// The Lampkeeper's Storm — entry builder for make.fun.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Deterministic: running it
// twice produces byte-identical output (sorted traversal, no timestamps).
// Node 22, standard library only. Run: node main.ts

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Start from a clean output tree so stale files can never leak into the
// dossier, then copy the two payload directories verbatim.
for (const name of ['game', 'screenshots']) {
  rmSync(join(out, name), { recursive: true, force: true });
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The dossier is byte-for-byte what the kit library produces for this tree,
// under the caps this bounty declares.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('wrote dossier.json (' + dossier.length + ' bytes) to ' + out);
