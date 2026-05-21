/**
 * Sets up face-api.js model weights in ./public/models/
 * and copies the browser bundle to ./public/face-api.js
 *
 * Strategy 1: Copy from node_modules (no network required — preferred)
 * Strategy 2: Download individual weight files from GitHub as fallback
 *
 * Run: npm run setup
 */

const path  = require('path');
const fs    = require('fs');
const https = require('https');

const PUBLIC_DIR     = path.join(__dirname, '../public');
const MODELS_DIR     = path.join(PUBLIC_DIR, 'models');
const NM_FACE_API    = path.join(__dirname, '../node_modules/@vladmandic/face-api');
const NM_MODELS_DIR  = path.join(NM_FACE_API, 'model');
const NM_BUNDLE      = path.join(NM_FACE_API, 'dist', 'face-api.js');
const PUBLIC_BUNDLE  = path.join(PUBLIC_DIR, 'face-api.js');

if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });

// ── Step 1: Copy browser bundle ──────────────────────────────────────────────

function copyBundle() {
  if (!fs.existsSync(NM_BUNDLE)) {
    console.warn('  ⚠  face-api browser bundle not found in node_modules. Run npm install first.');
    return;
  }
  fs.copyFileSync(NM_BUNDLE, PUBLIC_BUNDLE);
  console.log('  ✓  public/face-api.js');
}

// ── Step 2a: Copy models from node_modules ───────────────────────────────────

function copyModelsFromNodeModules() {
  if (!fs.existsSync(NM_MODELS_DIR)) return false;
  const files = fs.readdirSync(NM_MODELS_DIR);
  if (files.length === 0) return false;

  console.log('Copying model weights from node_modules…');
  for (const file of files) {
    fs.copyFileSync(path.join(NM_MODELS_DIR, file), path.join(MODELS_DIR, file));
    console.log(`  ✓  ${file}`);
  }
  return true;
}

// ── Step 2b: Download from GitHub ───────────────────────────────────────────

const GITHUB_BASE = 'https://raw.githubusercontent.com/vladmandic/face-api/master/model';

// Backend: ssdMobilenetv1 + faceLandmark68 + faceRecognition
// Browser liveness: tinyFaceDetector + faceLandmark68
const MODEL_FILES = [
  'ssd_mobilenetv1_model-weights_manifest.json',
  'ssd_mobilenetv1_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);

    const get = (targetUrl) => {
      https.get(targetUrl, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          file.close(() => fs.unlink(dest, () => {}));
          // Restart with a fresh stream for the redirect
          const newFile = fs.createWriteStream(dest);
          return https.get(res.headers.location, (r) => { r.pipe(newFile); newFile.on('finish', () => { newFile.close(); resolve(); }); });
        }
        if (res.statusCode !== 200) {
          file.close(() => fs.unlink(dest, () => {}));
          return reject(new Error(`HTTP ${res.statusCode} for ${path.basename(dest)}`));
        }
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
    };

    get(url);
  });
}

async function downloadModelsFromGitHub() {
  console.log('Downloading model weights from GitHub…');
  for (const file of MODEL_FILES) {
    const dest = path.join(MODELS_DIR, file);
    if (fs.existsSync(dest)) {
      console.log(`  –  ${file} (exists, skipping)`);
      continue;
    }
    process.stdout.write(`  ↓  ${file}…`);
    await downloadFile(`${GITHUB_BASE}/${file}`, dest);
    console.log(' done');
  }
}

// ── Main ─────────────────────────────────────────────────────────────────────

(async () => {
  console.log('\n=== TrustPass model setup ===\n');

  console.log('[1/2] Copying face-api browser bundle…');
  copyBundle();

  console.log('\n[2/2] Setting up model weights…');
  const copied = copyModelsFromNodeModules();
  if (!copied) {
    console.log('node_modules source not found — downloading from GitHub instead…');
    await downloadModelsFromGitHub();
  }

  console.log('\n✅  Setup complete.  Run: npm run dev\n');
})().catch((err) => {
  console.error('\n❌  Setup failed:', err.message);
  process.exit(1);
});
