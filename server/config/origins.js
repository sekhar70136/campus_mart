import 'dotenv/config';

const publicUrl = process.env.CLIENT_URLS || process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL;
if (process.env.NODE_ENV === 'production' && !publicUrl) {
  throw new Error('Set CLIENT_URL to the public HTTPS origin');
}

const origins = publicUrl || 'http://localhost:5173,http://localhost:5174';
const configuredClientUrls = (origins)
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);

export const clientUrls = Array.from(
  new Set(
    configuredClientUrls.flatMap((url) => {
      const normalizedUrl = url.replace(/\/$/, '');
      return [
        normalizedUrl,
        normalizedUrl.replace('localhost', '127.0.0.1'),
        normalizedUrl.replace('127.0.0.1', 'localhost'),
      ];
    })
  )
);
