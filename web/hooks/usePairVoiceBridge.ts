'use client';

import { useEffect, useRef } from 'react';
import { ConnectionState, type Room, RpcError } from 'livekit-client';
import type { RunSummary } from '@/lib/runner';
import { type CompactRun, compactRun } from '@/lib/runner-utils';

export { type CompactRun, compactRun };

/** Topics the app sends to the agent. Keep in sync with agent/src/agent.py. */
export const TOPIC_EDITOR = 'pairvoice.editor';
export const TOPIC_EVENT = 'pairvoice.event';

export interface EditorSnapshot {
  problemId: string;
  section?: string;
  language?: string;
  mentorMode?: string;
  interview?: {
    active: boolean;
    phase: string;
    persona: string;
    remainingMin?: number;
  };
  title: string;
  code: string;
  cursorLine: number;
  lastRun: CompactRun | null;
}

export interface PairVoiceHandlers {
  suggestLine: (line: number, code: string) => void;
  highlightLine: (line: number, note: string) => void;
  clearMarks: () => void;
  runTests: () => Promise<RunSummary>;
  openProblem: (problemId: string) => string | null;
}

const MAX_CODE_CHARS = 8000;

function truncateSnapshot(snapshot: EditorSnapshot): EditorSnapshot {
  return {
    ...snapshot,
    code: snapshot.code.slice(0, MAX_CODE_CHARS),
  };
}

function isConnected(room: Room) {
  return room.state === ConnectionState.Connected;
}

async function send(room: Room, topic: string, data: unknown) {
  if (!isConnected(room)) return;
  try {
    await room.localParticipant.sendText(JSON.stringify(data), { topic });
  } catch (err) {
    console.warn(`[pairvoice] failed to send ${topic}`, err);
  }
}

/**
 * Connects the editor to the PairVoice agent:
 * - streams editor snapshots (debounced) and events to the agent over text streams
 * - registers RPC methods the agent calls to act in the editor
 */
export function usePairVoiceBridge(
  room: Room,
  connected: boolean,
  agentConnected: boolean,
  snapshot: EditorSnapshot,
  handlers: PairVoiceHandlers
) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  // RPC methods the agent can call.
  useEffect(() => {
    const parse = (payload: string) => {
      try {
        return JSON.parse(payload || '{}');
      } catch {
        throw new RpcError(1600, 'Invalid JSON payload');
      }
    };

    const methods: Record<string, (payload: string) => Promise<string>> = {
      'pairvoice.suggestLine': async (payload) => {
        const { line, code } = parse(payload);
        if (typeof code !== 'string' || !code.trim()) throw new RpcError(1601, 'code is required');
        handlersRef.current.suggestLine(Number(line) || 1, code);
        return 'shown';
      },
      'pairvoice.highlightLine': async (payload) => {
        const { line, note } = parse(payload);
        handlersRef.current.highlightLine(Number(line) || 1, String(note ?? ''));
        return 'highlighted';
      },
      'pairvoice.clearMarks': async () => {
        handlersRef.current.clearMarks();
        return 'cleared';
      },
      'pairvoice.runTests': async () => {
        const run = await handlersRef.current.runTests();
        return JSON.stringify(compactRun(run));
      },
      'pairvoice.openProblem': async (payload) => {
        const { problemId } = parse(payload);
        const title = handlersRef.current.openProblem(String(problemId));
        if (!title) throw new RpcError(1602, `Unknown problem: ${problemId}`);
        return title;
      },
    };

    for (const [name, fn] of Object.entries(methods)) {
      room.registerRpcMethod(name, (data) => fn(data.payload));
    }
    return () => {
      for (const name of Object.keys(methods)) room.unregisterRpcMethod(name);
    };
  }, [room]);

  // Debounced editor snapshots.
  const serialized = JSON.stringify(truncateSnapshot(snapshot));
  useEffect(() => {
    if (!connected) return;
    const t = setTimeout(() => void send(room, TOPIC_EDITOR, JSON.parse(serialized)), 600);
    return () => clearTimeout(t);
  }, [room, connected, serialized]);

  // Resend the truncated snapshot as soon as the agent joins, so it never starts blind.
  useEffect(() => {
    if (connected && agentConnected) {
      void send(room, TOPIC_EDITOR, truncateSnapshot(snapshotRef.current));
    }
  }, [room, connected, agentConnected]);
}

export function sendPairVoiceEvent(room: Room, event: Record<string, unknown>) {
  void send(room, TOPIC_EVENT, event);
}
