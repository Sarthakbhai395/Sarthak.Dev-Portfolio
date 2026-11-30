import bcrypt from 'bcryptjs';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Skill } from '../models/Skill.js';
import { Service } from '../models/Service.js';
import { Testimonial } from '../models/Testimonial.js';
import { Message } from '../models/Message.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { SeoMetadata } from '../models/SeoMetadata.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { MediaAsset } from '../models/MediaAsset.js';
import { AdminSession } from '../models/AdminSession.js';
import { AuditLog } from '../models/AuditLog.js';
import { User } from '../models/User.js';
import { hashClientIp, recordAuditLog } from '../services/authService.js';
import {
  removeStoredAsset,
  storeImageUpload,
  storeResumeUpload,
} from '../services/storageService.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export const getDashboardOverview = asyncHandler(async (_req, res) => {
  const [
    publishedProjects,
    draftProjects,
    totalEnquiries,
    unreadEnquiries,
    resumeDownloads,
    projectVisits,
    recentMessages,
    recentProjects,
    recentEvents,
  ] = await Promise.all([
    Project.countDocuments({ isDeleted: false, status: 'published' }),
    Project.countDocuments({ isDeleted: false, status: 'draft' }),
    Message.countDocuments({ isDeleted: false }),
    Message.countDocuments({ isDeleted: false, status: 'unread' }),
    AnalyticsEvent.countDocuments({ eventType: 'resume_download' }),
    AnalyticsEvent.countDocuments({ eventType: 'project_visit' }),
    Message.find({ isDeleted: false }).sort({ createdAt: -1 }).limit(5).lean(),
    Project.find({ isDeleted: false }).sort({ updatedAt: -1 }).limit(5).lean(),
    AnalyticsEvent.find({ eventType: { $in: ['project_visit', 'resume_download'] } })
      .sort({ timestamp: -1 })
      .limit(5)
      .lean(),
  ]);

  const recentActivities = [
    ...recentMessages.map((m) => ({
      id: `msg-${m._id}`,
      type: 'inquiry',
      title: `New inquiry from ${m.name}`,
      detail: m.subject,
      timestamp: m.createdAt,
    })),
    ...recentProjects.map((p) => ({
      id: `proj-${p._id}`,
      type: 'project',
      title: `Project updated: ${p.title}`,
      detail: `Status: ${p.status}`,
      timestamp: p.updatedAt,
    })),
    ...recentEvents.map((ev) => ({
      id: `ev-${ev._id}`,
      type: 'analytics',
      title:
        ev.eventType === 'resume_download'
          ? 'Resume PDF downloaded'
          : `Project viewed: ${ev.targetSlug || ev.path}`,
      detail: ev.path,
      timestamp: ev.timestamp,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  return sendSuccess(res, {
    message: 'Admin dashboard metrics.',
    data: {
      metrics: {
        publishedProjects,
        draftProjects,
        totalEnquiries,
        unreadEnquiries,
        resumeDownloads,
        projectVisits,
      },
      recentActivities,
    },
  });
});

// Projects CRUD
export const adminListProjects = asyncHandler(async (req, res) => {
  const includeDeleted = req.query.includeDeleted === 'true';
  const filter = includeDeleted ? {} : { isDeleted: false };
  const items = await Project.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
  return sendSuccess(res, { message: 'Projects retrieved.', data: items });
});

export const adminGetProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) throw new ApiError(404, 'Project not found.');
  return sendSuccess(res, { message: 'Project retrieved.', data: project });
});

export const adminCreateProject = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug) {
    payload.slug = slugify(payload.title);
  }
  const created = await Project.create(payload);
  return sendSuccess(res, { statusCode: 201, message: 'Project created.', data: created });
});

export const adminUpdateProject = asyncHandler(async (req, res) => {
  const updated = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Project not found.');
  return sendSuccess(res, { message: 'Project updated.', data: updated });
});

export const adminDeleteProject = asyncHandler(async (req, res) => {
  const updated = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date(), status: 'draft' } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Project not found.');
  return sendSuccess(res, { message: 'Project moved to trash.', data: updated });
});

export const adminRestoreProject = asyncHandler(async (req, res) => {
  const updated = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: false, deletedAt: null } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Project not found.');
  return sendSuccess(res, { message: 'Project restored.', data: updated });
});

