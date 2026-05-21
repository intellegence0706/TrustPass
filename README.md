# TrustPass — Open eKYC Identity Verification Pipeline

A full-stack identity verification portal built with **Next.js 14** and **Supabase**. It mimics real biometric onboarding workflows by combining document OCR with live face matching and webcam liveness detection.

---

## How It Works

```
Browser (webcam + file upload)
         │
         │  POST /api/verify  (multipart/form-data)
         ▼
Next.js API Route (Node.js runtime)
   ├── Tesseract.js  →  Extract text & fields from ID card
   └── face-api.js   →  128-d face descriptor comparison
                               │
                               ▼
                         Supabase (PostgreSQL)
                         verifications table
```

**Liveness detection** runs in the browser using the TinyFaceDetector model and Eye Aspect Ratio (EAR) blink tracking — the user must blink twice before the selfie is captured. This prevents printed-photo attacks without requiring server round-trips.

**No biometric data is ever stored.** Images are loaded into memory Buffers, processed, and garbage-collected. Only the match score and extracted text fields are written to the database.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | Supabase (PostgreSQL) |
| Face detection | @vladmandic/face-api + canvas |
| OCR | Tesseract.js |
| Styling | Tailwind CSS |
| Language | TypeScript |

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Download face-api model weights

```bash
npm run setup
```

This copies the model `.weights` files and the browser bundle to `public/`. No network required if `node_modules/@vladmandic/face-api/model/` exists.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase project URL and keys. The app runs without Supabase — results just won't be persisted.

### 4. Create the database table

Run the migration in your Supabase SQL editor:

```bash
# With Supabase CLI:
supabase db push

# Or paste supabase/migrations/001_create_verifications.sql manually
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## API Reference

Full OpenAPI spec is in `swagger.yaml`. Quick summary:

### `POST /api/verify`

| Field | Type | Description |
|---|---|---|
| `idCard` | File (image) | Photo of government-issued ID |
| `selfie` | File (image) | Selfie captured after liveness check |

**Response:**
```json
{
  "status": "SUCCESS",
  "biometricMatchConfidence": "87.42%",
  "extractedDocumentData": {
    "lines": ["JOHN DOE", "ID: AB123456"],
    "fields": { "fullName": "John Doe", "idNumber": "AB123456" },
    "ocrConfidence": "91.3%"
  },
  "recordId": "uuid"
}
```

---

## Security Decisions

- **No image storage**: Uploaded files are read into `Buffer` objects and immediately GC'd. `fs` is never called.
- **Service role key isolation**: Supabase writes use the service role key, which only exists server-side and is never sent to the browser.
- **RLS enabled**: The `verifications` table has Row Level Security on by default — no public read access.
- **File validation**: MIME type and size are checked before processing begins.
- **Rate limiting**: The `/api/verify` endpoint is rate-limited to 20 requests per 15 minutes per IP (configurable in the route handler).
