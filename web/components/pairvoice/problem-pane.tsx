'use client';

import { CheckCircleIcon, StarIcon, TreeStructureIcon } from '@phosphor-icons/react/dist/ssr';
import type { Problem } from '@/lib/problems';
import { cn } from '@/lib/shadcn/utils';
import { concreteSheetLabel } from '@/lib/sheets';

const DIFFICULTY_BADGE: Record<Problem['difficulty'], string> = {
  Easy: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Hard: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};

/** Renders `inline code` spans inside plain text. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith('`') ? (
          <code key={i} className="bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

interface ProblemPaneProps {
  problem: Problem;
  subtopic?: string;
  isSolved: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onOpenVisualizer: () => void;
}

export function ProblemPane({
  problem,
  subtopic,
  isSolved,
  isBookmarked,
  onToggleBookmark,
  onOpenVisualizer,
}: ProblemPaneProps) {
  return (
    <div className="min-h-0 min-w-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto p-5 text-sm leading-6 break-words">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
              DIFFICULTY_BADGE[problem.difficulty]
            )}
          >
            {problem.difficulty}
          </span>
          <span className="text-muted-foreground text-xs">{problem.topic}</span>
          {subtopic && (
            <span className="border-border bg-muted/50 text-muted-foreground rounded-md border px-1.5 py-0.5 text-[10px] font-medium">
              {subtopic}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            {isSolved && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircleIcon weight="fill" className="size-3.5" /> Solved
              </span>
            )}
            <button
              type="button"
              onClick={onOpenVisualizer}
              aria-label="Open dry-run visualizer"
              title="Open interactive dry-run visualizer"
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors"
            >
              <TreeStructureIcon className="size-3.5" />
              <span className="hidden sm:inline">Dry-run</span>
            </button>
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
              aria-pressed={isBookmarked}
              title={isBookmarked ? 'Bookmarked for revision' : 'Bookmark for revision'}
              className="text-muted-foreground hover:bg-muted rounded-md p-1 transition-colors hover:text-amber-500"
            >
              <StarIcon
                weight={isBookmarked ? 'fill' : 'regular'}
                className={cn('size-4', isBookmarked && 'text-amber-500')}
              />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {problem.sheets.map((sid) => (
            <span
              key={sid}
              className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono text-[10px]"
            >
              {concreteSheetLabel(sid)}
            </span>
          ))}
        </div>
        <h1 className="text-2xl font-bold tracking-tight break-words">{problem.title}</h1>
      </header>

      <div className="space-y-3">
        {problem.description.split('\n\n').map((para, i) => (
          <p key={i} className="text-foreground/90 leading-7 break-words">
            <RichText text={para} />
          </p>
        ))}
      </div>

      <div className="space-y-3">
        {problem.examples.map((ex, i) => (
          <div
            key={i}
            className="border-border bg-muted/40 min-w-0 overflow-x-auto rounded-xl border p-4 font-mono text-xs leading-6"
          >
            <div className="text-muted-foreground mb-1.5 font-sans text-[11px] font-semibold uppercase">
              Example {i + 1}
            </div>
            <div className="break-all whitespace-pre-wrap">
              <span className="text-muted-foreground">Input: </span>
              {ex.input}
            </div>
            <div className="break-all whitespace-pre-wrap">
              <span className="text-muted-foreground">Output: </span>
              {ex.output}
            </div>
            {ex.explanation && (
              <div className="text-muted-foreground mt-1 font-sans break-words whitespace-pre-wrap">
                {ex.explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-2 pb-4">
        <div className="text-muted-foreground text-[11px] font-semibold uppercase">Constraints</div>
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-xs leading-5 break-words">
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface NotesPaneProps {
  value: string;
  onChange: (value: string) => void;
}

export function NotesPane({ value, onChange }: NotesPaneProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 p-4">
      <div className="text-muted-foreground flex items-center justify-between text-xs">
        <span className="font-medium">Personal revision notes</span>
        <span className="font-mono text-[10px]">Auto-saved locally</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Jot down key intuition, edge cases, time/space complexity, or mistakes to remember…"
        className="border-border bg-muted/30 text-foreground placeholder:text-muted-foreground min-h-0 flex-1 resize-none rounded-xl border p-3 text-sm leading-6 focus:outline-none"
      />
    </div>
  );
}
