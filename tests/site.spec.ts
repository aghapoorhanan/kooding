import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const locales = [['/', 'fa', 'rtl'], ['/en/', 'en', 'ltr'], ['/tr/', 'tr', 'ltr'], ['/ar/', 'ar', 'rtl']] as const;
const pages = ['work/', 'services/', 'about/', 'start-a-project/', 'contact/', 'privacy/', 'work/obsidian-key/', 'work/dentora/', 'work/senso/', 'work/arat-holding/'];

for (const [prefix, lang, dir] of locales) {
  test('static routes and translations ' + lang, async ({page, request}) => {
    for (const route of ['', ...pages]) {
      const response = await request.get(prefix + route);
      expect(response.status()).toBe(200);
      expect(await response.text()).toContain('<html lang="' + lang + '" dir="' + dir + '"');
    }
    await page.goto(prefix);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', dir);
  });
}

for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
  test('home has no horizontal overflow at ' + width, async ({page}) => {
    await page.setViewportSize({width, height: width <= 430 ? 844 : 960});
    for (const [prefix] of locales) {
      await page.goto(prefix, {waitUntil: 'domcontentloaded'});
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test('desktop calls to action and details', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/en/');
  await page.getByRole('link', {name: 'Explore Work'}).click();
  await expect(page).toHaveURL(/#selected-work$/);
  await page.getByRole('button', {name: 'Healthcare', exact: true}).click();
  await expect(page.locator('#project-grid article')).toHaveCount(1);
  await page.locator('#project-grid').getByRole('link', {name: /Dentora/}).click();
  await expect(page.getByRole('heading', {level: 1, name: 'Dentora'})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Visit live site'})).toHaveAttribute('href', 'https://aghapoorhanan.github.io/dentora/#booking');
  await page.getByRole('link', {name: /Next project/}).click();
  await expect(page.getByRole('heading', {level: 1, name: 'Senso'})).toBeVisible();
  await page.locator('.site-header').getByRole('link', {name: 'Start a Project'}).click();
  await expect(page.locator('h1')).toHaveText('What are you building?');
  expect(errors).toEqual([]);
});

test('mobile menu, keyboard and same-document locale switch', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/en/about/');
  const menu = page.locator('.mobile-nav summary');
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.mobile-nav nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.locator('.mobile-nav nav')).toBeHidden();
  const navigationCount = () => page.evaluate(() => performance.getEntriesByType('navigation')[0].name);
  const originalNavigation = await navigationCount();
  await page.locator('.site-header .languages summary').click();
  await page.locator('.site-header .languages').getByRole('link', {name: 'العربية'}).click();
  await expect(page).toHaveURL(/\/ar\/about\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(await navigationCount()).toBe(originalNavigation);
  expect(await page.evaluate(() => localStorage.getItem('kooding-language'))).toBe('ar');
  await menu.click();
  await page.locator('.mobile-nav').getByRole('link', {name: 'الخدمات'}).click();
  await expect(page.locator('h1')).toHaveText('خدماتنا');
  await page.goto('/');
  await expect(page).toHaveURL(/\/ar\/$/);
});

test('inquiry validates and reports that sending is unavailable', async ({page}) => {
  await page.goto('/en/start-a-project/');
  await page.getByRole('button', {name: 'Send project inquiry'}).click();
  await expect(page.getByText('Complete this field.').first()).toBeVisible();
  await page.getByLabel('Full name').fill('Test Visitor');
  await page.getByLabel('Email', {exact: true}).fill('visitor@example.com');
  await page.getByLabel('Business or brand name').fill('Test Company');
  await page.getByLabel('Project type').selectOption('website-design');
  await page.getByLabel('Project description').fill('A test project inquiry for the static preview.');
  await page.getByRole('button', {name: 'Send project inquiry'}).click();
  await expect(page.getByRole('status')).toContainText('awaiting production configuration');
  await expect(page.getByLabel('Full name')).toHaveValue('Test Visitor');
});

test('accessibility and reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Skip to content')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.locator('[data-hero-line]').first()).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('static fallback responds with a custom 404', async ({page}) => {
  const response = await page.goto('/missing-page/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('صفحه پیدا نشد');
});

test('service links, contact, footer and locale-aware not-found page', async ({page}) => {
  await page.goto('/en/');
  await page.getByRole('link', {name: 'Our Services', exact: true}).click();
  await expect(page).toHaveURL(/#services$/);
  await page.getByRole('link', {name: /Digital Products/}).click();
  await expect(page).toHaveURL(/services\/#web-applications$/);
  await expect(page.locator('#web-applications')).toHaveAttribute('open', '');
  await page.locator('.footer').getByRole('link', {name: 'Contact', exact: true}).click();
  await expect(page.locator('h1')).toHaveText('Tell us what you have in mind.');
  await page.locator('.footer').getByRole('link', {name: 'Privacy Policy'}).click();
  await expect(page.locator('h1')).toHaveText('Privacy Policy');
  await page.getByRole('link', {name: 'Back to top'}).click();
  await expect(page).toHaveURL(/#top$/);
  const response = await page.goto('/tr/olmayan-sayfa/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Sayfa bulunamadı');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});