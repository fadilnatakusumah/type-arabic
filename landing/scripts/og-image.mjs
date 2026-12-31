/**
 * Renders the social preview images from HTML, using the same fonts and tokens
 * as the landing page so the card looks like the site.
 *
 * Run from the landing directory:  node scripts/og-image.mjs
 *
 * Outputs to public/:
 *   og.png              1200x630  Open Graph / Twitter / Threads
 *   og-square.png       1200x1200 square fallback for some feeds
 *   apple-touch-icon.png 180x180
 *   icon-192.png        192x192  PWA / Android
 *   icon-512.png        512x512  PWA / Android
 */
import { chromium } from '@playwright/test';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const publicDir = join(root, 'public');

// Playwright's bundled browser may not match the installed revision; fall back
// to any chrome-headless-shell already on disk.
function findChromium() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const base = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  if (!existsSync(base)) return undefined;
  for (const dir of readdirSync(base)) {
    if (!dir.startsWith('chromium_headless_shell')) continue;
    const exe = join(base, dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (existsSync(exe)) return exe;
  }
  return undefined;
}

const fontDir = join(root, 'node_modules/@fontsource');
const uiFont = join(fontDir, 'ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-600-normal.woff2');
const uiFontRegular = join(fontDir, 'ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-400-normal.woff2');
const arabicFont = join(fontDir, 'noto-naskh-arabic/files/noto-naskh-arabic-arabic-700-normal.woff2');

const fontFace = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(file).toString('base64')}) format('woff2');}`;

const fonts = [
  fontFace('Plex', 400, uiFontRegular),
  fontFace('Plex', 600, uiFont),
  fontFace('Naskh', 700, arabicFont),
].join('\n');

const starMark = (size, color) => `
<svg width="${size}" height="${size}" viewBox="0 0 1024 1024" aria-hidden="true">
  <g fill="${color}">
    <polygon points="512,132 892,512 512,892 132,512"/>
    <rect x="243.3" y="243.3" width="537.4" height="537.4"/>
  </g>
  <circle cx="512" cy="512" r="92" fill="#fbfaf7"/>
</svg>`;

const ogHtml = `<!doctype html>
<html><head><meta charset="utf-8"><style>
${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{
  width:1200px;height:630px;
  background:#fbfaf7;
  font-family:'Plex',sans-serif;
  color:#14161a;
  display:flex;flex-direction:column;justify-content:space-between;
  padding:72px 80px;
  position:relative;
  overflow:hidden;
}
.rule{position:absolute;inset:0;border:1px solid #e3dfd6;pointer-events:none}
.brand{display:flex;align-items:center;gap:16px;font-size:26px;font-weight:600;letter-spacing:-0.01em}
.brand .mark{display:flex}
h1{font-size:68px;line-height:1.1;font-weight:600;letter-spacing:-0.03em;max-width:1000px}
h1 .ar{font-family:'Naskh',serif;font-weight:700;font-size:84px;line-height:1;vertical-align:-8px}
.sub{margin-top:30px;font-size:28px;line-height:1.5;color:#6b6c74;max-width:900px}
.sub .ar{font-family:'Naskh',serif;font-weight:700;font-size:44px;line-height:1;vertical-align:-6px;color:#14161a}
.foot{display:flex;align-items:center;justify-content:space-between;font-size:22px;color:#6b6c74}
.pill{display:inline-flex;align-items:center;gap:10px;background:#1e3a8a;color:#fff;font-size:22px;font-weight:600;padding:14px 26px;border-radius:999px}
</style></head><body>
<div class="rule"></div>
<div class="brand"><span class="mark">${starMark(40, '#1e3a8a')}</span>TypeArabic</div>
<div>
  <h1>Write Arabic on the keyboard you already have.</h1>
  <p class="sub">Type <strong>a b t</strong> and get <span class="ar">ابت</span>. No Arabic layout to install, no new keymap to memorise.</p>
</div>
<div class="foot">
  <span>Free and open source · Windows, Linux, macOS</span>
  <span class="pill">typearabic.app</span>
</div>
</body></html>`;

const squareHtml = `<!doctype html>
<html><head><meta charset="utf-8"><style>
${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{
  width:1200px;height:1200px;
  background:#fbfaf7;
  font-family:'Plex',sans-serif;
  color:#14161a;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:56px;
  padding:100px;
  text-align:center;
}
.mark{display:flex}
h1{font-size:92px;line-height:1.05;font-weight:600;letter-spacing:-0.03em}
.sub{font-size:34px;line-height:1.4;color:#6b6c74;max-width:820px}
.ar{font-family:'Naskh',serif;font-weight:700;font-size:120px;line-height:1}
</style></head><body>
<div class="mark">${starMark(120, '#1e3a8a')}</div>
<h1>TypeArabic</h1>
<p class="sub">Write Arabic on the keyboard you already have.</p>
<p class="ar">ابت</p>
</body></html>`;

const iconHtml = (size) => `<!doctype html>
<html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${size}px;height:${size}px;background:#1e3a8a;display:flex;align-items:center;justify-content:center}
svg{width:${Math.round(size * 0.62)}px;height:${Math.round(size * 0.62)}px}
</style></head><body>
<svg viewBox="0 0 1024 1024" aria-hidden="true">
  <g fill="#d6b25e">
    <polygon points="512,132 892,512 512,892 132,512"/>
    <rect x="243.3" y="243.3" width="537.4" height="537.4"/>
  </g>
  <circle cx="512" cy="512" r="92" fill="#1e3a8a"/>
</svg>
</body></html>`;

const browser = await chromium.launch({ executablePath: findChromium() });

async function shoot(html, width, height, out) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(publicDir, out), type: 'png' });
  await page.close();
  console.log('wrote', out);
}

await shoot(ogHtml, 1200, 630, 'og.png');
await shoot(squareHtml, 1200, 1200, 'og-square.png');
await shoot(iconHtml(180), 180, 180, 'apple-touch-icon.png');
await shoot(iconHtml(192), 192, 192, 'icon-192.png');
await shoot(iconHtml(512), 512, 512, 'icon-512.png');

await browser.close();
