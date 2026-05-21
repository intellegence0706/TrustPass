import path from 'path';
import type { BiometricResult } from './types';

// Dynamic imports keep these out of the webpack client bundle
let faceapi: typeof import('@vladmandic/face-api') | null = null;
let loadImage: ((src: Buffer) => Promise<unknown>) | null = null;
let modelsLoaded = false;

async function init() {
  if (faceapi && loadImage) return;

  const [fa, cv] = await Promise.all([
    import('@vladmandic/face-api'),
    import('@napi-rs/canvas'),
  ]);

  faceapi = fa;
  loadImage = cv.loadImage as (src: Buffer) => Promise<unknown>;

  // Patch face-api to use @napi-rs/canvas instead of browser DOM
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fa.env.monkeyPatch({ Canvas: cv.Canvas, Image: cv.Image, ImageData: cv.ImageData } as any);
}

// Singleton — models load once per server process, not per request
let modelLoadPromise: Promise<void> | null = null;

export function ensureModels(): Promise<void> {
  if (!modelLoadPromise) modelLoadPromise = loadModels();
  return modelLoadPromise;
}

async function loadModels() {
  await init();
  if (modelsLoaded || !faceapi) return;

  const modelPath = path.join(process.cwd(), 'public', 'models');
  await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath);
  modelsLoaded = true;
}

async function extractDescriptor(imageBuffer: Buffer): Promise<Float32Array | null> {
  if (!faceapi || !loadImage) throw new Error('face-api not initialised');

  const img = await loadImage(imageBuffer);
  const detection = await faceapi
    .detectSingleFace(img as never, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  return detection?.descriptor ?? null;
}

export async function compareFaces(
  idBuffer: Buffer,
  selfieBuffer: Buffer
): Promise<BiometricResult> {
  const [idDescriptor, selfieDescriptor] = await Promise.all([
    extractDescriptor(idBuffer),
    extractDescriptor(selfieBuffer),
  ]);

  if (!idDescriptor)     throw new Error('No face detected in ID card image');
  if (!selfieDescriptor) throw new Error('No face detected in selfie');

  // Euclidean distance between 128-d L2-normalised descriptors:
  //   0.0 → identical  |  ~0.5 → threshold  |  >0.6 → likely different people
  const THRESHOLD = parseFloat(process.env.FACE_MATCH_THRESHOLD || '0.5');
  const distance  = faceapi!.euclideanDistance(idDescriptor, selfieDescriptor);

  const matchConfidence = parseFloat(Math.max(0, (1 - distance) * 100).toFixed(2));
  const isVerified      = distance < THRESHOLD;

  return { distance, matchConfidence, isVerified };
}
