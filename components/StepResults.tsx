'use client';

import type { VerificationPayload } from '@/lib/types';

interface Props {
  result:  VerificationPayload | null;
  error:   string | null;
  loading: boolean;
  onReset: () => void;
}

function Spinner() {
  return (
    <div className="flex flex-col items-center gap-6 py-12">
      {/* Multi-ring biometric spinner */}
      <div className="relative w-20 h-20">
        <div
          className="spin-cw absolute inset-0 rounded-full"
          style={{ border: '2px solid transparent', borderTopColor: '#3b82f6', borderRightColor: 'rgba(59,130,246,0.3)' }}
        />
        <div
          className="spin-ccw absolute inset-2.5 rounded-full"
          style={{ border: '2px solid transparent', borderTopColor: '#6366f1', borderLeftColor: 'rgba(99,102,241,0.3)' }}
        />
        <div
          className="absolute inset-5 rounded-full"
          style={{ background: 'rgba(59,130,246,0.15)', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }}
        />
      </div>
      <div className="text-center space-y-1">
        <p className="font-semibold text-slate-200">Analysing biometrics…</p>
        <p className="text-xs text-slate-500">OCR · Face matching · Liveness check</p>
      </div>

      {/* Animated processing steps */}
      <div className="space-y-2 w-full max-w-xs">
        {['Extracting document text', 'Comparing facial descriptors', 'Generating verification report'].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{
                background: '#3b82f6',
                boxShadow: '0 0 6px rgba(59,130,246,0.7)',
                animation: `pulse 1.5s ease-in-out ${i * 0.4}s infinite`,
              }}
            />
            <span className="text-xs text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StepResults({ result, error, loading, onReset }: Props) {
  if (loading) return <Spinner />;

  if (error) {
    return (
      <div className="space-y-5">
        <div
          className="rounded-xl p-6 text-center"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', boxShadow: '0 0 50px rgba(239,68,68,0.06)' }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)' }}
          >
            <svg className="w-7 h-7" style={{ color: '#f87171' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 className="font-semibold text-lg mb-1" style={{ color: '#f87171' }}>Verification Error</h3>
          <p className="text-sm text-slate-400">{error}</p>
        </div>
        <ResetButton onClick={onReset} label="↺  Try Again" />
      </div>
    );
  }

  if (!result) return null;

  const success = result.status === 'SUCCESS';
  const pct     = parseFloat(result.biometricMatchConfidence);

  return (
    <div className="space-y-4">

      {/* Status banner */}
      <div
        className="rounded-xl p-6 text-center"
        style={
          success
            ? { background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.28)', boxShadow: '0 0 60px rgba(16,185,129,0.07)' }
            : { background: 'rgba(239,68,68,0.08)',   border: '1px solid rgba(239,68,68,0.28)',   boxShadow: '0 0 60px rgba(239,68,68,0.06)' }
        }
      >
        {/* Icon */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={
            success
              ? { background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', boxShadow: '0 0 30px rgba(16,185,129,0.2)' }
              : { background: 'rgba(239,68,68,0.12)',   border: '1px solid rgba(239,68,68,0.35)',   boxShadow: '0 0 30px rgba(239,68,68,0.15)' }
          }
        >
          {success ? (
            <svg className="w-8 h-8" style={{ color: '#34d399' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          ) : (
            <svg className="w-8 h-8" style={{ color: '#f87171' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        <h3
          className="text-xl font-bold mb-1"
          style={{ color: success ? '#34d399' : '#f87171' }}
        >
          {success ? 'Identity Verified' : 'Verification Failed'}
        </h3>
        <p className="text-sm text-slate-400">
          {success
            ? 'The selfie matches the ID document with sufficient biometric confidence.'
            : 'Face match score is below the acceptance threshold. Try again in better lighting.'}
        </p>
      </div>

      {/* Biometric score */}
      <div className="kyc-panel p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">Biometric Score</p>

        <div className="flex items-end justify-between">
          <span className="text-sm text-slate-400">Face match confidence</span>
          <span
            className="text-2xl font-bold tabular-nums"
            style={{ color: success ? '#34d399' : '#f87171' }}
          >
            {result.biometricMatchConfidence}
          </span>
        </div>

        {/* Animated confidence bar */}
        <div
          className="w-full rounded-full h-2 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.07)' }}
        >
          <div
            className="bar-fill h-2 rounded-full"
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: success
                ? 'linear-gradient(90deg,#10b981,#34d399)'
                : 'linear-gradient(90deg,#ef4444,#f87171)',
              boxShadow: success
                ? '0 0 10px rgba(16,185,129,0.5)'
                : '0 0 10px rgba(239,68,68,0.4)',
            }}
          />
        </div>

        {/* Threshold indicator */}
        <div className="flex justify-between text-xs text-slate-600">
          <span>0%</span>
          <span style={{ color: 'rgba(59,130,246,0.7)' }}>▲ 50% threshold</span>
          <span>100%</span>
        </div>
      </div>

      {/* Extracted document data */}
      <div className="kyc-panel p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">Extracted Document Data</p>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Full Name',      value: result.extractedDocumentData.fields.fullName, mono: false },
            { label: 'ID Number',      value: result.extractedDocumentData.fields.idNumber,  mono: true  },
            { label: 'OCR Confidence', value: result.extractedDocumentData.ocrConfidence,    mono: false },
            ...(result.recordId ? [{ label: 'Record ID', value: result.recordId, mono: true }] : []),
          ].map(({ label, value, mono }) => (
            <div key={label} className="space-y-0.5">
              <p className="text-xs text-slate-600">{label}</p>
              <p
                className={`text-sm font-medium text-slate-200 ${mono ? 'font-mono' : ''} ${label === 'Record ID' ? 'truncate text-xs' : ''}`}
              >
                {value ?? <span className="text-slate-600">—</span>}
              </p>
            </div>
          ))}
        </div>

        {/* Raw OCR lines */}
        {result.extractedDocumentData.lines.length > 0 && (
          <details className="mt-1">
            <summary
              className="text-xs cursor-pointer select-none transition-colors"
              style={{ color: '#475569' }}
              onMouseOver={e => (e.currentTarget.style.color = '#94a3b8')}
              onMouseOut={e  => (e.currentTarget.style.color = '#475569')}
            >
              Raw OCR output ({result.extractedDocumentData.lines.length} lines)
            </summary>
            <pre
              className="mt-2 text-xs rounded-lg p-3 overflow-auto max-h-32"
              style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', color: '#64748b' }}
            >
              {result.extractedDocumentData.lines.join('\n')}
            </pre>
          </details>
        )}
      </div>

      <ResetButton onClick={onReset} label="↺  Start New Verification" />
    </div>
  );
}

function ResetButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#94a3b8',
      }}
      onMouseOver={e => {
        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.09)';
        (e.currentTarget as HTMLButtonElement).style.color = '#f1f5f9';
      }}
      onMouseOut={e => {
        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)';
        (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8';
      }}
    >
      {label}
    </button>
  );
}
