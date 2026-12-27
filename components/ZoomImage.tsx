"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Photo } from "@/lib/cards";
import { Picture, realSize } from "@/components/Picture";
import { MinusIcon, PlusIcon } from "@/components/icons";

const MAX = 5;
type View = { scale: number; x: number; y: number };
const HOME: View = { scale: 1, x: 0, y: 0 };

/** An image you can pinch, double-tap, drag, or zoom with the buttons and keys. */
export function ZoomImage({ photo, alt, onSwipe }: { photo: Photo; alt: string; onSwipe?: (by: 1 | -1) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({ x: 0, y: 0, moved: false, pinched: false });
  const lastTap = useRef(0);
  const [view, setView] = useState<View>(HOME);

  const clamp = (v: View): View => {
    const scale = Math.min(MAX, Math.max(1, v.scale));
    const el = box.current;
    if (!el || scale === 1) return { ...HOME, scale };
    const mx = (el.clientWidth * (scale - 1)) / 2;
    const my = (el.clientHeight * (scale - 1)) / 2;
    return { scale, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
  };
  /** Zoom while keeping the point under the fingers still. */
  const zoomAt = (factor: number, cx?: number, cy?: number) =>
    setView((v) => {
      const r = box.current!.getBoundingClientRect();
      const px = (cx ?? r.left + r.width / 2) - r.left - r.width / 2;
      const py = (cy ?? r.top + r.height / 2) - r.top - r.height / 2;
      const scale = Math.min(MAX, Math.max(1, v.scale * factor));
      const k = scale / v.scale;
      return clamp({ scale, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
    });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) start.current = { x: e.clientX, y: e.clientY, moved: false, pinched: false };
    else start.current.pinched = true;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, now);
    if (Math.hypot(now.x - start.current.x, now.y - start.current.y) > 8) start.current.moved = true;
    if (other) {
      const was = Math.hypot(prev.x - other.x, prev.y - other.y);
      const is = Math.hypot(now.x - other.x, now.y - other.y);
      if (was > 0) zoomAt(is / was, (now.x + other.x) / 2, (now.y + other.y) / 2);
    } else {
      setView((v) => (v.scale > 1 ? clamp({ ...v, x: v.x + now.x - prev.x, y: v.y + now.y - prev.y }) : v));
    }
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size > 0 || start.current.pinched) return;
    const dx = e.clientX - start.current.x;
    if (!start.current.moved) {
      if (e.timeStamp - lastTap.current < 320) {
        if (view.scale > 1) setView(HOME);
        else zoomAt(2.5, e.clientX, e.clientY);
        lastTap.current = 0;
      } else lastTap.current = e.timeStamp;
    } else if (view.scale === 1 && Math.abs(dx) > 50) onSwipe?.(dx < 0 ? 1 : -1);
  };
  const cancel = (e: PointerEvent<HTMLDivElement>) => pointers.current.delete(e.pointerId);

  const onKeyDown = (e: KeyboardEvent) => {
    const pan = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (e.key === "+" || e.key === "=") zoomAt(1.5);
    else if (e.key === "-") zoomAt(1 / 1.5);
    else if (pan && view.scale > 1) setView((v) => clamp({ ...v, x: v.x + pan[0], y: v.y + pan[1] }));
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={box}
        tabIndex={0}
        role="group"
        aria-label="Zoomable image. Use plus and minus to zoom, arrow keys to move."
        onKeyDown={onKeyDown}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onWheel={(e) => zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY)}
        className="relative min-h-0 flex-1 touch-none overflow-hidden bg-white select-none"
      >
        <div
          data-zoom={view.scale.toFixed(2)}
          className="absolute inset-0"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        >
          {/* Never larger than the picture itself until someone zooms in. Then the full original replaces the smaller copy. */}
          {view.scale > 1.3 ? (
            // eslint-disable-next-line @next/next/no-img-element -- the untouched original
            <img src={photo.src} alt={alt} draggable={false} className="absolute inset-0 m-auto size-full object-contain" style={realSize(photo)} />
          ) : (
            <Picture photo={{ ...photo, preview: undefined }} alt={alt} sizes="100vw" eager draggable={false} className="absolute inset-0 m-auto size-full object-contain" style={realSize(photo)} />
          )}
        </div>
      </div>
      <div className="flex justify-center gap-2 py-2">
        <button type="button" aria-label="Zoom out" onClick={() => zoomAt(1 / 1.5)} className="flex size-12 items-center justify-center text-banyan">
          <MinusIcon />
        </button>
        <button type="button" aria-label="Zoom in" onClick={() => zoomAt(1.5)} className="flex size-12 items-center justify-center text-banyan">
          <PlusIcon />
        </button>
      </div>
    </div>
  );
}
