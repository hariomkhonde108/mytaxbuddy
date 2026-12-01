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
    for (const width of [375, 768, 1280]) {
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

test('income tax starts in guided mode and what-if deductions update the estimate', async ({ page }) => {
  await page.goto('/income-tax-calculator/#gross=1500000');
  await expect(page.locator('#gross')).toBeVisible();
  await expect(page.locator('#age')).toBeHidden();
  await page.getByRole('button', {name:'Continue'}).click();
  await expect(page.locator('#age')).toBeFocused();
  await page.getByRole('button', {name:/Try a what-if/}).click();
  await expect(page.locator('#saving')).toBeFocused();
  await page.locator('#saving').fill('150000');
  await expect(page.locator('#saving')).toHaveValue('1,50,000');
  await expect(page.getByText('₹1,13,100 less than the other regime')).toBeVisible();
});
test('local plan saves, compares and clears scenarios', async ({ page }) => {
  await page.goto('/my-plan/');
  await page.getByRole('textbox', {name:'Scenario name'}).fill('Offer A');
  await page.getByRole('spinbutton', {name:'Annual cost to company (₹)'}).fill('1200000');
  await page.getByRole('button', {name:'Save scenario'}).click();
  await page.reload();
  await expect(page.getByRole('columnheader', {name:'Offer A'})).toBeVisible();
  await expect(page.getByRole('rowheader', {name:'Monthly EMI budget'})).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button',{name:'Clear my data'}).click();
  await expect(page.getByRole('columnheader', {name:'Offer A'})).toHaveCount(0);
});
test('ITR checklist persists and calendar serves a verified reminder', async ({ page, request }) => {
  await page.goto('/which-itr-form-should-i-file/');
  await page.getByRole('checkbox',{name:/Form 16/}).check();
  await page.reload();
  await expect(page.getByRole('checkbox',{name:/Form 16/})).toBeChecked();
  const event = await request.get('/calendar/salary-certificate.ics');
  expect(await event.text()).toContain('DTSTART;VALUE=DATE:20270615');
  expect(await event.text()).toContain('BEGIN:VALARM');
});
test('command palette and answer pages expose canonical guidance', async ({ page, request }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByRole('searchbox').fill('take-home');
  await expect(page.getByRole('dialog').getByRole('link',{name:'CTC to in-hand salary'})).toBeVisible();
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('/learn/tax-on-10-lakh-salary/');
  const answer = await request.get('/learn/tax-on-10-lakh-salary/');
  expect(await answer.text()).toContain('₹9,25,000');
  const llms = await request.get('/llms-full.txt');
  expect(await llms.text()).toContain('MyTaxBuddy');
});

test('HTML contains a real example without JavaScript on every tool', async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  try {
    for (const route of ['',...routes]) {
      await page.goto('/' + (route ? route + '/' : ''));
      await expect(page.locator('.summary')).toContainText(route ? 'Example' : 'Estimated monthly take-home');
      await expect(page.locator('.summary strong')).toHaveText(/₹|ITR-1/);
    }
    await page.goto('/');
    await expect(page.getByRole('figure',{name:/Annual CTC split/})).toBeVisible();
  } finally { await context.close(); }
});
test('resources filters and community questions guard exact inputs', async ({ page }) => {
  await page.goto('/resources/');
  await page.getByRole('button',{name:'Communities',exact:true}).click();
  await expect(page.getByRole('link',{name:/r\/IndiaInvestments/})).toBeVisible();
  await expect(page.locator('#official')).toBeHidden();
  await page.goto('/income-tax-calculator/#gross=1234567');
  await page.getByRole('button',{name:'Copy a ready-to-post question'}).click();
  await expect(page.locator('#question-preview')).toHaveValue(/₹10,00,000–₹12,50,000/);
  await page.getByRole('checkbox',{name:'Include exact amounts'}).check();
  await page.getByRole('button',{name:'Copy a ready-to-post question'}).click();
  await expect(page.locator('#question-preview')).toHaveValue(/₹12,34,567/);
});


test('key pages pass axe in light and dark themes', async ({ page }) => {
  const {default:AxeBuilder}=await import('@axe-core/playwright');
  for (const route of ['','income-tax-calculator','ctc-to-in-hand-salary-calculator','which-itr-form-should-i-file','resources','learn','my-plan','tax-calendar','methodology']) {
    await page.goto('/' + (route ? route + '/' : ''));
    for (const theme of ['light','dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.getByRole('button',{name:'Dark mode'}).click();
      const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      expect(result.violations.map(item=>({id:item.id,nodes:item.nodes.map(node=>node.target)})),route + ' ' + theme).toEqual([]);
    }
  }
});

test('charts distinguish alternatives from parts and production ignores palette previews', async ({ page }) => {
  await page.goto('/income-tax-calculator/?theme=plum');
  await expect(page.locator('html')).not.toHaveAttribute('data-palette','plum');
  const taxChart=page.getByRole('figure',{name:'Annual tax by regime'});
  await expect(taxChart.locator('.comparison .chart-track')).toHaveCount(2);
  await expect(taxChart.locator('.segment')).toHaveClass(['segment tone-outflow','segment tone-outflow']);
  await page.goto('/ctc-to-in-hand-salary-calculator/');
  const salaryChart=page.getByRole('figure',{name:'Where your annual package goes'});
  await expect(salaryChart.locator('.chart-track')).toHaveCount(1);
  await expect(salaryChart.locator('.segment.tone-positive')).toHaveCount(1);
  await expect(salaryChart.locator('.segment.tone-deduction')).toHaveCount(2);
  await page.goto('/emi-calculator/');
  const loanChart=page.getByRole('figure',{name:'Total loan cost'});
  await expect(loanChart.locator('.chart-track .segment')).toHaveCount(2);
});

test('the homepage payslip recalculates and reconciles the four branches', async ({ page }) => {
  await page.goto('/');
  const flow = page.getByRole('figure',{name:/Annual CTC split/});
  await expect(flow).toContainText('₹15,00,000');
  for (const label of ['Take-home pay','Income tax','Employee PF','Other costs']) await expect(flow).toContainText(label);
  await expect(flow.locator('.flow-path')).toHaveCount(4);
  await page.locator('#ctc').fill('1800000');
  await expect(flow).toContainText('₹18,00,000');
  const amounts = await flow.locator('dd').allTextContents();
  expect(Math.abs(amounts.reduce((total, amount) => total + Number(amount.replace(/[^\d-]/g,'')),0) - 1800000)).toBeLessThanOrEqual(2);
  await page.setViewportSize({width:375,height:800});
  await expect(page.locator('#ctc')).toBeVisible();
  const form = await page.locator('.payslip-hero form').boundingBox();
  const breakdown = await page.locator('.payslip-hero .breakdown').boundingBox();
  expect(breakdown!.y).toBeGreaterThanOrEqual(form!.y + form!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
