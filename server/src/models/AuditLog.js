import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actorEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'anonymous',
      index: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    resourceType: {
      type: String,
      trim: true,
      default: 'system',
    },
    resourceId: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['success', 'failure'],
      default: 'success',
      index: true,
    },
    detail: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    ipHash: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'auditLogs',
  }
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

