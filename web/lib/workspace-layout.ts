export type WorkspaceLayoutId = 'classic' | 'left-tabs' | 'code-left' | 'floating';

export interface FloatingRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkspaceLayoutState {
  layout: WorkspaceLayoutId;
  /** Left/problem column width in % of container (classic/code-left/left-tabs/floating). */
  problemPct: number;
  /** Docked voice mentor width in % of container (classic/code-left). */
  mentorPct: number;
  /** Test panel height in % of code column. */
  testsPct: number;
  /** Whether test results panel is folded to its compact header bar. */
  testsCollapsed: boolean;
  /** Whether the problem panel is hidden on desktop for full editor focus. */
  problemCollapsed: boolean;
  /** Whether voice mentor is open on desktop. */
  mentorOpen: boolean;
  /** Monaco editor font size in px. */
  editorFontSize: number;
  /** Whether Monaco wraps long lines. */
  wordWrap: boolean;
  /** Floating mentor position/size in px relative to workspace container. */
  floating: FloatingRect;
}

export interface LayoutPresetMeta {
  id: WorkspaceLayoutId;
  label: string;
  description: string;
}

export const LAYOUT_PRESETS: LayoutPresetMeta[] = [
  {
    id: 'classic',
    label: '3 Columns',
    description: 'Problem · Code · Voice Mentor',
  },
  {
    id: 'left-tabs',
    label: 'Tabbed Mentor',
    description: 'Problem / Mentor tabs · Wide Code',
  },
  {
    id: 'code-left',
    label: 'Code Left',
    description: 'Code · Problem · Voice Mentor',
  },
  {
    id: 'floating',
    label: 'Floating Mentor',
    description: 'Draggable & resizable Mentor card',
  },
];

export const DEFAULT_LAYOUT: WorkspaceLayoutState = {
  layout: 'classic',
  problemPct: 28,
  mentorPct: 24,
  testsPct: 30,
  testsCollapsed: false,
  problemCollapsed: false,
  mentorOpen: true,
  editorFontSize: 15,
  wordWrap: false,
  floating: { x: 24, y: 24, width: 340, height: 500 },
};

export const BOUNDS = {
  problemPct: { min: 18, max: 48 },
  mentorPct: { min: 18, max: 42 },
  minCodePct: 28,
  testsPct: { min: 14, max: 65 },
  editorFontSize: { min: 12, max: 22 },
  floatingWidth: { min: 260, max: 600 },
  floatingHeight: { min: 320, max: 780 },
};

const VALID_LAYOUTS = new Set<string>(LAYOUT_PRESETS.map((p) => p.id));

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function clampProblemAndMentor(
  problemPct: number,
  mentorPct: number,
  mentorDocked: boolean
): { problemPct: number; mentorPct: number } {
  let p = clampNumber(problemPct, BOUNDS.problemPct.min, BOUNDS.problemPct.max);
  let m = clampNumber(mentorPct, BOUNDS.mentorPct.min, BOUNDS.mentorPct.max);
  if (mentorDocked && p + m > 100 - BOUNDS.minCodePct) {
    const excess = p + m - (100 - BOUNDS.minCodePct);
    m = Math.max(BOUNDS.mentorPct.min, m - excess);
    if (p + m > 100 - BOUNDS.minCodePct) {
      p = Math.max(BOUNDS.problemPct.min, 100 - BOUNDS.minCodePct - m);
    }
  }
  return {
    problemPct: Math.round(p * 10) / 10,
    mentorPct: Math.round(m * 10) / 10,
  };
}

