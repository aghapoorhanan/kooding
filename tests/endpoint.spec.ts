import {expect, test} from '@playwright/test';

test('configured inquiry reports real acceptance and preserves fields after failure', async ({page}) => {
  test.skip(process.env.PLAYWRIGHT_TEST_INQUIRY !== '1', 'Run against the build configured with /test-inquiry.');
  let accepted = false;
  await page.route('/test-inquiry', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toMatchObject({name: 'Test Visitor', type: 'website-design', locale: 'en'});
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.fulfill({status: accepted ? 200 : 503, json: {accepted}});
  });
  await page.goto('/en/start-a-project/');
  await page.getByLabel('Full name').fill('Test Visitor');
  await page.getByLabel('Email', {exact: true}).fill('visitor@example.com');
  await page.getByLabel('Business or brand name').fill('Test Company');
  await page.getByLabel('Project type').selectOption('website-design');
  await page.getByLabel('Project description').fill('A test project inquiry for the static preview.');
  await page.getByRole('button', {name: 'Send project inquiry'}).click();
  await expect(page.getByRole('button', {name: 'Sending your inquiry…'})).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('could not be sent');
  await expect(page.getByLabel('Full name')).toHaveValue('Test Visitor');
  accepted = true;
  await page.getByRole('button', {name: 'Send project inquiry'}).click();
  await expect(page.getByRole('status')).toHaveText('Your inquiry was received.');
  await expect(page.getByLabel('Full name')).toHaveValue('');
});
