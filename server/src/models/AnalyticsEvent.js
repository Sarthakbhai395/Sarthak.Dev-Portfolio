import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: ['project_visit', 'resume_download', 'page_view', 'contact_submit'],
      index: true,
    },
    targetSlug: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    path: {
      type: String,
      trim: true,
      default: '/',
    },
    referrer: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
    collection: 'analyticsEvents',
  }
);

analyticsEventSchema.index({ eventType: 1, timestamp: -1 });

export const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);

