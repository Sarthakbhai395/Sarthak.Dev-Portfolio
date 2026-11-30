import mongoose from 'mongoose';

const adminSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    authMethod: {
      type: String,
      enum: ['password', 'google'],
      required: true,
    },
    ipHash: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    revokedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'adminSessions',
  }
);

export const AdminSession = mongoose.model('AdminSession', adminSessionSchema);

