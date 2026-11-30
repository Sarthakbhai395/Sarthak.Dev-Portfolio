import crypto from 'node:crypto';

const IMAGE_SIGNATURES = [
  {
    mime: 'image/png',
    ext: '.png',
    match: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    mime: 'image/jpeg',
    ext: '.jpg',
    match: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mime: 'image/webp',
    ext: '.webp',
    match: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP',
  },
];

export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  for (const sig of IMAGE_SIGNATURES) {
    if (sig.match(buffer)) {
      return { mime: sig.mime, ext: sig.ext };
    }
  }
  return null;
}

export function isPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export function generateSafeFilename(ext) {
  const safeExt = typeof ext === 'string' && ext.startsWith('.') ? ext.toLowerCase() : '';
  return `${crypto.randomUUID()}${safeExt}`;
}

