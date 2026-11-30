import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    authorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    authorRole: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    company: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    projectRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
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
    collection: 'testimonials',
  }
);

testimonialSchema.index({ isDeleted: 1, status: 1, displayOrder: 1 });

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);

