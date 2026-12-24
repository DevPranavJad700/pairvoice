'use client';

import type { RefObject } from 'react';
import {
  CheckIcon,
  LightningIcon,
  PlayIcon,
  TextAlignLeftIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import { CodeEditor, type Highlight, type Suggestion } from '@/components/pairvoice/code-editor';
import { ResizeHandle } from '@/components/pairvoice/resize-handle';
import { TestResults } from '@/components/pairvoice/test-results';
import { Button } from '@/components/ui/button';
import { canWrapExtraLanguage } from '@/lib/extra-drivers';
import { LANGUAGES, type LanguageConfig, type LanguageId } from '@/lib/languages';
import type { Problem } from '@/lib/problems';
import type { RunSummary } from '@/lib/runner';
import { cn } from '@/lib/shadcn/utils';
import type { StressSuite } from '@/lib/stress-tests';
import { BOUNDS } from '@/lib/workspace-layout';

interface EditorPaneProps {
  sectionRef: RefObject<HTMLElement | null>;
  order?: number;
  visibleOnMobile: boolean;
  problem: Problem;
  language: LanguageId;
  langConfig: LanguageConfig;
  currentCodeKey: string;
  code: string;
  usePyodide: boolean;
  editorFontSize: number;
  wordWrap: boolean;
  dark: boolean;
  suggestion: Suggestion | null;
  highlight: Highlight | null;
  lastRun: RunSummary | null;
  running: boolean;
  canRunStress: boolean;
  stressSuite: StressSuite | undefined;
  sampleArgsJson: string;
  testsCollapsed: boolean;
  testsPct: number;
  onLanguageChange: (next: LanguageId) => void;
  onTogglePyodide: () => void;
  onAdjustFontSize: (delta: number) => void;
  onToggleWordWrap: () => void;
  onReset: () => void;
  onRunStress: () => void;
  onRun: (customArgs?: unknown[]) => void;
  onCodeChange: (value: string) => void;
  onCursorLine: (line: number) => void;
  onAcceptSuggestion: () => void;
  onDismissSuggestion: () => void;
  onResizeTests: (deltaPx: number) => void;
  onResetTestsSize: () => void;
  onToggleTestsCollapsed: () => void;
}

export function EditorPane({
  sectionRef,
  order,
  visibleOnMobile,
  problem,
  language,
  langConfig,
  currentCodeKey,
  code,
  usePyodide,
  editorFontSize,
  wordWrap,
  dark,
  suggestion,
  highlight,
  lastRun,
  running,
  canRunStress,
  stressSuite,
  sampleArgsJson,
  testsCollapsed,
  testsPct,
  onLanguageChange,
  onTogglePyodide,
  onAdjustFontSize,
  onToggleWordWrap,
  onReset,
  onRunStress,
  onRun,
  onCodeChange,
  onCursorLine,
  onAcceptSuggestion,
  onDismissSuggestion,
  onResizeTests,
  onResetTestsSize,
  onToggleTestsCollapsed,
}: EditorPaneProps) {
  const hasAutoTests =
    langConfig.executionMode === 'browser' ||
    langConfig.id === 'python' ||
    langConfig.id === 'cpp' ||
    canWrapExtraLanguage(langConfig.id, problem);

  return (
    <section
      ref={sectionRef}
      style={order !== undefined ? { order } : undefined}
      className={cn(
        'min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex',
        visibleOnMobile ? 'flex' : 'hidden'
      )}
    >
      {/* Editor Toolbar */}
      <div className="border-border flex shrink-0 flex-wrap items-center gap-1.5 border-b px-3 py-2 sm:gap-2">
        <select
          aria-label="Select coding language"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as LanguageId)}
          className="bg-background border-border rounded-md border px-2.5 py-1 text-xs font-medium"
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
        <span
          className={cn(
            'hidden rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline',
            langConfig.executionMode === 'browser' || (language === 'python' && usePyodide)
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : hasAutoTests
                ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
          )}
        >
          {langConfig.executionMode === 'browser' || (language === 'python' && usePyodide)
            ? 'In-browser'
            : hasAutoTests
              ? 'Auto-graded'
              : 'Raw sandbox'}
        </span>
        {language === 'python' && (
          <button
            type="button"
            onClick={onTogglePyodide}
            aria-pressed={usePyodide}
            title="Run Python directly in-browser via Pyodide WebAssembly (zero server needed)"
            className={cn(
              'border-border rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
              usePyodide
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {usePyodide ? 'Pyodide (browser)' : 'Use Pyodide'}
          </button>
        )}
        <span className="text-muted-foreground hidden font-mono text-xs 2xl:inline">
          {langConfig.fileName}
        </span>

        <div className="ml-auto flex items-center gap-1">
          <div className="border-border bg-muted/30 hidden items-center rounded-md border text-[11px] sm:inline-flex">
            <button
              type="button"
              onClick={() => onAdjustFontSize(-1)}
              disabled={editorFontSize <= BOUNDS.editorFontSize.min}
              aria-label="Decrease font size"
              title="Decrease font size"
              className="hover:bg-muted px-1.5 py-0.5 font-mono disabled:opacity-40"
            >
              A-
            </button>
            <span className="text-muted-foreground px-1 font-mono text-[10px]">
              {editorFontSize}
            </span>
            <button
              type="button"
              onClick={() => onAdjustFontSize(1)}
              disabled={editorFontSize >= BOUNDS.editorFontSize.max}
              aria-label="Increase font size"
              title="Increase font size"
              className="hover:bg-muted px-1.5 py-0.5 font-mono disabled:opacity-40"
            >
              A+
            </button>
          </div>
          <Button
            size="icon-xs"
            variant={wordWrap ? 'default' : 'ghost'}
            onClick={onToggleWordWrap}
            title="Toggle word wrap"
            aria-label="Toggle word wrap"
            aria-pressed={wordWrap}
            className="hidden sm:inline-flex"
          >
            <TextAlignLeftIcon />
          </Button>
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset
          </Button>
          {canRunStress && stressSuite && (
            <Button
              size="sm"
              variant="outline"
              onClick={onRunStress}
              disabled={running}
              title={`Run hidden large-constraint stress tests (target ${stressSuite.targetComplexity})`}
            >
              <LightningIcon weight="fill" className="text-amber-500" />
              <span className="hidden sm:inline">Stress</span>
            </Button>
          )}
          <Button size="sm" onClick={() => onRun()} disabled={running}>
            <PlayIcon weight="fill" /> {hasAutoTests ? 'Run tests' : 'Run code'}
          </Button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
        {suggestion && (
          <div className="border-border bg-background/95 absolute top-2 right-4 z-10 flex items-center gap-1 rounded-md border px-2 py-1 text-xs shadow-sm backdrop-blur">
            <span className="text-muted-foreground mr-1 hidden sm:inline">Line hint</span>
            <Button size="xs" onClick={onAcceptSuggestion}>
              <CheckIcon weight="bold" /> Accept
            </Button>
            <Button size="xs" variant="ghost" onClick={onDismissSuggestion}>
              <XIcon weight="bold" /> Dismiss
            </Button>
          </div>
        )}
        <CodeEditor
          key={currentCodeKey}
          value={code}
          language={langConfig.monacoLanguage}
          onChange={onCodeChange}
          onCursorLine={onCursorLine}
          suggestion={suggestion}
          highlight={highlight}
          onAcceptSuggestion={onAcceptSuggestion}
          onDismissSuggestion={onDismissSuggestion}
          dark={dark}
          fontSize={editorFontSize}
          wordWrap={wordWrap}
        />
      </div>

      {/* Divider: Editor <-> Tests */}
      {testsCollapsed ? (
        <div className="border-border h-px shrink-0 border-t" />
      ) : (
        <ResizeHandle
          direction="horizontal"
          label="Resize test results panel"
          onDragDelta={onResizeTests}
          onReset={onResetTestsSize}
        />
      )}

      {/* Foldable Test Results */}
      <div
        style={testsCollapsed ? undefined : { height: `${testsPct}%` }}
        className={cn('min-w-0 shrink-0 overflow-hidden', testsCollapsed ? 'h-9' : 'min-h-[120px]')}
      >
        <TestResults
          run={lastRun}
          running={running}
          canRunCustom={hasAutoTests}
          sampleArgsJson={sampleArgsJson}
          onRunCustom={(args) => onRun(args)}
          collapsed={testsCollapsed}
          onToggleCollapse={onToggleTestsCollapsed}
        />
      </div>
    </section>
  );
}
