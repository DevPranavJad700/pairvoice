import { NextResponse } from 'next/server';
import rawHints from '@/lib/hints.generated.json';
import {
  checkOrigin,
  checkTokenAuth,
  createRateLimiter,
  extractClientIp,
  parseAllowedOrigins,
  parsePositiveInt,
} from '@/lib/token-guard';

export const runtime = 'nodejs';
export const revalidate = 0;

const MAX_CHAT_BODY_BYTES = 24_576;

const chatLimiter = createRateLimiter({
  maxRequests: parsePositiveInt(process.env.CHAT_RATE_LIMIT_MAX, 30),
  windowMs: parsePositiveInt(process.env.CHAT_RATE_LIMIT_WINDOW_MS, 60_000),
});

interface ProblemHintEntry {
  id: string;
  title: string;
  section: string;
  signature: string;
  insight: string;
  pitfalls: string[];
  hintLadder: string[];
  optimal: string;
}

const HINTS_BY_ID = rawHints as Record<string, ProblemHintEntry>;

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function offlineGuidedReply(
  hint: ProblemHintEntry | undefined,
  userMessage: string,
  mentorMode: string,
  interviewActive: boolean,
  priorAssistantTurns: number
): string {
  if (!hint) {
    return 'Open a problem to get guided hints, edge-case checks, and complexity coaching.';
  }
  const q = userMessage.toLowerCase();

  if (/\b(edge|pitfall|bug|trap|fail|wrong|mistake)s?\b/.test(q)) {
    const item = hint.pitfalls[priorAssistantTurns % Math.max(1, hint.pitfalls.length)];
    return `Watch out for this common pitfall on **${hint.title}**: ${item ?? 'check empty, single-element, and duplicate inputs.'}`;
  }
  if (/\b(complex|big\s*o|time|space|optimal|fast)\b/.test(q)) {
    if (interviewActive) {
      return `State your current time and space bounds first — then compare against the target: **${hint.optimal}**`;
    }
    return `Target complexity for **${hint.title}**: **${hint.optimal}**. Where is your current code spending extra work?`;
  }
  if (/\b(solution|editorial|insight|answer|explain|reveal)\b/.test(q)) {
    if (mentorMode === 'socratic' || interviewActive) {
      return `In **${interviewActive ? 'Mock Interview' : 'Socratic'}** mode I won't spoil the full insight yet. Start with: ${hint.hintLadder[0] ?? 'What data structure fits the lookup you need?'}`;
    }
    return `**Key insight:** ${hint.insight}\n\n**Optimal complexity:** ${hint.optimal}`;
  }
  if (
    /\b(code|line|type|syntax|write)\b/.test(q) &&
    (mentorMode === 'socratic' || interviewActive)
  ) {
    return `Code dictation is paused in **${interviewActive ? 'Mock Interview' : 'Socratic'}** mode. Think through this step instead: ${hint.hintLadder[Math.min(1, hint.hintLadder.length - 1)] ?? hint.hintLadder[0]}`;
  }

  const ladderIdx = Math.min(priorAssistantTurns, Math.max(0, hint.hintLadder.length - 1));
  const nextHint = hint.hintLadder[ladderIdx] ?? hint.insight;
  return `**Hint ${ladderIdx + 1}/${hint.hintLadder.length}:** ${nextHint}\n\n*(Ask about "pitfalls", "complexity", or "insight" — or set \`GEMINI_API_KEY\` / \`OPENAI_API_KEY\` in \`web/.env.local\` for free-form AI chat.)*`;
}

