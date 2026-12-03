import { z } from 'zod';
import { SKILL_CATEGORY_ENUM } from '../models/Skill.js';

const safeUrlString = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use http://, https://, or a valid /uploads/ path.' }
  );

const slugString = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers, and hyphens.');

const imageItemSchema = z.object({
  url: safeUrlString.default(''),
  publicId: z.string().trim().max(250).optional().default(''),
  alt: z.string().trim().max(200).optional().default(''),
  caption: z.string().trim().max(240).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(6).max(200),
});

export const googleLoginSchema = z.object({
  credential: z.string().trim().min(20).max(4096),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(200),
  newPassword: z.string().min(10, 'New password must be at least 10 characters.').max(200),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: slugString.optional(),
  shortDescription: z.string().trim().min(10).max(400),
  category: z.string().trim().min(2).max(60),
  featured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).optional().default('draft'),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  overview: z.string().trim().max(4000).optional().default(''),
  problemStatement: z.string().trim().max(4000).optional().default(''),
  solution: z.string().trim().max(4000).optional().default(''),
  contribution: z.string().trim().max(4000).optional().default(''),
  role: z.string().trim().max(120).optional().default('Full Stack Developer'),
  developmentPeriod: z.string().trim().max(80).optional().default(''),
  responsibilities: z.array(z.string().trim().min(1).max(300)).max(30).optional().default([]),
  techStack: z.array(z.string().trim().min(1).max(60)).max(30).optional().default([]),
  features: z.array(z.string().trim().min(1).max(300)).max(30).optional().default([]),
  challenges: z.string().trim().max(4000).optional().default(''),
  verifiedResults: z.string().trim().max(4000).optional().default(''),
  liveUrl: safeUrlString.optional().default(''),
  repoUrl: safeUrlString.optional().default(''),
  thumbnail: imageItemSchema.optional(),
  gallery: z.array(imageItemSchema).max(15).optional().default([]),
});

export const projectUpdateSchema = projectInputSchema.partial();

export const experienceInputSchema = z.object({
  company: z.string().trim().min(2).max(150),
  organizationImage: imageItemSchema.optional(),
  role: z.string().trim().min(2).max(120),
  location: z.string().trim().max(120).optional().default(''),
  employmentType: z.string().trim().max(60).optional().default('Full-Time'),
  startDateLabel: z.string().trim().min(2).max(60),
  endDateLabel: z.string().trim().min(2).max(60),
  isCurrent: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(999).optional().default(0),
  summary: z.string().trim().max(2000).optional().default(''),
  responsibilities: z.array(z.string().trim().min(1).max(300)).max(25).optional().default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30).optional().default([]),
  contributions: z.array(z.string().trim().min(1).max(300)).max(25).optional().default([]),
  achievements: z.array(z.string().trim().min(1).max(300)).max(25).optional().default([]),
  relatedProjects: z.array(z.string().trim().min(1).max(150)).max(20).optional().default([]),
  status: z.enum(['published', 'draft']).optional().default('published'),
});

export const experienceUpdateSchema = experienceInputSchema.partial();

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(SKILL_CATEGORY_ENUM),
  proficiencyLevel: z.enum(['Core', 'Proficient', 'Familiar', '']).optional().default('Core'),
  displayOrder: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(['published', 'draft']).optional().default('published'),
});

export const skillUpdateSchema = skillInputSchema.partial();

export const serviceInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: slugString.optional(),
  summary: z.string().trim().min(10).max(500),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(15).optional().default([]),
  displayOrder: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(['published', 'draft']).optional().default('published'),
});

export const serviceUpdateSchema = serviceInputSchema.partial();

export const testimonialInputSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  authorRole: z.string().trim().max(120).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  quote: z.string().trim().min(10).max(1000),
  featured: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(['published', 'draft']).optional().default('draft'),
});

export const testimonialUpdateSchema = testimonialInputSchema.partial();

export const contactInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200).optional().default(''), // honeypot
  formRenderedAt: z.number().optional(),
});

export const messageUpdateSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const settingsUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  professionalTitle: z.string().trim().min(2).max(160).optional(),
  availabilityStatus: z.enum(['available', 'limited', 'unavailable']).optional(),
  availabilityLabel: z.string().trim().max(140).optional(),
  heroHeadline: z.string().trim().max(220).optional(),
  heroSubheadline: z.string().trim().max(240).optional(),
  introSummary: z.string().trim().max(2000).optional(),
  aboutBio: z.string().trim().max(4000).optional(),
  developmentPhilosophy: z.string().trim().max(2000).optional(),
  professionalInterests: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  developmentProcess: z
    .array(
      z.object({
        stepNumber: z.string().trim().max(10),
        title: z.string().trim().min(2).max(100),
        description: z.string().trim().min(5).max(400),
      })
    )
    .max(10)
    .optional(),
  profileImage: imageItemSchema.optional(),
  contactEmail: z.string().trim().email().or(z.literal('')).optional(),
  location: z.string().trim().max(120).optional(),
  socialLinks: z
    .object({
      github: safeUrlString.optional().default(''),
      linkedin: safeUrlString.optional().default(''),
      x: safeUrlString.optional().default(''),
      website: safeUrlString.optional().default(''),
    })
    .optional(),
});

export const seoUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(320),
  canonicalPath: z.string().trim().max(200).optional().default('/'),
  ogTitle: z.string().trim().max(120).optional().default(''),
  ogDescription: z.string().trim().max(320).optional().default(''),
  ogImage: safeUrlString.optional().default(''),
  twitterCard: z.enum(['summary', 'summary_large_image']).optional().default('summary_large_image'),
  noIndex: z.boolean().optional().default(false),
});

export const analyticsEventSchema = z.object({
  eventType: z.enum(['project_visit', 'resume_download', 'page_view']),
  targetSlug: z.string().trim().max(120).optional().default(''),
  path: z.string().trim().max(200).optional().default('/'),
});

export const publicProjectsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
  category: z.string().trim().max(60).optional(),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  search: z.string().trim().max(100).optional(),
});

