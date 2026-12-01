import { expect, test } from '@playwright/test';
const routes = [
  'income-tax-calculator', 'ctc-to-in-hand-salary-calculator', 'ctc-explainer',
  'emi-calculator', 'sip-calculator', 'which-itr-form-should-i-file', 'hra-exemption-calculator',
  'ppf-calculator', 'fd-rd-calculator', 'home-loan-eligibility-calculator', 'gst-calculator',
  'equity-capital-gains-calculator', 'gratuity-calculator', 'nps-calculator', 'loan-prepayment-planner'
];
for (const route of routes) {
  test(route + ' renders local results in both themes and at both widths', async ({ page, baseURL }) => {
    const external: string[] = [];
    page.on('request', request => { if (new URL(request.url()).origin !== baseURL) external.push(request.url()); });
    await page.goto('/' + route + '/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.summary strong')).not.toHaveText('Calculating…');
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      for (const theme of ['light','dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) await page.getByRole('button', { name: 'Dark mode' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
    }
    expect(external).toEqual([]);
  });
}
test('tax hash changes the year and inputs', async ({ page }) => {
  await page.goto('/income-tax-calculator/#year=2025-26&gross=1275000');
  await expect(page.locator('.summary')).toContainText('AY 2026–27');
  await expect(page.locator('#gross')).toHaveValue('12,75,000');
  await page.getByText('New regime tax breakdown').click();
  await expect(page.getByText('₹12,00,000', { exact: true }).first()).toBeVisible();
});
test('EMI responds to a payment change', async ({ page }) => {
  await page.goto('/emi-calculator/#principal=1200000&rate=0&months=120');
  await expect(page.locator('.summary')).toContainText('₹10,000');
  await page.getByRole('button', { name: 'Detailed mode' }).click();
  await page.locator('#extra').fill('120000');
  await expect(page.getByText('Amortisation schedule · 108 payments')).toBeVisible();
});
test('site loads offline after service worker activation', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
  });
  await context.setOffline(true);
  await page.goto('/sip-calculator/');
  await expect(page.locator('.summary')).toContainText('Illustrated future value');
});

test('ITR wizard distinguishes a straightforward return from business income', async ({ page }) => {
  await page.goto('/which-itr-form-should-i-file/');
  await page.getByRole('button', { name: 'Detailed mode' }).click();
  await page.locator('#business').selectOption('no');
  await page.locator('#resident').selectOption('yes');
  await page.locator('#simple').selectOption('yes');
  await expect(page.locator('.summary')).toContainText('Likely ITR-1');
  await page.locator('#business').selectOption('yes');
  await expect(page.locator('.summary')).toContainText('Check ITR-3 or ITR-4');
});
test('all tool URLs are discoverable and serve canonical metadata and preview images', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('/sitemap.xml');
  for (const route of routes) {
    await page.goto('/' + route + '/');
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(canonical).toMatch(new RegExp('/' + route + '/$'));
    expect(xml).toContain('<loc>' + canonical + '</loc>');
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.+/);
    const structuredData = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
    expect(structuredData['@graph'].map((item: Record<string, string>) => item['@type'])).toEqual(expect.arrayContaining(['Organization','WebSite','BreadcrumbList','WebApplication','FAQPage']));
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    const preview = await request.get(new URL(image!).pathname);
    expect(preview.ok()).toBeTruthy();
    expect(preview.headers()['content-type']).toContain('image/png');
  }
});
