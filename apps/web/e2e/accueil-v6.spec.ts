import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { toEnglish } from './en-session.js';

/**
 * Accueil (maquette v4) : ancre du formulaire, loupe à la souris et au clavier,
 * mouvement réduit, sans JavaScript, FAQ, anglais, liens réels, CLS et axe.
 */

async function open(page: Page, query = ''): Promise<void> {
  await page.goto(`/${query}`);
  await page.locator('main.lp').waitFor();
  // Formulaire du héros hydraté : une saisie plus tôt serait effacée.
  await page.waitForFunction(
    "!document.querySelector('astro-island[ssr] #audit-form')",
  );
}

const lensX = (page: Page): Promise<string> =>
  page.evaluate<string>(
    "document.querySelector('#demo .screen').style.getPropertyValue('--lx')",
  );

test.describe('accueil', () => {
  test('« Scanner mon site » mène au formulaire du héros', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const cta = page.locator('.axn-bar .axn-cta');
    await expect(cta).toHaveText(/Scanner mon site/);
    await expect(cta).toHaveAttribute('href', '/#audit-form');
    await expect(page.locator('#audit-form')).toBeVisible();
    await expect(page.getByLabel('Adresse du site à scanner')).toBeVisible();
  });

  test('une adresse sans https:// est acceptée par le formulaire', async ({
    page,
  }) => {
    await open(page);
    let sent = '';
    await page.route(/\/api\/(guest-)?audits/, async (route) => {
      sent = String(
        (route.request().postDataJSON() as { url?: string }).url ?? '',
      );
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: '{}',
      });
    });
    await page.getByLabel('Adresse du site à scanner').fill('exemple.fr');
    await page
      .locator('#audit-form')
      .getByRole('button', { name: 'Analyser' })
      .click();
    await expect.poll(() => sent).toBe('https://exemple.fr');
  });

  test('exemple général et étiqueté : example.com, données fictives', async ({
    page,
  }) => {
    await open(page);
    const demo = page.locator('#demo');
    await expect(demo.getByText('Données fictives').first()).toBeVisible();
    await expect(demo.locator('.ws b')).toHaveText('example.com');
    await expect(page.locator('main')).not.toContainText(
      /ostéo|cabinet|Lyon|rendez-vous/i,
    );
  });

  test('la loupe suit le point choisi, à la souris et au clavier', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const rows = page.locator('#demo .row');
    await expect(rows).toHaveCount(5);
    await rows.nth(1).click();
    await expect(rows.nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(
      page.locator('#insp .insp-p:not([hidden]) .insp-t'),
    ).toHaveText('La page n’a pas de titre');
    await expect(page.locator('#demo .call.on')).toHaveCount(1);

    // Filtre « Urgent » : seuls les deux points urgents restent.
    await page.locator('#demo .seg [data-f="urgent"]').click();
    await expect(page.locator('#demo .rows li:not([hidden])')).toHaveCount(2);

    // Clavier : les flèches déplacent la loupe, Tab atteint les points.
    const screen = page.locator('#demo .screen');
    await screen.focus();
    const before = await lensX(page);
    await page.keyboard.press('ArrowRight');
    expect(await lensX(page)).not.toBe(before);
    await rows.first().focus();
    await page.keyboard.press('Enter');
    await expect(rows.first()).toHaveAttribute('aria-current', 'true');
  });

  test('le rapport passe de « Pour vous » au détail développeur', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const dev = page.locator('#rapport [data-aud="dev"]');
    await dev.click();
    await expect(dev).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#rapport .fx-dev').first()).toBeVisible();
    await expect(page.locator('#rapport .fx-plain').first()).toBeHidden();
  });

  test('les 8 domaines suivent la matrice des droits sans compte', async ({
    page,
  }) => {
    await open(page);
    const doms = page.locator('#domaines .dom');
    await expect(doms).toHaveCount(8);
    await expect(page.locator('#domaines [data-right="open"]')).toHaveCount(4);
    await expect(page.locator('#domaines [data-right="partial"]')).toHaveCount(
      1,
    );
    await expect(page.locator('#domaines [data-right="locked"]')).toHaveCount(
      3,
    );
  });

  test('mouvement réduit : tout est posé, sans intro ni cycle', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await expect(page.locator('#demo .rows li.in')).toHaveCount(5);
    await expect(page.locator('#demo [data-st="done"]')).toBeVisible();
    await expect(page.locator('#demo [data-st="run"]')).toBeHidden();
    await page.locator('.manif').scrollIntoViewIfNeeded();
    const words = page.locator('.manif .ink-w span');
    await expect(words.first()).toHaveClass(/\bon\b/);
    await expect(words.last()).toHaveClass(/\bon\b/);
  });

  test('sans JavaScript, le contenu reste lisible', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('#demo .rows li').first()).toBeVisible();
    await expect(page.locator('#insp .insp-p').first()).toBeVisible();
    await expect(page.locator('.manif .ink-src')).toBeVisible();
    await expect(page.locator('#etapes .draw path').first()).toBeVisible();
    await ctx.close();
  });

  test('FAQ : Échap referme la question ouverte et rend le focus', async ({
    page,
  }) => {
    await open(page);
    const first = page.locator('#faq details').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').focus();
    await page.keyboard.press('Escape');
    await expect(first).not.toHaveAttribute('open', '');
    await expect(first.locator('summary')).toBeFocused();
  });

  test('chaque lien de la page mène à une page qui existe', async ({
    page,
    request,
  }) => {
    await open(page);
    const hrefs = await page
      .locator('main.lp a[href^="/"], footer a[href^="/"]')
      .evaluateAll((links) => [
        ...new Set(
          links.map((link) => (link.getAttribute('href') ?? '').split('#')[0]),
        ),
      ]);
    expect(hrefs).toEqual(
      expect.arrayContaining(['/pro', '/inscription', '/methode']),
    );
    for (const href of hrefs) {
      const res = await request.get(href || '/');
      expect(res.status(), href).toBeLessThan(400);
    }
  });

  test('axe : aucune violation grave, en clair et en sombre', async ({
    page,
  }) => {
    // États finaux (sans fondu en cours) ; les mots estompés du manifeste sont aussi vérifiés ensuite.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const theme of ['light', 'dark']) {
      await open(page, `?theme=${theme}`);
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page }).include('main').analyze();
      const grave = results.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      );
      expect(
        grave.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`),
        theme,
      ).toEqual([]);
    }
    // Mots du manifeste encore estompés : contraste de grand texte tenu.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page, '?theme=light');
    const ink = await new AxeBuilder({ page })
      .include('.manif')
      .withRules(['color-contrast'])
      .analyze();
    expect(ink.violations).toEqual([]);
  });

  for (const width of [1440, 390]) {
    test(`mise en page stable au chargement, ${width} px (CLS < 0,1)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(`
        window.__cls = 0;
        window.__shifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.hadRecentInput) continue;
            window.__cls += entry.value;
            window.__shifts.push({
              value: Number(entry.value.toFixed(3)),
              at: Math.round(entry.startTime),
              nodes: entry.sources.map((s) => {
                const n = s.node;
                const el = n && n.nodeType === 1 ? n : n && n.parentElement;
                return el ? (el.tagName + '.' + String(el.className)).slice(0, 60) : '?';
              }),
            });
          }
        }).observe({ type: 'layout-shift', buffered: true });
      `);
      await open(page);
      await page.waitForTimeout(1500);
      const cls = await page.evaluate<number>('window.__cls');
      const shifts = await page.evaluate<unknown>('window.__shifts');
      expect(cls, JSON.stringify(shifts)).toBeLessThan(0.1);
    });
  }

  test('en anglais : titre, instrument et manifeste traduits', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await toEnglish(page);
    await open(page);
    await expect(page.locator('h1')).toContainText('Finally understand');
    await expect(page.locator('#demo [data-st="done"]')).toHaveText(
      '5 points, 2 of them urgent',
    );
    await expect(page.locator('#demo .row').first()).toContainText(
      'The main button leads to an error',
    );
    await expect(page.locator('#demo .xray .xt.is').first()).toContainText(
      'missing',
    );
    await expect(page.locator('.manif .ink-w')).toContainText(
      'A score doesn’t tell you what to do.',
    );
    await expect(page.locator('.axn-bar .axn-cta')).toHaveText(/Scan my site/);
    await expect(page.locator('main')).not.toContainText(
      /Données fictives|Analyse de la page/,
    );
  });
});
