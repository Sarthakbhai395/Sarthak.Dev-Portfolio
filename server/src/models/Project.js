import mongoose from 'mongoose';

const imageAssetSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
    caption: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    overview: { type: String, trim: true, default: '' },
    problemStatement: { type: String, trim: true, default: '' },
    solution: { type: String, trim: true, default: '' },
    contribution: { type: String, trim: true, default: '' },
    role: { type: String, trim: true, default: 'Full Stack Developer' },
    developmentPeriod: { type: String, trim: true, default: '' },
    responsibilities: [{ type: String, trim: true }],
    techStack: [{ type: String, trim: true }],
    features: [{ type: String, trim: true }],
    challenges: { type: String, trim: true, default: '' },
    verifiedResults: { type: String, trim: true, default: '' },
    liveUrl: { type: String, trim: true, default: '' },
    repoUrl: { type: String, trim: true, default: '' },
    thumbnail: { type: imageAssetSchema, default: () => ({}) },
    gallery: [imageAssetSchema],
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

projectSchema.index({ title: 'text', shortDescription: 'text', techStack: 'text', category: 'text' });
projectSchema.index({ isDeleted: 1, status: 1, featured: -1, displayOrder: 1, createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);

