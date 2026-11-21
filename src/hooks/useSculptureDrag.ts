import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { studioRuntime } from '../state/studioStore';

interface DragOptions {
  unlimitedYaw?: boolean;
  sensitivity?: number;
}

/**
 * Provides damped, angle-limited direct pointer-drag rotation for the 3D sculpture
 * without hijacking wheel or vertical page scroll.
 */
export function useSculptureDrag({
  unlimitedYaw = false,
  sensitivity = 0.0075,
}: DragOptions = {}) {
  const dragOrigin = useRef<{
    active: boolean;
    pointerId: number;
    x: number;
    y: number;
    yawStart: number;
    pitchStart: number;
  }>({
    active: false,
    pointerId: -1,
    x: 0,
    y: 0,
    yawStart: 0,
    pitchStart: 0,
  });

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragOrigin.current = {
      active: true,
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yawStart: studioRuntime.dragYawTarget,
      pitchStart: studioRuntime.dragPitchTarget,
    };
    studioRuntime.isDragging = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!dragOrigin.current.active) return;
      const dx = e.clientX - dragOrigin.current.x;
      const dy = e.clientY - dragOrigin.current.y;

      const nextYaw = dragOrigin.current.yawStart + dx * sensitivity;
      const nextPitch = dragOrigin.current.pitchStart + dy * sensitivity * 0.72;

      studioRuntime.dragYawTarget = unlimitedYaw
        ? nextYaw
        : Math.max(-1.65, Math.min(1.65, nextYaw));
      studioRuntime.dragPitchTarget = Math.max(-0.78, Math.min(0.78, nextPitch));
    },
    [sensitivity, unlimitedYaw],
  );

  const endDrag = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (!dragOrigin.current.active) return;
    dragOrigin.current.active = false;
    studioRuntime.isDragging = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  }, []);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  };
}
