'use client';

import { useEffect, useRef } from 'react';
import { Editor, type OnMount } from '@monaco-editor/react';
import {
  type Highlight,
  type Suggestion,
  applySuggestion,
  ghostSuffix,
  placeSuggestion,
} from '@/lib/editor-utils';

export { type Highlight, type Suggestion, applySuggestion, ghostSuffix, placeSuggestion };

type MonacoEditor = Parameters<OnMount>[0];
type Monaco = Parameters<OnMount>[1];

interface CodeEditorProps {
  value: string;
  language: string;
  onChange: (value: string) => void;
  onCursorLine: (line: number) => void;
  suggestion: Suggestion | null;
  highlight: Highlight | null;
  onAcceptSuggestion: () => void;
  onDismissSuggestion: () => void;
  dark: boolean;
  fontSize?: number;
  wordWrap?: boolean;
}

export function CodeEditor({
  value,
  language,
  onChange,
  onCursorLine,
  suggestion,
  highlight,
  onAcceptSuggestion,
  onDismissSuggestion,
  dark,
  fontSize = 15,
  wordWrap = false,
}: CodeEditorProps) {
  const editorRef = useRef<MonacoEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const zoneRef = useRef<string | null>(null);
  const hasSuggestionKey = useRef<{ set: (v: boolean) => void } | null>(null);
  const callbacks = useRef({ onAcceptSuggestion, onDismissSuggestion });
  callbacks.current = { onAcceptSuggestion, onDismissSuggestion };

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    hasSuggestionKey.current = editor.createContextKey<boolean>('pairvoiceHasSuggestion', false);
    editor.addCommand(
      monaco.KeyCode.Tab,
      () => callbacks.current.onAcceptSuggestion(),
      'pairvoiceHasSuggestion'
    );
    editor.addCommand(
      monaco.KeyCode.Escape,
      () => callbacks.current.onDismissSuggestion(),
      'pairvoiceHasSuggestion'
    );
    editor.onDidChangeCursorPosition((e) => onCursorLine(e.position.lineNumber));
    editor.focus();
  };

  // Render the ghost line and the highlighted line.
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const decorations: Parameters<MonacoEditor['deltaDecorations']>[1] = [];

    editor.changeViewZones((acc) => {
      if (zoneRef.current) acc.removeZone(zoneRef.current);
      zoneRef.current = null;
    });

    if (suggestion) {
      const { lineNumber, replaceBlank, text } = placeSuggestion(value, suggestion);
      if (replaceBlank) {
        const model = editor.getModel();
        const existingLine = model?.getLineContent(lineNumber) ?? '';
        const endCol = model?.getLineMaxColumn(lineNumber) ?? 1;
        const tabSize =
          language === 'python' ||
          language === 'java' ||
          language === 'csharp' ||
          language === 'rust' ||
          language === 'cpp' ||
          language === 'c'
            ? 4
            : 2;
        const ghost = ghostSuffix(existingLine, text, tabSize);
        decorations.push({
          range: new monaco.Range(lineNumber, 1, lineNumber, endCol),
          options: { isWholeLine: true, className: 'pairvoice-ghost-line' },
        });
        decorations.push({
          range: new monaco.Range(lineNumber, endCol, lineNumber, endCol),
          options: {
            after: { content: ghost + '   ⇥ Tab', inlineClassName: 'pairvoice-ghost-text' },
            showIfCollapsed: true,
          },
        });
      } else {
        const node = document.createElement('div');
        node.className = 'pairvoice-ghost-zone';
        node.style.lineHeight = `${editor.getOption(monaco.editor.EditorOption.lineHeight)}px`;
        node.textContent = text;
        const hint = document.createElement('span');
        hint.className = 'pairvoice-ghost-hint';
        hint.textContent = '   ⇥ Tab to insert · Esc to dismiss';
        node.appendChild(hint);
        editor.changeViewZones((acc) => {
          zoneRef.current = acc.addZone({
            afterLineNumber: lineNumber,
            heightInLines: 1,
            domNode: node,
          });
        });
      }
      editor.revealLineInCenterIfOutsideViewport(lineNumber);
    }

    if (highlight) {
      const line = Math.min(Math.max(highlight.line, 1), editor.getModel()?.getLineCount() ?? 1);
      decorations.push({
        range: new monaco.Range(line, 1, line, editor.getModel()?.getLineMaxColumn(line) ?? 1),
        options: {
          isWholeLine: true,
          className: 'pairvoice-highlight-line',
          glyphMarginClassName: 'pairvoice-highlight-glyph',
          hoverMessage: highlight.note
            ? { value: `◆ ${highlight.note}`, isTrusted: false }
            : undefined,
          after: highlight.note
            ? { content: `   ◆ ${highlight.note}`, inlineClassName: 'pairvoice-highlight-note' }
            : undefined,
        },
      });
      editor.revealLineInCenterIfOutsideViewport(line);
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, decorations);
    hasSuggestionKey.current?.set(Boolean(suggestion));

    return () => {
      editor.changeViewZones((acc) => {
        if (zoneRef.current) acc.removeZone(zoneRef.current);
        zoneRef.current = null;
      });
    };
  }, [suggestion, highlight, value, language]);

  const tabSize = language === 'javascript' || language === 'typescript' ? 2 : 4;

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      theme={dark ? 'vs-dark' : 'light'}
      onChange={(v) => onChange(v ?? '')}
      onMount={handleMount}
      options={{
        fontSize,
        wordWrap: wordWrap ? 'on' : 'off',
        fontFamily: 'var(--font-commit-mono), ui-monospace, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        glyphMargin: true,
        tabSize,
        padding: { top: 16 },
        renderLineHighlight: 'line',
        automaticLayout: true,
      }}
    />
  );
}
