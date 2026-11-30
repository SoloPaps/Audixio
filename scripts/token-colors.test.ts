import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve('apps/web');
const TOKEN_FILE = path.normalize('apps/web/src/styles/tokens.css');
const ARC_FILE = 'apps/web/src/styles/arc.css';

/** Portage figé des maquettes finales : couleurs et rythmes copiés, contrôlés par le test pixel. */
const MAQUETTE_PORT = [
  'apps/web/src/styles/pages/',
  'apps/web/src/styles/canon.css',
  'apps/web/src/styles/chrome.css',
  'apps/web/src/styles/nav6.css',
  'apps/web/src/styles/theme-dark.css',
  'apps/web/src/components/ShareSheet.svelte',
  'apps/web/src/components/AccountBoard.svelte',
  'apps/web/src/components/AlertsBoard.svelte',
  'apps/web/src/components/HistoryBoard.svelte',
  'apps/web/src/components/SitesBoard.svelte',
  'apps/web/src/components/WelcomeBoard.svelte',
  'apps/web/src/pages/index.astro',
  'apps/web/src/pages/methode.astro',
  'apps/web/src/pages/exemple-rapport.astro',
  'apps/web/src/pages/progression.astro',
  'apps/web/src/pages/pro.astro',
  'apps/web/src/pages/passer-pro.astro',
  'apps/web/src/pages/demande-acces.astro',
  'apps/web/src/pages/sites/[host]/demandes/[id].astro',
  'apps/web/src/pages/mentions-legales.astro',
  'apps/web/src/pages/cgu.astro',
  'apps/web/src/pages/confidentialite.astro',
  'apps/web/src/pages/accessibilite.astro',
  'apps/web/src/pages/ecoconception.astro',
  'apps/web/src/pages/robot.astro',
  'apps/web/src/pages/404.astro',
  'apps/web/src/pages/500/index.astro',
  'apps/web/src/pages/maintenance.astro',
  'apps/web/src/pages/cookies.astro',
  'apps/web/src/pages/audit-echoue.astro',
];

function isMaquettePort(relative: string): boolean {
  const norm = repoPath(relative);
  return MAQUETTE_PORT.some((item) =>
    item.endsWith('/') ? norm.startsWith(item) : norm === item,
  );
}

function repoPath(relative: string): string {
  return relative.replaceAll('\\', '/');
}

const ALLOWED_HEX = new Set(
  [
    '#faf8f4',
    '#ffffff',
    '#1b1f24',
    '#4a5260',
    '#e3ded5',
    '#0f5c5a',
    '#c2410c',
    '#1f5fad',
    '#e6eef8',
    '#9a5800',
    '#fbf0de',
    '#b3261e',
    '#fbe7e5',
    '#5f6672',
    '#f1f1ef',
    '#15181c',
    '#1d2126',
    '#ece9e3',
    '#a9b0ba',
    '#2e343b',
    '#5fc1bc',
    '#7fb0ee',
    '#e8a64a',
    '#f08a80',
    '#1c314c',
    '#3a2c14',
    '#3a2220',
    '#2a2e33',
    '#c5cad1',
    '#d7e7f2',
    '#9fcfcb',
    '#f3c7b4',
    '#e3d4f0',
    '#f8e4d8',
    '#e39a78',
    '#1a2830',
    /* Clair v6 (docs/design/v6). Le sombre reste dans theme-dark.css. */
    '#f3f5f8',
    '#ebeff4',
    '#f2f5f9',
    '#e3e9f0',
    '#d5dce6',
    '#c3cdda',
    '#0b1220',
    '#4a5568',
    '#5b677a',
    '#1d5fd1',
    '#c2341f',
    '#0f7a55',
    '#24324a',
    '#3f7f14',
    '#8f6300',
    '#b9520f',
    '#8a1538',
    // Loupe à rayons X (refonte v4), clair et sombre.
    '#7cc4ff',
  ].map((hex) => hex.toLowerCase()),
);

const ALLOWED_RGB = [
  'rgb(255 255 255 / 0.64)',
  'rgb(255 255 255 / 0.3)',
  'rgb(255 255 255 / 0.18)',
  'rgb(27 31 36 / 0.1)',
  'rgb(29 33 38 / 0.72)',
  'rgb(0 0 0 / 0.35)',
  'rgb(29 95 209 / 0.1)',
  'rgb(29 95 209 / 0.25)',
  'rgb(194 52 31 / 0.08)',
  'rgb(15 122 85 / 0.08)',
  'rgb(11 18 32 / 0.22)',
  'rgb(11 18 32 / 0.35)',
  // Ombre en couches --sh-stack (refonte v4).
  'rgb(20 21 24 / 0.06)',
  'rgb(20 21 24 / 0.05)',
  'rgb(20 21 24 / 0.14)',
  'rgb(20 21 24 / 0.22)',
];
const HEX =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g;
const NAMED =
  /(?<![\w-])(?:aliceblue|black|blue|brown|cyan|gold|gray|grey|green|indigo|ivory|lime|magenta|maroon|navy|olive|orange|pink|purple|red|silver|teal|violet|white|yellow)(?![\w-])/i;

async function filesUnder(dir: string): Promise<string[]> {
  const found: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (
      entry.name === 'node_modules' ||
      entry.name === 'dist' ||
      entry.name === '.astro'
    )
      continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await filesUnder(full)));
    else if (/\.(css|svelte|astro|js)$/.test(entry.name)) found.push(full);
  }
  return found;
}

