'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TokenSource } from 'livekit-client';
import { useSession } from '@livekit/components-react';
import { WarningIcon } from '@phosphor-icons/react/dist/ssr';
import { AgentSessionProvider } from '@/components/agents-ui/agent-session-provider';
import { StartAudioButton } from '@/components/agents-ui/start-audio-button';
import { Toaster } from '@/components/ui/sonner';
import { useAgentErrors } from '@/hooks/useAgentErrors';
import { useDebugMode } from '@/hooks/useDebug';

const IN_DEVELOPMENT = process.env.NODE_ENV !== 'production';
const ACCESS_CODE_STORAGE_KEY = 'pairvoice.accessCode';

interface VoiceConfigContextValue {
  requireAccessCode: boolean;
  accessCode: string;
  setAccessCode: (value: string) => void;
}

const VoiceConfigContext = createContext<VoiceConfigContextValue>({
  requireAccessCode: false,
  accessCode: '',
  setAccessCode: () => {},
});

export function useVoiceConfig() {
  return useContext(VoiceConfigContext);
}

function VoiceSetup() {
  useDebugMode({ enabled: IN_DEVELOPMENT });
  useAgentErrors();
  return null;
}

interface VoiceProviderProps {
  children: React.ReactNode;
  tokenServerId?: string;
  tokenEndpoint: string;
  agentName?: string;
  requireAccessCode?: boolean;
}

/**
 * Lives in RootLayout so WebRTC voice calls stay connected while navigating
 * seamlessly between /, /problems, /solve/[id], and /progress.
 */
export function VoiceProvider({
  children,
  tokenServerId,
  tokenEndpoint,
  agentName,
  requireAccessCode = false,
}: VoiceProviderProps) {
  const [accessCode, setAccessCodeState] = useState('');

  useEffect(() => {
    if (!requireAccessCode) return;
    try {
      setAccessCodeState(sessionStorage.getItem(ACCESS_CODE_STORAGE_KEY) ?? '');
    } catch {
      // sessionStorage can be unavailable; user can still type the code.
    }
  }, [requireAccessCode]);

  const setAccessCode = (value: string) => {
    setAccessCodeState(value);
    try {
      if (value) sessionStorage.setItem(ACCESS_CODE_STORAGE_KEY, value);
      else sessionStorage.removeItem(ACCESS_CODE_STORAGE_KEY);
    } catch {
      // Ignore storage errors in private browsing contexts.
    }
  };

  const tokenSource = useMemo(() => {
    if (tokenServerId) {
      return TokenSource.developmentTokenServer(tokenServerId);
    }
    const trimmed = accessCode.trim();
    return TokenSource.endpoint(
      tokenEndpoint,
      trimmed ? { headers: { 'x-pairvoice-access-code': trimmed } } : undefined
    );
  }, [tokenServerId, tokenEndpoint, accessCode]);

  const session = useSession(tokenSource, agentName ? { agentName } : undefined);
  const configValue = useMemo(
    () => ({ requireAccessCode, accessCode, setAccessCode }),
    [requireAccessCode, accessCode]
  );

  return (
    <VoiceConfigContext.Provider value={configValue}>
      <AgentSessionProvider session={session}>
        <VoiceSetup />
        {children}
        <StartAudioButton label="Start Audio" />
        <Toaster
          icons={{ warning: <WarningIcon weight="bold" /> }}
          position="top-center"
          className="toaster group"
          style={
            {
              '--normal-bg': 'var(--popover)',
              '--normal-text': 'var(--popover-foreground)',
              '--normal-border': 'var(--border)',
            } as React.CSSProperties
          }
        />
      </AgentSessionProvider>
    </VoiceConfigContext.Provider>
  );
}
