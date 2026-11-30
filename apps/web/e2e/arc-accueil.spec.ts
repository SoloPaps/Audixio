import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('l’accueil montre l’exemple avant de demander l’adresse', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Comprenez enfin ce qui cloche sur votre site.',
    }),
  ).toBeVisible();
  await expect(
    page.getByText(
      'Collez une adresse. Audixio vérifie la page et vous explique chaque problème en français simple, avec quoi faire et dans quel ordre.',
    ),
  ).toBeVisible();
  const address = page.getByLabel('Adresse du site à scanner');
  await expect(address).toHaveAttribute('type', 'text');
  await expect(address).toHaveAttribute('inputmode', 'url');
  await expect(
    page.locator('#audit-form').getByRole('button', { name: 'Analyser' }),
  ).toBeVisible();
  // L’exemple est général et nommé comme fictif.
  const demo = page.getByRole('region', {
    name: 'Démonstration d’un rapport Audixio sur un site fictif',
  });
  await expect(demo.getByText('Données fictives')).toBeVisible();
  for (const name of [
    'De l’adresse au plan d’action.',
    'Ce qu’Audixio regarde.',
    'Pour les pros : de quoi transmettre, et de quoi retrouver.',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  await expect(
    page
      .getByRole('navigation', { name: 'Navigation principale' })
      .getByRole('link', {
        name: 'Comment ça marche',
      }),
  ).toHaveAttribute('href', '/methode');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('une adresse incomplète reste sur l’accueil', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => {
    const root = globalThis as unknown as {
      document: {
        querySelectorAll: (
          selector: string,
        ) => Iterable<{ hasAttribute: (name: string) => boolean }>;
      };
    };
    const islands = [...root.document.querySelectorAll('astro-island')];
    return (
      islands.length > 0 &&
      islands.every((island) => !island.hasAttribute('ssr'))
    );
  });
  await page.getByLabel('Adresse du site à scanner').fill('not a url');
  await page
    .locator('#audit-form')
    .getByRole('button', { name: 'Analyser' })
    .click();
  await expect(page).toHaveURL('/');
  await expect(page.getByText(/Indiquez une adresse complète/)).toBeVisible();
});

test('l’accueil ne défile pas en large à 320, 768 et 1280', async ({
  page,
}) => {
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const overflow = await page.evaluate(() => {
      const root = globalThis as unknown as {
        document: {
          documentElement: { scrollWidth: number; clientWidth: number };
        };
      };
      return (
        root.document.documentElement.scrollWidth >
        root.document.documentElement.clientWidth + 1
      );
    });
    expect(overflow).toBe(false);
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await expect(page.locator('.blob-lilac')).toBeHidden();
});
