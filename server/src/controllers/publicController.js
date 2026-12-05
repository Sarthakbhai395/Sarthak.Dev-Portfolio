import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Skill } from '../models/Skill.js';
import { Service } from '../models/Service.js';
import { Testimonial } from '../models/Testimonial.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { SeoMetadata } from '../models/SeoMetadata.js';
import { Message } from '../models/Message.js';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { sendContactNotificationEmail } from '../services/emailService.js';
import { UPLOADS_ROOT } from '../services/storageService.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const getHealth = asyncHandler(async (_req, res) => {
  return sendSuccess(res, {
    message: 'API healthy.',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

export const getPublicProjects = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, featured, search } = req.query;

  const baseFilter = { isDeleted: false, status: 'published' };
  const queryFilter = { ...baseFilter };

  if (category) {
    queryFilter.category = category;
  }
  if (featured !== undefined) {
    queryFilter.featured = featured;
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    queryFilter.$or = [
      { title: rx },
      { shortDescription: rx },
      { category: rx },
      { techStack: rx },
    ];
  }

  const skip = (page - 1) * limit;
  const [projects, total, categories] = await Promise.all([
    Project.find(queryFilter)
      .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(queryFilter),
    Project.distinct('category', baseFilter),
  ]);

  return sendSuccess(res, {
    message: 'Published projects retrieved.',
    data: projects,
    categories: categories.filter(Boolean).sort(),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase().trim();
  const project = await Project.findOne({ slug, isDeleted: false, status: 'published' }).lean();
  if (!project) {
    throw new ApiError(404, 'Project case study not found.');
  }

  AnalyticsEvent.create({
    eventType: 'project_visit',
    targetSlug: project.slug,
    path: `/projects/${project.slug}`,
  }).catch(() => null);

  return sendSuccess(res, {
    message: 'Project case study retrieved.',
    data: project,
  });
});

export const getPublicExperience = asyncHandler(async (_req, res) => {
  const items = await Experience.find({ isDeleted: false, status: 'published' })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  return sendSuccess(res, { message: 'Experience timeline retrieved.', data: items });
});

export const getPublicSkills = asyncHandler(async (_req, res) => {
  const items = await Skill.find({ isDeleted: false, status: 'published' })
    .sort({ displayOrder: 1, name: 1 })
    .lean();
  return sendSuccess(res, { message: 'Skills retrieved.', data: items });
});

export const getPublicServices = asyncHandler(async (_req, res) => {
  const items = await Service.find({ isDeleted: false, status: 'published' })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return sendSuccess(res, { message: 'Services retrieved.', data: items });
});

export const getPublicTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find({ isDeleted: false, status: 'published' })
    .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
    .lean();
  return sendSuccess(res, { message: 'Testimonials retrieved.', data: items });
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSetting.findOne({ key: 'default' })
    .select('-_id -__v -key')
    .lean();
  return sendSuccess(res, {
    message: 'Site settings retrieved.',
    data: settings || null,
  });
});

export const getPublicSeo = asyncHandler(async (req, res) => {
  const pageKey = String(req.params.pageKey || 'home').toLowerCase().trim();
  const doc = await SeoMetadata.findOne({ pageKey }).select('-_id -__v').lean();
  return sendSuccess(res, {
    message: 'SEO metadata retrieved.',
    data: doc || null,
  });
});

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message, website, formRenderedAt } = req.body;

  // Anti-spam honeypot check
  if (website && website.trim().length > 0) {
    throw new ApiError(400, 'Invalid form submission detected.');
  }

  // Anti-bot timing check (when formRenderedAt is supplied)
  if (typeof formRenderedAt === 'number' && Date.now() - formRenderedAt < 800) {
    throw new ApiError(400, 'Submission rejected by spam timing protection.');
  }

  const clientIp = req.ip || req.socket?.remoteAddress || '';
  const ipHash = clientIp
    ? crypto.createHmac('sha256', env.jwtSecret).update(clientIp).digest('hex')
    : '';

  const created = await Message.create({
    name,
    email,
    subject,
    message,
    ipHash,
    status: 'unread',
    emailNotificationStatus: 'skipped',
  });

  const emailStatus = await sendContactNotificationEmail(created);
  created.emailNotificationStatus = emailStatus;
  await created.save();

  AnalyticsEvent.create({
    eventType: 'contact_submit',
    path: '/contact',
  }).catch(() => null);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you for reaching out. Your inquiry has been received.',
    data: {
      id: created._id.toString(),
      emailNotificationStatus: emailStatus,
    },
  });
});

export const trackPublicAnalyticsEvent = asyncHandler(async (req, res) => {
  const { eventType, targetSlug, path: eventPath } = req.body;
  await AnalyticsEvent.create({
    eventType,
    targetSlug: targetSlug || '',
    path: eventPath || '/',
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Event recorded.',
    data: null,
  });
});

export const downloadResume = asyncHandler(async (_req, res) => {
  const settings = await SiteSetting.findOne({ key: 'default' }).lean();
  const resume = settings?.resume;
  const canonicalResumeAsset = path.resolve(UPLOADS_ROOT, '../assets/sarthak-bhatnagar-resume.pdf');
  const downloadFilename = resume?.filename || 'Sarthak-Bhatnagar-Resume.pdf';

  res.setHeader('Cache-Control', 'no-store');

  AnalyticsEvent.create({
    eventType: 'resume_download',
    path: '/resume',
  }).catch(() => null);

  if (resume?.url && (resume.url.startsWith('https://') || resume.url.startsWith('http://'))) {
    return res.redirect(resume.url);
  }

  if (resume?.url && resume.url.startsWith('/uploads/')) {
    const rel = resume.url.replace(/^\/uploads\//, '');
    const filePath = path.resolve(UPLOADS_ROOT, rel);
    if (filePath.startsWith(UPLOADS_ROOT + path.sep) && fs.existsSync(filePath)) {
      return res.download(filePath, downloadFilename);
    }
    if (fs.existsSync(canonicalResumeAsset)) {
      return res.download(canonicalResumeAsset, downloadFilename);
    }
    throw new ApiError(404, 'Resume PDF file was not found on server.');
  }

  if (fs.existsSync(canonicalResumeAsset)) {
    return res.download(canonicalResumeAsset, downloadFilename);
  }

  if (!resume?.url) {
    throw new ApiError(404, 'No resume is currently published.');
  }

  throw new ApiError(404, 'Resume download path is invalid.');
});

export const getSitemapXml = asyncHandler(async (_req, res) => {
  const baseUrl = env.clientUrl.replace(/\/$/, '');
  const projects = await Project.find({ isDeleted: false, status: 'published' })
    .select('slug updatedAt')
    .lean();

  const staticRoutes = ['/', '/about', '/projects', '/experience', '/resume', '/contact'];
  const urls = [
    ...staticRoutes.map((route) => ({
      loc: `${baseUrl}${route}`,
      lastmod: new Date().toISOString().split('T')[0],
      priority: route === '/' ? '1.0' : '0.8',
    })),
    ...projects.map((p) => ({
      loc: `${baseUrl}/projects/${p.slug}`,
      lastmod: (p.updatedAt || new Date()).toISOString().split('T')[0],
      priority: '0.9',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.status(200).send(xml);
});

export const getRobotsTxt = asyncHandler(async (_req, res) => {
  const serverBase = env.serverUrl.replace(/\/$/, '');
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    `Sitemap: ${serverBase}/sitemap.xml`,
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(content);
});

