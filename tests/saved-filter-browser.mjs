import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const server = spawn('python3', ['-m', 'http.server', '4174', '--bind', '127.0.0.1'], { stdio: 'ignore' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;
try {
  await sleep(1000);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => localStorage.removeItem('qlab-filters'));
  await page.goto('http://127.0.0.1:4174/index.html');
  await page.waitForFunction(() => !document.querySelector('#badge')?.textContent.includes('확인 중'), null, { timeout: 90000 });
  await page.locator('#views [data-v="sc"]').click();
  await page.locator('#fbar select[data-flt]').first().waitFor({ state: 'visible' });

  const available = await page.locator('#fbar select[data-flt]').evaluateAll(elements =>
    elements.map(element => ({ key: element.dataset.flt, values: [...element.options].map(option => option.value).filter(Boolean) }))
      .find(item => item.values.length)
  );
  assert.ok(available, 'at least one filter must offer a selectable value');
  const control = page.locator(`#fbar select[data-flt="${available.key}"]`);
  const savedValue = available.values[0];
  await control.selectOption(savedValue);
  await page.locator('#fname').fill('browser-filter-test');
  await page.locator('#fbar [data-fa="save"]').click();

  const savedSelect = page.locator('#fbar select[data-fa="load"]');
  await savedSelect.waitFor({ state: 'visible' });
  assert.ok(await savedSelect.locator('option').evaluateAll(options => options.some(option => option.value === 'browser-filter-test')));

  const otherValue = available.values.find(value => value !== savedValue) ?? '';
  await page.locator(`#fbar select[data-flt="${available.key}"]`).selectOption(otherValue);
  await page.locator('#fbar select[data-fa="load"]').selectOption('browser-filter-test');
  assert.equal(await page.locator(`#fbar select[data-flt="${available.key}"]`).inputValue(), savedValue);
  assert.equal(await page.locator('#fbar [data-fa="export"]').isEnabled(), true);

  await page.locator('#fbar select[data-fa="load"]').selectOption('');
  assert.equal(await page.locator('#fbar [data-fa="export"]').isEnabled(), false);

  await page.locator('#fbar select[data-fa="load"]').selectOption('browser-filter-test');
  await page.locator('#fbar [data-fa="del"]').click();
  assert.equal(await page.locator('#fbar select[data-fa="load"] option').evaluateAll(options => options.some(option => option.value === 'browser-filter-test')), false);
  assert.deepEqual(errors, []);
  console.log('saved filter browser tests passed');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
