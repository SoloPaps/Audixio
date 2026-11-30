import { expect, type Locator, type Page, test } from '@playwright/test';

/**
 * Thème sombre, palette enrichie (owner, 6 nov.) : cartes un cran plus
 * claires que le fond, bordure fine claire, plus seulement du bleu marine.
 * Couleurs seulement ; le clair ne bouge pas.
 */

type View = {
  getComputedStyle: (node: unknown) => Record<string, string>;
};

async function css(locator: Locator, prop: string): Promise<string> {
  await locator.scrollIntoViewIfNeeded();
  return locator.evaluate(
    (node, name) =>
      (globalThis as unknown as View).getComputedStyle(node)[name] ?? '',
    prop,
  );
}

async function open(page: Page, url: string): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    url.includes('theme=dark') ? 'dark' : 'light',
  );
}

// Accueil : jetons v6 (tokens.css, et theme-dark.css pour le sombre).
// L’instrument de démonstration reste sombre dans les deux thèmes.
test('accueil sombre : fond, feuilles un cran au-dessus, instrument sombre', async ({
  page,
}) => {
  await open(page, '/?theme=dark');
  const paper = await css(page.locator('html'), 'backgroundColor');
  expect(paper).toBe('rgb(6, 9, 13)');
  expect(await css(page.locator('#rapport .sheet'), 'backgroundColor')).toBe(
    'rgb(12, 18, 26)',
  );
  expect(await css(page.locator('#pros .doc.front'), 'backgroundColor')).toBe(
    'rgb(12, 18, 26)',
  );
  // Site fictif : une page sombre, pas une grande surface claire.
  expect(await css(page.locator('#demo .surface .fs'), 'backgroundColor')).toBe(
    'rgb(19, 26, 35)',
  );
  expect(await css(page.locator('#demo .app'), 'backgroundColor')).toBe(
    'rgb(12, 17, 23)',
  );
});

test('accueil clair : fond gris clair, feuilles blanches, instrument sombre', async ({
  page,
}) => {
  await open(page, '/?theme=light');
  expect(await css(page.locator('html'), 'backgroundColor')).toBe(
    'rgb(243, 245, 248)',
  );
  expect(await css(page.locator('#rapport .sheet'), 'backgroundColor')).toBe(
    'rgb(255, 255, 255)',
  );
  expect(await css(page.locator('#demo .app'), 'backgroundColor')).toBe(
    'rgb(12, 17, 23)',
  );
});

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '');
  const n = (i: number) => Number.parseInt(h.slice(i, i + 2), 16);
  return `rgb(${n(0)}, ${n(2)}, ${n(4)})`;
}

test('sombre : méthode, exemple et demande d’accès suivent le modèle de carte', async ({
  page,
}) => {
  // /methode v6 : cartes des domaines sur la surface v6 sombre, trait v6.
  await open(page, '/methode?theme=dark');
  const dom = page.locator('#domaines .dom').first();
  const tokens = await page.locator('html').evaluate((node) => {
    const style = (
      globalThis as unknown as {
        getComputedStyle: (el: unknown) => {
          getPropertyValue: (name: string) => string;
        };
      }
    ).getComputedStyle(node);
    return {
      surf: style.getPropertyValue('--d-vsf').trim(),
      surf2: style.getPropertyValue('--d-vsf2').trim(),
      line: style.getPropertyValue('--d-vln').trim(),
    };
  });
  expect(tokens.surf).not.toBe('');
  expect(await css(dom, 'backgroundColor')).toBe(hexToRgb(tokens.surf));
  expect(await css(dom, 'borderTopColor')).toBe(hexToRgb(tokens.line));

  // /exemple-rapport v6 : mêmes jetons v6 sombres (surface, surface 2, trait).
  await open(page, '/exemple-rapport?theme=dark');
  expect(await css(page.locator('.cst .seg').first(), 'backgroundColor')).toBe(
    hexToRgb(tokens.surf2),
  );
  expect(await css(page.locator('.fin2-viz'), 'backgroundColor')).toBe(
    hexToRgb(tokens.surf),
  );
  expect(await css(page.locator('.fin2'), 'borderTopColor')).toBe(
    hexToRgb(tokens.line),
  );

  await open(page, '/demande-acces?theme=dark');
  // /demande-acces v6 : même trait v6 que les cartes de /methode.
  expect(await css(page.locator('.request-card'), 'borderTopColor')).toBe(
    hexToRgb(tokens.line),
  );
  expect(await css(page.locator('.report-preview'), 'borderTopColor')).toBe(
    hexToRgb(tokens.line),
  );
});
