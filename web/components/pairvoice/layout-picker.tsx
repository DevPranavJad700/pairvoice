'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  LayoutIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';
import { LAYOUT_PRESETS, type WorkspaceLayoutId } from '@/lib/workspace-layout';

function LayoutMiniPreview({ id, active }: { id: WorkspaceLayoutId; active: boolean }) {
  const block = cn(
    'rounded-[2px] border',
    active ? 'border-primary/60 bg-primary/20' : 'border-border bg-muted'
  );
  const mentor = cn(
    'rounded-[2px] border',
    active ? 'border-emerald-500/70 bg-emerald-500/25' : 'border-primary/40 bg-primary/15'
  );

  if (id === 'classic') {
    return (
      <div className="flex h-7 w-12 gap-[2px] p-[2px]">
        <div className={cn(block, 'w-[28%]')} />
        <div className={cn(block, 'flex-1')} />
        <div className={cn(mentor, 'w-[26%]')} />
      </div>
    );
  }
  if (id === 'left-tabs') {
    return (
      <div className="flex h-7 w-12 gap-[2px] p-[2px]">
        <div className="flex w-[34%] flex-col gap-[2px]">
          <div className={cn(mentor, 'h-1.5')} />
          <div className={cn(block, 'flex-1')} />
        </div>
        <div className={cn(block, 'flex-1')} />
      </div>
    );
  }
  if (id === 'code-left') {
    return (
      <div className="flex h-7 w-12 gap-[2px] p-[2px]">
        <div className={cn(block, 'flex-1')} />
        <div className={cn(block, 'w-[28%]')} />
        <div className={cn(mentor, 'w-[24%]')} />
      </div>
    );
  }
  return (
    <div className="relative flex h-7 w-12 gap-[2px] p-[2px]">
      <div className={cn(block, 'w-[34%]')} />
      <div className={cn(block, 'flex-1')} />
      <div className={cn(mentor, 'absolute right-1 bottom-1 h-4 w-4 shadow-xs')} />
    </div>
  );
}

interface LayoutPickerProps {
  activeLayout: WorkspaceLayoutId;
  onSelectLayout: (layout: WorkspaceLayoutId) => void;
  onResetSizes: () => void;
}

export function LayoutPicker({ activeLayout, onSelectLayout, onResetSizes }: LayoutPickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = LAYOUT_PRESETS.find((p) => p.id === activeLayout) ?? LAYOUT_PRESETS[0];

  return (
    <div ref={containerRef} className="relative hidden lg:block">
      <Button
        size="xs"
        variant="outline"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-full"
      >
        <LayoutIcon weight="duotone" />
        <span>{current.label}</span>
        <CaretDownIcon weight="bold" className="size-3 opacity-70" />
      </Button>

      {open && (
        <div
          role="menu"
          className="border-border bg-card absolute top-full right-0 z-50 mt-2 w-72 rounded-xl border p-2 shadow-xl"
        >
          <div className="text-muted-foreground px-2 py-1 text-[10px] font-semibold tracking-wide uppercase">
            Workspace Layout
          </div>
          <div className="mt-1 space-y-1">
            {LAYOUT_PRESETS.map((preset) => {
              const active = preset.id === activeLayout;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onSelectLayout(preset.id);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors',
                    active ? 'bg-primary/10 text-foreground' : 'hover:bg-muted/60 text-foreground'
                  )}
                >
                  <LayoutMiniPreview id={preset.id} active={active} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold">{preset.label}</div>
                    <div className="text-muted-foreground truncate text-[11px]">
                      {preset.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="border-border mt-2 border-t pt-2">
            <button
              type="button"
              onClick={() => {
                onResetSizes();
                setOpen(false);
              }}
              className="text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors"
            >
              <ArrowCounterClockwiseIcon weight="bold" className="size-3.5" />
              Reset panel sizes &amp; position
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
