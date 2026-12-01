// MOTHLIGHT HARVEST — main.ts
// The entrypoint: copies game/ and screenshots/ from this repository
// into the output directory (MAKEFUN_OUTPUT_DIR, or /output) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; deterministic, so two runs write the
// same bytes. Run it from the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/* The dossier caps are this competition's gate caps. */
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main() {
  /* Start from a clean output directory every run, so a stale file
     from an earlier run can never leak into the hand-in. Only the
     entries inside the output directory are removed — the directory
     itself is never deleted, because in the grader sandbox it is a
     mount point the program is not allowed to remove. */
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }

  const gameSrc = join(repoRoot, 'game');
  if (!existsSync(gameSrc)) throw new Error('game/: no such directory');
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });

  const shotsSrc = join(repoRoot, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
  } else {
    mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  }

  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('wrote ' + join(outDir, 'dossier.json') + ' (' + dossier.length + ' bytes)');
}

main();
