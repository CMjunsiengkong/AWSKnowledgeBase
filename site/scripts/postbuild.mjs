// Copies the single-file build to site/index.html and checks that it is
// self-contained (no external scripts, styles or fonts).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'dist', 'index.html'), 'utf8');

const external = [
  ...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g),
  ...html.matchAll(/<link[^>]+href=["']([^"']+)["']/g),
  ...html.matchAll(/@import\s+url\(["']?(https?:[^"')]+)/g),
].map((m) => m[1]);
if (external.length) {
  console.error('Build is not self-contained; external references:', external);
  process.exit(1);
}
if (/type=["']module["'][^>]*src=/.test(html)) {
  console.error('Build loads a module script from a file; this fails from file://');
  process.exit(1);
}
writeFileSync(join(root, 'index.html'), html);
console.log(`index.html written (${(html.length / 1024 / 1024).toFixed(2)} MB), self-contained.`);
