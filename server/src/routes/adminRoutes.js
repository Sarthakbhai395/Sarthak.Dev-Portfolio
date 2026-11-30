import { Router } from 'express';
import multer from 'multer';
import {
  adminChangePassword,
  adminCreateExperience,
  adminCreateProject,
  adminCreateService,
  adminCreateSkill,
  adminCreateTestimonial,
  adminDeleteExperience,
  adminDeleteMedia,
  adminDeleteMessage,
  adminDeleteProject,
  adminDeleteService,
  adminDeleteSkill,
  adminDeleteTestimonial,
  adminGetProject,
  adminGetSettings,
  adminListAuditLogs,
  adminListExperience,
  adminListMedia,
  adminListMessages,
  adminListProjects,
  adminListSeo,
  adminListServices,
  adminListSessions,
  adminListSkills,
  adminListTestimonials,
  adminRestoreProject,
  adminRevokeSession,
  adminUpdateExperience,
  adminUpdateMessage,
  adminUpdateProfile,
  adminUpdateProject,
  adminUpdateSeo,
  adminUpdateService,
  adminUpdateSettings,
  adminUpdateSkill,
  adminUpdateTestimonial,
  adminUploadMedia,
  adminUploadResume,
  getDashboardOverview,
} from '../controllers/adminController.js';
import { authenticate, requireAdmin, validateObjectId } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/security.js';
import { validateBody } from '../middleware/validate.js';
import {
  changePasswordSchema,
  experienceInputSchema,
  experienceUpdateSchema,
  messageUpdateSchema,
  profileUpdateSchema,
  projectInputSchema,
  projectUpdateSchema,
  seoUpdateSchema,
  serviceInputSchema,
  serviceUpdateSchema,
  settingsUpdateSchema,
  skillInputSchema,
  skillUpdateSchema,
  testimonialInputSchema,
  testimonialUpdateSchema,
} from '../validators/schemas.js';

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

export function createAdminRouter() {
  const router = Router();

  // Every admin route requires authenticated active session + admin role + CSRF check
  router.use(authenticate, requireAdmin, verifyCsrf);

  router.get('/dashboard', getDashboardOverview);

  // Projects CRUD
  router.get('/projects', adminListProjects);
  router.get('/projects/:id', validateObjectId('id'), adminGetProject);
  router.post('/projects', validateBody(projectInputSchema), adminCreateProject);
  router.put('/projects/:id', validateObjectId('id'), validateBody(projectUpdateSchema), adminUpdateProject);
  router.patch('/projects/:id', validateObjectId('id'), validateBody(projectUpdateSchema), adminUpdateProject);
  router.delete('/projects/:id', validateObjectId('id'), adminDeleteProject);
  router.patch('/projects/:id/restore', validateObjectId('id'), adminRestoreProject);

  // Experience CRUD
  router.get('/experience', adminListExperience);
  router.post('/experience', validateBody(experienceInputSchema), adminCreateExperience);
  router.put('/experience/:id', validateObjectId('id'), validateBody(experienceUpdateSchema), adminUpdateExperience);
  router.patch('/experience/:id', validateObjectId('id'), validateBody(experienceUpdateSchema), adminUpdateExperience);
  router.delete('/experience/:id', validateObjectId('id'), adminDeleteExperience);

  // Skills CRUD
  router.get('/skills', adminListSkills);
  router.post('/skills', validateBody(skillInputSchema), adminCreateSkill);
  router.put('/skills/:id', validateObjectId('id'), validateBody(skillUpdateSchema), adminUpdateSkill);
  router.patch('/skills/:id', validateObjectId('id'), validateBody(skillUpdateSchema), adminUpdateSkill);
  router.delete('/skills/:id', validateObjectId('id'), adminDeleteSkill);

  // Services CRUD
  router.get('/services', adminListServices);
  router.post('/services', validateBody(serviceInputSchema), adminCreateService);
  router.put('/services/:id', validateObjectId('id'), validateBody(serviceUpdateSchema), adminUpdateService);
  router.patch('/services/:id', validateObjectId('id'), validateBody(serviceUpdateSchema), adminUpdateService);
  router.delete('/services/:id', validateObjectId('id'), adminDeleteService);

  // Testimonials CRUD
  router.get('/testimonials', adminListTestimonials);
  router.post('/testimonials', validateBody(testimonialInputSchema), adminCreateTestimonial);
  router.put('/testimonials/:id', validateObjectId('id'), validateBody(testimonialUpdateSchema), adminUpdateTestimonial);
  router.patch('/testimonials/:id', validateObjectId('id'), validateBody(testimonialUpdateSchema), adminUpdateTestimonial);
  router.delete('/testimonials/:id', validateObjectId('id'), adminDeleteTestimonial);

  // Messages
  router.get('/messages', adminListMessages);
  router.patch('/messages/:id', validateObjectId('id'), validateBody(messageUpdateSchema), adminUpdateMessage);
  router.delete('/messages/:id', validateObjectId('id'), adminDeleteMessage);

  // Settings & SEO
  router.get('/settings', adminGetSettings);
  router.put('/settings', validateBody(settingsUpdateSchema), adminUpdateSettings);
  router.get('/seo', adminListSeo);
  router.put('/seo/:pageKey', validateBody(seoUpdateSchema), adminUpdateSeo);

  // Media & Resume Uploads
  router.get('/media', adminListMedia);
  router.post('/media/upload', imageUpload.single('file'), adminUploadMedia);
  router.delete('/media/:id', validateObjectId('id'), adminDeleteMedia);
  router.post('/resume', pdfUpload.single('file'), adminUploadResume);
  router.post('/resume/upload', pdfUpload.single('file'), adminUploadResume);

  // Admin Profile, Security, Sessions & Audit Logs
  router.put('/profile', validateBody(profileUpdateSchema), adminUpdateProfile);
  router.put('/security/password', validateBody(changePasswordSchema), adminChangePassword);
  router.get('/sessions', adminListSessions);
  router.delete('/sessions/:id', validateObjectId('id'), adminRevokeSession);
  router.get('/audit-logs', adminListAuditLogs);

  return router;
}