function buildSystemPrompt(
  hint: ProblemHintEntry | undefined,
  language: string,
  mentorMode: string,
  code: string,
  interviewActive: boolean,
  interviewPhase: string
): string {
  const modeRule = interviewActive
    ? `Mock Interview ACTIVE (phase: ${interviewPhase || 'clarify'}). Act as a concise technical interviewer; never write or spoil code.`
    : mentorMode === 'socratic'
      ? 'Mode: Socratic. Ask guiding questions and name concepts only. Never write code.'
      : mentorMode === 'pair'
        ? 'Mode: Pair Programmer. Collaborate actively and give short single-step snippets when asked.'
        : 'Mode: Balanced. Follow the hint ladder one rung at a time and avoid spoiling the full solution.';

  const context = hint
    ? `Problem: ${hint.title} (${hint.section}). Signature: ${hint.signature}.\nPrivate notes (never dump verbatim): Insight=${hint.insight} | Optimal=${hint.optimal} | Pitfalls=${hint.pitfalls.join('; ')} | Hints=${hint.hintLadder.join(' | ')}`
    : '';

  return [
    'You are PairVoice, a sharp, concise senior engineer mentoring a student on a DSA problem via text chat.',
    `Active language: ${language}. ${modeRule}`,
    'Keep replies focused (2-5 short sentences). Reference their actual code when relevant.',
    context,
    code ? `Student code:\n\`\`\`${language}\n${code.slice(0, 6000)}\n\`\`\`` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export async function POST(req: Request) {
  const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
  if (!checkOrigin(req.headers.get('origin'), allowedOrigins)) {
    return jsonError('Origin not allowed.', 403);
  }
  const auth = checkTokenAuth(process.env, req.headers);
  if (!auth.ok) {
    return jsonError(auth.error ?? 'Unauthorized.', auth.status);
  }
  const limit = chatLimiter.check(extractClientIp(req.headers));
  if (!limit.allowed) {
    return jsonError('Too many chat messages. Please slow down.', 429);
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_CHAT_BODY_BYTES) {
    return jsonError('Request body too large.', 413);
  }

  let body: {
    problemId?: unknown;
    language?: unknown;
    mentorMode?: unknown;
    interviewActive?: unknown;
    interviewPhase?: unknown;
    code?: unknown;
    messages?: unknown;
  };
  try {
    body = JSON.parse(rawBody) as typeof body;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  const problemId = typeof body.problemId === 'string' ? body.problemId.trim() : '';
  const hint =
    problemId && Object.prototype.hasOwnProperty.call(HINTS_BY_ID, problemId)
      ? HINTS_BY_ID[problemId]
      : undefined;
  const language = typeof body.language === 'string' ? body.language.slice(0, 24) : 'javascript';
  const mentorMode = typeof body.mentorMode === 'string' ? body.mentorMode : 'balanced';
  const interviewActive = Boolean(body.interviewActive);
  const interviewPhase = typeof body.interviewPhase === 'string' ? body.interviewPhase : '';
  const code = typeof body.code === 'string' ? body.code.slice(0, 6000) : '';

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatTurn[] = rawMessages
    .slice(-16)
    .filter(
      (m): m is { role: unknown; text: unknown } =>
        Boolean(m) && typeof m === 'object' && !Array.isArray(m)
    )
    .map(
      (m): ChatTurn => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: typeof m.text === 'string' ? m.text.trim().slice(0, 2000) : '',
      })
    )
    .filter((m) => m.text.length > 0);

  const latestUser = [...messages].reverse().find((m) => m.role === 'user');
  if (!latestUser) {
    return jsonError('At least one user message is required.', 400);
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openaiKey) {
    const priorAssistantTurns = messages.filter((m) => m.role === 'assistant').length;
    return NextResponse.json(
      {
        provider: 'local-guided',
        reply: offlineGuidedReply(
          hint,
          latestUser.text,
          mentorMode,
          interviewActive,
          priorAssistantTurns
        ),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const systemPrompt = buildSystemPrompt(
    hint,
    language,
    mentorMode,
    code,
    interviewActive,
    interviewPhase
  );

  try {
    if (geminiKey) {
      const model = (process.env.MENTOR_TEXT_MODEL || 'gemini-2.5-flash').trim();
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: messages.map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text }],
          })),
        }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) {
        return jsonError(`Gemini error (${res.status}).`, 502);
      }
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!reply) return jsonError('Empty response from Gemini.', 502);
      return NextResponse.json(
        { provider: 'gemini', reply },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1')
      .trim()
      .replace(/\/+$/, '');
    const model = (process.env.MENTOR_TEXT_MODEL || 'gpt-4o-mini').trim();
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.text })),
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      return jsonError(`LLM provider error (${res.status}).`, 502);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return jsonError('Empty response from LLM provider.', 502);
    return NextResponse.json(
      { provider: 'openai-compatible', reply },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Chat provider request failed.';
    return jsonError(`Could not reach text mentor provider: ${msg}`, 502);
  }
}
