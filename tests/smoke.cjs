const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const serve = require('../tools/serve.cjs');
const server = serve(0);
const slugs = ['makear', 'conference-connect', 'colorbar', 'zomato'];
const routes = [
  '',
  'about/',
  'contact/',
  'design-lab/',
  ...slugs.map((s) => 'projects/' + s + '/'),
];
async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 140));
    });
    async function check(url) {
      await page.goto(url);
      await page
        .locator('header .clock')
        .filter({ hasText: /[0-9]{2}:[0-9]{2}/ })
        .waitFor();
      assert.equal(await page.locator('header .brand').textContent(), 'Rachit Chaudhary');
      const size = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
      assert.equal(size[1], size[0], 'overflow ' + url + ' ' + size);
    }
    const click = async (text) =>
      page.getByRole('button', { name: text, exact: true }).first().click();
    async function checkMenu() {
      await click('Menu');
      await page.locator('dialog.menu[open] nav').waitFor();
      await click('Next slide');
      assert.match(await page.locator('.reelbar').textContent(), /02/);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('dialog[open]').count(), 0);
    }
    for (const width of [1440, 390, 320, 768, 1024]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of routes) {
        await check(base + route);
        if (width === 1440) {
          const html = fs.readFileSync(path.join('dist', route, 'index.html'), 'utf8');
          assert.equal((html.match(/googletagmanager.com/g) || []).length, 1);
          assert(!html.includes('Meerut') && !html.includes('Light, Interrupted'));
          const urls = await page
            .locator('a[href],img[src],video[src],link[href],script[src]')
            .evaluateAll((els) =>
              els.map((el) => el.getAttribute('href') || el.getAttribute('src')),
            );
          for (let item of urls.filter((v) => v.startsWith('/'))) {
            const file = item.split('#')[0];
            assert(
              fs.existsSync(path.join('dist', file, file.endsWith('/') ? 'index.html' : '')),
              item,
            );
          }
        }
        if (!route) await checkMenu();
      }
      console.log('Checked all routes at', width);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await check(base);
    await click('Product');
    assert.equal(await page.locator('.gallery>a').count(), 2);
    await click('4 columns');
    await page.locator('[data-slug="conference-connect"]').click();
    await click('Send message request');
    await click('Switch to Anika’s view');
    await click('Decline');
    await click('Try again');
    await click('Send message request');
    await click('Switch to Anika’s view');
    await click('Accept');
    await click('Reply “Yes, at 3 pm”');
    await page.getByRole('heading', { name: 'A two-way conversation' }).waitFor();
    await page.getByText('All projects').click();
    await page.locator('.work.ready').waitFor();
    assert.equal(await page.locator('.gallery>a').count(), 2);
    assert.equal(
      await page.getByRole('button', { name: '4 columns' }).getAttribute('aria-pressed'),
      'true',
    );
    await click('All');
    await click('3 columns');
    for (const slug of slugs) {
      await page.goto(base + '#' + slug);
      await page.waitForURL(base + 'projects/' + slug + '/');
      await page.reload();
      await page.locator('.case').waitFor();
    }
    await click('Request approval');
    await click('Switch to admin view');
    await click('Reject');
    await click('Back to checkout');
    await click('Request approval');
    await click('Switch to admin view');
    await click('Approve');
    await click('Place sample order');
    await page.getByRole('heading', { name: 'Lunch ordered' }).waitFor();
    await page.locator('.enlarge').first().click();
    await page.locator('dialog[open] .fit').click();
    await page.locator('dialog[open] .zoom').waitFor();
    await page.keyboard.press('Escape');
    await check(base + 'projects/makear/');
    await click('Play video');
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0);
    await click('Pause video');
    assert(await page.locator('video').evaluate((v) => v.muted && v.paused));
    await check(base + 'design-lab/');
    await page.locator('input[type=range]').first().fill('70');
    assert.equal(await page.locator('.sketch ellipse').count(), 70);
    await click('Reset');
    await page.locator('.inspector a').last().click();
    await page.locator('.workspace canvas').waitFor();
    await check(base + 'design-lab/#introduction');
    await click('Send message request');
    await check(base + 'design-lab/#approval');
    await click('Request approval');
    await check(base + 'about/');
    await click('Next memory');
    await click('Previous memory');
    await check(base + 'contact/');
    await click('Next scene');
    await click('Previous scene');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
    await click('Copy email');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'mailracit@gmail.com');
    const file = pathToFileURL(path.resolve('review/Portfolio-Preview.html')).href;
    if (fs.existsSync('review/Portfolio-Preview.html')) {
      await check(file);
      await checkMenu();
      if (await page.locator('[data-slug=light]').count()) {
        await page.locator('[data-slug=light]').click();
        await click('Next photograph');
      }
      for (const route of routes) await check(file + '#/' + route);
      await click('Menu');
      await page.locator('dialog nav a').nth(1).click();
      await page.locator('.bio').waitFor();
      console.log('Offline preview passed');
    }
    assert.deepEqual(errors, []);
    console.log(
      'Navigation, legacy URLs, galleries, studies, clipboard and both prototype branches passed.',
    );
  } finally {
    await browser.close();
  }
}
test()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
