'use client';

import { useRef, useState } from 'react';
import { cn } from '@/lib/shadcn/utils';

interface ResizeHandleProps {
  direction: 'vertical' | 'horizontal';
  label: string;
  onDragDelta: (deltaPx: number) => void;
  onReset?: () => void;
  className?: string;
}

/**
 * Pointer-capture resize divider that stays responsive even when dragging over
 * Monaco's canvas or embedded panels. Double-click resets the paired pane.
 */
export function ResizeHandle({
  direction,
  label,
  onDragDelta,
  onReset,
  className,
}: ResizeHandleProps) {
  const [dragging, setDragging] = useState(false);
  const lastPosRef = useRef<number | null>(null);
  const isVertical = direction === 'vertical';

  return (
    <div
      role="separator"
      aria-orientation={isVertical ? 'vertical' : 'horizontal'}
      aria-label={label}
      title={`${label} (drag to resize, double-click to reset)`}
      tabIndex={0}
      onDoubleClick={onReset}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        lastPosRef.current = isVertical ? e.clientX : e.clientY;
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (lastPosRef.current === null) return;
        const nextPos = isVertical ? e.clientX : e.clientY;
        const delta = nextPos - lastPosRef.current;
        if (delta !== 0) {
          lastPosRef.current = nextPos;
          onDragDelta(delta);
        }
      }}
      onPointerUp={(e) => {
        if (lastPosRef.current === null) return;
        lastPosRef.current = null;
        setDragging(false);
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if capture was already released.
        }
      }}
      onPointerCancel={() => {
        lastPosRef.current = null;
        setDragging(false);
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 32 : 12;
        if (isVertical && e.key === 'ArrowLeft') {
          e.preventDefault();
          onDragDelta(-step);
        } else if (isVertical && e.key === 'ArrowRight') {
          e.preventDefault();
          onDragDelta(step);
        } else if (!isVertical && e.key === 'ArrowUp') {
          e.preventDefault();
          onDragDelta(-step);
        } else if (!isVertical && e.key === 'ArrowDown') {
          e.preventDefault();
          onDragDelta(step);
        }
      }}
      className={cn(
        'group bg-border/80 hover:bg-primary/50 focus-visible:bg-primary/60 relative z-20 flex shrink-0 touch-none items-center justify-center transition-colors select-none focus:outline-none',
        isVertical ? 'w-[5px] cursor-col-resize' : 'h-[5px] cursor-row-resize',
        dragging && 'bg-primary',
        className
      )}
    >
      <span
        className={cn(
          'bg-muted-foreground/50 group-hover:bg-primary-foreground rounded-full transition-opacity',
          isVertical ? 'h-8 w-[3px]' : 'h-[3px] w-8',
          dragging ? 'bg-primary-foreground opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
      />
    </div>
  );
}
