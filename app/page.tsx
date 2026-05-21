import TrustLogo from '@/components/TrustLogo';
import VerificationFlow from '@/components/VerificationFlow';

export default function Home() {
  return (
    <div className="w-full max-w-2xl relative">

      {/* Decorative biometric ring — top right */}
      <div className="absolute -top-24 -right-24 w-72 h-72 pointer-events-none select-none hidden lg:block scanner-pulse">
        <svg viewBox="0 0 240 240" className="w-full h-full scanner-ring" aria-hidden>
          <defs>
            <linearGradient id="rg1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="120" r="110" fill="none" stroke="url(#rg1)" strokeWidth="1"    strokeDasharray="5 10" />
          <circle cx="120" cy="120" r="88"  fill="none" stroke="rgba(20,184,166,0.2)"  strokeWidth="0.75" />
          <circle cx="120" cy="120" r="65"  fill="none" stroke="url(#rg1)"             strokeWidth="1"    strokeDasharray="2 8" />
          <circle cx="120" cy="120" r="42"  fill="none" stroke="rgba(13,148,136,0.18)" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Decorative biometric ring — bottom left */}
      <div className="absolute -bottom-20 -left-20 w-52 h-52 pointer-events-none select-none hidden lg:block scanner-pulse">
        <svg viewBox="0 0 200 200" className="w-full h-full scanner-ring-2" aria-hidden>
          <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(20,184,166,0.25)"  strokeWidth="1"    strokeDasharray="8 14" />
          <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(13,148,136,0.18)"  strokeWidth="0.75" strokeDasharray="3 9" />
          <circle cx="100" cy="100" r="46" fill="none" stroke="rgba(94,234,212,0.12)"  strokeWidth="0.5" />
        </svg>
      </div>

      {/* Full T4TRUST logo above card */}
      <div className="flex flex-col items-center mb-8 relative z-10 gap-5">
        <TrustLogo iconSize={64} />

        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
            Identity Verification Portal
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
            Upload your government-issued ID and complete a live biometric check.
            Your data is never stored — processed entirely in-memory.
          </p>
        </div>
      </div>

      {/* Floating verification card */}
      <div className="kyc-card p-6 sm:p-8">
        <VerificationFlow />
      </div>

      {/* Trust badges */}
      <div className="flex items-center justify-center gap-6 mt-6 relative z-10">
        {[
          { icon: '🔒', label: 'End-to-end encrypted' },
          { icon: '🧬', label: 'Biometric matching' },
          { icon: '⚡', label: 'Real-time results'   },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="text-sm">{icon}</span>
            <span className="text-xs font-medium hidden sm:inline" style={{ color: 'rgba(148,163,184,0.6)' }}>
              {label}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
}
