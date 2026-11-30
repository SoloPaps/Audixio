import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { E2E_PORT, HOST } from './origin.js';

async function expectNoViolations(
  page: import('@playwright/test').Page,
): Promise<void> {
  await page.evaluate(async () => {
    const view = globalThis as unknown as {
      document: {
        getAnimations: () => Array<{
          effect: { getTiming: () => { iterations: number } } | null;
          timeline: { constructor: { name: string } } | null;
          finished: Promise<unknown>;
        }>;
      };
    };
    const pending = view.document.getAnimations().filter((item) => {
      // Une animation liée au défilement ne finit qu’au défilement.
      if (item.timeline?.constructor.name !== 'DocumentTimeline') return false;
      const iterations = item.effect?.getTiming().iterations ?? 1;
      return Number.isFinite(iterations);
    });
    await Promise.all(pending.map((item) => item.finished));
  });
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations,
    JSON.stringify(results.violations, null, 2),
  ).toEqual([]);
}

test('accueil clair et sombre sans violation', async ({ page }) => {
  await page.goto('/?theme=light');
  await expectNoViolations(page);
  await page.goto('/?theme=dark');
  await expectNoViolations(page);
});

test('composants clair sans violation', async ({ page }) => {
  await page.goto('/dev/composants?theme=light');
  await expectNoViolations(page);
});

test('composants sombre sans violation', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/dev/composants?theme=dark');
  await page.waitForFunction(() => {
    const root = globalThis as unknown as {
      document: {
        querySelector: (
          selector: string,
        ) => { hasAttribute: (name: string) => boolean } | null;
      };
    };
    const island = root.document.querySelector('astro-island');
    return Boolean(island && !island.hasAttribute('ssr'));
  });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Thème' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expectNoViolations(page);
});

test('reflow à 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/dev/composants?theme=light');
  const widths = await page.evaluate(() => {
    const root = globalThis as unknown as {
      document: {
        documentElement: { scrollWidth: number; clientWidth: number };
      };
    };
    return {
      scrollWidth: root.document.documentElement.scrollWidth,
      clientWidth: root.document.documentElement.clientWidth,
    };
  });
  expect(widths.scrollWidth).toBeLessThanOrEqual(widths.clientWidth);
});

test('mouvement réduit : jauge immobile sur le score', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/composants?theme=light');
  const style = await page
    .locator('.gauge-fill')
    .first()
    .evaluate((element) => {
      const view = globalThis as unknown as {
        getComputedStyle: (node: unknown) => {
          animationDuration: string;
          animationName: string;
          strokeDasharray: string;
        };
      };
      const computed = view.getComputedStyle(element);
      return {
        duration: computed.animationDuration,
        name: computed.animationName,
        dash: computed.strokeDasharray,
      };
    });
  expect(style.duration === '0s' || style.name === 'none').toBe(true);
});

test('jauge animée au plus 400 ms', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/dev/composants?theme=light');
  const duration = await page
    .locator('.gauge-fill')
    .first()
    .evaluate((element) => {
      const view = globalThis as unknown as {
        getComputedStyle: (node: unknown) => { animationDuration: string };
      };
      return view.getComputedStyle(element).animationDuration;
    });
  expect(duration).toBe('0.4s');
});

test('aucune requête tierce', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (request) => {
    urls.push(request.url());
  });
  await page.goto('/dev/composants?theme=light');
  await page.waitForLoadState('networkidle');
  const third = urls.filter((url) => {
    const host = new URL(url).host;
    return host !== HOST && host !== `localhost:${E2E_PORT}`;
  });
  expect(third).toEqual([]);
});

