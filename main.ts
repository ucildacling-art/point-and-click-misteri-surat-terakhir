import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryDeterministic(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);
    const stats = lstatSync(srcPath);
    if (stats.isDirectory()) {
      copyDirectoryDeterministic(srcPath, destPath);
    } else if (stats.isFile()) {
      cpSync(srcPath, destPath);
    }
  }
}

function run(): void {
  const gameSrc = join(ROOT_DIR, 'game');
  const shotsSrc = join(ROOT_DIR, 'screenshots');
  const gameDest = join(OUTPUT_DIR, 'game');
  const shotsDest = join(OUTPUT_DIR, 'screenshots');

  if (!existsSync(join(gameSrc, 'index.html'))) {
    console.error('Error: game/index.html is missing.');
    process.exitCode = 1;
    return;
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  if (existsSync(gameDest)) rmSync(gameDest, { recursive: true, force: true });
  if (existsSync(shotsDest)) rmSync(shotsDest, { recursive: true, force: true });

  copyDirectoryDeterministic(gameSrc, gameDest);
  if (existsSync(shotsSrc)) {
    copyDirectoryDeterministic(shotsSrc, shotsDest);
  } else {
    mkdirSync(shotsDest, { recursive: true });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
    const dossierPath = join(OUTPUT_DIR, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes);
    console.log(`Dossier written to ${dossierPath} (${dossierBytes.length} bytes)`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`DossierError (${err.limit ?? 'validation'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

run();
