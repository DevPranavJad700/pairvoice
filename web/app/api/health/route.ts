import { NextResponse } from 'next/server';

export const revalidate = 0;

export function GET() {
  const livekitConfigured = Boolean(
    process.env.LIVEKIT_TOKEN_SERVER_ID ||
      (process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET)
  );
  const authConfigured = Boolean(
    process.env.NODE_ENV === 'development' ||
      process.env.IS_VERCEL_PREVIEW === 'true' ||
      process.env.PAIRVOICE_ACCESS_CODE?.trim() ||
      process.env.PAIRVOICE_ALLOW_PUBLIC_TOKENS === 'true'
  );
  const textLlmConfigured = Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim()
  );
  const syncCloudConfigured = Boolean(
    process.env.SYNC_KV_REST_URL?.trim() && process.env.SYNC_KV_REST_TOKEN?.trim()
  );
  const executorConfigured = Boolean(process.env.EXECUTOR_URL?.trim());

  return NextResponse.json(
    {
      status: livekitConfigured && authConfigured ? 'ok' : 'degraded',
      service: 'pairvoice-web',
      livekitConfigured,
      authConfigured,
      capabilities: {
        textLlmConfigured,
        syncCloudConfigured,
        executorConfigured,
      },
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
