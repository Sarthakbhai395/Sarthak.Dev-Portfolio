import { apiClient, ensureCsrfToken } from './apiClient';

const unwrap = (res) => res.data?.data;

export const portfolioApi = {
  // Public routes
  getSettings: () => apiClient.get('/settings').then(unwrap),
  getSeo: (pageKey = 'home') => apiClient.get(`/seo/${encodeURIComponent(pageKey)}`).then(unwrap),
  getProjects: (params = {}) => apiClient.get('/projects', { params }).then((res) => res.data),
  getProjectBySlug: (slug) => apiClient.get(`/projects/${encodeURIComponent(slug)}`).then(unwrap),
  getExperience: () => apiClient.get('/experience').then(unwrap),
  getSkills: () => apiClient.get('/skills').then(unwrap),
  getServices: () => apiClient.get('/services').then(unwrap),
  getTestimonials: () => apiClient.get('/testimonials').then(unwrap),
  submitContact: (payload) => apiClient.post('/contact', payload).then((res) => res.data),
  trackEvent: (payload) => apiClient.post('/analytics/events', payload).then(unwrap).catch(() => null),
  getResumeDownloadUrl: () => `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/resume/download`,

  // Auth routes
  initCsrf: () => ensureCsrfToken(),
  login: (credentials) => apiClient.post('/auth/login', credentials).then(unwrap),
  googleLogin: (credential) => apiClient.post('/auth/google', { credential }).then(unwrap),
  logout: () => apiClient.post('/auth/logout').then(unwrap),
  getMe: () => apiClient.get('/auth/me').then(unwrap),

  // Admin dashboard
  getDashboard: () => apiClient.get('/admin/dashboard').then(unwrap),

  // Admin Projects CRUD
  adminGetProjects: (params = {}) => apiClient.get('/admin/projects', { params }).then((res) => res.data),
  adminCreateProject: (payload) => apiClient.post('/admin/projects', payload).then(unwrap),
  adminUpdateProject: (id, payload) => apiClient.patch(`/admin/projects/${id}`, payload).then(unwrap),
  adminDeleteProject: (id) => apiClient.delete(`/admin/projects/${id}`).then(unwrap),
  adminRestoreProject: (id) => apiClient.patch(`/admin/projects/${id}/restore`).then(unwrap),

  // Admin Experience CRUD
  adminGetExperience: () => apiClient.get('/admin/experience').then(unwrap),
  adminCreateExperience: (payload) => apiClient.post('/admin/experience', payload).then(unwrap),
  adminUpdateExperience: (id, payload) => apiClient.patch(`/admin/experience/${id}`, payload).then(unwrap),
  adminDeleteExperience: (id) => apiClient.delete(`/admin/experience/${id}`).then(unwrap),

  // Admin Skills CRUD
  adminGetSkills: () => apiClient.get('/admin/skills').then(unwrap),
  adminCreateSkill: (payload) => apiClient.post('/admin/skills', payload).then(unwrap),
  adminUpdateSkill: (id, payload) => apiClient.patch(`/admin/skills/${id}`, payload).then(unwrap),
  adminDeleteSkill: (id) => apiClient.delete(`/admin/skills/${id}`).then(unwrap),

  // Admin Services CRUD
  adminGetServices: () => apiClient.get('/admin/services').then(unwrap),
  adminCreateService: (payload) => apiClient.post('/admin/services', payload).then(unwrap),
  adminUpdateService: (id, payload) => apiClient.patch(`/admin/services/${id}`, payload).then(unwrap),
  adminDeleteService: (id) => apiClient.delete(`/admin/services/${id}`).then(unwrap),

  // Admin Testimonials CRUD
  adminGetTestimonials: () => apiClient.get('/admin/testimonials').then(unwrap),
  adminCreateTestimonial: (payload) => apiClient.post('/admin/testimonials', payload).then(unwrap),
  adminUpdateTestimonial: (id, payload) => apiClient.patch(`/admin/testimonials/${id}`, payload).then(unwrap),
  adminDeleteTestimonial: (id) => apiClient.delete(`/admin/testimonials/${id}`).then(unwrap),

  // Admin Messages
  adminGetMessages: (params = {}) => apiClient.get('/admin/messages', { params }).then((res) => res.data),
  adminUpdateMessage: (id, payload) => apiClient.patch(`/admin/messages/${id}`, payload).then(unwrap),
  adminDeleteMessage: (id) => apiClient.delete(`/admin/messages/${id}`).then(unwrap),

  // Admin Settings & SEO
  adminGetSettings: () => apiClient.get('/admin/settings').then(unwrap),
  adminUpdateSettings: (payload) => apiClient.put('/admin/settings', payload).then(unwrap),
  adminGetAllSeo: () => apiClient.get('/admin/seo').then(unwrap),
  adminUpdateSeo: (pageKey, payload) =>
    apiClient.put(`/admin/seo/${encodeURIComponent(pageKey)}`, payload).then(unwrap),

  // Admin Media & Resume
  adminGetMedia: () => apiClient.get('/admin/media').then(unwrap),
  adminUploadMedia: (formData) =>
    apiClient
      .post('/admin/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(unwrap),
  adminDeleteMedia: (id) => apiClient.delete(`/admin/media/${id}`).then(unwrap),
  adminUploadResume: (formData) =>
    apiClient
      .post('/admin/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(unwrap),

  // Admin Profile, Security, Sessions & Audit Logs
  adminUpdateProfile: (payload) => apiClient.put('/admin/profile', payload).then(unwrap),
  adminChangePassword: (payload) => apiClient.put('/admin/security/password', payload).then(unwrap),
  adminGetSessions: () => apiClient.get('/admin/sessions').then(unwrap),
  adminRevokeSession: (id) => apiClient.delete(`/admin/sessions/${id}`).then(unwrap),
  adminGetAuditLogs: () => apiClient.get('/admin/audit-logs').then(unwrap),
};

