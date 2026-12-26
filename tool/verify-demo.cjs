const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 840 },
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL('docs/index.html').href + '?lang=en');
    await page.locator('#big:not(:empty)').waitFor();
    const code = page.locator('#code'),
      initial = await code.inputValue();
    const before = await page.locator('#json').textContent();
    await page.locator('#x').press('End');
    await page.waitForFunction(
      (prev) => document.getElementById('json').textContent !== prev,
      before,
    );
    assert.notEqual(await code.inputValue(), initial);
    await page.locator('summary').first().click();
    await page.locator('#copy').click();
    await page
      .locator('#copy')
      .filter({ hasText: /Copied|Selected/ })
      .waitFor();
    await page.locator('#reset').click();
    assert.equal(await code.inputValue(), initial);
    await page.locator('summary').first().click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    await page.setViewportSize({ width: 1140, height: 870 });
    await page.screenshot({ path: 'example-demo.png', fullPage: true });
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
