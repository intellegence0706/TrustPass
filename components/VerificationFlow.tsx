'use client';

import { useState, useCallback } from 'react';
import StepUpload from './StepUpload';
import StepLiveness from './StepLiveness';
import StepResults from './StepResults';
import type { VerificationPayload } from '@/lib/types';

type Step = 1 | 2 | 3;

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ProgressBar({ step }: { step: Step }) {
  const steps = ['Upload ID', 'Liveness Check', 'Results'];

  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((label, i) => {
        const n         = (i + 1) as Step;
        const active    = step === n;
        const completed = step > n;

        return (
          <div key={label} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500"
                style={
                  completed
                    ? { background: 'linear-gradient(135deg,#2563eb,#4f46e5)', boxShadow: '0 0 18px rgba(59,130,246,0.55)', color: '#fff' }
                    : active
                    ? { background: 'linear-gradient(135deg,#2563eb,#4f46e5)', boxShadow: '0 0 24px rgba(59,130,246,0.65), 0 0 0 4px rgba(59,130,246,0.2)', color: '#fff' }
                    : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#475569' }
                }
              >
                {completed ? <CheckIcon /> : n}
              </div>
              <span
                className="text-xs font-medium whitespace-nowrap"
                style={{ color: active ? '#93c5fd' : completed ? '#60a5fa' : '#475569' }}
              >
                {label}
              </span>
            </div>

            {i < steps.length - 1 && (
              <div
                className="flex-1 h-px mx-3 mb-5 transition-all duration-700"
                style={{
                  background: completed
                    ? 'linear-gradient(90deg,#3b82f6,#6366f1)'
                    : 'rgba(255,255,255,0.07)',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function VerificationFlow() {
  const [step,    setStep]    = useState<Step>(1);
  const [idFile,  setIdFile]  = useState<File | null>(null);
  const [result,  setResult]  = useState<VerificationPayload | null>(null);
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleIdSelected = useCallback((file: File) => setIdFile(file), []);

  const handleLivenessComplete = useCallback(async (selfieBlob: Blob) => {
    if (!idFile) return;
    setStep(3);
    setLoading(true);
    setError(null);

    try {
      const body = new FormData();
      body.append('idCard', idFile);
      body.append('selfie', selfieBlob, 'selfie.jpg');

      const res  = await fetch('/api/verify', { method: 'POST', body });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      setResult(data as VerificationPayload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [idFile]);

  const reset = useCallback(() => {
    setStep(1); setIdFile(null); setResult(null); setError(null); setLoading(false);
  }, []);

  return (
    <div>
      <ProgressBar step={step} />

      {step === 1 && (
        <StepUpload selectedFile={idFile} onFileSelected={handleIdSelected} onNext={() => setStep(2)} />
      )}
      {step === 2 && <StepLiveness onComplete={handleLivenessComplete} />}
      {step === 3 && <StepResults result={result} error={error} loading={loading} onReset={reset} />}
    </div>
  );
}
