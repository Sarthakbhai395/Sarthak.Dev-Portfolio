import mongoose from 'mongoose';

const processStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: String, trim: true, required: true },
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const siteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      default: 'Sarthak Bhatnagar',
    },
    professionalTitle: {
      type: String,
      required: true,
      trim: true,
      default: 'Full Stack Developer | MERN & MEAN Stack Developer',
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'limited', 'unavailable'],
      default: 'available',
    },
    availabilityLabel: {
      type: String,
      trim: true,
      default: 'Available for Full Stack Roles & Select Projects',
    },
    heroHeadline: {
      type: String,
      trim: true,
      default: 'Engineering scalable full-stack web systems.',
    },
    heroSubheadline: {
      type: String,
      trim: true,
      default: 'MERN & MEAN Stack Developer · REST APIs · Database-Driven Applications',
    },
    introSummary: {
      type: String,
      trim: true,
      default: '',
    },
    aboutBio: {
      type: String,
      trim: true,
      default: '',
    },
    developmentPhilosophy: {
      type: String,
      trim: true,
      default: '',
    },
    professionalInterests: [{ type: String, trim: true }],
    developmentProcess: [processStepSchema],
    profileImage: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      alt: { type: String, trim: true, default: 'Sarthak Bhatnagar profile' },
    },
    resume: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      filename: { type: String, trim: true, default: 'sarthak-bhatnagar-resume.pdf' },
      provider: { type: String, enum: ['cloudinary', 'local', ''], default: '' },
      updatedAt: { type: Date, default: null },
    },
    contactEmail: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'India',
    },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      x: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },
  },
  {
    timestamps: true,
    collection: 'siteSettings',
  }
);

export const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);

