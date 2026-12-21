import { type PointerEvent, useEffect, useRef } from 'react';

const DELAY = 500;
const MAX_MOVE = 10;

/** Touch only: `onLongPress` gets the element a finger rested on. */
export function useLongPress(onLongPress: (target: Element) => void) {
  const press = useRef<{ timer: number; x: number; y: number }>(undefined);

  const cancel = () => {
    window.clearTimeout(press.current?.timer);
    press.current = undefined;
  };
  useEffect(() => cancel, []);

  return {
    onPointerDown: ({ pointerType, target, clientX: x, clientY: y }: PointerEvent) => {
      cancel();
      if (pointerType !== 'touch' || !(target instanceof Element)) return;
      press.current = { timer: window.setTimeout(() => onLongPress(target), DELAY), x, y };
    },
    onPointerMove: ({ clientX, clientY }: PointerEvent) => {
      if (press.current && Math.hypot(clientX - press.current.x, clientY - press.current.y) > MAX_MOVE) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
  };
}
