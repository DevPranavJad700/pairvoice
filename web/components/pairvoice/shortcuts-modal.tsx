'use client';

import { useEffect } from 'react';
import { KeyboardIcon, XIcon } from '@phosphor-icons/react/dist/ssr';

const SHORTCUTS = [
  ['Ctrl/⌘ + Enter', 'Run tests (auto-unfolds results)'],
  ['Ctrl/⌘ + J', 'Fold / unfold test results panel'],
  ['Ctrl/⌘ + K', 'Quick jump to any problem'],
  ['Ctrl/⌘ + B', 'Hide / show problem panel'],
  ['Ctrl/⌘ + M', 'Toggle Voice Mentor panel'],
  ['Tab / Esc', 'Accept / dismiss AI ghost line'],
  ['?', 'Open this shortcuts guide'],
];

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="border-border bg-card w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl"
      >
        <div className="border-border flex items-center justify-between border-b px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <KeyboardIcon weight="duotone" className="text-primary size-4" />
            Keyboard Shortcuts
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts guide"
            className="text-muted-foreground hover:bg-muted rounded p-1"
          >
            <XIcon weight="bold" className="size-3.5" />
          </button>
        </div>

        <ul className="divide-border divide-y px-5 py-2 text-xs">
          {SHORTCUTS.map(([keys, desc]) => (
            <li key={keys} className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-muted-foreground">{desc}</span>
              <kbd className="border-border bg-muted shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold">
                {keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
