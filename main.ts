// Echo Words — the entrypoint that hands the game in (Node 22, stdlib only).
//
// It copies this repository's game/ and screenshots/ beside this file into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts, the
// dossier the judge reads. The caps below are the competition's own gate
// caps: text capped at 160 KiB, at most 4 screenshots of 256 KiB, game/
// within 993 entries and 48 MiB, every path within 1000 bytes.
//
// Run it locally to check the entry before it is submitted:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It exits 0 and writes out/dossier.json when the entry is sound; when
// buildDossier refuses, it prints every refusal it can find and exits 1.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Where the repository lives, and where the entry goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this competition, as the dossier library takes them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(refusalReport(outputDir, err));
    process.exitCode = 1;
  }
}

// Every refusal buildDossier would make of the copied entry, one line each,
// so a local run names all of them instead of stopping at the first.
function refusalReport(dir: string, firstError: Error): string {
  const lines: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  // game/: walk it the way the dossier walks it — entries, bytes, long paths.
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  let indexBytes = -1;
  const walk = (path: string, rel: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      if (Buffer.byteLength(childRel) > GAME_PATH_MAX_BYTES) {
        lines.push(`dossier cap: game/${childRel} is a path of ${fmt(Buffer.byteLength(childRel))} bytes (max ${fmt(GAME_PATH_MAX_BYTES)})`);
      }
      const child = join(path, entry.name);
      if (entry.isDirectory()) walk(child, childRel);
      else if (entry.isFile()) {
        const size = lstatSync(child).size;
        bytes += size;
        if (childRel === 'index.html') indexBytes = size;
      } else {
        lines.push(`dossier: game/${childRel} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    lines.push('dossier: game/ cannot be read');
  }
  if (entries > 993) lines.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max 993)`);
  if (bytes > 50331648) lines.push(`dossier cap: game/'s files come to ${fmt(bytes)} bytes (max 50,331,648)`);
  if (indexBytes === -1) lines.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) lines.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);

  // screenshots/: plain PNG or JPEG files, in name order, within their caps.
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    lines.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  }
  if (shots.length === 0) lines.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  const maxShots = caps.screenshots?.max ?? DOSSIER_MAX_IMAGES;
  const maxShotBytes = caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES;
  if (shots.length > maxShots) lines.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${maxShots})`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      lines.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const path = join(shotsDir, name);
    if (lstatSync(path).size > maxShotBytes) {
      lines.push(`dossier cap: screenshots/${name} is ${fmt(lstatSync(path).size)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = readFileSync(path).subarray(0, 8);
    if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      lines.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }

  if (lines.length === 0) return `main.ts: no dossier.json written: ${firstError.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${lines.length === 1 ? '1 reason' : `${lines.length} reasons`}):`,
    ...lines.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${firstError.message})`,
  ].join('\n');
}

handIn();
