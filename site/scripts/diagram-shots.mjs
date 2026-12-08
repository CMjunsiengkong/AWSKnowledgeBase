// Screenshots every design diagram (or those whose id starts with a prefix).
//   node scripts/diagram-shots.mjs <outDir> [prefix ...]
// Needs a built index.html. Fails on console errors.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [outArg, ...prefixes] = process.argv.slice(2);
const out = resolve(outArg ?? join(root, 'screenshots/diagrams'));
mkdirSync(out, { recursive: true });
const exe = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const ids = [];
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
const url = pathToFileURL(join(root, 'index.html')).href;

// The page lists its diagram ids on window.__DIAGRAM_IDS__.
await page.goto(url);
const all = await page.evaluate(() => window.__DIAGRAM_IDS__ ?? []);
for (const id of all) if (!prefixes.length || prefixes.some((p) => id.startsWith(p))) ids.push(id);

for (const id of ids) {
  await page.goto(`${url}#d=${id}`);
  await page.reload();
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, `${id}.png`) });
}
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`${ids.length} diagram screenshots in ${out}`);
