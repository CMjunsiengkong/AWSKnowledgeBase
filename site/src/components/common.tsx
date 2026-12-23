import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { Handle, Position, type Edge } from '@xyflow/react';
import { ICONS } from '../icons.generated';
import type { Side } from '../types';

export function Icon({ k, size = 32, className }: { k?: string; size?: number; className?: string }) {
  if (!k) return null;
  const src = ICONS[k];
  if (!src) return <span className="icon-missing" style={{ width: size, height: size }} />;
  return <img className={className} src={src} width={size} height={size} alt="" draggable={false} />;
}

const POS: Record<Side, Position> = { l: Position.Left, r: Position.Right, t: Position.Top, b: Position.Bottom };

/** A hidden source + target handle on every side, ids "s-l", "t-l", ... */
export function SideHandles() {
  return (
    <>
      {(Object.keys(POS) as Side[]).map((s) => (
        <span key={s}>
          <Handle type="source" id={`s-${s}`} position={POS[s]} className="hidden-handle" isConnectable={false} />
          <Handle type="target" id={`t-${s}`} position={POS[s]} className="hidden-handle" isConnectable={false} />
        </span>
      ))}
    </>
  );
}

interface Rect { x: number; y: number; w: number; h: number }

/** Pick the facing sides of two boxes, so a line leaves one and enters the other cleanly. */
export function pickSides(a: Rect, b: Rect): [Side, Side] {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  const hGap = dx > 0 ? b.x - (a.x + a.w) : a.x - (b.x + b.w);
  const vGap = dy > 0 ? b.y - (a.y + a.h) : a.y - (b.y + b.h);
  if (hGap >= vGap) return dx > 0 ? ['r', 'l'] : ['l', 'r'];
  return dy > 0 ? ['b', 't'] : ['t', 'b'];
}

/** Pan with the left or the right mouse button. */
export const PAN_BUTTONS = [0, 2];

/** Stops the browser menu so a right-button drag can pan the canvas. */
export const noContextMenu = (e: MouseEvent) => e.preventDefault();

/**
 * Hovering a line for half a second greys out every other line.
 * Returns the edge mouse handlers and a function that adds the "dimmed" class to edges.
 */
export function useEdgeFocus(delay = 500) {
  const [focused, setFocused] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const onEdgeMouseEnter = useCallback((_: MouseEvent, e: Edge) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFocused(e.id), delay);
  }, [delay]);
  const onEdgeMouseLeave = useCallback(() => {
    clearTimeout(timer.current);
    setFocused(null);
  }, []);
  const mark = useCallback(
    (edges: Edge[]) => (focused ? edges.map((e) => (e.id === focused ? e : { ...e, className: 'dimmed' })) : edges),
    [focused],
  );
  return { onEdgeMouseEnter, onEdgeMouseLeave, mark, reset: onEdgeMouseLeave };
}
