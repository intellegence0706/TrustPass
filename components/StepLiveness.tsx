'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Script from 'next/script';

interface Props { onComplete: (selfieBlob: Blob) => void }

const REQUIRED_BLINKS = 2;
const EAR_THRESHOLD   = 0.22;
interface Point { x: number; y: number }

function eyeAspectRatio(eye: Point[]) {
  const A = Math.hypot(eye[1].x - eye[5].x, eye[1].y - eye[5].y);
  const B = Math.hypot(eye[2].x - eye[4].x, eye[2].y - eye[4].y);
  const C = Math.hypot(eye[0].x - eye[3].x, eye[0].y - eye[3].y);
  return (A + B) / (2.0 * C);
}

export default function StepLiveness({ onComplete }: Props) {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef<number>(0);

  const blinkCountRef = useRef(0);
  const eyesClosedRef = useRef(false);
  const capturedRef   = useRef(false);

  const [faceApiReady, setFaceApiReady] = useState(false);
  const [blinkCount,   setBlinkCount]   = useState(0);
  const [instruction,  setInstruction]  = useState('Starting camera…');
  const [faceVisible,  setFaceVisible]  = useState(false);
  const [cameraError,  setCameraError]  = useState<string | null>(null);

  // ── Webcam ──────────────────────────────────────────────────────────────────
  const startWebcam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
    } catch {
      setCameraError('Camera access denied. Allow camera permissions and refresh.');
    }
  }, []);

  useEffect(() => {
    startWebcam();
    return () => {
      cancelAnimationFrame(rafRef.current);
      const v = videoRef.current;
      if (v?.srcObject) (v.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    };
  }, [startWebcam]);

  useEffect(() => {
    const video = videoRef.current, canvas = overlayRef.current;
    if (!video || !canvas) return;
    const sync = () => { canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480; };
    video.addEventListener('loadedmetadata', sync);
    return () => video.removeEventListener('loadedmetadata', sync);
  }, []);

  // ── Selfie capture ──────────────────────────────────────────────────────────
  const captureSelfie = useCallback(() => {
    if (capturedRef.current || !videoRef.current) return;
    capturedRef.current = true;
    cancelAnimationFrame(rafRef.current);
    const snap = document.createElement('canvas');
    snap.width  = videoRef.current.videoWidth;
    snap.height = videoRef.current.videoHeight;
    snap.getContext('2d')!.drawImage(videoRef.current, 0, 0);
    snap.toBlob(blob => { if (blob) onComplete(blob); }, 'image/jpeg', 0.92);
    (videoRef.current.srcObject as MediaStream | null)?.getTracks().forEach(t => t.stop());
  }, [onComplete]);

  // ── Detection loop ──────────────────────────────────────────────────────────
  const startDetectionLoop = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const faceapi = (window as any).faceapi;
    if (!faceapi || !videoRef.current || !overlayRef.current) return;

    const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
    setInstruction('Position your face in the frame and blink naturally.');

    async function tick() {
      if (!videoRef.current || !overlayRef.current) return;
      const detection = await faceapi.detectSingleFace(videoRef.current, options).withFaceLandmarks();
      const ctx = overlayRef.current.getContext('2d')!;
      ctx.clearRect(0, 0, overlayRef.current.width, overlayRef.current.height);

      if (detection) {
        setFaceVisible(true);
        const displaySize = { width: overlayRef.current.width, height: overlayRef.current.height };
        faceapi.draw.drawFaceLandmarks(overlayRef.current, faceapi.resizeResults(detection, displaySize));

        const positions: Point[] = detection.landmarks.positions;
        const avgEAR = (eyeAspectRatio(positions.slice(36, 42)) + eyeAspectRatio(positions.slice(42, 48))) / 2;

        if (avgEAR < EAR_THRESHOLD && !eyesClosedRef.current) {
          eyesClosedRef.current = true;
        } else if (avgEAR >= EAR_THRESHOLD && eyesClosedRef.current) {
          eyesClosedRef.current = false;
          blinkCountRef.current += 1;
          setBlinkCount(blinkCountRef.current);
          if (blinkCountRef.current >= REQUIRED_BLINKS) {
            setInstruction('✓ Liveness confirmed! Capturing selfie…');
            captureSelfie();
            return;
          }
          const rem = REQUIRED_BLINKS - blinkCountRef.current;
          setInstruction(`Blink detected! ${rem} more blink${rem !== 1 ? 's' : ''} needed.`);
        }
      } else {
        setFaceVisible(false);
        setInstruction('No face detected — center your face in the frame.');
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [captureSelfie]);

  const handleFaceApiLoad = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const faceapi = (window as any).faceapi;
    setInstruction('Loading biometric models…');
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
      faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
    ]);
    setFaceApiReady(true);
    setInstruction('Models ready — center your face and blink.');
  }, []);

  useEffect(() => {
    if (!faceApiReady) return;
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 3) { startDetectionLoop(); return; }
    const onCanPlay = () => startDetectionLoop();
    video.addEventListener('canplay', onCanPlay, { once: true });
    return () => video.removeEventListener('canplay', onCanPlay);
  }, [faceApiReady, startDetectionLoop]);

  // ── Render ──────────────────────────────────────────────────────────────────
  const confirmed = blinkCount >= REQUIRED_BLINKS;

  return (
    <div className="space-y-5">
      <Script src="/face-api.js" strategy="afterInteractive" onLoad={handleFaceApiLoad} />

      <div>
        <h2 className="text-xl font-semibold text-slate-100">Liveness Verification</h2>
        <p className="text-sm text-slate-500 mt-1">
          Prove you&apos;re a real person — not a photo or deepfake.
          Blink <span style={{ color: '#93c5fd', fontWeight: 600 }}>{REQUIRED_BLINKS} times</span> when prompted.
        </p>
      </div>

      {cameraError ? (
        <div
          className="rounded-xl p-6 text-center text-sm"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}
        >
          <svg className="w-8 h-8 mx-auto mb-3 opacity-60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
          {cameraError}
        </div>
      ) : (
        /* Video frame with biometric scan UI */
        <div
          className="relative rounded-xl overflow-hidden aspect-[4/3]"
          style={{
            background: '#000',
            border: faceVisible
              ? '1.5px solid rgba(59,130,246,0.55)'
              : '1.5px solid rgba(255,255,255,0.07)',
            boxShadow: faceVisible
              ? '0 0 30px rgba(59,130,246,0.2), inset 0 0 30px rgba(59,130,246,0.04)'
              : 'none',
            transition: 'border-color 0.3s, box-shadow 0.3s',
          }}
        >
          <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" muted playsInline />
          <canvas ref={overlayRef} className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none" />

          {/* Horizontal scan beam */}
          {!confirmed && (
            <div
              className="scan-video-beam absolute left-0 right-0 h-px pointer-events-none"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.55), rgba(99,102,241,0.55), transparent)' }}
            />
          )}

          {/* Corner scan brackets */}
          {(['tl','tr','bl','br'] as const).map(pos => (
            <div
              key={pos}
              className="absolute w-7 h-7 pointer-events-none"
              style={{
                top:    pos.startsWith('t') ? 12 : undefined,
                bottom: pos.startsWith('b') ? 12 : undefined,
                left:   pos.endsWith('l')   ? 12 : undefined,
                right:  pos.endsWith('r')   ? 12 : undefined,
                borderTop:    pos.startsWith('t') ? '2px solid #3b82f6' : undefined,
                borderBottom: pos.startsWith('b') ? '2px solid #3b82f6' : undefined,
                borderLeft:   pos.endsWith('l')   ? '2px solid #3b82f6' : undefined,
                borderRight:  pos.endsWith('r')   ? '2px solid #3b82f6' : undefined,
                opacity: faceVisible ? 1 : 0.35,
                transition: 'opacity 0.3s',
              }}
            />
          ))}

          {/* Confirmed overlay */}
          {confirmed && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.12)', backdropFilter: 'blur(2px)' }}
            >
              <div
                className="flex flex-col items-center gap-2"
                style={{ color: '#34d399' }}
              >
                <svg className="w-12 h-12" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-semibold">Liveness Confirmed</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Status pill */}
      <div className="flex items-center justify-center">
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
          style={{
            background: confirmed
              ? 'rgba(16,185,129,0.1)'
              : faceVisible
              ? 'rgba(59,130,246,0.1)'
              : 'rgba(255,255,255,0.05)',
            border: confirmed
              ? '1px solid rgba(16,185,129,0.3)'
              : faceVisible
              ? '1px solid rgba(59,130,246,0.3)'
              : '1px solid rgba(255,255,255,0.08)',
            color: confirmed ? '#34d399' : faceVisible ? '#93c5fd' : '#475569',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: confirmed ? '#34d399' : faceVisible ? '#3b82f6' : '#475569' }}
          />
          {instruction}
        </div>
      </div>

      {/* Blink progress */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-xs font-medium text-slate-500">Blink progress</span>
        <div className="flex gap-2.5">
          {Array.from({ length: REQUIRED_BLINKS }).map((_, i) => (
            <div
              key={i}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-400 ${blinkCount > i ? 'blink-confirmed' : ''}`}
              style={
                blinkCount > i
                  ? { background: 'linear-gradient(135deg,#2563eb,#4f46e5)', border: '1px solid rgba(59,130,246,0.5)' }
                  : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }
              }
            >
              {blinkCount > i && (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          ))}
        </div>
        <span className="text-xs text-slate-600">{blinkCount}/{REQUIRED_BLINKS}</span>
      </div>
    </div>
  );
}
