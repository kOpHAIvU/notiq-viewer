import { cn } from '@vulh/dsys';
import { type KeyboardEvent, type PointerEvent, type RefObject, useRef } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

const MIN_WIDTH = 96;
const KEY_STEP = 24;

interface ResizeHandleProps {
  side: 'left' | 'right';
  /** What gets resized. It can grow up to its parent's width. */
  targetRef: RefObject<HTMLElement | null>;
  /** The width while dragging, null when dragging stops. */
  onDrag: (width: number | null) => void;
  onResize: (width: number) => void;
}

/** Drag, or focus the right handle and use the arrow keys. */
export function ResizeHandle({ side, targetRef, onDrag, onResize }: ResizeHandleProps) {
  const { t } = useTranslation();
  const drag = useRef<{ x: number; startWidth: number; width: number } | null>(null);

  const clamp = (width: number) => {
    const max = targetRef.current?.parentElement?.clientWidth || Infinity;
    return Math.round(Math.min(Math.max(width, MIN_WIDTH), max));
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !targetRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { offsetWidth } = targetRef.current;
    drag.current = { x: event.clientX, startWidth: offsetWidth, width: offsetWidth };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const outward = (event.clientX - drag.current.x) * (side === 'right' ? 1 : -1);
    drag.current.width = clamp(drag.current.startWidth + outward * 2); // centered, so both sides move
    onDrag(drag.current.width);
  };

  const stop = (save: boolean) => {
    const finished = drag.current;
    drag.current = null;
    if (!finished) return;
    onDrag(null);
    if (save && finished.width !== finished.startWidth) onResize(finished.width);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || !targetRef.current) return;
    event.preventDefault();
    event.stopPropagation(); // the editor moves its cursor with the arrow keys
    onResize(clamp(targetRef.current.offsetWidth + (event.key === 'ArrowRight' ? KEY_STEP : -KEY_STEP)));
  };

  return (
    <button
      type="button"
      aria-label={t('editor.upload.resize')}
      aria-hidden={side === 'left' || undefined}
      tabIndex={side === 'left' ? -1 : 0}
      className={cn(
        'absolute inset-y-1/3 w-1.5 cursor-ew-resize touch-none rounded-full bg-foreground/70 opacity-0 outline-none group-hover/img:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 [@media(hover:none)]:opacity-100',
        side === 'left' ? '-left-1.5' : '-right-1.5',
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => stop(true)}
      onPointerCancel={() => stop(false)}
      onKeyDown={handleKeyDown}
    />
  );
}
