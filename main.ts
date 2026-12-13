// THE DEALER'S MOON — make.fun entry program (polished build).
// Every card turns the enemy intent wheel; hover previews where it lands.
// Copies the static game and its screenshots into the output directory and
// writes the dossier the scorer recomputes from exactly those files.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
// Clear only the entries inside the output directory — never the directory
// itself, which the scorer sandbox mounts and protects.
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) throw new Error('missing ' + part + '/ next to main.ts');
  cpSync(src, join(out, part), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('THE DEALER\'S MOON dossier written:', dossier.length, 'bytes');
