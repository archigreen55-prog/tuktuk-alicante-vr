// Draws the app icons (assets/icons/*.png) with a headless Chromium: the A of the logo on cobalt. The contours are the ones of the loading screen (the symbol ts-a in index.html).
// Needs Playwright (a dev tool, not part of the game):  node tools/make-icons.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const sign = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<symbol id="ts-a"[^>]*>([\s\S]*?)<\/symbol>/)[1];
// name, px, the size of the sign, the round corners of the square (0: the phone cuts the corners itself; a maskable icon may lose everything outside a circle of 80 %)
const ICONS = [['icon-192.png', 192, 0.8, 112], ['icon-512.png', 512, 0.8, 112], ['icon-maskable-512.png', 512, 0.66, 0], ['apple-touch-icon.png', 180, 0.76, 0]];
const browser = await chromium.launch(), page = await browser.newPage();
for (const [name, px, size, round] of ICONS) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="${px}" height="${px}" viewBox="0 0 512 512"><rect width="512" height="512" rx="${round}" fill="#1b45f0"/><g transform="translate(256 256) scale(${size}) translate(-256 -257)">${sign}</g></svg>`);
  await page.screenshot({ path: new URL(`../assets/icons/${name}`, import.meta.url).pathname, omitBackground: true }); console.log('written', name);
}
await browser.close();
