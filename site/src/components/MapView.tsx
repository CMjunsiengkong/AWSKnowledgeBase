import { useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  Panel,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { JOBS, SERVICES, SERVICE_BY_ID } from '../data';
import { layoutMap, type BoxSpec, type Placed } from '../mapLayout';
import type { LinkKind, Service } from '../types';
import { Icon, PAN_BUTTONS, SideHandles, noContextMenu, pickSides, useEdgeFocus } from './common';
import { useSelect } from './SelectContext';

type ServiceData = { service: Service; selected: boolean; dim: boolean };
type ScopeData = { box: BoxSpec; ghost?: string; ghostOf?: string; active: boolean };

/** Short name, else the name without the "Amazon " / "AWS " prefix. */
const cardLabel = (s: Service) => s.short ?? s.name.replace(/^(Amazon|AWS) /, '');

function ServiceCard({ data }: NodeProps<Node<ServiceData>>) {
  const { service: s, selected, dim } = data;
  const color = JOBS[s.job].color;
  return (
    <div
      className={`svc-card status-${s.status}${selected ? ' is-selected' : ''}${dim ? ' is-dim' : ''}`}
      style={{ borderLeftColor: color }}
      title={s.short ? `${s.short} = ${s.name}` : s.name}
    >
      <SideHandles />
      <Icon k={s.icon} size={32} />
      <div className="svc-text">
        <div className="svc-name">{cardLabel(s)}</div>
        {cardLabel(s) !== s.name && <div className="svc-full">{s.name}</div>}
      </div>
    </div>
  );
}

function ScopeBox({ data }: NodeProps<Node<ScopeData>>) {
  const { box, ghost, ghostOf, active } = data;
  const select = useSelect();
  const color = box.job ? JOBS[box.job].color : undefined;
  return (
    <div className={`scope-box scope-${box.style}${ghost ? ' is-ghost' : ''}${active ? ' is-active' : ''}`} style={color ? { borderColor: color } : undefined}>
      <SideHandles />
      <div
        className={`scope-head${box.serviceId ? ' is-clickable' : ''}`}
        onClick={box.serviceId ? (e) => { e.stopPropagation(); select(box.serviceId!); } : undefined}
        title={box.serviceId ? `Open the ${box.label} panel` : undefined}
      >
        <Icon k={box.icon} size={22} />
        <span className="scope-label" style={color ? { color } : undefined}>{box.label}</span>
        {box.sub && <span className="scope-sub">{box.sub}</span>}
        {box.serviceId && <span className="scope-open">details</span>}
      </div>
      {ghost && (
        <div className="ghost-chip" title={ghost}>
          also here: <b>{ghostOf}</b>
        </div>
      )}
    </div>
  );
}

const nodeTypes = { service: ServiceCard, scope: ScopeBox };

const EDGE_COLOR: Record<LinkKind, string> = {
  front: '#2563eb',
  uses: '#475569',
  protects: '#dc2626',
  stores: '#15803d',
  sends: '#c2410c',
  connects: '#7c3aed',
  alternative: '#64748b',
};

export function MapView({ selectedId }: { selectedId: string | null }) {
  const select = useSelect();
  const placed = useMemo(layoutMap, []);
  const rectById = useMemo(() => new Map<string, Placed>(placed.map((p) => [p.id, p])), [placed]);

  const links = useMemo(() => {
    if (!selectedId) return [];
    const out: { from: string; to: string; label: string; kind: LinkKind }[] = [];
    const seen = new Set<string>();
    for (const s of SERVICES)
      for (const l of s.links ?? []) {
        if (s.id !== selectedId && l.to !== selectedId) continue;
        if (!SERVICE_BY_ID.has(l.to)) continue;
        const pair = [s.id, l.to].sort().join('|'); // one line per pair, even if both sides list it
        if (seen.has(pair)) continue;
        seen.add(pair);
        out.push({ from: s.id, to: l.to, label: l.label, kind: l.kind });
      }
    return out;
  }, [selectedId]);

  const related = useMemo(() => {
    const r = new Set<string>();
    if (selectedId) r.add(selectedId);
    for (const l of links) { r.add(l.from); r.add(l.to); }
    return r;
  }, [links, selectedId]);

  // When a service is picked, zoom so it and everything it links to are in view.
  const { fitView } = useReactFlow();
  useEffect(() => {
    if (!selectedId) return;
    const touched = (SERVICE_BY_ID.get(selectedId)?.touches ?? []).map((t) => t.scope as string);
    const t = setTimeout(() => {
      // A service drawn as a box (VPC, Global Infrastructure) fits to its box(es).
      const ids = [...related, ...touched].flatMap((id) =>
        rectById.has(id) ? [id] : placed.filter((p) => p.box?.serviceId === id).map((p) => p.id),
      );
      fitView({ nodes: ids.map((id) => ({ id })), duration: 400, padding: 0.12, maxZoom: 1.1 });
    }, 60);
    return () => clearTimeout(t);
  }, [selectedId, related, fitView, placed, rectById]);

  const nodes: Node[] = useMemo(() => {
    const sel = selectedId ? SERVICE_BY_ID.get(selectedId) : undefined;
    return placed.map((p) => {
      const base = { id: p.id, position: { x: p.x, y: p.y }, draggable: false, selectable: false, style: { width: p.w, height: p.h } };
      if (p.service) {
        return { ...base, type: 'service', zIndex: 1000, data: { service: p.service, selected: p.id === selectedId, dim: !!selectedId && !related.has(p.id) } };
      }
      const box = p.box!;
      const touch = sel?.touches?.find((t) => t.scope === box.scope);
      return {
        ...base,
        type: 'scope',
        zIndex: p.depth,
        data: { box, ghost: touch?.why, ghostOf: sel ? cardLabel(sel) : undefined, active: !!box.serviceId && box.serviceId === selectedId },
      };
    });
  }, [placed, selectedId, related]);

  const edges: Edge[] = useMemo(
    () =>
      links.map((l, i) => {
        const a = rectById.get(l.from)!;
        const b = rectById.get(l.to)!;
        const [fs, ts] = pickSides(a, b);
        const color = EDGE_COLOR[l.kind];
        return {
          id: `e${i}`,
          source: l.from,
          target: l.to,
          sourceHandle: `s-${fs}`,
          targetHandle: `t-${ts}`,
          label: l.label,
          zIndex: 500,
          style: { stroke: color, strokeWidth: 1.6, strokeDasharray: l.kind === 'alternative' ? '5 4' : undefined },
          markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
          labelStyle: { fill: color, fontSize: 11, fontWeight: 600 },
          labelBgStyle: { fill: '#ffffff' },
          labelBgPadding: [4, 2] as [number, number],
        };
      }),
    [links, rectById],
  );

  const focus = useEdgeFocus();
  // A new pick draws new lines: drop any greyed-out state from the old ones.
  useEffect(() => focus.reset(), [links, focus.reset]);

  return (
    <ReactFlow
      id="map"
      nodes={nodes}
      edges={focus.mark(edges)}
      onEdgeMouseEnter={focus.onEdgeMouseEnter}
      onEdgeMouseLeave={focus.onEdgeMouseLeave}
      panOnDrag={PAN_BUTTONS}
      onContextMenu={noContextMenu}
      nodeTypes={nodeTypes}
      onNodeClick={(_, n) => { if (n.type === 'service') select(n.id); }}
      onPaneClick={() => select(null)}
      fitView
      fitViewOptions={{ padding: 0.04 }}
      minZoom={0.15}
      maxZoom={2.5}
      nodesConnectable={false}
      elevateNodesOnSelect={false}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#cbd5e1" />
      <Controls showInteractive={false} position="bottom-left" />
      {/* Hidden while a panel is open: the map is narrower and the legend would cover cards. */}
      {!selectedId && <Panel position="bottom-right" className="legend">
        {Object.values(JOBS).map((j) => (
          <span key={j.label} className="legend-item"><i style={{ background: j.color }} />{j.label}</span>
        ))}
      </Panel>}
    </ReactFlow>
  );
}
