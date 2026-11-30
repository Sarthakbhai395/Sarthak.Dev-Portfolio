import { Router } from 'express';
import {
  downloadResume,
  getHealth,
  getPublicExperience,
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicSeo,
  getPublicServices,
  getPublicSettings,
  getPublicSkills,
  getPublicTestimonials,
  submitContactMessage,
  trackPublicAnalyticsEvent,
} from '../controllers/publicController.js';
import { createContactLimiter } from '../middleware/rateLimiter.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  analyticsEventSchema,
  contactInputSchema,
  publicProjectsQuerySchema,
} from '../validators/schemas.js';

export function createPublicRouter() {
  const router = Router();
  const contactLimiter = createContactLimiter();

  router.get('/health', getHealth);
  router.get('/projects', validateQuery(publicProjectsQuerySchema), getPublicProjects);
  router.get('/projects/:slug', getPublicProjectBySlug);
  router.get('/experience', getPublicExperience);
  router.get('/skills', getPublicSkills);
  router.get('/services', getPublicServices);
  router.get('/testimonials', getPublicTestimonials);
  router.get('/settings', getPublicSettings);
  router.get('/seo/:pageKey', getPublicSeo);
  router.post('/contact', contactLimiter, validateBody(contactInputSchema), submitContactMessage);
  router.post('/analytics/events', validateBody(analyticsEventSchema), trackPublicAnalyticsEvent);
  router.get('/resume', downloadResume);
  router.get('/resume/download', downloadResume);

  return router;
}

