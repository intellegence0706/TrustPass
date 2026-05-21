'use client';

import { useRef, useState, useCallback, DragEvent } from 'react';

interface Props {
  selectedFile: File | null;
  onFileSelected: (file: File) => void;
  onNext: () => void;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB   = 5;

export default function StepUpload({ selectedFile, onFileSelected, onNext }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview,   setPreview]   = useState<string | null>(null);
  const [dragOver,  setDragOver]  = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    setFileError(null);
    if (!ACCEPTED.includes(file.type)) {
      setFileError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setFileError(`File must be under ${MAX_MB} MB.`);
      return;
    }
    setPreview(URL.createObjectURL(file));
    onFileSelected(file);
  }, [onFileSelected]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const onDrop = useCallback((e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const enabled = !!selectedFile && !fileError;

  return (
    <div className="space-y-5">

      {/* Heading */}
      <div>
        <h2 className="text-xl font-semibold text-slate-100">Upload Your ID Document</h2>
        <p className="text-sm text-slate-500 mt-1">
          Passport · National ID · Driver&apos;s License &nbsp;·&nbsp; JPEG / PNG / WebP &nbsp;·&nbsp; max {MAX_MB} MB
        </p>
      </div>

      {/* Drop zone */}
      <label
        htmlFor="id-input"
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className="flex flex-col items-center justify-center w-full h-52 rounded-xl cursor-pointer transition-all duration-300 overflow-hidden"
        style={{
          background: dragOver
            ? 'rgba(37,99,235,0.12)'
            : preview
            ? 'rgba(15,23,42,0.6)'
            : 'rgba(59,130,246,0.04)',
          border: dragOver
            ? '1.5px dashed #3b82f6'
            : preview
            ? '1.5px solid rgba(59,130,246,0.35)'
            : '1.5px dashed rgba(59,130,246,0.22)',
          boxShadow: dragOver
            ? '0 0 40px rgba(59,130,246,0.18), inset 0 0 40px rgba(59,130,246,0.06)'
            : 'none',
        }}
      >
        <input
          id="id-input"
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onInputChange}
        />

        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="ID preview" className="h-full w-full object-contain p-3" />
        ) : (
          <div className="flex flex-col items-center gap-4">
            {/* Upload icon in glowing box */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.25)',
                boxShadow: '0 0 20px rgba(59,130,246,0.12)',
              }}
            >
              <svg className="w-8 h-8" style={{ color: '#60a5fa' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 10l-4-4-4 4M12 6v10" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-200">Click or drag to upload your ID</p>
              <p className="text-xs text-slate-600 mt-1">All image formats supported</p>
            </div>
          </div>
        )}
      </label>

      {/* File error */}
      {fileError && (
        <div
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {fileError}
        </div>
      )}

      {/* File accepted */}
      {selectedFile && !fileError && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.22)' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(16,185,129,0.15)' }}
          >
            <svg className="w-4 h-4" style={{ color: '#34d399' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-emerald-400 truncate">{selectedFile.name}</p>
            <p className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB — ready to process</p>
          </div>
        </div>
      )}

      {/* Continue button */}
      <button
        onClick={onNext}
        disabled={!enabled}
        className="btn-primary relative w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300"
      >
        <span className="relative z-10">Continue to Liveness Check →</span>
      </button>

      {/* Helper hint */}
      <p className="text-center text-xs text-slate-600">
        Your document image is encrypted in transit and never stored on our servers.
      </p>
    </div>
  );
}
