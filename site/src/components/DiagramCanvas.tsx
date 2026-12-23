import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import type { DNode, Diagram } from '../types';
import { Icon, PAN_BUTTONS, SideHandles, noContextMenu, pickSides, useEdgeFocus } from './common';

const ICON_W = 150;
const ICON_H = 96;
const GROUP_ICON: Record<string, string | undefined> = {
  cloud: 'Grp_AWS-Cloud-logo',
  region: 'Grp_Region',
  vpc: 'Grp_Virtual-private-cloud-VPC',
  public: 'Grp_Public-subnet',
  private: 'Grp_Private-subnet',
  onprem: 'Grp_Corporate-data-center',
  asg: 'Grp_Auto-Scaling-group',
  edge: 'Res_Amazon-CloudFront_Edge-Location',
};

type D = { n: DNode };

function IconCard({ data }: NodeProps<Node<D>>) {
  const n = data.n;
  return (
    <div className={`d-icon${n.tone ? ` tone-${n.tone}` : ''}`}>
      <SideHandles />
      <Icon k={n.icon} size={(n.h ?? ICON_H) < 90 ? 30 : 38} />
      <div className="d-label">{n.label}</div>
      {n.sub && <div className="d-sub">{n.sub}</div>}
    </div>
  );
}

function GroupBox({ data }: NodeProps<Node<D>>) {
  const n = data.n;
  return (
    <div className={`d-group g-${n.group}`}>
      <SideHandles />
      <div className="d-group-head">
        <Icon k={GROUP_ICON[n.group ?? '']} size={20} />
        <span className="d-group-label">{n.label}</span>
        {n.sub && <span className="d-group-sub">{n.sub}</span>}
      </div>
    </div>
  );
}

function NoteBox({ data }: NodeProps<Node<D>>) {
  const n = data.n;
  return (
    <div className={`d-note${n.tone ? ` tone-${n.tone}` : ''}`}>
      <SideHandles />
      {n.label}
    </div>
  );
}

const nodeTypes = { dicon: IconCard, dgroup: GroupBox, dnote: NoteBox };

const TONE: Record<string, string> = { good: '#15803d', bad: '#dc2626', muted: '#94a3b8' };

function size(n: DNode) {
  if (n.kind === 'icon') return { w: n.w ?? ICON_W, h: n.h ?? ICON_H };
  if (n.kind === 'note') return { w: n.w ?? 200, h: n.h ?? 44 };
  return { w: n.w ?? 200, h: n.h ?? 100 };
}

export function DiagramCanvas({ diagram, interactive }: { diagram: Diagram; interactive: boolean }) {
  const nodes: Node[] = useMemo(
    () =>
      diagram.nodes.map((n, i) => {
        const s = size(n);
        return {
          id: n.id,
          type: `d${n.kind}`,
          position: { x: n.x, y: n.y },
          data: { n },
          draggable: false,
          selectable: false,
          zIndex: n.kind === 'group' ? i : 1000,
          style: n.kind === 'note' ? { width: s.w } : { width: s.w, height: s.h },
        };
      }),
    [diagram],
  );

  const edges: Edge[] = useMemo(() => {
    const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
    return diagram.edges.map((e, i) => {
      const a = byId.get(e.from)!;
      const b = byId.get(e.to)!;
      const [fs, ts] = pickSides({ x: a.x, y: a.y, ...size(a) }, { x: b.x, y: b.y, ...size(b) });
      const color = e.tone ? TONE[e.tone] : '#3b5bdb';
      return {
        id: `e${i}`,
        source: e.from,
        target: e.to,
        sourceHandle: `s-${e.fromSide ?? fs}`,
        targetHandle: `t-${e.toSide ?? ts}`,
        label: e.label,
        zIndex: 500,
        style: { stroke: color, strokeWidth: 1.7, strokeDasharray: e.dashed ? '6 4' : undefined },
        markerEnd: e.heads === 'none' ? undefined : { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
        markerStart: e.heads === 'both' ? { type: MarkerType.ArrowClosed, color, width: 16, height: 16, orient: 'auto-start-reverse' } : undefined,
        labelStyle: { fill: color === '#3b5bdb' ? '#1e3a8a' : color, fontSize: 11.5, fontWeight: 600 },
        labelBgStyle: { fill: '#ffffff' },
        labelBgPadding: [4, 2] as [number, number],
      };
    });
  }, [diagram]);

  const focus = useEdgeFocus();

  return (
    <ReactFlow
      id={`d-${diagram.id}-${interactive ? 'full' : 'thumb'}`}
      nodes={nodes}
      edges={interactive ? focus.mark(edges) : edges}
      onEdgeMouseEnter={interactive ? focus.onEdgeMouseEnter : undefined}
      onEdgeMouseLeave={interactive ? focus.onEdgeMouseLeave : undefined}
      onContextMenu={interactive ? noContextMenu : undefined}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{ padding: interactive ? 0.08 : 0.04, maxZoom: interactive ? 1.1 : 1 }}
      minZoom={0.1}
      maxZoom={3}
      nodesConnectable={false}
      elevateNodesOnSelect={false}
      panOnDrag={interactive ? PAN_BUTTONS : false}
      zoomOnScroll={interactive}
      zoomOnPinch={interactive}
      zoomOnDoubleClick={interactive}
      preventScrolling={interactive}
      proOptions={{ hideAttribution: true }}
    >
      {interactive && <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#cbd5e1" />}
      {interactive && <Controls showInteractive={false} position="bottom-left" />}
    </ReactFlow>
  );
}
