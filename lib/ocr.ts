import Tesseract from 'tesseract.js';
import type { OcrResult } from './types';

export async function extractText(imageBuffer: Buffer): Promise<OcrResult> {
  const { data } = await Tesseract.recognize(imageBuffer, 'eng', {
    logger: () => {},
  });

  const lines = data.text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 1);

  const raw = data.text;

  // Best-effort field extraction — covers most MRZ-style government IDs
  const nameMatch = raw.match(/(?:name|full\s*name)[:\s]+([A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)+)/i);
  const idMatch   = raw.match(/\b([A-Z0-9]{6,20})\b/);

  return {
    rawText:    raw,
    lines,
    confidence: data.confidence,
    extracted: {
      fullName: nameMatch?.[1]?.trim() ?? null,
      idNumber: idMatch?.[1]?.trim() ?? null,
    },
  };
}
