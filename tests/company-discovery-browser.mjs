import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const server = spawn('python3', ['-m', 'http.server', '4173', '--bind', '127.0.0.1'], { stdio: 'ignore' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;
try {
  await sleep(1200);
  browser = await chromium.launch({ headless: true });
  const errors = [];
  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto('http://127.0.0.1:4173/companies.html');
  await desktop.waitForFunction(() => {
    const text = document.querySelector('#data-status')?.textContent || '';
    return !text.includes('불러오는 중') && !text.includes('계산 중');
  }, null, { timeout: 90000 });
  const firstRow = desktop.locator('#company-rows tr[data-key]').first();
  await firstRow.waitFor({ state: 'visible', timeout: 30000 });
  const ticker = await firstRow.locator('.ticker').textContent();
  assert.ok(ticker, 'company list should contain a ticker');

  await desktop.locator('#query').fill(ticker.trim());
  await assert.equal(await desktop.locator('#company-rows tr[data-key]').count(), 1);
  await desktop.locator('#detail [data-backtest]').click();
  await desktop.locator('#to-backtest').click();
  await desktop.waitForURL('**/index.html#screener');
  await desktop.waitForFunction(() => document.querySelector('#fnote')?.textContent.includes('기업 발굴에서 전달된 1개 종목'));
  assert.deepEqual(errors, [], 'desktop page should not emit uncaught JavaScript errors');

  const tablet = await browser.newPage({ viewport: { width: 820, height: 1180 } });
  const tabletErrors = [];
  tablet.on('pageerror', error => tabletErrors.push(error.message));
  await tablet.goto('http://127.0.0.1:4173/companies.html');
  await tablet.waitForFunction(() => {
    const text = document.querySelector('#data-status')?.textContent || '';
    return !text.includes('불러오는 중') && !text.includes('계산 중');
  }, { timeout: 90000 });
  const dimensions = await tablet.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    layoutColumns: getComputedStyle(document.querySelector('.company-layout')).gridTemplateColumns,
  }));
  assert.ok(dimensions.document <= dimensions.viewport + 2, `tablet page overflows horizontally: ${JSON.stringify(dimensions)}`);
  assert.deepEqual(tabletErrors, [], 'tablet page should not emit uncaught JavaScript errors');
  console.log('company discovery desktop/tablet browser tests passed');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
