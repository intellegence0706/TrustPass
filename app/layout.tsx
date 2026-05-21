import type { Metadata } from 'next';
import TrustLogo from '@/components/TrustLogo';
import './globals.css';

export const metadata: Metadata = {
  title: 'TrustPass — eKYC Identity Verification',
  description: 'Biometric identity verification powered by face matching and document OCR.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">

        {/* Glassmorphism header */}
        <header
          className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between"
          style={{
            background: 'rgba(2, 6, 23, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(20, 184, 166, 0.18)',
          }}
        >
          {/* T4TRUST logo */}
          <TrustLogo iconSize={38} />

          {/* Right side badges */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              <span className="text-xs text-slate-400 font-medium">System online</span>
            </div>
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-full tracking-wide"
              style={{
                background: 'rgba(20,184,166,0.12)',
                color: '#2DD4BF',
                border: '1px solid rgba(20,184,166,0.28)',
              }}
            >
              eKYC Portal
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6 relative z-10">
          {children}
        </main>

        <footer
          className="relative z-10 flex items-center justify-center gap-2 text-xs py-4 font-medium"
          style={{
            color: 'rgba(148,163,184,0.45)',
            borderTop: '1px solid rgba(20,184,166,0.08)',
          }}
        >
          {/* Tiny shield in footer */}
          <svg width="14" height="17" viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <defs>
              <linearGradient id="t4-footer-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#5EEAD4" />
                <stop offset="100%" stopColor="#0D9488" />
              </linearGradient>
            </defs>
            <path
              d="M 15,4 H 85 Q 90,4 90,9 V 65 Q 88,96 50,113 Q 12,96 10,65 V 9 Q 10,4 15,4 Z"
              fill="url(#t4-footer-grad)"
              opacity="0.7"
            />
          </svg>
          Biometric data is processed in-memory and never stored on disk.
        </footer>

      </body>
    </html>
  );
}
