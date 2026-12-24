'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CloudArrowDownIcon, CloudArrowUpIcon, CloudIcon } from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { applyWorkspaceBackup, buildWorkspaceBackup, parseWorkspaceBackup } from '@/lib/storage';

export function SyncCard() {
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const valid = passphrase.trim().length >= 12;

  const handlePush = async () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      const payload = buildWorkspaceBackup();
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-pairvoice-sync-key': passphrase.trim(),
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        backend?: string;
        updatedAt?: string;
      };
      if (!res.ok) throw new Error(data.error ?? `Sync push failed (${res.status}).`);
      setStatus(`Synced to ${data.backend} at ${data.updatedAt?.slice(11, 19) ?? 'now'}.`);
      toast.success('Workspace pushed to sync store.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sync push failed.';
      setStatus(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handlePull = async () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/sync', {
        method: 'GET',
        headers: { 'x-pairvoice-sync-key': passphrase.trim() },
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        found?: boolean;
        backend?: string;
        backup?: unknown;
      };
      if (!res.ok) throw new Error(data.error ?? `Sync pull failed (${res.status}).`);
      if (!data.found || !data.backup) {
        setStatus(`No snapshot found yet (${data.backend}). Push first from your primary device.`);
        toast.info('No snapshot found for that passphrase yet.');
        return;
      }
      const parsed = parseWorkspaceBackup(JSON.stringify(data.backup));
      if (!parsed.ok) throw new Error(parsed.error);
      applyWorkspaceBackup(parsed.data, 'merge');
      setStatus(`Pulled & merged from ${data.backend}.`);
      toast.success('Synced & merged remote workspace backup.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sync pull failed.';
      setStatus(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-border bg-card flex flex-col gap-3 rounded-xl border p-5 md:flex-row md:items-center md:justify-between">
      <div className="space-y-1">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <CloudIcon weight="duotone" className="text-primary size-4" />
          Cross-Device Workspace Sync
        </h2>
        <p className="text-muted-foreground max-w-xl text-xs leading-5">
          Sync progress, code drafts, notes, submissions, reviews, and activity using a passphrase
          (≥ 12 chars, SHA-256 hashed server-side). Uses local file storage in dev or Upstash/KV
          when <code className="font-mono">SYNC_KV_REST_URL</code> is configured.
        </p>
        {status && <p className="text-muted-foreground font-mono text-[11px]">{status}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="password"
          value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)}
          placeholder="Sync passphrase (12+ chars)"
          autoComplete="off"
          className="border-border bg-background min-w-52 rounded-md border px-2.5 py-1.5 text-xs focus:outline-none"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!valid || busy}
          onClick={() => void handlePull()}
        >
          <CloudArrowDownIcon /> Pull &amp; Merge
        </Button>
        <Button size="sm" disabled={!valid || busy} onClick={() => void handlePush()}>
          <CloudArrowUpIcon /> Push
        </Button>
      </div>
    </div>
  );
}
