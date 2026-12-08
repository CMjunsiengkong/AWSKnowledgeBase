// Opens the built index.html in headless Chrome, clicks through the main
// screens and saves screenshots to the folder given (default: screenshots/).
// Fails if the page logs an error. Usage: node scripts/shots.mjs [outDir]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] ?? join(root, 'screenshots'));
mkdirSync(out, { recursive: true });
const exe = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(pathToFileURL(join(root, 'index.html')).href);
await page.waitForTimeout(800);
await page.screenshot({ path: join(out, '01-map.png') });

const shot = async (name) => { await page.waitForTimeout(500); await page.screenshot({ path: join(out, name) }); };

for (const id of ['ec2', 'elb', 's3', 'route53']) {
  await page.keyboard.press('Escape');
  await page.click(`.react-flow__node[data-id="${id}"]`);
  await shot(`02-panel-${id}.png`);
}
await page.keyboard.press('Escape');
await page.click('.react-flow__node[data-id="vpc"] .scope-head');
await shot('02-panel-vpc.png');
await page.keyboard.press('Escape');
await page.click('.react-flow__node[data-id="cloudfront"]');
await shot('03-cloudfront.png');
await page.keyboard.press('Escape');
await page.click('.react-flow__node[data-id="region"] .scope-head');
await shot('03-global-infra.png');
// Search: a service, and a variant short name inside a panel.
await page.keyboard.press('Escape');
await page.fill('.search input', 'aurora');
await shot('06-search-aurora.png');
await page.keyboard.press('Enter');
await shot('06-aurora-panel.png');
await page.fill('.search input', 'efa');
await page.keyboard.press('Enter');
await shot('06-efa-in-ec2.png');
// Hover a short name inside a panel.
await page.keyboard.press('Escape');
await page.click('.react-flow__node[data-id="ebs"]');
await page.waitForTimeout(400);
await page.locator('.panel abbr.term[data-term="IOPS"]').first().hover();
await shot('07-hover-iops.png');
// Glossary tab, filtered, and clicking a row opens the panel.
await page.click('.tab >> text=Glossary');
await shot('07-glossary.png');
await page.fill('.page-filter', 'EFA');
await shot('07-glossary-efa.png');
await page.click('.gloss tr.is-link >> nth=0');
await shot('07-glossary-click.png');
// Search a general term: opens the glossary.
await page.fill('.search input', 'cidr');
await page.keyboard.press('Enter');
await shot('07-search-cidr.png');
// Look-alikes tab, one area, then click a name.
await page.click('.tab >> text=Look-alikes');
await shot('08-lookalikes.png');
await page.click('.chip >> text=Network');
await shot('08-lookalikes-network.png');
await page.click('.cmp-name >> text=NLB');
await shot('08-lookalikes-click-nlb.png');
await page.click('.tab >> text=Map');
if (await page.locator('.problems').count()) errors.push('data problems: ' + (await page.locator('.problems').innerText()));

// Open every diagram of the 5 services, one by one.
for (const id of ['ec2', 'elb', 'vpc', 's3', 'route53']) {
  for (let i = 0; i < 3; i++) {
    await page.click('.tab >> text=Map');
    await page.keyboard.press('Escape');
    if (id === 'vpc') await page.click('.react-flow__node[data-id="vpc"] .scope-head');
    else await page.click(`.react-flow__node[data-id="${id}"]`);
    await page.waitForTimeout(300);
    const thumbs = page.locator('.thumb');
    await thumbs.nth(i).click();
    await shot(`04-diagram-${id}-${i + 1}.png`);
  }
}
// Scroll the EC2 panel to show tables.
await page.click('.tab >> text=Map');
await page.keyboard.press('Escape');
await page.click('.react-flow__node[data-id="ec2"]');
await page.locator('.panel-body').evaluate((el) => { el.scrollTop = 600; });
await shot('05-panel-ec2-scrolled.png');

await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`screenshots in ${out}`);
