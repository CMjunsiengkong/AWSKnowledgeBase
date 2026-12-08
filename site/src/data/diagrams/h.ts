import type { DEdge, DNode, GroupStyle, Side } from '../../types';

// Short helpers so each diagram reads like a sketch.
// Icon cards are 150 x 96 by default; x/y are the top-left corner.

type IconOpts = Partial<Pick<DNode, 'w' | 'h' | 'tone' | 'spans'>>;
export const I = (id: string, x: number, y: number, icon: string, label: string, sub?: string, o: IconOpts = {}): DNode =>
  ({ id, kind: 'icon', x, y, icon, label, sub, ...o });

export const G = (id: string, group: GroupStyle, x: number, y: number, w: number, h: number, label: string, sub?: string, o: { spans?: boolean } = {}): DNode =>
  ({ id, kind: 'group', group, x, y, w, h, label, sub, ...o });

export const N = (id: string, x: number, y: number, w: number, label: string, tone?: DNode['tone']): DNode =>
  ({ id, kind: 'note', x, y, w, label, tone });

type EdgeOpts = { dashed?: boolean; tone?: DEdge['tone']; from?: Side; to?: Side; heads?: DEdge['heads'] };
export const E = (from: string, to: string, label?: string, o: EdgeOpts = {}): DEdge =>
  ({ from, to, label, dashed: o.dashed, tone: o.tone, fromSide: o.from, toSide: o.to, heads: o.heads });