// Experience CRUD
export const adminListExperience = asyncHandler(async (_req, res) => {
  const items = await Experience.find({ isDeleted: false }).sort({ displayOrder: 1 }).lean();
  return sendSuccess(res, { message: 'Experiences retrieved.', data: items });
});

export const adminCreateExperience = asyncHandler(async (req, res) => {
  const created = await Experience.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Experience created.', data: created });
});

export const adminUpdateExperience = asyncHandler(async (req, res) => {
  const updated = await Experience.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Experience not found.');
  return sendSuccess(res, { message: 'Experience updated.', data: updated });
});

export const adminDeleteExperience = asyncHandler(async (req, res) => {
  const updated = await Experience.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Experience not found.');
  return sendSuccess(res, { message: 'Experience deleted.', data: updated });
});

// Skills CRUD
export const adminListSkills = asyncHandler(async (_req, res) => {
  const items = await Skill.find({ isDeleted: false }).sort({ category: 1, displayOrder: 1 }).lean();
  return sendSuccess(res, { message: 'Skills retrieved.', data: items });
});

export const adminCreateSkill = asyncHandler(async (req, res) => {
  const created = await Skill.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Skill created.', data: created });
});

export const adminUpdateSkill = asyncHandler(async (req, res) => {
  const updated = await Skill.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Skill not found.');
  return sendSuccess(res, { message: 'Skill updated.', data: updated });
});

export const adminDeleteSkill = asyncHandler(async (req, res) => {
  const updated = await Skill.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Skill not found.');
  return sendSuccess(res, { message: 'Skill deleted.', data: updated });
});

// Services CRUD
export const adminListServices = asyncHandler(async (_req, res) => {
  const items = await Service.find({ isDeleted: false }).sort({ displayOrder: 1 }).lean();
  return sendSuccess(res, { message: 'Services retrieved.', data: items });
});

export const adminCreateService = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug) payload.slug = slugify(payload.title);
  const created = await Service.create(payload);
  return sendSuccess(res, { statusCode: 201, message: 'Service created.', data: created });
});

export const adminUpdateService = asyncHandler(async (req, res) => {
  const updated = await Service.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Service not found.');
  return sendSuccess(res, { message: 'Service updated.', data: updated });
});

export const adminDeleteService = asyncHandler(async (req, res) => {
  const updated = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Service not found.');
  return sendSuccess(res, { message: 'Service deleted.', data: updated });
});

// Testimonials CRUD
export const adminListTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find({ isDeleted: false }).sort({ displayOrder: 1, createdAt: -1 }).lean();
  return sendSuccess(res, { message: 'Testimonials retrieved.', data: items });
});

export const adminCreateTestimonial = asyncHandler(async (req, res) => {
  const created = await Testimonial.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Testimonial created.', data: created });
});

export const adminUpdateTestimonial = asyncHandler(async (req, res) => {
  const updated = await Testimonial.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Testimonial not found.');
  return sendSuccess(res, { message: 'Testimonial updated.', data: updated });
});

export const adminDeleteTestimonial = asyncHandler(async (req, res) => {
  const updated = await Testimonial.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Testimonial not found.');
  return sendSuccess(res, { message: 'Testimonial deleted.', data: updated });
});

// Messages Management
export const adminListMessages = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = { isDeleted: false };
  if (req.query.status && ['unread', 'read', 'archived'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    Message.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Message.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Messages retrieved.',
    data: items,
    meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const adminUpdateMessage = asyncHandler(async (req, res) => {
  const updated = await Message.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!updated) throw new ApiError(404, 'Message not found.');
  return sendSuccess(res, { message: 'Message updated.', data: updated });
});

export const adminDeleteMessage = asyncHandler(async (req, res) => {
  const updated = await Message.findByIdAndUpdate(
    req.params.id,
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Message not found.');
  return sendSuccess(res, { message: 'Message deleted.', data: updated });
});

// Settings & SEO
export const adminGetSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSetting.findOne({ key: 'default' }).lean();
  return sendSuccess(res, { message: 'Settings retrieved.', data: settings });
});

export const adminUpdateSettings = asyncHandler(async (req, res) => {
  const updated = await SiteSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );
  return sendSuccess(res, { message: 'Global settings updated.', data: updated });
});

export const adminListSeo = asyncHandler(async (_req, res) => {
  const items = await SeoMetadata.find().sort({ pageKey: 1 }).lean();
  return sendSuccess(res, { message: 'SEO metadata list retrieved.', data: items });
});

