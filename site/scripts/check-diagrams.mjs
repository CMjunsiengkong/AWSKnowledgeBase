// Checks design diagrams without building the site (safe to run many at once).
//   node scripts/check-diagrams.mjs            -> all diagrams
//   node scripts/check-diagrams.mjs efs- fsx-  -> only diagram ids starting with these
// Finds: unknown ids, missing icon files, cards on top of each other, a card
// cut by a group border, a line running through another card, labels too long.
// Exit code 1 if anything is found.
import { build } from 'esbuild';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const prefixes = process.argv.slice(2);

const out = await build({
  entryPoints: [join(root, 'src/data/index.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const { DIAGRAMS, SERVICE_BY_ID, dataProblems } = mod;

// Icon files in the official pack.
const pkg = join(root, 'vendor-icons', 'pkg');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = existsSync(pkg) ? new Set(walk(pkg).map((f) => basename(f))) : null;
const iconOk = (k) => !files || (k.startsWith('Grp_') ? files.has(`${k.slice(4)}_32.svg`) : files.has(`${k}_48.svg`) || files.has(`${k}_48_Light.svg`));

const ICON_W = 150, ICON_H = 96;
const size = (n) => n.kind === 'icon' ? { w: n.w ?? ICON_W, h: n.h ?? ICON_H }
  : n.kind === 'note' ? { w: n.w ?? 200, h: n.h ?? noteH(n) } : { w: n.w ?? 200, h: n.h ?? 100 };
// A note grows with its text: about 6.3 px per char at 12 px, 17 px a line.
function noteH(n) { const w = (n.w ?? 200) - 22; return Math.ceil((n.label.length * 6.3) / w) * 17 + 16; }
// Word wrap: how many lines a text takes at maxChars per line.
function wrapLines(t, maxChars) {
  let lines = 1, cur = 0;
  for (const word of t.split(/\s+/)) {
    const L = word.length;
    if (cur === 0) cur = L; else if (cur + 1 + L <= maxChars) cur += 1 + L; else { lines++; cur = L; }
    while (cur > maxChars) { lines++; cur -= maxChars; }
  }
  return lines;
}
const rect = (n) => ({ x: n.x, y: n.y, ...size(n) });
const overlap = (a, b, pad = 0) => a.x + pad < b.x + b.w && b.x + pad < a.x + a.w && a.y + pad < b.y + b.h && b.y + pad < a.y + a.h;
const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

// Same side picking as the site (common.tsx pickSides).
function pickSides(a, b) {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2), dy = b.y + b.h / 2 - (a.y + a.h / 2);
  const hGap = dx > 0 ? b.x - (a.x + a.w) : a.x - (b.x + b.w);
  const vGap = dy > 0 ? b.y - (a.y + a.h) : a.y - (b.y + b.h);
  if (hGap >= vGap) return dx > 0 ? ['r', 'l'] : ['l', 'r'];
  return dy > 0 ? ['b', 't'] : ['t', 'b'];
}
const handle = (r, s) => s === 'l' ? [r.x, r.y + r.h / 2] : s === 'r' ? [r.x + r.w, r.y + r.h / 2] : s === 't' ? [r.x + r.w / 2, r.y] : [r.x + r.w / 2, r.y + r.h];
// The curve React Flow draws (default bezier edge, curvature 0.25).
const offset = (d) => (d >= 0 ? 0.5 * d : 0.25 * 25 * Math.sqrt(-d));
function control(side, [x1, y1], [x2, y2]) {
  if (side === 'l') return [x1 - offset(x1 - x2), y1];
  if (side === 'r') return [x1 + offset(x2 - x1), y1];
  if (side === 't') return [x1, y1 - offset(y1 - y2)];
  return [x1, y1 + offset(y2 - y1)];
}
// Does the edge curve pass through rectangle r (shrunk a little)?
function hits(p, ps, q, qs, r) {
  const c1 = control(ps, p, q), c2 = control(qs, q, p);
  const s = 8, x0 = r.x + s, y0 = r.y + s, x1 = r.x + r.w - s, y1 = r.y + r.h - s;
  for (let i = 1; i < 60; i++) {
    const t = i / 60, u = 1 - t;
    const x = u * u * u * p[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * q[0];
    const y = u * u * u * p[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * q[1];
    if (x > x0 && x < x1 && y > y0 && y < y1) return true;
  }
  return false;
}

const problems = [];
const mine = DIAGRAMS.filter((d) => !prefixes.length || prefixes.some((p) => d.id.startsWith(p)));
const ids = new Set();
for (const d of DIAGRAMS) { if (ids.has(d.id)) problems.push(`duplicate diagram id ${d.id}`); ids.add(d.id); }

for (const d of mine) {
  const P = (m) => problems.push(`${d.id}: ${m}`);
  const svc = SERVICE_BY_ID.get(d.serviceId);
  if (!svc) P(`unknown service ${d.serviceId}`);
  else if (!(svc.diagrams ?? []).includes(d.id) && !(svc.builtOn?.diagrams ?? []).includes(d.id)) P(`not listed in ${d.serviceId}.diagrams or .builtOn.diagrams`);
  if (d.title.length > 70) P(`title over 70 chars`);
  const byId = new Map(d.nodes.map((n) => [n.id, n]));
  const cards = d.nodes.filter((n) => n.kind !== 'group');
  const groups = d.nodes.filter((n) => n.kind === 'group');
  for (const n of d.nodes) {
    if (n.icon && !iconOk(n.icon)) P(`no icon file for ${n.icon}`);
    if (n.kind === 'icon' && n.label.length > 26 && !(n.w > ICON_W)) P(`label "${n.label}" too long for a card (max ~22 chars, or widen w)`);
    if (n.kind === 'icon' && (n.sub ?? '').length > 34 && !(n.w > ICON_W)) P(`sub "${n.sub}" too long (max ~30 chars, or widen w)`);
    // Does the text fit the card? Title 12.5px bold (~7.2px/char), sub 10.5px (~5.6px/char), inner width w-18.
    if (n.kind === 'icon') {
      const { w, h } = size(n), inner = w - 18;
      const lines = (t, px) => (t ? wrapLines(t, Math.floor(inner / px)) : 0);
      const icon = h < 90 ? 30 : 38;
      const need = 6 + icon + 3 + lines(n.label, 7.2) * 15 + (n.sub ? 3 + lines(n.sub, 5.6) * 13 : 0) + 6; // padding 6 top + 6 bottom
      if (need > h + 2) P(`card "${n.id}": text does not fit (${lines(n.label, 7.2)} title + ${lines(n.sub, 5.6)} sub lines need ~${need}px, card is ${h}); widen w, set h, or shorten`);
    }
  }
  // Cards on top of cards.
  for (let i = 0; i < cards.length; i++)
    for (let j = i + 1; j < cards.length; j++)
      if (overlap(rect(cards[i]), rect(cards[j]), 2)) P(`"${cards[i].id}" overlaps "${cards[j].id}"`);
  // A card cut by a group border (partly inside, partly out). Group header strip (top 34px) also counts.
  for (const c of cards)
    for (const g of groups) {
      if (c.spans) continue; // drawn across borders on purpose
      const rc = rect(c), rg = rect(g);
      if (overlap(rc, rg) && !inside(rc, rg)) P(`"${c.id}" sits across the border of group "${g.id}"`);
      else if (inside(rc, rg) && rc.y < rg.y + 34 && rc.x < rg.x + 260) P(`"${c.id}" covers the label of group "${g.id}"`);
    }
  // Groups that cut each other (one must hold the other, or be apart).
  for (let i = 0; i < groups.length; i++)
    for (let j = i + 1; j < groups.length; j++) {
      const a = rect(groups[i]), b = rect(groups[j]);
      if (groups[i].spans || groups[j].spans) continue;
      if (overlap(a, b) && !inside(a, b) && !inside(b, a)) P(`groups "${groups[i].id}" and "${groups[j].id}" cross`);
    }
  // Edges.
  for (const e of d.edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) { P(`edge ${e.from} -> ${e.to}: unknown node`); continue; }
    const ra = rect(a), rb = rect(b);
    const [fs, ts] = pickSides(ra, rb);
    const ps = e.fromSide ?? fs, qs = e.toSide ?? ts;
    const p = handle(ra, ps), q = handle(rb, qs);
    for (const c of cards) {
      if (c.id === a.id || c.id === b.id) continue;
      if (hits(p, ps, q, qs, rect(c))) P(`edge ${e.from} -> ${e.to} runs through "${c.id}"`);
    }
    // Through a group's title text (top-left strip), unless the edge starts or ends on that group.
    for (const g of groups) {
      if (g.id === a.id || g.id === b.id) continue;
      const r = rect(g);
      const tw = Math.min(r.w, g.label.length * 7.6 + (g.sub ? g.sub.length * 6.4 + 10 : 0) + 36);
      const title = { x: r.x - 8, y: r.y - 8, w: tw + 16, h: 46 };
      if (hits(p, ps, q, qs, title)) P(`edge ${e.from} -> ${e.to} runs through the title of group "${g.id}"`);
    }
    if ((e.label ?? '').length > 34) P(`edge label "${e.label}" over 34 chars`);
    // Where React Flow puts the label: the curve's middle (t = 0.5), on a white box.
    if (e.label) {
      const c1 = control(ps, p, q), c2 = control(qs, q, p);
      const mx = 0.125 * p[0] + 0.375 * c1[0] + 0.375 * c2[0] + 0.125 * q[0];
      const my = 0.125 * p[1] + 0.375 * c1[1] + 0.375 * c2[1] + 0.125 * q[1];
      const lw = e.label.length * 5.4 + 10, lh = 18; // measured: 11.5px bold
      const lab = { x: mx - lw / 2, y: my - lh / 2, w: lw, h: lh };
      // Room for the label plus some visible line and the arrowhead on each side.
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const along = ps === 'l' || ps === 'r' ? lw : lh;
      if (len < along + 24) P(`edge ${e.from} -> ${e.to}: label "${e.label}" fills the gap (${Math.round(len)}px), arrow hidden; make the gap >= ${Math.round(along + 40)}px`);
      for (const c of cards) if (overlap(lab, rect(c), 3)) P(`edge ${e.from} -> ${e.to}: label "${e.label}" sits on card "${c.id}"`);
      for (const g of groups) {
        const r = rect(g);
        const onBorder = (x0, y0, x1, y1) => overlap(lab, { x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4 });
        if (onBorder(r.x, r.y, r.x, r.y + r.h) || onBorder(r.x + r.w, r.y, r.x + r.w, r.y + r.h) || onBorder(r.x, r.y, r.x + r.w, r.y) || onBorder(r.x, r.y + r.h, r.x + r.w, r.y + r.h))
          P(`edge ${e.from} -> ${e.to}: label "${e.label}" sits on the border of group "${g.id}"`);
        else if (overlap(lab, { x: r.x, y: r.y, w: Math.min(r.w, (g.label.length + (g.sub ?? '').length) * 7.5 + 50), h: 34 }))
          P(`edge ${e.from} -> ${e.to}: label "${e.label}" covers the title of group "${g.id}"`);
      }
      e._lab = lab;
    }
    e._end = `${e.to}:${qs}`; e._start = `${e.from}:${ps}`;
  }
  // Two arrowheads on the same spot.
  const ends = new Map();
  for (const e of d.edges) if (e._end) ends.set(e._end, [...(ends.get(e._end) ?? []), e]);
  // Fine when they look alike (two "no" paths into DENY); confusing when one is dashed or coloured.
  for (const [k, es] of ends) if (es.length > 1 && es.every((e) => e.heads !== 'none') && new Set(es.map((e) => `${!!e.dashed}|${e.tone ?? ''}`)).size > 1) P(`${es.length} arrows end on the same point ${k} (${es.map((e) => e.from).join(', ')}); force a different side on one`);
  // An arrow starting where another arrow ends, at the same point.
  for (const e of d.edges) if (e._start && ends.has(e._start)) P(`edge ${e.from} -> ${e.to} starts where an arrow ends (${e._start}); use another side`);
  // Two labels on top of each other.
  const labs = d.edges.filter((e) => e._lab);
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++)
    if (overlap(labs[i]._lab, labs[j]._lab)) P(`labels "${labs[i].label}" and "${labs[j].label}" overlap`);
  // Group title wider than the group.
  for (const g of groups) {
    const tw = g.label.length * 7.6 + (g.sub ? g.sub.length * 6.4 + 10 : 0) + 40;
    if (tw > rect(g).w) P(`group "${g.id}" title is wider than the box (${Math.round(tw)} > ${rect(g).w}); widen it or shorten sub`);
  }
  // Group much bigger than what it holds (big empty band on a side).
  for (const g of groups) {
    const r = rect(g);
    if (g.spans || d.nodes.some((n) => n.spans && n !== g && overlap(rect(n), r))) continue; // a band or a box crossed on purpose
    const kids = d.nodes.filter((n) => n !== g && inside(rect(n), r));
    if (!kids.length) { P(`group "${g.id}" is empty`); continue; }
    const x0 = Math.min(...kids.map((n) => n.x)), y0 = Math.min(...kids.map((n) => n.y));
    const x1 = Math.max(...kids.map((n) => n.x + rect(n).w)), y1 = Math.max(...kids.map((n) => n.y + rect(n).h));
    const gaps = { left: x0 - r.x, right: r.x + r.w - x1, top: y0 - r.y - 34, bottom: r.y + r.h - y1 };
    const big = Object.entries(gaps).filter(([, v]) => v > 150).map(([k, v]) => `${k} ${Math.round(v)}px`);
    if (big.length) P(`group "${g.id}" has big empty space (${big.join(', ')}); shrink it to ~30-50px padding`);
  }
}
for (const p of dataProblems()) if (!prefixes.length || prefixes.some((x) => p.includes(x))) problems.push(p);

if (problems.length) { console.log(problems.join('\n')); console.log(`\n${problems.length} problem(s) in ${mine.length} diagram(s)`); process.exit(1); }
console.log(`OK: ${mine.length} diagram(s), no problems`);