export function clampFloatingRect(
  rect: FloatingRect,
  viewportWidth: number,
  viewportHeight: number
): FloatingRect {
  const maxW = Math.max(
    BOUNDS.floatingWidth.min,
    Math.min(BOUNDS.floatingWidth.max, viewportWidth - 24)
  );
  const maxH = Math.max(
    BOUNDS.floatingHeight.min,
    Math.min(BOUNDS.floatingHeight.max, viewportHeight - 24)
  );
  const width = Math.round(clampNumber(rect.width, BOUNDS.floatingWidth.min, maxW));
  const height = Math.round(clampNumber(rect.height, BOUNDS.floatingHeight.min, maxH));
  const maxX = Math.max(8, viewportWidth - width - 8);
  const maxY = Math.max(8, viewportHeight - height - 8);
  return {
    x: Math.round(clampNumber(rect.x, 8, maxX)),
    y: Math.round(clampNumber(rect.y, 8, maxY)),
    width,
    height,
  };
}

export function sanitizeLayoutState(raw: unknown): WorkspaceLayoutState {
  if (!raw || typeof raw !== 'object') return DEFAULT_LAYOUT;
  const obj = raw as Partial<WorkspaceLayoutState>;
  const layout: WorkspaceLayoutId =
    typeof obj.layout === 'string' && VALID_LAYOUTS.has(obj.layout)
      ? (obj.layout as WorkspaceLayoutId)
      : DEFAULT_LAYOUT.layout;
  const rawProblem =
    typeof obj.problemPct === 'number' ? obj.problemPct : DEFAULT_LAYOUT.problemPct;
  const rawMentor = typeof obj.mentorPct === 'number' ? obj.mentorPct : DEFAULT_LAYOUT.mentorPct;
  const { problemPct, mentorPct } = clampProblemAndMentor(
    rawProblem,
    rawMentor,
    layout === 'classic' || layout === 'code-left'
  );
  const testsPct =
    typeof obj.testsPct === 'number'
      ? Math.round(clampNumber(obj.testsPct, BOUNDS.testsPct.min, BOUNDS.testsPct.max) * 10) / 10
      : DEFAULT_LAYOUT.testsPct;
  const testsCollapsed =
    typeof obj.testsCollapsed === 'boolean' ? obj.testsCollapsed : DEFAULT_LAYOUT.testsCollapsed;
  const problemCollapsed =
    typeof obj.problemCollapsed === 'boolean'
      ? obj.problemCollapsed
      : DEFAULT_LAYOUT.problemCollapsed;
  const mentorOpen =
    typeof obj.mentorOpen === 'boolean' ? obj.mentorOpen : DEFAULT_LAYOUT.mentorOpen;
  const editorFontSize =
    typeof obj.editorFontSize === 'number'
      ? Math.round(
          clampNumber(obj.editorFontSize, BOUNDS.editorFontSize.min, BOUNDS.editorFontSize.max)
        )
      : DEFAULT_LAYOUT.editorFontSize;
  const wordWrap = typeof obj.wordWrap === 'boolean' ? obj.wordWrap : DEFAULT_LAYOUT.wordWrap;
  const rawFloat = obj.floating;
  const floating: FloatingRect =
    rawFloat && typeof rawFloat === 'object'
      ? {
          x:
            typeof rawFloat.x === 'number' && Number.isFinite(rawFloat.x)
              ? rawFloat.x
              : DEFAULT_LAYOUT.floating.x,
          y:
            typeof rawFloat.y === 'number' && Number.isFinite(rawFloat.y)
              ? rawFloat.y
              : DEFAULT_LAYOUT.floating.y,
          width:
            typeof rawFloat.width === 'number'
              ? clampNumber(rawFloat.width, BOUNDS.floatingWidth.min, BOUNDS.floatingWidth.max)
              : DEFAULT_LAYOUT.floating.width,
          height:
            typeof rawFloat.height === 'number'
              ? clampNumber(rawFloat.height, BOUNDS.floatingHeight.min, BOUNDS.floatingHeight.max)
              : DEFAULT_LAYOUT.floating.height,
        }
      : DEFAULT_LAYOUT.floating;

  return {
    layout,
    problemPct,
    mentorPct,
    testsPct,
    testsCollapsed,
    problemCollapsed,
    mentorOpen,
    editorFontSize,
    wordWrap,
    floating,
  };
}
