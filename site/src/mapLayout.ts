import type { GroupStyle, Job, ScopeId, Service } from './types';
import { JOBS, SERVICES } from './data';

// The big map is a tree of boxes (scopes) holding service cards.
// Each box lays its children out in rows of `cols`, in the order given.
// This keeps the picture stable and predictable as services are added.

export const CARD_W = 210;
export const CARD_H = 58;
const PAD = { top: 46, side: 16, bottom: 16 };
const GAP = 14;

export interface BoxSpec {
  id: string;
  label: string;
  sub?: string;
  icon?: string;
  style: GroupStyle | 'job' | 'bare';
  scope?: ScopeId; // the scope this box stands for
  serviceId?: string; // clicking the box header opens this service
  job?: Job;
  cols: number;
  children: Array<BoxSpec | { card: Service }>;
}

export interface Placed {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  box?: BoxSpec;
  service?: Service;
}

const cards = (home: ScopeId) => SERVICES.filter((s) => s.home === home && !s.isScope).map((card) => ({ card }));

function jobGroups(home: ScopeId): BoxSpec[] {
  const byJob = new Map<Job, Service[]>();
  for (const s of SERVICES) {
    if (s.home !== home || s.isScope) continue;
    byJob.set(s.job, [...(byJob.get(s.job) ?? []), s]);
  }
  return (Object.keys(JOBS) as Job[])
    .filter((j) => byJob.has(j))
    .map((j) => ({
      id: `region-${j}`,
      label: JOBS[j].label,
      style: 'job' as const,
      job: j,
      cols: 2,
      children: byJob.get(j)!.map((card) => ({ card })),
    }));
}

export function buildTree(): BoxSpec {
  const subnetPublic: BoxSpec = { id: 'subnet-public', label: 'Public subnet', sub: 'route 0.0.0.0/0 -> internet gateway', icon: 'Grp_Public-subnet', style: 'public', scope: 'subnet-public', cols: 1, children: cards('subnet-public') };
  const subnetPrivate: BoxSpec = { id: 'subnet-private', label: 'Private subnet', sub: 'no route from the internet', icon: 'Grp_Private-subnet', style: 'private', scope: 'subnet-private', cols: 2, children: cards('subnet-private') };
  const az: BoxSpec = { id: 'az', label: 'Availability Zone', sub: 'one shown; real designs use 2 or more', style: 'az', scope: 'az', serviceId: 'global-infra', cols: 3, children: [subnetPublic, subnetPrivate, ...cards('az')] };
  const vpcLevel: BoxSpec = { id: 'vpc-level', label: '', style: 'bare', cols: 1, children: cards('vpc') };
  const vpc: BoxSpec = { id: 'vpc', label: 'VPC', sub: 'your private network in one region', icon: 'Grp_Virtual-private-cloud-VPC', style: 'vpc', scope: 'vpc', serviceId: 'vpc', cols: 2, children: [az, vpcLevel] };
  const regional: BoxSpec = { id: 'regional', label: '', style: 'bare', cols: 4, children: jobGroups('region') };
  const region: BoxSpec = { id: 'region', label: 'Region', sub: 'e.g. ap-southeast-1 (Singapore); 3+ AZs each', icon: 'Grp_Region', style: 'region', scope: 'region', serviceId: 'global-infra', cols: 1, children: [vpc, regional] };
  const global: BoxSpec = { id: 'global', label: 'Global', sub: 'no region to pick', style: 'plain', scope: 'global', cols: 4, children: cards('global') };
  const edge: BoxSpec = { id: 'edge', label: 'Edge locations', sub: '750+ points of presence near users', icon: 'Res_Amazon-CloudFront_Edge-Location', style: 'edge', scope: 'edge', serviceId: 'global-infra', cols: 2, children: cards('edge') };
  const cloud: BoxSpec = { id: 'cloud', label: 'AWS Cloud', icon: 'Grp_AWS-Cloud-logo', style: 'cloud', cols: 2, children: [global, edge, region] };
  const onprem: BoxSpec = { id: 'onprem', label: 'Your side', sub: 'data center, laptop, and links into AWS', icon: 'Grp_Corporate-data-center', style: 'onprem', scope: 'onprem', cols: 2, children: cards('onprem') };
  return { id: 'root', label: '', style: 'bare', cols: 2, children: [onprem, cloud] };
}

const isBox = (c: BoxSpec | { card: Service }): c is BoxSpec => !('card' in c);

function measure(b: BoxSpec, sizes: Map<string, { w: number; h: number }>): { w: number; h: number } {
  const pad = b.style === 'bare' ? { top: 0, side: 0, bottom: 0 } : PAD;
  const kids = b.children.map((c) => (isBox(c) ? measure(c, sizes) : { w: CARD_W, h: CARD_H }));
  let w = 0;
  let h = 0;
  for (let i = 0; i < kids.length; i += b.cols) {
    const row = kids.slice(i, i + b.cols);
    w = Math.max(w, row.reduce((a, k) => a + k.w, 0) + GAP * (row.length - 1));
    h += Math.max(...row.map((k) => k.h)) + (i > 0 ? GAP : 0);
  }
  const minW = b.style === 'bare' ? 0 : 240;
  const minH = b.style === 'bare' ? 0 : 90;
  const size = { w: Math.max(minW, w + pad.side * 2), h: Math.max(minH, h + pad.top + pad.bottom) };
  sizes.set(b.id, size);
  return size;
}

function place(b: BoxSpec, x: number, y: number, depth: number, sizes: Map<string, { w: number; h: number }>, out: Placed[]) {
  const size = sizes.get(b.id)!;
  if (b.style !== 'bare') out.push({ id: b.id, x, y, w: size.w, h: size.h, depth, box: b });
  const pad = b.style === 'bare' ? { top: 0, side: 0, bottom: 0 } : PAD;
  let cy = y + pad.top;
  for (let i = 0; i < b.children.length; i += b.cols) {
    const row = b.children.slice(i, i + b.cols);
    let cx = x + pad.side;
    let rowH = 0;
    for (const c of row) {
      if (isBox(c)) {
        const s = sizes.get(c.id)!;
        place(c, cx, cy, depth + 1, sizes, out);
        cx += s.w + GAP;
        rowH = Math.max(rowH, s.h);
      } else {
        out.push({ id: c.card.id, x: cx, y: cy, w: CARD_W, h: CARD_H, depth: 99, service: c.card });
        cx += CARD_W + GAP;
        rowH = Math.max(rowH, CARD_H);
      }
    }
    cy += rowH + GAP;
  }
}

export function layoutMap(): Placed[] {
  const tree = buildTree();
  const sizes = new Map<string, { w: number; h: number }>();
  measure(tree, sizes);
  const out: Placed[] = [];
  place(tree, 0, 0, 0, sizes, out);
  return out;
}
