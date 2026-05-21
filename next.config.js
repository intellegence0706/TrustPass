/** @type {import('next').NextConfig} */
const nextConfig = {
  // Prevent webpack from bundling native Node.js modules used in API routes
  serverExternalPackages: ['@napi-rs/canvas', '@vladmandic/face-api', 'tesseract.js'],

  // Fallback for Next.js versions < 14.2
  experimental: {
    serverComponentsExternalPackages: ['@napi-rs/canvas', '@vladmandic/face-api', 'tesseract.js'],
  },
};

module.exports = nextConfig;
