import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    organizationImage: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      alt: { type: String, trim: true, default: '' },
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    employmentType: {
      type: String,
      trim: true,
      default: 'Full-Time',
    },
    startDateLabel: {
      type: String,
      required: true,
      trim: true,
    },
    endDateLabel: {
      type: String,
      required: true,
      trim: true,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    responsibilities: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
    contributions: [{ type: String, trim: true }],
    achievements: [{ type: String, trim: true }],
    relatedProjects: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
      index: true,
    },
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
    collection: 'experiences',
  }
);

experienceSchema.index({ isDeleted: 1, status: 1, displayOrder: 1 });

export const Experience = mongoose.model('Experience', experienceSchema);

