import { expect, test } from '@playwright/test';
import { toEnglish } from './en-session.js';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
});

test('C10 : le titre d’onglet passe en anglais et revient en français', async ({
  page,
}) => {
  await page.goto('/methode?theme=light');
  await expect(page).toHaveTitle(/^Méthode — Audi(?:xio|gy)$/);
  await toEnglish(page);
  await expect(page).toHaveTitle(/^Method — Audi(?:xio|gy)$/);
  await page
    .locator('.axn-tools')
    .getByRole('link', { name: 'FR — Français' })
    .click();
  await expect(page).toHaveTitle(/^Méthode — Audi(?:xio|gy)$/);
});

test('C10 : accueil EN, titre et analyse animée en anglais', async ({
  page,
}) => {
  await page.goto('/?theme=light');
  await toEnglish(page);
  await expect(page).toHaveTitle(
    'Check your site’s health, for free — Audixio',
  );
  await page.reload();
  const status = page.locator('#demo .status');
  const rows = page.locator('#demo .rows');
  const seen = new Set<string>();
  for (let i = 0; i < 50; i++) {
    seen.add((await status.innerText()) ?? '');
    seen.add((await rows.innerText()) ?? '');
    await page.waitForTimeout(100);
  }
  for (const line of seen) expect(line).not.toMatch(/[éèàç]|Analyse/);
  await expect(status).toHaveText('5 points, 2 of them urgent', {
    useInnerText: true,
    timeout: 15_000,
  });
});