test('thème sombre mémorisé', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/dev/composants');
  await page.waitForFunction(() => {
    const root = globalThis as unknown as {
      document: {
        querySelector: (
          selector: string,
        ) => { hasAttribute: (name: string) => boolean } | null;
      };
    };
    const island = root.document.querySelector('astro-island');
    return Boolean(island && !island.hasAttribute('ssr'));
  });
  await page.getByRole('button', { name: 'Thème' }).click();
  expect(errors).toEqual([]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('le thème tient après une navigation client', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/composants?theme=light');
  await page.waitForFunction(() => {
    const root = globalThis as unknown as {
      document: {
        querySelector: (
          selector: string,
        ) => { hasAttribute: (name: string) => boolean } | null;
      };
    };
    const island = root.document.querySelector('astro-island');
    return Boolean(island && !island.hasAttribute('ssr'));
  });
  await page.getByRole('button', { name: 'Thème' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('footer').getByRole('link', { name: 'Méthode' }).click();
  await expect(page).toHaveURL(/\/methode/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('lien d’évitement', async ({ page }) => {
  await page.goto('/dev/composants?theme=light');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Aller au contenu' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#contenu')).toBeFocused();
});

test('les réussites restent repliées', async ({ page }) => {
  await page.goto('/dev/composants?theme=light');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Votre site est en bonne santé.',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'À corriger en priorité' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Le site accepte encore une adresse non chiffrée',
    }),
  ).toBeVisible();
  await expect(page.getByText('Pourquoi c’est important')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Le titre de la page est clair' }),
  ).toBeHidden();
  await page.locator('summary').filter({ hasText: 'Ce qui va bien' }).click();
  await expect(
    page.getByRole('heading', { name: 'Le titre de la page est clair' }),
  ).toBeVisible();
});

async function expectScoreInside(
  page: import('@playwright/test').Page,
): Promise<void> {
  await page.evaluate(async () => {
    const view = globalThis as unknown as {
      document: { fonts: { ready: Promise<unknown> } };
    };
    await view.document.fonts.ready;
  });
  const failures = await page.evaluate(() => {
    const view = globalThis as unknown as {
      document: {
        querySelectorAll: (selector: string) => ArrayLike<{
          getAttribute: (name: string) => string | null;
          scrollIntoView: (options: { block: string }) => void;
          querySelector: (selector: string) => NodeBox | null;
          querySelectorAll: (selector: string) => ArrayLike<NodeBox>;
        }>;
        elementFromPoint: (
          x: number,
          y: number,
        ) => {
          tagName: string;
        } | null;
      };
      getComputedStyle: (node: unknown) => { strokeWidth: string };
    };

    interface NodeBox {
      getBoundingClientRect: () => {
        left: number;
        top: number;
        right: number;
        bottom: number;
        width: number;
        height: number;
      };
      getAttribute: (name: string) => string | null;
      viewBox?: { baseVal: { width: number; height: number } };
      contains: (node: unknown) => boolean;
      tagName?: string;
    }

    interface ArrayLike<T> {
      length: number;
      [index: number]: T;
    }

    const found = new Set<string>();
    const problems: string[] = [];
    const gauges = view.document.querySelectorAll('.gauge');
    for (let index = 0; index < gauges.length; index += 1) {
      const gauge = gauges[index];
      if (!gauge) continue;
      const score = gauge.getAttribute('data-score') ?? '';
      found.add(score);
      gauge.scrollIntoView({ block: 'center' });
      const svg = gauge.querySelector('svg');
      const hole = gauge.querySelector('.gauge-hole');
      const track = gauge.querySelector('.gauge-track');
      if (!svg || !hole || !track || !svg.viewBox) {
        problems.push(`${score} structure`);
        continue;
      }
      const box = svg.getBoundingClientRect();
      const cx = Number(svg.getAttribute('data-cx'));
      const cy = Number(svg.getAttribute('data-cy'));
      const radius = Number(svg.getAttribute('data-r'));
      const stroke = Number.parseFloat(
        view.getComputedStyle(track).strokeWidth,
      );
      const scaleX = box.width / svg.viewBox.baseVal.width;
      const scaleY = box.height / svg.viewBox.baseVal.height;
      const inner = radius - stroke / ((scaleX + scaleY) / 2) / 2;
      const centerX = box.left + (cx / svg.viewBox.baseVal.width) * box.width;
      const centerY = box.top + (cy / svg.viewBox.baseVal.height) * box.height;
      const slack = 1 / scaleX;
      const texts = gauge.querySelectorAll('.score-num, .score-denom');
      for (let textIndex = 0; textIndex < texts.length; textIndex += 1) {
        const text = texts[textIndex];
        if (!text) continue;
        const rect = text.getBoundingClientRect();
        const corners = [
          [rect.left, rect.top],
          [rect.right, rect.top],
          [rect.left, rect.bottom],
          [rect.right, rect.bottom],
        ];
        for (const [x, y] of corners) {
          if (x === undefined || y === undefined) continue;
          const dx = (x - centerX) / scaleX;
          const dy = (y - centerY) / scaleY;
          if (Math.hypot(dx, dy) > inner + slack) {
            problems.push(`${score} hors cercle`);
          }
          const hit = view.document.elementFromPoint(
            Math.min(rect.right - 1, Math.max(rect.left + 1, x)),
            Math.min(rect.bottom - 1, Math.max(rect.top + 1, y)),
          );
          if (!hit || !hole.contains(hit)) {
            problems.push(`${score} sous le trait ${hit?.tagName ?? 'vide'}`);
          }
        }
      }
    }
    for (const score of ['0', '100', 'none']) {
      if (!found.has(score)) problems.push(`manque ${score}`);
    }
    return problems;
  });
  expect(failures).toEqual([]);
  await expect(page.locator('[data-score="0"] .score-num')).toHaveText('0');
  await expect(page.locator('[data-score="100"] .score-num')).toHaveText('100');
  await expect(page.locator('[data-score="none"] .score-num')).toHaveText('—');
}

test('le chiffre reste dans le cercle', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/dev/composants?theme=light');
  await expectScoreInside(page);
});

