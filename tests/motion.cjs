const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const server = require('../tools/serve.cjs')(0);
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  try {
    const preview = 'review/Portfolio-Preview.html';
    for (const [target, label] of [
      [base, 'site'],
      ...(fs.existsSync(preview) ? [[pathToFileURL(preview).href, 'preview']] : []),
    ]) {
      const errors = [];
      const p = await browser.newPage({
        viewport: { width: 1440, height: 950 },
        reducedMotion: 'no-preference',
      });
      p.on('pageerror', (e) => errors.push(e.message.slice(0, 150)));
      p.on('console', (m) => {
        if (m.type() === 'error' || m.text().includes('GSAP target'))
          errors.push(m.text().slice(0, 150));
      });
      p.setDefaultTimeout(12000);
      const grab = async (name) => {
        if (process.env.REVIEW_SHOTS)
          await p.screenshot({
            path: process.env.REVIEW_SHOTS + '/' + label + '-' + name + '.png',
          });
      };
      await p.goto(target);
      const verify = () =>
        p.waitForFunction(() => {
          const vids = document.querySelectorAll('.cover video');
          return (
            vids.length === 2 &&
            [...vids].every(
              (v) => v.muted && v.loop && v.playsInline && !v.paused && v.currentTime > 0.1,
            )
          );
        });
      await verify();
      await grab('gallery');
      assert.equal(
        await p
          .locator('.brand')
          .first()
          .evaluate((n) => getComputedStyle(n).fontWeight),
        '500',
      );
      const open = async () => {
        await p.locator('header button').click();
        await p.waitForFunction(() => {
          const d = document.querySelector('dialog.menu');
          return d.open && d.style.getPropertyValue('--shade') === '1';
        });
      };
      await open();
      await grab('open');
      await p.getByRole('button', { name: 'Next slide' }).click();
      await p.waitForFunction(
        () =>
          document.querySelector('.reelbar').textContent.includes('02 / 03') &&
          getComputedStyle(document.querySelector('.slide')).visibility === 'hidden',
      );
      await p.getByRole('button', { name: 'Previous slide' }).click();
      await p.waitForFunction(
        () =>
          document.querySelector('.reelbar').textContent.includes('01 / 03') &&
          getComputedStyle(document.querySelectorAll('.slide')[1]).visibility === 'hidden',
      );
      await p.getByRole('button', { name: 'Close' }).click();
      await p.locator('.menu[open]').waitFor({ state: 'detached' });
      await open();
      await p.keyboard.press('Escape');
      await p.locator('.menu[open]').waitFor({ state: 'detached' });
      if (label === 'site')
        await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
      else
        await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
      await p.locator('footer .copy').click();
      await p.waitForFunction(() => {
        const n = document.querySelector('footer .copy [role=status]');
        return (
          n.textContent === 'Copied' && getComputedStyle(n).opacity === '1' && n.offsetWidth > 20
        );
      });
      await grab('copied');
      if (label === 'site')
        assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'mailracit@gmail.com');
      await p.locator('footer .copy.success').waitFor({ state: 'detached' });
      await p.setViewportSize({ width: 390, height: 844 });
      await verify();
      await grab('phone');
      await open();
      await grab('mobile-menu');
      await p.locator('.menu nav a').nth(1).click();
      await p.locator('.bio').waitFor();
      await grab('about');
      await p.locator('header .brand').click();
      await verify();
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.locator('.cover video').first().waitFor({ state: 'detached' });
      assert.equal(await p.locator('.cover img.frame').count(), 2);
      assert.deepEqual(errors, []);
      await p.close();
      console.log(
        'Verified autoplay, type, menu, slides, copy, navigation and reduced motion for',
        label,
      );
    }
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
