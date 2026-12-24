import { NextResponse } from 'next/server';
import {
  AccessToken,
  type AccessTokenOptions,
  RoomConfiguration,
  type VideoGrant,
} from 'livekit-server-sdk';
import { randomUUID } from 'node:crypto';
import {
  MAX_TOKEN_BODY_BYTES,
  buildServerRoomConfigJson,
  checkOrigin,
  checkTokenAuth,
  createRateLimiter,
  extractClientIp,
  parseAllowedOrigins,
  parsePositiveInt,
  sanitizeParticipantName,
} from '@/lib/token-guard';

type ConnectionDetails = {
  serverUrl: string;
  roomName: string;
  participantName: string;
  participantToken: string;
};

const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL;
const AGENT_NAME = (process.env.AGENT_NAME || 'pairvoice').trim();

const rateLimiter = createRateLimiter({
  maxRequests: parsePositiveInt(process.env.TOKEN_RATE_LIMIT_MAX, 10),
  windowMs: parsePositiveInt(process.env.TOKEN_RATE_LIMIT_WINDOW_MS, 60_000),
});

// don't cache the results
export const revalidate = 0;

function jsonError(message: string, status: number, extraHeaders?: Record<string, string>) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
        ...extraHeaders,
      },
    }
  );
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

  const ip = extractClientIp(req.headers);
  const limit = rateLimiter.check(ip);
  if (!limit.allowed) {
    return jsonError('Too many session requests. Please wait and try again.', 429, {
      'Retry-After': String(limit.retryAfterSeconds),
      'X-RateLimit-Remaining': '0',
    });
  }

  try {
    if (!LIVEKIT_URL) {
      return jsonError('LIVEKIT_URL is not configured.', 503);
    }
    if (!API_KEY || !API_SECRET) {
      return jsonError('LiveKit API credentials are not configured.', 503);
    }

    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_TOKEN_BODY_BYTES) {
      return jsonError('Request body too large.', 413);
    }

    let body: Record<string, unknown> = {};
    if (rawBody.trim()) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        return jsonError('Invalid JSON request body.', 400);
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        body = parsed as Record<string, unknown>;
      }
    }

    // Ignore any client-supplied room_config so callers cannot steer dispatch or metadata.
    const roomConfig = RoomConfiguration.fromJson(buildServerRoomConfigJson(AGENT_NAME), {
      ignoreUnknownFields: true,
    });

    const participantName = sanitizeParticipantName(body.participant_name);
    const participantIdentity = `pairvoice_user_${randomUUID()}`;
    const roomName = `pairvoice_room_${randomUUID()}`;

    const participantToken = await createParticipantToken(
      { identity: participantIdentity, name: participantName },
      roomName,
      roomConfig
    );

    const data: ConnectionDetails = {
      serverUrl: LIVEKIT_URL,
      roomName,
      participantName,
      participantToken,
    };
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store',
        'X-RateLimit-Remaining': String(limit.remaining),
      },
    });
  } catch (error) {
    console.error('[token] failed to mint LiveKit token:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return jsonError(message, 500);
  }
}

function createParticipantToken(
  userInfo: AccessTokenOptions,
  roomName: string,
  roomConfig: RoomConfiguration
): Promise<string> {
  const at = new AccessToken(API_KEY, API_SECRET, {
    ...userInfo,
    ttl: '15m',
  });
  const grant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };
  at.addGrant(grant);
  at.roomConfig = roomConfig;

  return at.toJwt();
}
