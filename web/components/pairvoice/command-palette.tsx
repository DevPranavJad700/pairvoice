'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  MagnifyingGlassIcon,
  StarIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import type { ProblemIndexEntry } from '@/lib/problems';
import { cn } from '@/lib/shadcn/utils';
import { concreteSheetShort } from '@/lib/sheets';

const DIFFICULTY_COLOR: Record<ProblemIndexEntry['difficulty'], string> = {
  Easy: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-amber-600 dark:text-amber-400',
  Hard: 'text-rose-600 dark:text-rose-400',
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  problems: ProblemIndexEntry[];
  activeId: string;
  solved: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  onSelect: (problemId: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  problems,
  activeId,
  solved,
  bookmarks,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCursor(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? problems.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.topic.toLowerCase().includes(q) ||
            p.section.toLowerCase().includes(q) ||
            (p.subtopic?.toLowerCase().includes(q) ?? false) ||
            p.sheets.some((s) => concreteSheetShort(s).toLowerCase().includes(q))
        )
      : problems;
    return list.slice(0, 40);
  }, [problems, query]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  const choose = (id: string) => {
    onSelect(id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick problem switcher"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="border-border bg-card flex max-h-[68vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
      >
        <div className="border-border flex items-center gap-2.5 border-b px-4 py-3">
          <MagnifyingGlassIcon className="text-muted-foreground size-4 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, Math.max(0, matches.length - 1)));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === 'Enter' && matches[cursor]) {
                e.preventDefault();
                choose(matches[cursor].id);
              }
            }}
            placeholder="Jump to problem, topic, section, or sheet (NC150 / A2Z / LB450)…"
            className="text-foreground placeholder:text-muted-foreground flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close switcher"
            className="text-muted-foreground hover:bg-muted rounded p-1"
          >
            <XIcon weight="bold" className="size-3.5" />
          </button>
        </div>

        <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
          {matches.length === 0 ? (
            <li className="text-muted-foreground px-3 py-8 text-center text-xs">
              No matching problems found.
            </li>
          ) : (
            matches.map((p, idx) => (
              <li key={p.id}>
                <button
                  type="button"
                  onMouseEnter={() => setCursor(idx)}
                  onClick={() => choose(p.id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors',
                    idx === cursor ? 'bg-primary/10 text-foreground' : 'hover:bg-muted/50',
                    p.id === activeId && 'font-semibold'
                  )}
                >
                  <span className="flex w-4 shrink-0 justify-center">
                    {solved[p.id] ? (
                      <CheckCircleIcon weight="fill" className="size-3.5 text-emerald-500" />
                    ) : bookmarks[p.id] ? (
                      <StarIcon weight="fill" className="size-3.5 text-amber-500" />
                    ) : (
                      <span className="bg-muted-foreground/30 size-1.5 rounded-full" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  <span className="text-muted-foreground hidden truncate text-[11px] sm:inline">
                    {p.section}
                  </span>
                  <span
                    className={cn('w-12 text-right font-semibold', DIFFICULTY_COLOR[p.difficulty])}
                  >
                    {p.difficulty}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="border-border text-muted-foreground flex items-center justify-between border-t px-4 py-2 text-[11px]">
          <span>↑↓ navigate · ↵ open · Esc close</span>
          <span className="font-mono">{matches.length} shown</span>
        </div>
      </div>
    </div>
  );
}