export const adminUpdateSeo = asyncHandler(async (req, res) => {
  const pageKey = String(req.params.pageKey || '').toLowerCase().trim();
  if (!/^[a-z0-9-]+$/.test(pageKey)) {
    throw new ApiError(400, 'Invalid SEO pageKey.');
  }
  const updated = await SeoMetadata.findOneAndUpdate(
    { pageKey },
    { $set: { ...req.body, pageKey } },
    { new: true, upsert: true, runValidators: true }
  );
  return sendSuccess(res, { message: 'SEO metadata saved.', data: updated });
});

// Media & Resume Management
export const adminListMedia = asyncHandler(async (_req, res) => {
  const items = await MediaAsset.find({ isDeleted: false }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { message: 'Media assets retrieved.', data: items });
});

export const adminUploadMedia = asyncHandler(async (req, res) => {
  const stored = await storeImageUpload(req.file);
  const alt = typeof req.body?.alt === 'string' ? req.body.alt.trim().slice(0, 200) : '';
  const asset = await MediaAsset.create({ ...stored, alt });
  return sendSuccess(res, { statusCode: 201, message: 'Image uploaded.', data: asset });
});

export const adminDeleteMedia = asyncHandler(async (req, res) => {
  const asset = await MediaAsset.findOne({ _id: req.params.id, isDeleted: false });
  if (!asset) throw new ApiError(404, 'Media asset not found.');
  await removeStoredAsset(asset);
  asset.isDeleted = true;
  await asset.save();
  return sendSuccess(res, { message: 'Media asset deleted.', data: asset });
});

export const adminUploadResume = asyncHandler(async (req, res) => {
  const stored = await storeResumeUpload(req.file);
  const asset = await MediaAsset.create({
    ...stored,
    alt: 'Sarthak Bhatnagar Resume PDF',
  });

  const updatedSettings = await SiteSetting.findOneAndUpdate(
    { key: 'default' },
    {
      $set: {
        resume: {
          url: stored.url,
          publicId: stored.publicId,
          filename: stored.filename,
          provider: stored.provider,
          updatedAt: new Date(),
        },
      },
    },
    { new: true, upsert: true }
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Resume PDF updated successfully.',
    data: {
      asset,
      resume: updatedSettings.resume,
    },
  });
});

// Admin Profile, Security, Sessions & Audit Logs
export const adminUpdateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { name: name.trim(), email: email.trim().toLowerCase() } },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  await recordAuditLog({
    actorEmail: updated.email,
    action: 'admin.profile.updated',
    resourceType: 'user',
    resourceId: updated._id.toString(),
    ipHash: hashClientIp(req.ip),
  });

  return sendSuccess(res, {
    message: 'Admin profile updated.',
    data: {
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
      },
    },
  });
});

export const adminChangePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) throw new ApiError(404, 'Admin user not found.');

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  // Revoke other active sessions upon password rotation
  await AdminSession.updateMany(
    { userId: user._id, sessionId: { $ne: req.sessionId }, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  await recordAuditLog({
    actorEmail: user.email,
    action: 'admin.security.password_changed',
    resourceType: 'user',
    resourceId: user._id.toString(),
    ipHash: hashClientIp(req.ip),
  });

  return sendSuccess(res, {
    message: 'Password updated and other sessions revoked.',
    data: null,
  });
});

export const adminListSessions = asyncHandler(async (req, res) => {
  const sessions = await AdminSession.find({
    userId: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ lastActiveAt: -1 })
    .select('-ipHash')
    .lean();

  return sendSuccess(res, {
    message: 'Active admin sessions retrieved.',
    data: sessions.map((s) => ({
      ...s,
      isCurrent: s.sessionId === req.sessionId,
    })),
  });
});

export const adminRevokeSession = asyncHandler(async (req, res) => {
  const session = await AdminSession.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
    { new: true }
  );
  if (!session) throw new ApiError(404, 'Active session not found.');

  await recordAuditLog({
    actorEmail: req.user.email,
    action: 'admin.session.revoked',
    resourceType: 'adminSession',
    resourceId: session.sessionId,
    ipHash: hashClientIp(req.ip),
  });

  return sendSuccess(res, { message: 'Session revoked.', data: { sessionId: session.sessionId } });
});

export const adminListAuditLogs = asyncHandler(async (_req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50).select('-ipHash').lean();
  return sendSuccess(res, { message: 'Audit logs retrieved.', data: logs });
});