test('historique en tableau, traits distincts et comparaison', async ({
  page,
}) => {
  await page.goto('/dev/composants?theme=light');
  await expect(page.getByText('+12 points depuis le 3 mars')).toBeVisible();
  await expect(page.getByText('Axe de 0 à 100.')).toBeVisible();
  await expect(page.getByText('Les bandes marquent 50 et 80.')).toBeVisible();
  await expect(page.locator('[data-ymin="0"][data-ymax="100"]')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Score global : 83 sur 100/ }),
  ).toBeVisible();
  await expect(page.locator('table')).toBeHidden();
  const others = page.locator('details', { hasText: 'Autres mesures' });
  await expect(others).not.toHaveJSProperty('open', true);
  await expect(page.locator('.swatch')).toHaveCount(1);
  await page.getByRole('button', { name: 'Voir en tableau' }).click();
  const table = page.getByRole('table');
  await expect(table).toBeVisible();
  await expect(table).toContainText('3 mars 2026');
  await expect(table).toContainText('83');
  await expect(table.getByText('Bon').first()).toBeVisible();
  await expect(table.getByText('À améliorer').first()).toBeVisible();
  await others.locator('summary').click();
  await page.getByRole('checkbox', { name: 'Vitesse' }).check();
  await page.getByRole('checkbox', { name: 'Protection' }).check();
  const strokes = await page.locator('.swatch').evaluateAll((nodes) =>
    nodes.map((node) => {
      const view = globalThis as unknown as {
        getComputedStyle: (target: unknown) => { borderTopStyle: string };
      };
      return view.getComputedStyle(node).borderTopStyle;
    }),
  );
  expect(strokes).toEqual(['solid', 'dashed', 'dotted']);
  await page.evaluate(() => {
    const root = globalThis as unknown as {
      document: { documentElement: { style: { filter: string } } };
    };
    root.document.documentElement.style.filter = 'grayscale(1)';
  });
  await expect(page.getByText('+12 points depuis le 3 mars')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Score global : 83 sur 100/ }),
  ).toBeVisible();
  const seo = page.getByRole('checkbox', { name: 'Visibilité sur Google' });
  await seo.click();
  await expect(seo).not.toBeChecked();
  await expect(page.getByText('Trois courbes au plus.')).toBeVisible();
  const compare = page.locator('details', { hasText: 'Comparer deux audits' });
  await expect(compare).not.toHaveJSProperty('open', true);
  await compare.locator('summary').click();
  await expect(
    compare.getByRole('heading', { name: 'Nouveaux problèmes' }),
  ).toBeVisible();
  await expect(
    compare.getByRole('link', {
      name: 'Certaines images sont plus lourdes que nécessaire',
    }),
  ).toBeVisible();
  await expect(
    compare.getByRole('link', {
      name: 'La page peut être affichée dans un cadre trompeur',
    }),
  ).toBeVisible();
  await page.getByRole('link', { name: /Score global : 83 sur 100/ }).click();
  await expect(page).toHaveURL(/#audit-oct$/);
});

test('le chiffre reste dans le cercle à 390 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dev/composants?theme=light');
  await expectScoreInside(page);
  const widths = await page.evaluate(() => {
    const root = globalThis as unknown as {
      document: {
        documentElement: { scrollWidth: number; clientWidth: number };
      };
    };
    return {
      scrollWidth: root.document.documentElement.scrollWidth,
      clientWidth: root.document.documentElement.clientWidth,
    };
  });
  expect(widths.scrollWidth).toBeLessThanOrEqual(widths.clientWidth);
});

test('la ligne de domaine est un seul lien dans une colonne', async ({
  page,
}) => {
  await page.goto('/dev/composants');
  const row = page.getByRole('link', { name: /Visibilité sur Google/ });
  await expect(row).toBeVisible();
  const nested = await row.locator('a').count();
  expect(nested).toBe(0);
  const box = await page.locator('.reading').boundingBox();
  expect(Math.round(box?.width ?? 0)).toBeLessThanOrEqual(720);
});

test('la jauge et la liste annoncent la note', async ({ page }) => {
  await page.goto('/dev/composants?theme=light');
  await expect(
    page.getByRole('img', {
      name: 'Note de zéro : 0 sur 100, note F, problème',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Note pleine : 100 sur 100, note A, bon' }),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Note absente : non testé' }),
  ).toBeVisible();
  await expect(
    page.locator('ul.domains .visually-hidden').first(),
  ).toContainText('sur 100');
});
