import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    provider: { type: String, enum: ['cloudinary', 'local'], required: true },
    resourceType: { type: String, enum: ['image', 'raw'], default: 'image' },
    filename: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true },
    alt: { type: String, trim: true, default: '' },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: true,
    collection: 'mediaAssets',
  }
);

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);

