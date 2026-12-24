import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MAX_BACKUP_BYTES, parseBackupJson } from '@/lib/backup';
import { getLanguage } from '@/lib/languages';
import { parseMentorMode } from '@/lib/mentor-mode';
import {
  checkOrigin,
  checkTokenAuth,
  createRateLimiter,
  extractClientIp,
  parseAllowedOrigins,
  parsePositiveInt,
} from '@/lib/token-guard';
import { sanitizeLayoutState } from '@/lib/workspace-layout';

export const runtime = 'nodejs';
export const revalidate = 0;

const syncLimiter = createRateLimiter({
  maxRequests: parsePositiveInt(process.env.SYNC_RATE_LIMIT_MAX, 30),
  windowMs: parsePositiveInt(process.env.SYNC_RATE_LIMIT_WINDOW_MS, 60_000),
});

const NORMALIZERS = {
  normalizeLanguage: (raw: string) => getLanguage(raw).id,
  normalizeMentorMode: parseMentorMode,
  sanitizeLayout: sanitizeLayoutState,
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function getSyncKeyHash(req: Request): string | null {
  const key = req.headers.get('x-pairvoice-sync-key')?.trim() ?? '';
  if (key.length < 12 || key.length > 256) return null;
  return createHash('sha256').update(key, 'utf8').digest('hex');
}

function resolveBackend(): { mode: 'kv' | 'local-file' | 'disabled'; fileDir?: string } {
  if (process.env.SYNC_KV_REST_URL?.trim() && process.env.SYNC_KV_REST_TOKEN?.trim()) {
    return { mode: 'kv' };
  }
  const customDir = process.env.SYNC_FILE_DIR?.trim();
  if (customDir) return { mode: 'local-file', fileDir: path.resolve(customDir) };
  if (process.env.NODE_ENV === 'development') {
    return { mode: 'local-file', fileDir: path.resolve(process.cwd(), '../.pairvoice-sync') };
  }
  return { mode: 'disabled' };
}

async function readSnapshot(keyHash: string, backend: ReturnType<typeof resolveBackend>) {
  if (backend.mode === 'kv') {
    const url = process.env.SYNC_KV_REST_URL!.trim().replace(/\/+$/, '');
    const token = process.env.SYNC_KV_REST_TOKEN!.trim();
    const res = await fetch(`${url}/get/pairvoice:sync:${keyHash}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`KV read failed (${res.status}).`);
    const data = (await res.json()) as { result?: string | null };
    return data.result ?? null;
  }

  const file = path.join(backend.fileDir!, `${keyHash}.json`);
  try {
    return await readFile(file, 'utf8');
  } catch (err) {
    if ((err as { code?: string })?.code === 'ENOENT') return null;
    throw err;
  }
}

async function writeSnapshot(
  keyHash: string,
  payloadJson: string,
  backend: ReturnType<typeof resolveBackend>
) {
  if (backend.mode === 'kv') {
    const url = process.env.SYNC_KV_REST_URL!.trim().replace(/\/+$/, '');
    const token = process.env.SYNC_KV_REST_TOKEN!.trim();
    const res = await fetch(`${url}/set/pairvoice:sync:${keyHash}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'text/plain',
      },
      body: payloadJson,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`KV write failed (${res.status}).`);
    return;
  }

  await mkdir(backend.fileDir!, { recursive: true });
  const target = path.join(backend.fileDir!, `${keyHash}.json`);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tmp, payloadJson, 'utf8');
  await rename(tmp, target);
}

export async function GET(req: Request) {
  const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
  if (!checkOrigin(req.headers.get('origin'), allowedOrigins)) {
    return jsonError('Origin not allowed.', 403);
  }
  const auth = checkTokenAuth(process.env, req.headers);
  if (!auth.ok) return jsonError(auth.error ?? 'Unauthorized.', auth.status);
  const limit = syncLimiter.check(extractClientIp(req.headers));
  if (!limit.allowed) return jsonError('Too many sync requests.', 429);

  const backend = resolveBackend();
  if (backend.mode === 'disabled') {
    return jsonError(
      'Workspace sync is not configured in production. Set SYNC_KV_REST_URL and SYNC_KV_REST_TOKEN (or SYNC_FILE_DIR).',
      503
    );
  }

  const keyHash = getSyncKeyHash(req);
  if (!keyHash) {
    return jsonError('Provide x-pairvoice-sync-key header (12–256 characters).', 400);
  }

  try {
    const raw = await readSnapshot(keyHash, backend);
    if (!raw) {
      return NextResponse.json(
        { found: false, backend: backend.mode },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    const parsed = parseBackupJson(raw, NORMALIZERS);
    if (!parsed.ok) return jsonError('Stored snapshot is corrupted.', 500);
    return NextResponse.json(
      { found: true, backend: backend.mode, backup: JSON.parse(raw) },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Sync read failed.';
    return jsonError(msg, 502);
  }
}

export async function POST(req: Request) {
  const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
  if (!checkOrigin(req.headers.get('origin'), allowedOrigins)) {
    return jsonError('Origin not allowed.', 403);
  }
  const auth = checkTokenAuth(process.env, req.headers);
  if (!auth.ok) return jsonError(auth.error ?? 'Unauthorized.', auth.status);
  const limit = syncLimiter.check(extractClientIp(req.headers));
  if (!limit.allowed) return jsonError('Too many sync requests.', 429);

  const backend = resolveBackend();
  if (backend.mode === 'disabled') {
    return jsonError(
      'Workspace sync is not configured in production. Set SYNC_KV_REST_URL and SYNC_KV_REST_TOKEN (or SYNC_FILE_DIR).',
      503
    );
  }

  const keyHash = getSyncKeyHash(req);
  if (!keyHash) {
    return jsonError('Provide x-pairvoice-sync-key header (12–256 characters).', 400);
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BACKUP_BYTES) {
    return jsonError('Sync payload exceeds 5 MB limit.', 413);
  }

  const parsed = parseBackupJson(rawBody, NORMALIZERS);
  if (!parsed.ok) {
    return jsonError(parsed.error, 400);
  }

  try {
    await writeSnapshot(keyHash, rawBody, backend);
    return NextResponse.json(
      { ok: true, backend: backend.mode, updatedAt: new Date().toISOString() },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Sync write failed.';
    return jsonError(msg, 502);
  }
}
