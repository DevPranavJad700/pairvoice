'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAgent, useSessionContext, useSessionMessages } from '@livekit/components-react';
import {
  ArrowLeftIcon,
  BriefcaseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ClockCounterClockwiseIcon,
  DotsSixVerticalIcon,
  KeyboardIcon,
  LightbulbIcon,
  MagnifyingGlassIcon,
  MicrophoneIcon,
  NotePencilIcon,
  SidebarSimpleIcon,
  TreeStructureIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import { ThemeToggle } from '@/components/app/theme-toggle';
import {
  type Highlight,
  type Suggestion,
  applySuggestion,
} from '@/components/pairvoice/code-editor';
import { CommandPalette } from '@/components/pairvoice/command-palette';
import { EditorPane } from '@/components/pairvoice/editor-pane';
import { HintsPanel } from '@/components/pairvoice/hints-panel';
import {
  type ActiveInterviewState,
  InterviewBar,
  InterviewScorecardModal,
  InterviewSetupModal,
} from '@/components/pairvoice/interview-panel';
import { LayoutPicker } from '@/components/pairvoice/layout-picker';
import { MentorPanel } from '@/components/pairvoice/mentor-panel';
import { PracticeTimer } from '@/components/pairvoice/practice-timer';
import { NotesPane, ProblemPane } from '@/components/pairvoice/problem-pane';
import { ResizeHandle } from '@/components/pairvoice/resize-handle';
import { ShortcutsModal } from '@/components/pairvoice/shortcuts-modal';
import { SubmissionsPanel } from '@/components/pairvoice/submissions-panel';
import { type TextMentorMessage, TextMentorPanel } from '@/components/pairvoice/text-mentor-panel';
import { VisualizerPanel } from '@/components/pairvoice/visualizer-panel';
import { useVoiceConfig } from '@/components/pairvoice/voice-provider';
import { Button } from '@/components/ui/button';
import { compactRun, sendPairVoiceEvent, usePairVoiceBridge } from '@/hooks/usePairVoiceBridge';
import {
  type InterviewPersona,
  type InterviewPhaseId,
  type InterviewScorecard,
  computeInterviewScorecard,
  formatScorecardMarkdown,
} from '@/lib/interview';
import { DEFAULT_LANGUAGE, type LanguageId, getLanguage } from '@/lib/languages';
import { DEFAULT_MENTOR_MODE, type MentorMode, getMentorMode } from '@/lib/mentor-mode';
import { CATALOG_INDEX, type Problem, getStarterCode } from '@/lib/problems';
import { type RunSummary, runTests } from '@/lib/runner';
import {
  type SummaryMessage,
  appendSessionSummary,
  buildSessionSignature,
  buildSessionSummaryMarkdown,
} from '@/lib/session-summary';
import { cn } from '@/lib/shadcn/utils';
import { parseSheetId, resolveForSheet, sheetQuery } from '@/lib/sheets';
import {
  STORAGE_CODE_V2_KEY,
  STORAGE_LANG_KEY,
  STORAGE_LAST_PROBLEM_KEY,
  STORAGE_LAYOUT_KEY,
  appendSubmission,
  bumpActivityToday,
  codeKey,
  loadAllCodes,
  loadAutoSaveNotes,
  loadJson,
  loadMentorMode,
  loadNotes,
  loadPreferredLanguage,
  loadSubmissions,
  loadUsePyodide,
  saveAutoSaveNotes,
  saveInterviewScorecard,
  saveJson,
  saveMentorMode,
  saveProblemNote,
  saveUsePyodide,
  useBookmarks,
  useProgressStats,
} from '@/lib/storage';
import { getStressSuite } from '@/lib/stress-tests';
import type { SubmissionRecord } from '@/lib/submissions';
import { defaultPatternForProblem } from '@/lib/visualizer';
import {
  BOUNDS,
  DEFAULT_LAYOUT,
  type WorkspaceLayoutId,
  type WorkspaceLayoutState,
  clampFloatingRect,
  clampNumber,
  clampProblemAndMentor,
  sanitizeLayoutState,
} from '@/lib/workspace-layout';

type MobileTab = 'problem' | 'code' | 'mentor';
type LeftPaneTab = 'problem' | 'hints' | 'history' | 'notes' | 'mentor';

interface SolveWorkspaceProps {
  problem: Problem;
}

export function SolveWorkspace({ problem }: SolveWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSheet = useMemo(() => {
    const raw = searchParams.get('sheet');
    if (raw) return parseSheetId(raw);
    if (problem.sheets.includes('neetcode-150')) return 'neetcode-150';
    if (problem.sheets.includes('striver-a2z')) return 'striver-a2z';
    return 'love-babbar-450';
  }, [problem.sheets, searchParams]);
  const solveSuffix = sheetQuery(activeSheet);
  const sheetProblems = useMemo(() => resolveForSheet(CATALOG_INDEX, activeSheet), [activeSheet]);
  const activeEntry = useMemo(
    () => sheetProblems.find((p) => p.id === problem.id) ?? problem,
    [problem, sheetProblems]
  );
  const session = useSessionContext();
  const { messages: sessionMessages } = useSessionMessages(session);
  const agent = useAgent();
  const { resolvedTheme } = useTheme();
  const { requireAccessCode, accessCode, setAccessCode } = useVoiceConfig();
  const { solved, stats, recordRun, recordHint } = useProgressStats();
  const { bookmarks, toggleBookmark } = useBookmarks();

  const [language, setLanguage] = useState<LanguageId>(DEFAULT_LANGUAGE);
  const [mentorMode, setMentorMode] = useState<MentorMode>(DEFAULT_MENTOR_MODE);
  const [autoSaveNotes, setAutoSaveNotes] = useState(true);
  const [usePyodide, setUsePyodide] = useState(false);
  const [mentorChannel, setMentorChannel] = useState<'voice' | 'text'>('voice');
  const [textMessages, setTextMessages] = useState<TextMentorMessage[]>([]);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [noteText, setNoteText] = useState('');
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [runs, setRuns] = useState<Record<string, RunSummary>>({});
  const [running, setRunning] = useState(false);
  const [cursorLine, setCursorLine] = useState(2);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('code');
  const [leftTab, setLeftTab] = useState<LeftPaneTab>('problem');
  const [layoutState, setLayoutState] = useState<WorkspaceLayoutState>(DEFAULT_LAYOUT);
  const [isDesktop, setIsDesktop] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [interviewSetupOpen, setInterviewSetupOpen] = useState(false);
  const [activeInterview, setActiveInterview] = useState<ActiveInterviewState | null>(null);
  const [scorecard, setScorecard] = useState<InterviewScorecard | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const codeColRef = useRef<HTMLElement>(null);
  const floatDragRef = useRef<{
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    startRect: WorkspaceLayoutState['floating'];
  } | null>(null);

  const sessionArchiveRef = useRef<{
    problemId: string;
    problemTitle: string;
    language: LanguageId;
    mentorMode: MentorMode;
    lastRunText?: string;
    messages: SummaryMessage[];
    startIndex: number;
    savedSig: string;
    wasConnected: boolean;
  }>({
    problemId: problem.id,
    problemTitle: problem.title,
    language: DEFAULT_LANGUAGE,
    mentorMode: DEFAULT_MENTOR_MODE,
    messages: [],
    startIndex: 0,
    savedSig: '',
    wasConnected: false,
  });

  useEffect(() => {
    setCodes(loadAllCodes());
    setLanguage(loadPreferredLanguage());
    setMentorMode(loadMentorMode());
    setAutoSaveNotes(loadAutoSaveNotes());
    setUsePyodide(loadUsePyodide());
    const stored = loadJson<unknown>(STORAGE_LAYOUT_KEY, null);
    if (stored) {
      setLayoutState(sanitizeLayoutState(stored));
    }
  }, []);

  useEffect(() => {
    setNoteText(loadNotes()[problem.id] ?? '');
    setSubmissions(loadSubmissions()[problem.id] ?? []);
    setTextMessages([]);
    setActiveInterview(null);
  }, [problem.id]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const updateLayout = useCallback(
    (updater: (prev: WorkspaceLayoutState) => WorkspaceLayoutState) => {
      setLayoutState((prev) => {
        const next = updater(prev);
        saveJson(STORAGE_LAYOUT_KEY, next);
        return next;
      });
    },
    []
  );

  // Clamp floating panel whenever the workspace container resizes.
  useEffect(() => {
    if (layoutState.layout !== 'floating' || !workspaceRef.current) return;
    const el = workspaceRef.current;
    const clampToContainer = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      setLayoutState((prev) => {
        const clamped = clampFloatingRect(prev.floating, rect.width, rect.height);
        if (
          clamped.x === prev.floating.x &&
          clamped.y === prev.floating.y &&
          clamped.width === prev.floating.width &&
          clamped.height === prev.floating.height
        ) {
          return prev;
        }
        return { ...prev, floating: clamped };
      });
    };
    clampToContainer();
    window.addEventListener('resize', clampToContainer);
    return () => window.removeEventListener('resize', clampToContainer);
  }, [layoutState.layout, layoutState.mentorOpen]);

  useEffect(() => {
    saveJson(STORAGE_LAST_PROBLEM_KEY, problem.id);
    setCursorLine(1);
    setSuggestion(null);
    setHighlight(null);
  }, [problem.id]);

  useEffect(() => {
    if (session.isConnected) {
      if (layoutState.layout === 'left-tabs') {
        setLeftTab('mentor');
      }
      updateLayout((prev) => (prev.mentorOpen ? prev : { ...prev, mentorOpen: true }));
    }
  }, [layoutState.layout, session.isConnected, updateLayout]);

  const problemIdx = sheetProblems.findIndex((p) => p.id === problem.id);
  const prevProblem = problemIdx > 0 ? sheetProblems[problemIdx - 1] : null;
  const nextProblem =
    problemIdx >= 0 && problemIdx < sheetProblems.length - 1 ? sheetProblems[problemIdx + 1] : null;

  const langConfig = getLanguage(language);
  const stressSuite = useMemo(() => getStressSuite(problem.id), [problem.id]);
  const canRunStress = Boolean(
    stressSuite && (langConfig.executionMode === 'browser' || (language === 'python' && usePyodide))
  );
  const currentCodeKey = codeKey(problem.id, language);
  const starterForLang = getStarterCode(problem, language);
  const code = codes[currentCodeKey] ?? starterForLang;
  const lastRun = runs[currentCodeKey] ?? null;

  const sampleArgsJson = useMemo(
    () => JSON.stringify(problem.tests[0]?.args ?? []),
    [problem.tests]
  );

  const latest = useRef({ problem, code, language, accessCode });
  latest.current = { problem, code, language, accessCode };
  const runSeqRef = useRef(0);

  const setCode = useCallback(
    (value: string) => {
      const k = codeKey(problem.id, language);
      setCodes((prev) => {
        const next = { ...prev, [k]: value };
        saveJson(STORAGE_CODE_V2_KEY, next);
        return next;
      });
    },
    [problem.id, language]
  );

  const handleNoteChange = useCallback(
    (value: string) => {
      setNoteText(value);
      saveProblemNote(problem.id, value);
    },
    [problem.id]
  );

  const appendToNotes = useCallback(
    (snippet: string, targetProblemId = problem.id) => {
      const existing = loadNotes()[targetProblemId] ?? '';
      const next = appendSessionSummary(existing, snippet);
      if (next === existing) return false;
      saveProblemNote(targetProblemId, next);
      if (targetProblemId === latest.current.problem.id) {
        setNoteText(next);
      }
      return true;
    },
    [problem.id]
  );

  const handleMentorModeChange = useCallback(
    (nextMode: MentorMode) => {
      setMentorMode(nextMode);
      saveMentorMode(nextMode);
      sendPairVoiceEvent(session.room, { type: 'mentor_mode_changed', mentorMode: nextMode });
    },
    [session.room]
  );

  const handleAutoSaveNotesChange = useCallback((enabled: boolean) => {
    setAutoSaveNotes(enabled);
    saveAutoSaveNotes(enabled);
  }, []);

  const persistSessionSummary = useCallback(
    (manual = false) => {
      const arc = sessionArchiveRef.current;
      const sig = buildSessionSignature(arc.messages);
      if (!sig) {
        if (manual) toast.info('No conversation messages to save yet.');
        return;
      }
      if (!manual && sig === arc.savedSig) return;
      const block = buildSessionSummaryMarkdown({
        problemTitle: arc.problemTitle,
        languageLabel: getLanguage(arc.language).label,
        mentorModeLabel: getMentorMode(arc.mentorMode).label,
        testSummary: arc.lastRunText,
        messages: arc.messages,
      });
      if (!block) return;
      const changed = appendToNotes(block, arc.problemId);
      arc.savedSig = sig;
      if (changed) {
        toast.success(`Saved voice session summary to Notes (${arc.problemTitle}).`, {
          action:
            arc.problemId === latest.current.problem.id
              ? {
                  label: 'View Notes',
                  onClick: () => {
                    setLeftTab('notes');
                    setMobileTab('problem');
                  },
                }
              : undefined,
        });
      } else if (manual) {
        toast.info('This session summary is already in Notes.');
      }
    },
    [appendToNotes]
  );

  // Track transcript segments per problem and auto-save on problem switch or disconnect.
  useEffect(() => {
    const arc = sessionArchiveRef.current;
    if (sessionMessages.length < arc.startIndex) {
      arc.startIndex = 0;
    }
    const summaryMsgs: SummaryMessage[] = sessionMessages
      .slice(arc.startIndex)
      .map((m) => ({
        role: m.from?.isLocal ? ('user' as const) : ('assistant' as const),
        text: m.message,
      }))
      .filter((m) => m.text.trim().length > 0);

    if (arc.problemId !== problem.id) {
      if (autoSaveNotes && arc.messages.length > 0) {
        persistSessionSummary(false);
      }
      arc.problemId = problem.id;
      arc.problemTitle = problem.title;
      arc.startIndex = sessionMessages.length;
      arc.messages = [];
      arc.savedSig = '';
    } else if (session.isConnected || summaryMsgs.length > 0) {
      arc.messages = summaryMsgs;
    }

    arc.language = language;
    arc.mentorMode = mentorMode;
    arc.lastRunText = lastRun
      ? lastRun.fatalError
        ? 'Error'
        : lastRun.total > 0
          ? `${lastRun.passed}/${lastRun.total} passed`
          : 'Completed'
      : undefined;

    if (arc.wasConnected && !session.isConnected) {
      if (autoSaveNotes && arc.messages.length > 0) {
        persistSessionSummary(false);
      }
      arc.startIndex = sessionMessages.length;
    }
    arc.wasConnected = session.isConnected;
  }, [
    autoSaveNotes,
    language,
    lastRun,
    mentorMode,
    persistSessionSummary,
    problem.id,
    problem.title,
    session.isConnected,
    sessionMessages,
  ]);

  const handleRun = useCallback(
    async (customArgs?: unknown[]) => {
      const { problem: p, code: c, language: lang, accessCode: ac } = latest.current;
      const k = codeKey(p.id, lang);
      const seq = ++runSeqRef.current;
      setRunning(true);
      updateLayout((prev) => (prev.testsCollapsed ? { ...prev, testsCollapsed: false } : prev));
      const run = await runTests(p, c, {
        language: lang,
        customArgs,
        accessCode: ac,
        usePyodide,
      });
      if (seq !== runSeqRef.current) return run;
      setRuns((prev) => ({ ...prev, [k]: run }));
      setRunning(false);
      if (customArgs) {
        setActiveInterview((prev) =>
          prev ? { ...prev, customTestsRun: prev.customTestsRun + 1 } : prev
        );
      } else {
        recordRun(p.id, run);
        bumpActivityToday(!run.fatalError && run.total > 0 && run.passed === run.total ? 2 : 1);
        if (run.total > 0 || run.fatalError) {
          const updated = appendSubmission({
            problemId: p.id,
            language: lang,
            code: c,
            passed: run.passed,
            total: run.total,
            fatalError: run.fatalError,
            durationMs: run.durationMs,
            kind: 'regular',
            createdAt: run.ranAt,
          });
          if (latest.current.problem.id === p.id) {
            setSubmissions(updated);
          }
        }
        if (latest.current.problem.id === p.id && latest.current.language === lang) {
          sendPairVoiceEvent(session.room, {
            type: 'tests_run',
            problemId: p.id,
            language: lang,
            run: compactRun(run),
          });
        }
      }
      return run;
    },
    [recordRun, session.room, updateLayout, usePyodide]
  );

  const handleRunStress = useCallback(async () => {
    const suite = getStressSuite(latest.current.problem.id);
    if (!suite) return;
    const { problem: p, code: c, language: lang, accessCode: ac } = latest.current;
    const k = codeKey(p.id, lang);
    const seq = ++runSeqRef.current;
    setRunning(true);
    updateLayout((prev) => (prev.testsCollapsed ? { ...prev, testsCollapsed: false } : prev));
    const run = await runTests(p, c, {
      language: lang,
      stressCases: suite.buildCases(),
      timeoutMs: suite.timeoutMs,
      accessCode: ac,
      usePyodide,
    });
    if (seq !== runSeqRef.current) return;
    setRuns((prev) => ({ ...prev, [k]: run }));
    setRunning(false);
    const passedStress = !run.fatalError && run.total > 0 && run.passed === run.total;
    bumpActivityToday(passedStress ? 2 : 1);
    setActiveInterview((prev) => (prev ? { ...prev, stressPassed: passedStress } : prev));
    const updated = appendSubmission({
      problemId: p.id,
      language: lang,
      code: c,
      passed: run.passed,
      total: run.total,
      fatalError: run.fatalError,
      durationMs: run.durationMs,
      kind: 'stress',
      createdAt: run.ranAt,
    });
    if (latest.current.problem.id === p.id) {
      setSubmissions(updated);
    }
    if (passedStress) {
      toast.success(
        `Passed hidden stress tests (${suite.targetComplexity}${typeof run.durationMs === 'number' ? `, ${run.durationMs} ms` : ''}).`
      );
    } else {
      toast.warning(
        run.fatalError ?? `Failed ${run.total - run.passed}/${run.total} hidden stress cases.`
      );
    }
  }, [updateLayout, usePyodide]);

  const handleRestoreSubmission = useCallback(
    (restoredCode: string, restoredLang: string) => {
      const targetLang = getLanguage(restoredLang).id;
      const k = codeKey(problem.id, targetLang);
      setCodes((prev) => {
        const next = { ...prev, [k]: restoredCode };
        saveJson(STORAGE_CODE_V2_KEY, next);
        return next;
      });
      if (targetLang !== language) {
        setLanguage(targetLang);
        saveJson(STORAGE_LANG_KEY, targetLang);
      }
      toast.success(`Restored ${getLanguage(targetLang).label} snapshot to editor.`);
    },
    [language, problem.id]
  );

  const finishInterview = useCallback(
    (iv: ActiveInterviewState) => {
      const curStats = stats[problem.id];
      const run = runs[codeKey(problem.id, language)] ?? null;
      const userTurnsNow = sessionMessages.filter((m) => m.from?.isLocal).length;
      const attempts = Math.max(0, (curStats?.attempts ?? 0) - iv.baselineAttempts);
      const hintsUsed = Math.max(0, (curStats?.hintsAccepted ?? 0) - iv.baselineHints);
      const passed = run?.isStress
        ? curStats?.solved
          ? problem.tests.length
          : 0
        : (run?.passed ?? 0);
      const total = run?.isStress ? problem.tests.length : (run?.total ?? problem.tests.length);
      const isSolvedNow = Boolean(
        run && !run.isStress && !run.fatalError && run.total > 0 && run.passed === run.total
      );
      const card = computeInterviewScorecard({
        problemId: problem.id,
        problemTitle: problem.title,
        language: getLanguage(language).label,
        persona: iv.persona,
        durationMinutes: iv.durationMinutes,
        elapsedSeconds: Math.round((Date.now() - iv.startedAt) / 1000),
        completedPhases: iv.completedPhases,
        solved: isSolvedNow,
        passed,
        total,
        attempts,
        hintsUsed,
        customTestsRun: iv.customTestsRun,
        userTurns: Math.max(0, userTurnsNow - iv.baselineUserTurns),
        stressPassed: iv.stressPassed,
      });
      saveInterviewScorecard(card);
      setActiveInterview(null);
      setScorecard(card);
      sendPairVoiceEvent(session.room, { type: 'interview_state_changed', active: false });
    },
    [
      language,
      problem.id,
      problem.tests.length,
      problem.title,
      runs,
      session.room,
      sessionMessages,
      stats,
    ]
  );

  const startInterview = useCallback(
    ({ persona, durationMinutes }: { persona: InterviewPersona; durationMinutes: number }) => {
      const curStats = stats[problem.id];
      const initial: ActiveInterviewState = {
        persona,
        durationMinutes,
        phase: 'clarify',
        completedPhases: [],
        startedAt: Date.now(),
        remainingSeconds: durationMinutes * 60,
        baselineAttempts: curStats?.attempts ?? 0,
        baselineHints: curStats?.hintsAccepted ?? 0,
        customTestsRun: 0,
        baselineUserTurns: sessionMessages.filter((m) => m.from?.isLocal).length,
      };
      setActiveInterview(initial);
      setScorecard(null);
      sendPairVoiceEvent(session.room, {
        type: 'interview_state_changed',
        active: true,
        phase: 'clarify',
        persona,
        remainingMin: durationMinutes,
      });
      toast.info(`Mock interview started (${durationMinutes} min). Code dictation is disabled.`);
    },
    [problem.id, session.room, sessionMessages, stats]
  );

  const advanceInterviewPhase = useCallback(
    (nextPhase: InterviewPhaseId) => {
      setActiveInterview((prev) => {
        if (!prev) return null;
        const completed = new Set(prev.completedPhases);
        completed.add(prev.phase);
        const updated: ActiveInterviewState = {
          ...prev,
          phase: nextPhase,
          completedPhases: [...completed],
        };
        sendPairVoiceEvent(session.room, {
          type: 'interview_state_changed',
          active: true,
          phase: nextPhase,
          persona: prev.persona,
          remainingMin: Math.ceil(prev.remainingSeconds / 60),
        });
        return updated;
      });
    },
    [session.room]
  );

  const finishInterviewRef = useRef(finishInterview);
  finishInterviewRef.current = finishInterview;
  const hasActiveInterview = Boolean(activeInterview);

  useEffect(() => {
    if (!hasActiveInterview) return;
    const t = setInterval(() => {
      setActiveInterview((prev) => {
        if (!prev) return null;
        const elapsed = Math.floor((Date.now() - prev.startedAt) / 1000);
        const remaining = prev.durationMinutes * 60 - elapsed;
        if (remaining <= 0) {
          queueMicrotask(() => finishInterviewRef.current(prev));
          return null;
        }
        return remaining === prev.remainingSeconds
          ? prev
          : { ...prev, remainingSeconds: remaining };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [hasActiveInterview]);

  const openProblem = useCallback(
    (id: string) => {
      const p = CATALOG_INDEX.find((x) => x.id === id);
      if (!p) return null;
      sendPairVoiceEvent(session.room, { type: 'problem_opened', problemId: p.id });
      router.push(`/solve/${p.id}${solveSuffix}`);
      return p.title;
    },
    [router, session.room, solveSuffix]
  );

  const handleLanguageChange = useCallback(
    (nextLang: LanguageId) => {
      setLanguage(nextLang);
      saveJson(STORAGE_LANG_KEY, nextLang);
      setCursorLine(1);
      setSuggestion(null);
      setHighlight(null);
      sendPairVoiceEvent(session.room, { type: 'language_changed', language: nextLang });
    },
    [session.room]
  );

  const handleReset = useCallback(() => {
    runSeqRef.current++;
    setRunning(false);
    setCode(starterForLang);
    setRuns((prev) => {
      if (!(currentCodeKey in prev)) return prev;
      const next = { ...prev };
      delete next[currentCodeKey];
      return next;
    });
    setCursorLine(1);
    setSuggestion(null);
    setHighlight(null);
    sendPairVoiceEvent(session.room, { type: 'editor_reset', problemId: problem.id });
  }, [currentCodeKey, problem.id, session.room, setCode, starterForLang]);

  const acceptSuggestion = useCallback(() => {
    if (!suggestion) return;
    const result = applySuggestion(latest.current.code, suggestion);
    setCode(result.code);
    setCursorLine(result.cursorLine);
    setSuggestion(null);
    recordHint(latest.current.problem.id);
    sendPairVoiceEvent(session.room, { type: 'suggestion_accepted', code: suggestion.code });
  }, [recordHint, session.room, setCode, suggestion]);

  const handleSelectLayout = useCallback(
    (nextLayout: WorkspaceLayoutId) => {
      updateLayout((prev) => {
        const clamped = clampProblemAndMentor(
          prev.problemPct,
          prev.mentorPct,
          nextLayout === 'classic' || nextLayout === 'code-left'
        );
        let floating = prev.floating;
        if (nextLayout === 'floating' && workspaceRef.current) {
          const rect = workspaceRef.current.getBoundingClientRect();
          floating = clampFloatingRect(
            {
              width: Math.max(320, prev.floating.width),
              height: Math.max(460, prev.floating.height),
              x: rect.width - Math.max(320, prev.floating.width) - 20,
              y: rect.height - Math.max(460, prev.floating.height) - 20,
            },
            rect.width,
            rect.height
          );
        }
        return {
          ...prev,
          layout: nextLayout,
          problemPct: clamped.problemPct,
          mentorPct: clamped.mentorPct,
          problemCollapsed: nextLayout === 'left-tabs' ? false : prev.problemCollapsed,
          floating,
          mentorOpen: nextLayout === 'floating' ? true : prev.mentorOpen,
        };
      });
      if (nextLayout === 'left-tabs') {
        setLeftTab('problem');
      } else if (leftTab === 'mentor') {
        setLeftTab('problem');
      }
    },
    [leftTab, updateLayout]
  );

  const handleResetSizes = useCallback(() => {
    updateLayout((prev) => {
      let floating = DEFAULT_LAYOUT.floating;
      if (workspaceRef.current) {
        const rect = workspaceRef.current.getBoundingClientRect();
        floating = clampFloatingRect(
          {
            width: 340,
            height: 500,
            x: rect.width - 360,
            y: rect.height - 520,
          },
          rect.width,
          rect.height
        );
      }
      return {
        ...DEFAULT_LAYOUT,
        layout: prev.layout,
        mentorOpen: prev.mentorOpen,
        editorFontSize: prev.editorFontSize,
        wordWrap: prev.wordWrap,
        floating,
      };
    });
  }, [updateLayout]);

  const toggleMentor = useCallback(() => {
    if (layoutState.layout === 'left-tabs') {
      updateLayout((prev) => ({ ...prev, problemCollapsed: false }));
      setLeftTab((t) => (t === 'mentor' ? 'problem' : 'mentor'));
      return;
    }
    updateLayout((prev) => ({ ...prev, mentorOpen: !prev.mentorOpen }));
  }, [layoutState.layout, updateLayout]);

  const toggleTestsCollapsed = useCallback(() => {
    updateLayout((prev) => ({ ...prev, testsCollapsed: !prev.testsCollapsed }));
  }, [updateLayout]);

  const toggleProblemCollapsed = useCallback(() => {
    updateLayout((prev) => ({ ...prev, problemCollapsed: !prev.problemCollapsed }));
  }, [updateLayout]);

  const adjustFontSize = useCallback(
    (delta: number) => {
      updateLayout((prev) => ({
        ...prev,
        editorFontSize: Math.round(
          clampNumber(
            prev.editorFontSize + delta,
            BOUNDS.editorFontSize.min,
            BOUNDS.editorFontSize.max
          )
        ),
      }));
    },
    [updateLayout]
  );

  const resizeProblem = useCallback(
    (deltaPx: number, sign = 1) => {
      const width = workspaceRef.current?.getBoundingClientRect().width ?? 0;
      if (width <= 0) return;
      const deltaPct = (deltaPx / width) * 100 * sign;
      updateLayout((prev) => {
        const docked =
          (prev.layout === 'classic' || prev.layout === 'code-left') && prev.mentorOpen;
        const clamped = clampProblemAndMentor(prev.problemPct + deltaPct, prev.mentorPct, docked);
        return { ...prev, ...clamped };
      });
    },
    [updateLayout]
  );

  const resizeMentor = useCallback(
    (deltaPx: number) => {
      const width = workspaceRef.current?.getBoundingClientRect().width ?? 0;
      if (width <= 0) return;
      const deltaPct = (-deltaPx / width) * 100;
      updateLayout((prev) => {
        const clamped = clampProblemAndMentor(prev.problemPct, prev.mentorPct + deltaPct, true);
        return { ...prev, ...clamped };
      });
    },
    [updateLayout]
  );

  const resizeTests = useCallback(
    (deltaPx: number) => {
      const height = codeColRef.current?.getBoundingClientRect().height ?? 0;
      if (height <= 0) return;
      const deltaPct = (-deltaPx / height) * 100;
      updateLayout((prev) => ({
        ...prev,
        testsCollapsed: false,
        testsPct:
          Math.round(
            clampNumber(prev.testsPct + deltaPct, BOUNDS.testsPct.min, BOUNDS.testsPct.max) * 10
          ) / 10,
      }));
    },
    [updateLayout]
  );

  const beginFloatInteraction = useCallback(
    (mode: 'move' | 'resize', e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      floatDragRef.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startRect: layoutState.floating,
      };
    },
    [layoutState.floating]
  );

  const moveFloatInteraction = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const drag = floatDragRef.current;
      const container = workspaceRef.current;
      if (!drag || !container) return;
      const bounds = container.getBoundingClientRect();
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const raw =
        drag.mode === 'move'
          ? { ...drag.startRect, x: drag.startRect.x + dx, y: drag.startRect.y + dy }
          : {
              ...drag.startRect,
              width: drag.startRect.width + dx,
              height: drag.startRect.height + dy,
            };
      const next = clampFloatingRect(raw, bounds.width, bounds.height);
      updateLayout((prev) => ({ ...prev, floating: next }));
    },
    [updateLayout]
  );

  const endFloatInteraction = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!floatDragRef.current) return;
    floatDragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released.
    }
  }, []);

  usePairVoiceBridge(
    session.room,
    session.isConnected,
    agent.isConnected,
    {
      problemId: problem.id,
      section: activeEntry.section,
      language,
      mentorMode,
      interview: activeInterview
        ? {
            active: true,
            phase: activeInterview.phase,
            persona: activeInterview.persona,
            remainingMin: Math.ceil(activeInterview.remainingSeconds / 60),
          }
        : { active: false, phase: '', persona: 'balanced' },
      title: problem.title,
      code,
      cursorLine,
      lastRun: compactRun(lastRun),
    },
    {
      suggestLine: (line, c) => setSuggestion({ line, code: c }),
      highlightLine: (line, note) => setHighlight({ line, note }),
      clearMarks: () => {
        setSuggestion(null);
        setHighlight(null);
      },
      runTests: () => handleRun(),
      openProblem,
    }
  );

  // Global workspace keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        void handleRun();
      } else if (mod && key === 'j') {
        e.preventDefault();
        toggleTestsCollapsed();
      } else if (mod && key === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (mod && key === 'b') {
        e.preventDefault();
        toggleProblemCollapsed();
      } else if (mod && key === 'm') {
        e.preventDefault();
        toggleMentor();
      } else if (!mod && e.key === '?') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const inEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          (e.target as HTMLElement | null)?.isContentEditable;
        if (!inEditable) {
          e.preventDefault();
          setShortcutsOpen((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleRun, toggleMentor, toggleProblemCollapsed, toggleTestsCollapsed]);

  const problemContent = (
    <ProblemPane
      problem={problem}
      subtopic={activeEntry.subtopic}
      isSolved={Boolean(solved[problem.id])}
      isBookmarked={Boolean(bookmarks[problem.id])}
      onToggleBookmark={() => toggleBookmark(problem.id)}
      onOpenVisualizer={() => setVisualizerOpen(true)}
    />
  );

  const notesContent = <NotesPane value={noteText} onChange={handleNoteChange} />;

  const mentorBody = (
    <MentorPanel
      requireAccessCode={requireAccessCode}
      accessCode={accessCode}
      onAccessCodeChange={setAccessCode}
      mentorMode={mentorMode}
      onMentorModeChange={handleMentorModeChange}
      autoSaveNotes={autoSaveNotes}
      onAutoSaveNotesChange={handleAutoSaveNotesChange}
      onSaveSummary={() => persistSessionSummary(true)}
      hasSummaryMessages={sessionMessages.length > 0}
      channel={mentorChannel}
      onChannelChange={setMentorChannel}
      textMentor={
        <TextMentorPanel
          problemId={problem.id}
          problemTitle={problem.title}
          language={language}
          code={code}
          mentorMode={mentorMode}
          interviewActive={Boolean(activeInterview)}
          interviewPhase={activeInterview?.phase}
          accessCode={accessCode}
          messages={textMessages}
          onMessagesChange={setTextMessages}
        />
      }
    />
  );

  const isDockedMentor = layoutState.layout === 'classic' || layoutState.layout === 'code-left';
  const showDockedMentor = isDockedMentor && layoutState.mentorOpen;
  const showFloatingMentor = layoutState.layout === 'floating' && layoutState.mentorOpen;
  const showLeftTabs = layoutState.layout === 'left-tabs';
  const showProblemPane = !layoutState.problemCollapsed;
  const mentorActiveIndicator =
    session.isConnected || (showLeftTabs ? leftTab === 'mentor' : layoutState.mentorOpen);

  return (
    <div className="bg-background text-foreground flex h-svh w-full flex-col overflow-hidden">
      {/* Slim Workspace Header */}
      <header className="border-border flex h-13 shrink-0 items-center gap-1.5 border-b px-3 sm:gap-2 sm:px-4">
        <Link
          href={`/problems?${activeSheet === 'neetcode-150' ? '' : `sheet=${encodeURIComponent(activeSheet)}&`}section=${encodeURIComponent(activeEntry.section)}`}
          className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors"
        >
          <ArrowLeftIcon weight="bold" className="size-3.5" />
          <span className="hidden sm:inline">Problems</span>
        </Link>

        <span className="text-border hidden sm:inline">/</span>
        <span className="text-muted-foreground hidden truncate text-xs md:inline">
          {String(activeEntry.sectionOrder).padStart(2, '0')} · {activeEntry.section}
        </span>

        <div className="ml-0.5 flex items-center gap-0.5 sm:ml-1 sm:gap-1">
          {prevProblem ? (
            <Link
              href={`/solve/${prevProblem.id}${solveSuffix}`}
              aria-label={`Previous: ${prevProblem.title}`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1 transition-colors"
            >
              <CaretLeftIcon weight="bold" className="size-4" />
            </Link>
          ) : (
            <span className="text-muted-foreground/30 p-1">
              <CaretLeftIcon weight="bold" className="size-4" />
            </span>
          )}
          {nextProblem ? (
            <Link
              href={`/solve/${nextProblem.id}${solveSuffix}`}
              aria-label={`Next: ${nextProblem.title}`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1 transition-colors"
            >
              <CaretRightIcon weight="bold" className="size-4" />
            </Link>
          ) : (
            <span className="text-muted-foreground/30 p-1">
              <CaretRightIcon weight="bold" className="size-4" />
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          title="Quick jump to problem (Ctrl/⌘ + K)"
          className="border-border bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground hidden items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition-colors md:inline-flex"
        >
          <MagnifyingGlassIcon className="size-3.5" />
          <span className="hidden lg:inline">Jump…</span>
          <kbd className="font-mono text-[10px] opacity-70">⌘K</kbd>
        </button>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <PracticeTimer resetKey={problem.id} />
          <Button
            size="xs"
            variant={activeInterview ? 'default' : 'outline'}
            onClick={() => {
              if (activeInterview) {
                finishInterview(activeInterview);
              } else {
                setInterviewSetupOpen(true);
              }
            }}
            aria-label={activeInterview ? 'End interview' : 'Start mock interview'}
            title="Start timed Mock Interview with rubric scorecard"
            className="inline-flex rounded-full"
          >
            <BriefcaseIcon weight={activeInterview ? 'fill' : 'regular'} />
            <span className="hidden sm:inline">
              {activeInterview ? 'End Interview' : 'Interview'}
            </span>
          </Button>
          <Button
            size="icon-xs"
            variant={layoutState.problemCollapsed ? 'default' : 'ghost'}
            onClick={toggleProblemCollapsed}
            title="Toggle problem panel (Ctrl/⌘ + B)"
            aria-label={layoutState.problemCollapsed ? 'Show problem panel' : 'Hide problem panel'}
            className="hidden lg:inline-flex"
          >
            <SidebarSimpleIcon weight={layoutState.problemCollapsed ? 'fill' : 'regular'} />
          </Button>
          <LayoutPicker
            activeLayout={layoutState.layout}
            onSelectLayout={handleSelectLayout}
            onResetSizes={handleResetSizes}
          />
          <Button
            size="xs"
            variant={mentorActiveIndicator ? 'default' : 'outline'}
            onClick={toggleMentor}
            title="Toggle Voice Mentor (Ctrl/⌘ + M)"
            className="hidden rounded-full lg:inline-flex"
          >
            {session.isConnected ? (
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            ) : (
              <MicrophoneIcon weight="fill" />
            )}
            <span>{session.isConnected ? 'Voice Live' : 'Voice Mentor'}</span>
          </Button>
          <Button
            size="icon-xs"
            variant="ghost"
            onClick={() => setShortcutsOpen(true)}
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            className="hidden sm:inline-flex"
          >
            <KeyboardIcon weight="duotone" />
          </Button>
          <ThemeToggle className="w-auto shrink-0" />
        </div>
      </header>

      {activeInterview && (
        <InterviewBar
          interview={activeInterview}
          onAdvancePhase={advanceInterviewPhase}
          onFinish={() => finishInterview(activeInterview)}
        />
      )}

      {/* Mobile Panel Tabs */}
      <nav
        aria-label="Workspace panels"
        className="border-border grid shrink-0 grid-cols-3 border-b text-xs font-medium lg:hidden"
      >
        {(
          [
            ['problem', 'Problem'],
            ['code', 'Code'],
            ['mentor', session.isConnected ? 'Voice ●' : 'Mentor'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobileTab(id)}
            aria-current={mobileTab === id ? 'page' : undefined}
            className={cn(
              'py-2 transition-colors',
              mobileTab === id
                ? 'border-primary text-foreground border-b-2 font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Main Resizable Multi-Layout Workspace */}
      <div ref={workspaceRef} className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        {/* Problem / Notes (or Tabbed Problem / Notes / Mentor) Pane */}
        <article
          style={
            isDesktop && showProblemPane
              ? {
                  width: `${layoutState.problemPct}%`,
                  order: layoutState.layout === 'code-left' ? 3 : 1,
                }
              : undefined
          }
          className={cn(
            'min-h-0 min-w-0 flex-col overflow-hidden',
            isDesktop
              ? showProblemPane
                ? 'flex flex-none'
                : 'hidden'
              : mobileTab === 'problem'
                ? 'flex flex-1'
                : 'hidden'
          )}
        >
          <div
            className={cn(
              'border-border grid shrink-0 border-b text-xs font-medium',
              showLeftTabs && isDesktop ? 'grid-cols-5' : 'grid-cols-4'
            )}
          >
            <button
              type="button"
              onClick={() => setLeftTab('problem')}
              aria-pressed={leftTab === 'problem'}
              className={cn(
                'py-2 transition-colors',
                leftTab === 'problem'
                  ? 'border-primary text-foreground border-b-2 font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Problem
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('hints')}
              aria-pressed={leftTab === 'hints'}
              className={cn(
                'inline-flex items-center justify-center gap-1 py-2 transition-colors',
                leftTab === 'hints'
                  ? 'border-primary text-foreground border-b-2 font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <LightbulbIcon className="size-3.5" />
              Hints
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('history')}
              aria-pressed={leftTab === 'history'}
              className={cn(
                'inline-flex items-center justify-center gap-1 py-2 transition-colors',
                leftTab === 'history'
                  ? 'border-primary text-foreground border-b-2 font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <ClockCounterClockwiseIcon className="size-3.5" />
              <span className="truncate">History</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('notes')}
              aria-pressed={leftTab === 'notes'}
              className={cn(
                'inline-flex items-center justify-center gap-1 py-2 transition-colors',
                leftTab === 'notes'
                  ? 'border-primary text-foreground border-b-2 font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <NotePencilIcon className="size-3.5" />
              Notes
              {noteText.trim().length > 0 && <span className="bg-primary size-1.5 rounded-full" />}
            </button>
            {showLeftTabs && isDesktop && (
              <button
                type="button"
                onClick={() => setLeftTab('mentor')}
                aria-pressed={leftTab === 'mentor'}
                className={cn(
                  'inline-flex items-center justify-center gap-1 py-2 transition-colors',
                  leftTab === 'mentor'
                    ? 'border-primary text-foreground border-b-2 font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {session.isConnected ? (
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                ) : (
                  <MicrophoneIcon weight="fill" className="size-3" />
                )}
                Mentor
              </button>
            )}
          </div>

          {showLeftTabs && leftTab === 'mentor' && isDesktop ? (
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{mentorBody}</div>
          ) : leftTab === 'hints' ? (
            <HintsPanel
              problemId={problem.id}
              onRevealHint={() => recordHint(problem.id)}
              onCopyToNotes={(text) => {
                if (appendToNotes(text)) {
                  toast.success('Copied to Notes.', {
                    action: {
                      label: 'View Notes',
                      onClick: () => setLeftTab('notes'),
                    },
                  });
                } else {
                  toast.info('Already saved in Notes.');
                }
              }}
            />
          ) : leftTab === 'history' ? (
            <SubmissionsPanel
              submissions={submissions}
              currentCode={code}
              onRestoreCode={handleRestoreSubmission}
            />
          ) : leftTab === 'notes' ? (
            notesContent
          ) : (
            problemContent
          )}
        </article>

        {/* Divider: Problem <-> Code */}
        {isDesktop && showProblemPane && (
          <ResizeHandle
            direction="vertical"
            label="Resize problem panel"
            onDragDelta={(dx) => resizeProblem(dx, layoutState.layout === 'code-left' ? -1 : 1)}
            onReset={() =>
              updateLayout((prev) => ({
                ...prev,
                ...clampProblemAndMentor(
                  DEFAULT_LAYOUT.problemPct,
                  prev.mentorPct,
                  (prev.layout === 'classic' || prev.layout === 'code-left') && prev.mentorOpen
                ),
              }))
            }
            className="order-2 hidden lg:flex"
          />
        )}

        <EditorPane
          sectionRef={codeColRef}
          order={isDesktop ? (layoutState.layout === 'code-left' ? 1 : 3) : undefined}
          visibleOnMobile={mobileTab === 'code'}
          problem={problem}
          language={language}
          langConfig={langConfig}
          currentCodeKey={currentCodeKey}
          code={code}
          usePyodide={usePyodide}
          editorFontSize={layoutState.editorFontSize}
          wordWrap={layoutState.wordWrap}
          dark={resolvedTheme === 'dark'}
          suggestion={suggestion}
          highlight={highlight}
          lastRun={lastRun}
          running={running}
          canRunStress={canRunStress}
          stressSuite={stressSuite}
          sampleArgsJson={sampleArgsJson}
          testsCollapsed={layoutState.testsCollapsed}
          testsPct={layoutState.testsPct}
          onLanguageChange={handleLanguageChange}
          onTogglePyodide={() => {
            const next = !usePyodide;
            setUsePyodide(next);
            saveUsePyodide(next);
          }}
          onAdjustFontSize={adjustFontSize}
          onToggleWordWrap={() => updateLayout((prev) => ({ ...prev, wordWrap: !prev.wordWrap }))}
          onReset={handleReset}
          onRunStress={() => void handleRunStress()}
          onRun={(args) => void handleRun(args)}
          onCodeChange={(v) => {
            setCode(v);
            if (highlight) setHighlight(null);
            if (suggestion) setSuggestion(null);
          }}
          onCursorLine={setCursorLine}
          onAcceptSuggestion={acceptSuggestion}
          onDismissSuggestion={() => setSuggestion(null)}
          onResizeTests={resizeTests}
          onResetTestsSize={() =>
            updateLayout((prev) => ({ ...prev, testsPct: DEFAULT_LAYOUT.testsPct }))
          }
          onToggleTestsCollapsed={toggleTestsCollapsed}
        />

        {/* Divider: Docked Mentor */}
        {isDesktop && showDockedMentor && (
          <ResizeHandle
            direction="vertical"
            label="Resize voice mentor panel"
            onDragDelta={resizeMentor}
            onReset={() =>
              updateLayout((prev) => ({
                ...prev,
                ...clampProblemAndMentor(prev.problemPct, DEFAULT_LAYOUT.mentorPct, true),
              }))
            }
            className="order-4 hidden lg:flex"
          />
        )}

        {/* Docked Voice Mentor (classic / code-left) or Mobile Mentor */}
        <aside
          style={isDesktop && showDockedMentor ? { width: `${layoutState.mentorPct}%` } : undefined}
          className={cn(
            'bg-background min-h-0 min-w-0 flex-col overflow-hidden',
            isDesktop
              ? showDockedMentor
                ? 'order-5 flex shrink-0'
                : 'hidden'
              : mobileTab === 'mentor'
                ? 'flex flex-1'
                : 'hidden'
          )}
        >
          <div className="border-border hidden shrink-0 items-center justify-between border-b px-3 py-1.5 lg:flex">
            <span className="text-muted-foreground truncate text-[11px] font-semibold uppercase">
              Voice Mentor
            </span>
            <div className="flex items-center gap-1">
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => handleSelectLayout('floating')}
                title="Pop out as floating window"
                aria-label="Pop out voice mentor"
              >
                <DotsSixVerticalIcon weight="bold" />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => updateLayout((prev) => ({ ...prev, mentorOpen: false }))}
                aria-label="Hide voice mentor panel"
              >
                <XIcon weight="bold" />
              </Button>
            </div>
          </div>
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{mentorBody}</div>
        </aside>

        {/* Floating Draggable & Resizable Voice Mentor Window */}
        {isDesktop && showFloatingMentor && (
          <aside
            style={{
              left: layoutState.floating.x,
              top: layoutState.floating.y,
              width: layoutState.floating.width,
              height: layoutState.floating.height,
            }}
            className="border-border bg-card/98 absolute z-40 flex flex-col overflow-hidden rounded-2xl border shadow-2xl shadow-black/30 backdrop-blur"
          >
            <div
              onPointerDown={(e) => beginFloatInteraction('move', e)}
              onPointerMove={moveFloatInteraction}
              onPointerUp={endFloatInteraction}
              onPointerCancel={() => {
                floatDragRef.current = null;
              }}
              className="border-border bg-muted/40 flex shrink-0 cursor-move touch-none items-center gap-2 border-b px-3 py-2 select-none"
            >
              <DotsSixVerticalIcon weight="bold" className="text-muted-foreground size-3.5" />
              <span className="text-muted-foreground flex-1 truncate text-[11px] font-semibold uppercase">
                Voice Mentor · Drag to move
              </span>
              <Button
                size="icon-xs"
                variant="ghost"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => updateLayout((prev) => ({ ...prev, mentorOpen: false }))}
                aria-label="Hide floating voice mentor"
              >
                <XIcon weight="bold" />
              </Button>
            </div>
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{mentorBody}</div>
            <button
              type="button"
              aria-label="Resize floating voice mentor window"
              title="Drag corner to resize"
              onPointerDown={(e) => beginFloatInteraction('resize', e)}
              onPointerMove={moveFloatInteraction}
              onPointerUp={endFloatInteraction}
              onPointerCancel={() => {
                floatDragRef.current = null;
              }}
              className="text-muted-foreground hover:text-primary absolute right-0 bottom-0 flex size-5 cursor-nwse-resize touch-none items-end justify-end p-1"
            >
              <span className="size-2.5 border-r-2 border-b-2 border-current opacity-60" />
            </button>
          </aside>
        )}

        {/* Compact Floating Launch Pill (desktop when docked/floating mentor is closed) */}
        {isDesktop && !showLeftTabs && !layoutState.mentorOpen && (
          <Button
            size="lg"
            onClick={() => updateLayout((prev) => ({ ...prev, mentorOpen: true }))}
            className="fixed right-5 bottom-12 z-30 hidden rounded-full shadow-lg lg:inline-flex"
          >
            <MicrophoneIcon weight="fill" />
            <span>Talk to PairVoice</span>
          </Button>
        )}
      </div>

      {/* Modals */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        problems={sheetProblems}
        activeId={problem.id}
        solved={solved}
        bookmarks={bookmarks}
        onSelect={(id) => router.push(`/solve/${id}${solveSuffix}`)}
      />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <InterviewSetupModal
        open={interviewSetupOpen}
        onClose={() => setInterviewSetupOpen(false)}
        onStart={startInterview}
      />
      <InterviewScorecardModal
        scorecard={scorecard}
        onClose={() => setScorecard(null)}
        onCopyMarkdown={async (card) => {
          try {
            await navigator.clipboard.writeText(formatScorecardMarkdown(card));
            toast.success('Copied scorecard Markdown.');
          } catch {
            toast.error('Clipboard unavailable in this browser context.');
          }
        }}
        onSaveToNotes={(card) => {
          if (appendToNotes(formatScorecardMarkdown(card), card.problemId)) {
            toast.success('Saved scorecard to Notes.');
            setLeftTab('notes');
          } else {
            toast.info('Scorecard already saved in Notes.');
          }
          setScorecard(null);
        }}
      />
      {visualizerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive dry-run visualizer"
        >
          <div className="border-border bg-card flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl">
            <div className="border-border flex shrink-0 items-center justify-between border-b px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <TreeStructureIcon weight="duotone" className="text-primary size-4" />
                Interactive Dry-Run Visualizer
              </div>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => setVisualizerOpen(false)}
                aria-label="Close visualizer"
              >
                <XIcon weight="bold" />
              </Button>
            </div>
            <VisualizerPanel
              compact
              initialPattern={defaultPatternForProblem(
                problem.id,
                problem.topic,
                activeEntry.section
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
