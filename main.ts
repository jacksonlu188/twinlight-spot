// main.ts — Twinlight's hand-in program for make.fun.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with the kit's buildDossier.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps from the competition rules: 160 KiB of source text in the dossier,
// at most 4 screenshots of 256 KiB, and the game tree limits.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const destination = join(outputDir, name);
  rmSync(destination, { recursive: true, force: true });
  cpSync(join(repoRoot, name), destination, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput("game");
copyIntoOutput("screenshots");

const dossier = buildDossier(outputDir, CAPS);
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log(
  `Twinlight handed in: game/ and screenshots/ copied to ${outputDir}, ` +
    `dossier.json written (${dossier.byteLength} bytes).`,
);