function styleChunks(file: string, text: string): string[] {
  if (file.endsWith('.css')) return [text];
  const chunks: string[] = [];
  for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
    const block = match[1];
    if (block) chunks.push(block);
  }
  for (const match of text.matchAll(/\sstyle=\{`([^`]*)`\}/g)) {
    const block = match[1];
    if (block) chunks.push(block);
  }
  for (const match of text.matchAll(/\sstyle="([^"]*)"/g)) {
    const block = match[1];
    if (block) chunks.push(block);
  }
  return chunks;
}

function lineOf(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

describe('couleurs des CSS', () => {
  it('refuse une couleur hors tokens', async () => {
    const violations: string[] = [];
    for (const file of await filesUnder(ROOT)) {
      const text = await readFile(file, 'utf8');
      const relative = path.relative(process.cwd(), file);
      if (isMaquettePort(relative)) continue;
      const isTokens = path.normalize(relative) === TOKEN_FILE;
      const chunks =
        isTokens || file.endsWith('.js') ? [text] : styleChunks(file, text);
      for (const chunk of chunks) {
        for (const match of chunk.matchAll(HEX)) {
          const hex = match[0].toLowerCase();
          if (!isTokens || !ALLOWED_HEX.has(hex)) {
            violations.push(
              `${relative}:${lineOf(chunk, match.index ?? 0)} ${hex}`,
            );
          }
        }
        for (const match of chunk.matchAll(COLOR_FN)) {
          const around = chunk.slice(match.index ?? 0, (match.index ?? 0) + 40);
          if (
            !(
              isTokens &&
              ALLOWED_RGB.some((prefix) => around.startsWith(prefix))
            )
          ) {
            violations.push(
              `${relative}:${lineOf(chunk, match.index ?? 0)} ${match[0]}`,
            );
          }
        }
        if (!isTokens && NAMED.test(chunk)) {
          violations.push(`${relative} couleur nommée`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('refuse px, dégradé, ombre ou capitales hors tokens', async () => {
    const violations: string[] = [];
    for (const file of await filesUnder(ROOT)) {
      const relative = path.relative(process.cwd(), file);
      if (path.normalize(relative) === TOKEN_FILE || isMaquettePort(relative))
        continue;
      const text = await readFile(file, 'utf8');
      for (const chunk of styleChunks(file, text)) {
        const lines = chunk.split('\n');
        for (const [index, line] of lines.entries()) {
          if (line.includes('@media') || line.includes('@supports')) continue;
          if (/\d+px\b/.test(line)) {
            const sizes = [...line.matchAll(/(\d+)px\b/g)].map((match) =>
              Number(match[1]),
            );
            const arcShell = repoPath(relative) === ARC_FILE;
            const specPx = new Set([12, 24, 260, 420, 520, 640]);
            if (!(arcShell && sizes.every((size) => specPx.has(size)))) {
              violations.push(`${relative}:${index + 1} ${line.trim()}`);
            }
          }
          if (
            /linear-gradient|radial-gradient|backdrop-filter|blur\(/.test(line)
          ) {
            const tokenEffect =
              /linear-gradient\(to bottom, var\(--wash-top\), var\(--wash-bottom\)\)/.test(
                line,
              ) ||
              /blur\(var\(--(?:space-8|glass-blur|v6-blur)\)\)/.test(line) ||
              /backdrop-filter:\s*none/.test(line);
            if (!tokenEffect) {
              violations.push(`${relative}:${index + 1} effet interdit`);
            }
          }
          if (/text-transform\s*:\s*uppercase/.test(line)) {
            violations.push(`${relative}:${index + 1} capitales`);
          }
          if (
            /box-shadow\s*:/.test(line) &&
            !/box-shadow\s*:\s*(?:var\(--(?:shadow-float|shadow|sh-lift|sh-dock|sh-stack)\)|none)\s*;/.test(
              line,
            )
          ) {
            violations.push(`${relative}:${index + 1} ombre`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('laisse le portage des maquettes hors des tokens, pas le reste', () => {
    expect(isMaquettePort('apps/web/src/styles/pages/hub.css')).toBe(true);
    expect(isMaquettePort('apps/web/src/styles/canon.css')).toBe(true);
    expect(isMaquettePort('apps/web/src/styles/chrome.css')).toBe(true);
    expect(isMaquettePort('apps/web/src/styles/theme-dark.css')).toBe(true);
    expect(isMaquettePort('apps/web/src/components/ShareSheet.svelte')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/components/SitesBoard.svelte')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/components/AccountBoard.svelte')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/pages/index.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/methode.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/exemple-rapport.astro')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/pages/progression.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/pro.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/passer-pro.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/demande-acces.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/mentions-legales.astro')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/pages/cgu.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/confidentialite.astro')).toBe(
      true,
    );
    expect(isMaquettePort('apps/web/src/pages/accessibilite.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/ecoconception.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/robot.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/404.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/500/index.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/maintenance.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/cookies.astro')).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/audit-echoue.astro')).toBe(true);
    expect(
      isMaquettePort('apps/web/src/pages/sites/[host]/demandes/[id].astro'),
    ).toBe(true);
    expect(isMaquettePort('apps/web/src/pages/connexion.astro')).toBe(false);
    expect(isMaquettePort(ARC_FILE)).toBe(false);
    expect(isMaquettePort('apps/web/src/styles/tokens.css')).toBe(false);
    expect(isMaquettePort('apps/web/src/components/HubView.svelte')).toBe(
      false,
    );
  });

  it('reconnaît arc.css quel que soit le séparateur', () => {
    expect(repoPath('apps/web/src/styles/arc.css')).toBe(ARC_FILE);
    expect(repoPath('apps\\web\\src\\styles\\arc.css')).toBe(ARC_FILE);
    expect(repoPath('apps/web/src/styles/tokens.css')).not.toBe(ARC_FILE);
  });
});
