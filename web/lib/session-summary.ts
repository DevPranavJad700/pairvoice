export interface SummaryMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface SessionSummaryInput {
  problemTitle: string;
  languageLabel: string;
  mentorModeLabel: string;
  testSummary?: string;
  messages: SummaryMessage[];
  timestamp?: Date;
}

function normalizeLine(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + '…';
}

function formatStamp(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function buildSessionSignature(messages: SummaryMessage[]): string {
  const cleaned = messages
    .map((m) => `${m.role}:${normalizeLine(m.text)}`)
    .filter((line) => line.length > 5);
  if (cleaned.length === 0) return '';
  return `${cleaned.length}|${cleaned[0].slice(0, 60)}|${cleaned[cleaned.length - 1].slice(-60)}`;
}

export function buildSessionSummaryMarkdown(input: SessionSummaryInput): string | null {
  const usable = input.messages
    .map((m) => ({ role: m.role, text: normalizeLine(m.text) }))
    .filter((m) => m.text.length >= 6);

  if (usable.length === 0) return null;

  const assistantNotes: string[] = [];
  const seen = new Set<string>();
  for (let i = usable.length - 1; i >= 0 && assistantNotes.length < 5; i--) {
    if (usable[i].role !== 'assistant') continue;
    const clipped = truncate(usable[i].text, 180);
    const key = clipped.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      assistantNotes.unshift(clipped);
    }
  }

  const userTurns = usable.filter((m) => m.role === 'user').length;
  const stamp = formatStamp(input.timestamp ?? new Date());
  const status = input.testSummary ? ` · **Tests:** ${input.testSummary}` : '';

  const lines = [
    '---',
    `### Voice Session · ${stamp}`,
    `- **Problem:** ${input.problemTitle} · **Mode:** ${input.mentorModeLabel} · **Language:** ${input.languageLabel}${status}`,
    `- **Turns:** ${userTurns} yours, ${usable.length - userTurns} PairVoice`,
  ];

  if (assistantNotes.length > 0) {
    lines.push('- **Key mentor takeaways:**');
    for (const point of assistantNotes) {
      lines.push(`  - ${point}`);
    }
  }

  return lines.join('\n');
}

export function appendSessionSummary(existingNotes: string, summaryBlock: string): string {
  const existing = existingNotes.trimEnd();
  if (!existing) return summaryBlock + '\n';
  if (existing.includes(summaryBlock)) return existingNotes;
  return `${existing}\n\n${summaryBlock}\n`;
}
