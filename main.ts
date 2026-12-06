// The Clockmaker's Attic — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with the vendored make.fun library, so the gate can check the entry and
// the judge can read it. It never deletes /output itself; it clears only
// the game/, screenshots/ and dossier.json it is about to rewrite, then
// writes them fresh, so two runs of the same commit produce the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(out, { recursive: true });
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(out, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  let dossier: string;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(describeRefusal(out, err));
    process.exitCode = 1;
    return;
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes)`);
}

// What main.ts prints when buildDossier refuses: the library's own words,
// plus the measured sizes behind the caps it enforces, so a failed local
// run says which file is over which limit instead of just failing.
function describeRefusal(dir: string, err: Error): string {
  const lines = [`main.ts: no dossier.json written: ${err.message}`];
  const n = (v: number): string => v.toLocaleString('en-US');
  lines.push(
    `caps: dossier text ${n(caps.text_max_bytes)} bytes; screenshots at most ${DOSSIER_MAX_IMAGES}, each at most ${n(DOSSIER_MAX_BYTES)} bytes; ` +
      `game/ at most ${n(caps.game_max_files)} files and ${n(caps.game_max_bytes)} bytes; game paths at most ${n(GAME_PATH_MAX_BYTES)} bytes; ` +
      `index.html at most ${n(INDEX_HTML_MAX_BYTES)} bytes (checked in ${dir}).`,
  );
  return lines.join('\n');
}

handIn();
