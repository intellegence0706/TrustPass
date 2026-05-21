import { NextRequest, NextResponse } from 'next/server';
import { extractText } from '@/lib/ocr';
import { compareFaces, ensureModels } from '@/lib/faceMatch';
import { createServerClient } from '@/lib/supabase/server';
import type { VerificationPayload } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = (parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10)) * 1024 * 1024;

export async function POST(request: NextRequest) {
  // Ensure biometric models are loaded (singleton — loads once per server process)
  await ensureModels();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart form data.' }, { status: 400 });
  }

  const idCardFile = formData.get('idCard') as File | null;
  const selfieFile = formData.get('selfie') as File | null;

  if (!idCardFile || !selfieFile) {
    return NextResponse.json(
      { error: 'Both idCard and selfie image files are required.' },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(idCardFile.type) || !ALLOWED_TYPES.has(selfieFile.type)) {
    return NextResponse.json(
      { error: 'Files must be JPEG, PNG, or WebP.' },
      { status: 400 }
    );
  }

  if (idCardFile.size > MAX_BYTES || selfieFile.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `Each file must be under ${process.env.MAX_FILE_SIZE_MB || 5}MB.` },
      { status: 413 }
    );
  }

  // Read into Buffers — no temp files, nothing touches disk
  const [idBuffer, selfieBuffer] = await Promise.all([
    idCardFile.arrayBuffer().then((ab) => Buffer.from(ab)),
    selfieFile.arrayBuffer().then((ab) => Buffer.from(ab)),
  ]);

  try {
    // OCR and face matching run concurrently
    const [ocrResult, biometricResult] = await Promise.all([
      extractText(idBuffer),
      compareFaces(idBuffer, selfieBuffer),
    ]);

    const payload: VerificationPayload = {
      status: biometricResult.isVerified ? 'SUCCESS' : 'FAILED',
      biometricMatchConfidence: `${biometricResult.matchConfidence}%`,
      extractedDocumentData: {
        lines:         ocrResult.lines,
        fields:        ocrResult.extracted,
        ocrConfidence: `${ocrResult.confidence.toFixed(1)}%`,
      },
    };

    // Persist to Supabase (non-fatal if not configured)
    try {
      const supabase = createServerClient();
      const { data } = await supabase
        .from('verifications')
        .insert({
          full_name:        ocrResult.extracted.fullName,
          id_number:        ocrResult.extracted.idNumber,
          is_verified:      biometricResult.isVerified,
          confidence_score: biometricResult.matchConfidence,
          ocr_confidence:   ocrResult.confidence,
          status:           payload.status,
        })
        .select('id')
        .single();

      if (data) payload.recordId = data.id as string;
    } catch {
      // Supabase not configured — continue without persistence
    }

    return NextResponse.json(payload);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    const isFaceError = message.includes('No face detected');
    return NextResponse.json(
      { error: isFaceError ? message : 'Internal processing error during KYC pipeline.' },
      { status: isFaceError ? 422 : 500 }
    );
  }
}
