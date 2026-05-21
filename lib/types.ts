export interface ExtractedFields {
  fullName: string | null;
  idNumber: string | null;
}

export interface OcrResult {
  rawText:    string;
  lines:      string[];
  confidence: number;
  extracted:  ExtractedFields;
}

export interface BiometricResult {
  distance:        number;
  matchConfidence: number;
  isVerified:      boolean;
}

export interface VerificationPayload {
  status:                   'SUCCESS' | 'FAILED';
  biometricMatchConfidence: string;
  extractedDocumentData: {
    lines:        string[];
    fields:       ExtractedFields;
    ocrConfidence: string;
  };
  recordId?: string;
}
