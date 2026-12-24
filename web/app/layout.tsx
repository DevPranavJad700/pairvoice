import type { Metadata } from 'next';
import { Public_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/components/app/theme-provider';
import { VoiceProvider } from '@/components/pairvoice/voice-provider';
import { cn } from '@/lib/shadcn/utils';
import '@/styles/globals.css';

const publicSans = Public_Sans({
  variable: '--font-public-sans',
  subsets: ['latin'],
});

const commitMono = localFont({
  display: 'swap',
  variable: '--font-commit-mono',
  src: [
    { path: '../fonts/CommitMono-400-Regular.otf', weight: '400', style: 'normal' },
    { path: '../fonts/CommitMono-700-Regular.otf', weight: '700', style: 'normal' },
    { path: '../fonts/CommitMono-400-Italic.otf', weight: '400', style: 'italic' },
    { path: '../fonts/CommitMono-700-Italic.otf', weight: '700', style: 'italic' },
  ],
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'PairVoice · AI voice mentor for 687 DSA problems',
  description:
    'Practice NeetCode 150, Striver A2Z (495), and Love Babbar 450 across 8 coding languages with a real-time AI voice mentor that guides without spoiling.',
  openGraph: {
    title: 'PairVoice · AI voice mentor for DSA practice',
    description:
      '687 unique problems and 4,981 verified tests across NeetCode 150, Striver A2Z (495), and Love Babbar 450 — with live WebRTC voice coaching and single-line hints.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'PairVoice · AI voice mentor for 687 DSA problems',
    description:
      'NeetCode 150 · Striver A2Z (495) · Love Babbar 450 across 8 languages with anti-spoiler voice coaching.',
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const tokenServerId = process.env.LIVEKIT_TOKEN_SERVER_ID;
  const requireAccessCode = Boolean(process.env.PAIRVOICE_ACCESS_CODE?.trim());

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        publicSans.variable,
        commitMono.variable,
        'scroll-smooth font-sans antialiased'
      )}
    >
      <body className="bg-background text-foreground overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <VoiceProvider
            tokenServerId={tokenServerId}
            tokenEndpoint="/api/token"
            agentName={process.env.AGENT_NAME || 'pairvoice'}
            requireAccessCode={requireAccessCode}
          >
            {children}
          </VoiceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
