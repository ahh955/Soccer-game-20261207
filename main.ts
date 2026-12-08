// Harbour Lights Soccer — entry program.
//
// Copies game/ and screenshots/ from beside this file into the output
// directory and writes dossier.json with buildDossier from the kit's
// vendored library. Standard library only; runs on Node 22.
//
// The output directory itself is never deleted: only the entries inside
// it are cleared, so the program works when the directory is owned by
// another user (as in the grader, where removing it fails with EPERM).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearInside(dir) {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src, dest) {
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

// 1. Clear only the entries inside the output directory.
clearInside(outputDir);

// 2. Copy the game and its screenshots.
copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

// 3. Build the dossier from the copied files, so it describes exactly
// what was handed in, and write it with world-readable permissions.
const dossier = await buildDossier(outputDir, { text_max_bytes: 163840 });
const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);
