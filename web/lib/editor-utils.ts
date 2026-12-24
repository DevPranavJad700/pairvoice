export interface Suggestion {
  /** Line the code goes on: fills it if blank, otherwise inserts a new line below it. */
  line: number;
  code: string;
}

export interface Highlight {
  line: number;
  note: string;
}

/** Works out where a suggested line goes and how it should be indented. */
export function placeSuggestion(source: string, suggestion: Suggestion) {
  const lines = source.split('\n');
  const idx = Math.min(Math.max(Math.trunc(suggestion.line) || 1, 1), lines.length) - 1;
  const target = lines[idx] ?? '';
  const replaceBlank = target.trim() === '';

  // Indent relative to the closest non-empty line at or above the insertion point.
  let ref = replaceBlank ? idx - 1 : idx;
  while (ref >= 0 && lines[ref].trim() === '') ref--;
  const refLine = ref >= 0 ? lines[ref] : '';
  let indent = refLine.match(/^\s*/)?.[0] ?? '';
  if (refLine.trimEnd().endsWith('{')) indent += '  ';

  const code = suggestion.code.replace(/\s+$/, '');
  const alreadyIndented = /^\s/.test(code);
  let text = alreadyIndented ? code : indent + code;
  if (!alreadyIndented && code.startsWith('}')) text = indent.slice(2) + code;

  return { lineNumber: idx + 1, replaceBlank, text };
}

export function applySuggestion(source: string, suggestion: Suggestion) {
  const lines = source.split('\n');
  const { lineNumber, replaceBlank, text } = placeSuggestion(source, suggestion);
  if (replaceBlank) lines[lineNumber - 1] = text;
  else lines.splice(lineNumber, 0, text);
  return { code: lines.join('\n'), cursorLine: replaceBlank ? lineNumber : lineNumber + 1 };
}

function visualWidth(whitespace: string, tabSize = 2): number {
  let width = 0;
  for (const ch of whitespace) {
    width += ch === '\t' ? tabSize - (width % tabSize) : 1;
  }
  return width;
}

/**
 * Computes the ghost text to render after the existing whitespace on a blank line.
 * Accounts for tab vs. space indentation differences so characters aren't mis-sliced.
 */
export function ghostSuffix(existingLine: string, targetText: string, tabSize = 2): string {
  if (targetText.startsWith(existingLine)) {
    return targetText.slice(existingLine.length);
  }
  const existingWidth = visualWidth(existingLine, tabSize);
  let i = 0;
  let skippedWidth = 0;
  while (i < targetText.length && (targetText[i] === ' ' || targetText[i] === '\t')) {
    const step = targetText[i] === '\t' ? tabSize - (skippedWidth % tabSize) : 1;
    if (skippedWidth + step > existingWidth) break;
    skippedWidth += step;
    i++;
  }
  return targetText.slice(i);
}
