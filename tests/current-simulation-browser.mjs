import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const server = spawn('python3', ['-m', 'http.server', '4175', '--bind', '127.0.0.1'], { stdio: 'ignore' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;
try {
  await sleep(1000);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/data/us/meta.json', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({
      updated: '2026-12-15',
      meta: { price_source: 'Mock Market Data', price_redistribution_allowed: true },
      dates: ['2026-10', '2026-11', '2026-12'],
      assets: {},
      stocks: { AAA: { n: 'Example Co', s: 'Technology', u: 1 } }
    })
  }));
  await page.route('**/data/us/px.json', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ AAA: [100, 101, 103] })
  }));
  await page.goto('http://127.0.0.1:4175/current-simulation.html');
  await page.locator('#weights').fill('{"AAA":1}');
  await page.locator('#fill-initial-prices').click();
  await page.waitForFunction(() => document.querySelector('#initialPrices').value.includes('101'));
  assert.match(await page.locator('#message').textContent(), /Mock Market Data/);
  await page.locator('#start').click();
  assert.match(await page.locator('#status').textContent(), /Mock Market Data/);
  assert.equal(await page.locator('#market').isDisabled(), true);

  await page.locator('#nextMonth').fill('2026-12');
  await page.locator('#fill-next-prices').click();
  await page.waitForFunction(() => document.querySelector('#nextPrices').value.includes('103'));
  await page.locator('#advance').click();
  await page.waitForFunction(() => document.querySelectorAll('#history tr').length === 2);
  assert.equal(await page.locator('#history tr').nth(1).locator('td').nth(4).textContent(), '현금 없음');
  assert.match(await page.locator('#history tr').nth(1).locator('td').nth(6).textContent(), /Mock Market Data/);

  await page.setViewportSize({ width: 820, height: 1180 });
  const tablet = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth
  }));
  assert.ok(tablet.document <= tablet.viewport + 2, 'tablet current simulation page must not overflow horizontally');
  assert.deepEqual(errors, [], 'current simulation page should not emit uncaught JavaScript errors');
  console.log('current simulation desktop/tablet market data browser tests passed');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
