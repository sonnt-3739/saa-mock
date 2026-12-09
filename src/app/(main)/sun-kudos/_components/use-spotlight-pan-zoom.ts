"use client";

import { useCallback, useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ZOOM_STEP, clampZoom } from "@/lib/kudos/spotlight-layout";

const DRAG_THRESHOLD = 4;

type Drag = { pointerId: number; startX: number; startY: number; originX: number; originY: number; active: boolean };

export function useSpotlightPanZoom() {
  const [enabled, setEnabled] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<Drag | null>(null);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled || !viewport) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const direction = event.deltaY < 0 ? 1 : -1;
      setZoom((current) => clampZoom(current + direction * ZOOM_STEP));
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [enabled, viewport]);

  const toggle = useCallback(() => {
    if (enabled) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    }
    setEnabled(!enabled);
    setDrag(null);
  }, [enabled]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!enabled || event.button !== 0) return;
      setDrag({
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: offset.x,
        originY: offset.y,
        active: false,
      });
    },
    [enabled, offset],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDrag({ ...drag, active: true });
      }
      setOffset({ x: drag.originX + dx, y: drag.originY + dy });
    },
    [drag],
  );

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.active && event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setDrag(null);
    },
    [drag],
  );

  return {
    enabled,
    zoom,
    offset,
    dragging: drag?.active ?? false,
    toggle,
    attachViewport: setViewport,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag },
  };
}
