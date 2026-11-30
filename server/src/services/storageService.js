import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { env, hasCloudinaryConfig } from '../config/env.js';
import { detectImageSignature, generateSafeFilename, isPdfBuffer } from '../utils/fileSecurity.js';
import { ApiError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

if (hasCloudinaryConfig()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });
}

export async function storeImageUpload(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new ApiError(400, 'Image file is required.');
  }

  const detected = detectImageSignature(file.buffer);
  if (!detected) {
    throw new ApiError(400, 'Unsupported or invalid image format. Allowed: PNG, JPEG, WebP.');
  }

  const safeName = generateSafeFilename(detected.ext);

  if (hasCloudinaryConfig() && !env.isTest) {
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: 'sarthak-portfolio/images',
      public_id: safeName.replace(detected.ext, ''),
      resource_type: 'image',
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      resourceType: 'image',
      filename: safeName,
      mimeType: detected.mime,
      sizeBytes: file.buffer.length,
    };
  }

  const dir = path.join(UPLOADS_ROOT, 'images');
  await fs.promises.mkdir(dir, { recursive: true });
  const targetPath = path.join(dir, safeName);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/images/${safeName}`,
    publicId: `local/images/${safeName}`,
    provider: 'local',
    resourceType: 'image',
    filename: safeName,
    mimeType: detected.mime,
    sizeBytes: file.buffer.length,
  };
}

export async function storeResumeUpload(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new ApiError(400, 'Resume PDF file is required.');
  }

  if (!isPdfBuffer(file.buffer)) {
    throw new ApiError(400, 'Invalid PDF signature. Only genuine PDF documents are accepted.');
  }

  const safeName = generateSafeFilename('.pdf');

  if (hasCloudinaryConfig() && !env.isTest) {
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: 'sarthak-portfolio/resumes',
      public_id: safeName.replace('.pdf', ''),
      resource_type: 'raw',
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      resourceType: 'raw',
      filename: safeName,
      mimeType: 'application/pdf',
      sizeBytes: file.buffer.length,
    };
  }

  const dir = path.join(UPLOADS_ROOT, 'resumes');
  await fs.promises.mkdir(dir, { recursive: true });
  const targetPath = path.join(dir, safeName);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/resumes/${safeName}`,
    publicId: `local/resumes/${safeName}`,
    provider: 'local',
    resourceType: 'raw',
    filename: safeName,
    mimeType: 'application/pdf',
    sizeBytes: file.buffer.length,
  };
}

export async function removeStoredAsset(asset) {
  if (!asset) return;
  if (asset.provider === 'cloudinary' && hasCloudinaryConfig() && asset.publicId) {
    await cloudinary.uploader
      .destroy(asset.publicId, { resource_type: asset.resourceType || 'image' })
      .catch(() => null);
    return;
  }

  if (asset.provider === 'local' && asset.url?.startsWith('/uploads/')) {
    const relative = asset.url.replace(/^\/uploads\//, '');
    const candidate = path.resolve(UPLOADS_ROOT, relative);
    if (candidate.startsWith(UPLOADS_ROOT + path.sep)) {
      await fs.promises.unlink(candidate).catch(() => null);
    }
  }
}

