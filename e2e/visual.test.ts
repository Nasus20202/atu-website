import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { gotoHome, jumpToSection } from './helpers';

async function scrollToSection(page: Page, selector: string): Promise<void> {
  await jumpToSection(page, selector);
  // Wait for snap physics to settle
  await page.waitForTimeout(300);
}

// The package list is replaced with a fixture, so the snapshot does not change when a dependency does
const packagesFixture = JSON.parse(
  readFileSync(new URL('./fixtures/third-party-packages.json', import.meta.url), 'utf8')
);

// The year in the copyright line comes from the browser clock, so it is frozen for the snapshot
const FROZEN_DATE = new Date('2024-12-15T12:00:00Z');

async function openLicenceDialogWithFixture(page: Page): Promise<void> {
  await page.clock.setFixedTime(FROZEN_DATE);
  // The year is read when the page renders, so reload with the frozen clock
  await page.reload();
  await scrollToSection(page, '#kontakt');
  await page.route('**/licenses/third-party-packages.json', (route) =>
    route.fulfill({ json: packagesFixture })
  );
  await page.click('#kontakt .copyright');
  await page.locator('dialog.license-dialog').waitFor({ state: 'visible' });
  // The dialog loads the list when it opens, so wait for the first licence group
  await page.locator('dialog.license-dialog .license-group').first().waitFor({ state: 'visible' });
}

test.describe('Visual regression', () => {
  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Hero section (#atu)', async ({ page }) => {
    await scrollToSection(page, '#atu');
    await expect(page).toHaveScreenshot('atu.png');
  });

  test('Management section (#zarzadzanie)', async ({ page }) => {
    await scrollToSection(page, '#zarzadzanie');
    await expect(page).toHaveScreenshot('zarzadzanie.png');
  });

  test('About section (#omnie)', async ({ page }) => {
    await scrollToSection(page, '#omnie');
    await expect(page).toHaveScreenshot('omnie.png');
  });

  test('Offer section (#oferta)', async ({ page }) => {
    await scrollToSection(page, '#oferta');
    await expect(page).toHaveScreenshot('oferta.png');
  });

  test('Credentials section (#uprawnienia)', async ({ page }) => {
    await scrollToSection(page, '#uprawnienia');
    await expect(page).toHaveScreenshot('uprawnienia.png');
  });

  test('Contact section (#kontakt)', async ({ page }) => {
    await scrollToSection(page, '#kontakt');
    await expect(page).toHaveScreenshot('kontakt.png', {
      mask: [page.locator('#kontakt .copyright')],
    });
  });

  test('Licence dialog (copyright line)', async ({ page }) => {
    await scrollToSection(page, '#kontakt');
    await openLicenceDialogWithFixture(page);
    await page.waitForTimeout(400);
    await expect(page.locator('dialog.license-dialog')).toHaveScreenshot('licence-dialog.png');
  });

  test('Legal acts dialog (Akty prawne)', async ({ page }) => {
    await scrollToSection(page, '#uprawnienia');
    await page.click('#uprawnienia button:has-text("Akty prawne")');
    // Wait for the slide-up/fade-in CSS transition to complete
    await page.locator('dialog[aria-label="Akty prawne"]').waitFor({ state: 'visible' });
    await page.waitForTimeout(400);
    await expect(page.locator('dialog[aria-label="Akty prawne"]')).toHaveScreenshot(
      'akty-prawne-dialog.png'
    );
  });
});

test.describe('Visual regression — dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Hero section — dark (#atu)', async ({ page }) => {
    await scrollToSection(page, '#atu');
    await expect(page).toHaveScreenshot('dark-atu.png');
  });

  test('Management section — dark (#zarzadzanie)', async ({ page }) => {
    await scrollToSection(page, '#zarzadzanie');
    await expect(page).toHaveScreenshot('dark-zarzadzanie.png');
  });

  test('About section — dark (#omnie)', async ({ page }) => {
    await scrollToSection(page, '#omnie');
    await expect(page).toHaveScreenshot('dark-omnie.png');
  });

  test('Offer section — dark (#oferta)', async ({ page }) => {
    await scrollToSection(page, '#oferta');
    await expect(page).toHaveScreenshot('dark-oferta.png');
  });

  test('Credentials section — dark (#uprawnienia)', async ({ page }) => {
    await scrollToSection(page, '#uprawnienia');
    await expect(page).toHaveScreenshot('dark-uprawnienia.png');
  });

  test('Contact section — dark (#kontakt)', async ({ page }) => {
    await scrollToSection(page, '#kontakt');
    await expect(page).toHaveScreenshot('dark-kontakt.png', {
      mask: [page.locator('#kontakt .copyright')],
    });
  });

  test('Licence dialog — dark (copyright line)', async ({ page }) => {
    await scrollToSection(page, '#kontakt');
    await openLicenceDialogWithFixture(page);
    await page.waitForTimeout(400);
    await expect(page.locator('dialog.license-dialog')).toHaveScreenshot('dark-licence-dialog.png');
  });

  test('Legal acts dialog — dark (Akty prawne)', async ({ page }) => {
    await scrollToSection(page, '#uprawnienia');
    await page.click('#uprawnienia button:has-text("Akty prawne")');
    await page.locator('dialog[aria-label="Akty prawne"]').waitFor({ state: 'visible' });
    await page.waitForTimeout(400);
    await expect(page.locator('dialog[aria-label="Akty prawne"]')).toHaveScreenshot(
      'dark-akty-prawne-dialog.png'
    );
  });
});
