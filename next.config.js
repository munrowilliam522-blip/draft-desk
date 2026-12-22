/** @type {import('next').NextConfig} */
module.exports = {
  // Photos are sized by scripts/images.mjs and by ESPN, so Vercel's metered image optimizer is never used.
  images: { unoptimized: true },
  async headers() {
    return [
      {
        // File names contain a hash of the photo, so browsers can keep them for good.
        source: '/_img/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}
