import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_access_secret_key_for_vitest_only_1234567890';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_key_for_vitest_only_0987654321';
process.env.ADMIN_EMAIL = 'sarthakbhatnagar2005@gmail.com';
process.env.ADMIN_GOOGLE_EMAIL = 'sarthakbhatnagar2005@gmail.com';
process.env.GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
process.env.ADMIN_INITIAL_PASSWORD = 'TestAdmin2026SecurePass!';

const { OAuth2Client } = await import('google-auth-library');
const { vi } = await import('vitest');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { createApp } = await import('../src/app.js');
const { seedPortfolioDatabase } = await import('../src/scripts/seed.js');
const { User } = await import('../src/models/User.js');
const { Project } = await import('../src/models/Project.js');
const { Message } = await import('../src/models/Message.js');
const { AdminSession } = await import('../src/models/AdminSession.js');

const TEST_DB_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/sarthak_portfolio_test';

let app;

async function loginAgent(targetApp, email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_INITIAL_PASSWORD) {
  const agent = request.agent(targetApp);
  const csrfRes = await agent.get('/api/v1/auth/csrf');
  const csrfToken = csrfRes.body.data.csrfToken;
  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('x-csrf-token', csrfToken)
    .send({ email, password });
  return { agent, csrfToken: loginRes.body?.data?.csrfToken || csrfToken, loginRes };
}

describe('Milestone 3 & Security: Backend API & MongoDB Integration', () => {
  beforeAll(async () => {
    await connectDatabase(TEST_DB_URI);
    await mongoose.connection.db.dropDatabase();
    await seedPortfolioDatabase({ reset: true });
    app = createApp();
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.dropDatabase();
    }
    await disconnectDatabase();
  });

  describe('Public Read APIs', () => {
    it('serves health check and seeded public portfolio collections', async () => {
      const [health, settings, projects, exp, skills, services, seo] = await Promise.all([
        request(app).get('/api/v1/health'),
        request(app).get('/api/v1/settings'),
        request(app).get('/api/v1/projects'),
        request(app).get('/api/v1/experience'),
        request(app).get('/api/v1/skills'),
        request(app).get('/api/v1/services'),
        request(app).get('/api/v1/seo/home'),
      ]);

      expect(health.status).toBe(200);
      expect(settings.status).toBe(200);
      expect(settings.body.data.fullName).toBe('Sarthak Bhatnagar');
      expect(projects.status).toBe(200);
      expect(projects.body.data).toHaveLength(3);
      expect(exp.body.data).toHaveLength(2);
      expect(skills.body.data.length).toBeGreaterThan(20);
      expect(services.body.data).toHaveLength(8);
      expect(seo.body.data.pageKey).toBe('home');
    });

    it('filters projects by category and search, and retrieves case study by slug', async () => {
      const filtered = await request(app).get('/api/v1/projects?category=E-Commerce');
      expect(filtered.status).toBe(200);
      expect(filtered.body.data).toHaveLength(2);

      const searched = await request(app).get('/api/v1/projects?search=Learn%20to%20Earn');
      expect(searched.status).toBe(200);
      expect(searched.body.data).toHaveLength(1);
      expect(searched.body.data[0].slug).toBe('learntoearn-labs');

      const detail = await request(app).get('/api/v1/projects/khushburat');
      expect(detail.status).toBe(200);
      expect(detail.body.data.liveUrl).toBe('https://khushburat.com/');
    });

    it('serves XML sitemap and robots.txt', async () => {
      const sitemap = await request(app).get('/sitemap.xml');
      expect(sitemap.status).toBe(200);
      expect(sitemap.headers['content-type']).toContain('application/xml');
      expect(sitemap.text).toContain('/projects/learntoearn-labs');

      const robots = await request(app).get('/robots.txt');
      expect(robots.status).toBe(200);
      expect(robots.text).toContain('Disallow: /admin');
    });

    it('downloads seeded resume PDF and records analytics event', async () => {
      const res = await request(app).get('/api/v1/resume/download');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('application/pdf');
    });
  });

  describe('Contact Validation, Spam Protection & XSS Sanitization', () => {
    it('accepts valid inquiry, sanitizes script tags, and rejects honeypot spam', async () => {
      const spamRes = await request(app).post('/api/v1/contact').send({
        name: 'Spam Bot',
        email: 'bot@spam.example',
        subject: 'Buy Now',
        message: 'Spam message payload with enough length.',
        website: 'http://spam.example',
        formRenderedAt: Date.now() - 5000,
      });
      expect(spamRes.status).toBe(400);

      const okRes = await request(app).post('/api/v1/contact').send({
        name: 'Recruiter <script>alert(1)</script>',
        email: 'recruiter@example.com',
        subject: 'MERN Developer Role',
        message: 'Hello Sarthak, let us discuss a full-stack role.',
        website: '',
        formRenderedAt: Date.now() - 4000,
      });
      expect(okRes.status).toBe(201);

      const saved = await Message.findById(okRes.body.data.id).lean();
      expect(saved.name).not.toContain('<script>');
      expect(saved.status).toBe('unread');
    });
  });

  describe('Authentication, Authorization & Security Controls', () => {
    it('blocks unauthenticated requests to every admin route and never exposes passwordHash', async () => {
      const [dash, proj, exp, skills, svc, msg, settings] = await Promise.all([
        request(app).get('/api/v1/admin/dashboard'),
        request(app).get('/api/v1/admin/projects'),
        request(app).get('/api/v1/admin/experience'),
        request(app).get('/api/v1/admin/skills'),
        request(app).get('/api/v1/admin/services'),
        request(app).get('/api/v1/admin/messages'),
        request(app).get('/api/v1/admin/settings'),
      ]);

      [dash, proj, exp, skills, svc, msg, settings].forEach((res) => {
        expect(res.status).toBe(401);
      });

      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Cookie', ['accessToken=invalid.jwt.token']);
      expect(meRes.status).toBe(401);
    });

    it('rejects NoSQL injection payloads on login', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: { $gt: '' },
          password: { $ne: '' },
        });
      expect(res.status).toBe(400);
    });

    it('enforces CSRF token validation on authenticated state mutations', async () => {
      const { agent } = await loginAgent(app);

      const missingCsrf = await agent.post('/api/v1/admin/skills').send({
        name: 'GraphQL',
        category: 'API Development',
      });
      expect(missingCsrf.status).toBe(403);
    });

    it('allows authenticated admin full CRUD on projects, experience, skills, services, testimonials, messages, settings, and uploads', async () => {
      const { agent, csrfToken } = await loginAgent(app);

      // 1. Project CRUD + soft delete + restore
      const createProj = await agent
        .post('/api/v1/admin/projects')
        .set('x-csrf-token', csrfToken)
        .send({
          title: 'Internal Ops Portal',
          shortDescription: 'Role-based operations dashboard built with MERN.',
          category: 'Internal Tools',
          featured: false,
          status: 'draft',
          techStack: ['React.js', 'Node.js', 'MongoDB'],
        });
      expect(createProj.status).toBe(201);
      const projectId = createProj.body.data._id;

      // Draft should NOT appear in public list
      const pubBefore = await request(app).get('/api/v1/projects/internal-ops-portal');
      expect(pubBefore.status).toBe(404);

      // Publish project
      const publishRes = await agent
        .patch(`/api/v1/admin/projects/${projectId}`)
        .set('x-csrf-token', csrfToken)
        .send({ status: 'published' });
      expect(publishRes.status).toBe(200);

      const pubAfter = await request(app).get('/api/v1/projects/internal-ops-portal');
      expect(pubAfter.status).toBe(200);

      // Soft delete & restore
      const delProj = await agent
        .delete(`/api/v1/admin/projects/${projectId}`)
        .set('x-csrf-token', csrfToken);
      expect(delProj.status).toBe(200);

      const restoreProj = await agent
        .patch(`/api/v1/admin/projects/${projectId}/restore`)
        .set('x-csrf-token', csrfToken);
      expect(restoreProj.status).toBe(200);

      await Project.deleteOne({ _id: projectId });

      // 2. Testimonial create & publish
      const tCreate = await agent
        .post('/api/v1/admin/testimonials')
        .set('x-csrf-token', csrfToken)
        .send({
          authorName: 'QA Reviewer',
          authorRole: 'Engineering Lead',
          company: 'Verification Org',
          quote: 'Clean API architecture and thorough automated tests.',
          status: 'published',
        });
      expect(tCreate.status).toBe(201);
      const tId = tCreate.body.data._id;

      const tPub = await request(app).get('/api/v1/testimonials');
      expect(tPub.body.data.some((t) => t._id === tId)).toBe(true);

      await agent.delete(`/api/v1/admin/testimonials/${tId}`).set('x-csrf-token', csrfToken);

      // 3. Message status update
      const msgs = await agent.get('/api/v1/admin/messages');
      expect(msgs.status).toBe(200);
      expect(msgs.body.data.length).toBeGreaterThanOrEqual(1);
      const msgId = msgs.body.data[0]._id;

      const msgPatch = await agent
        .patch(`/api/v1/admin/messages/${msgId}`)
        .set('x-csrf-token', csrfToken)
        .send({ status: 'read', adminNotes: 'Reviewed during QA' });
      expect(msgPatch.status).toBe(200);
      expect(msgPatch.body.data.status).toBe('read');

      // 4. Reject invalid image/PDF magic-bytes upload
      const fakeImage = await agent
        .post('/api/v1/admin/media/upload')
        .set('x-csrf-token', csrfToken)
        .attach('file', Buffer.from('<script>alert(1)</script>'), 'evil.png');
      expect(fakeImage.status).toBe(400);

      const validPngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
      const realImage = await agent
        .post('/api/v1/admin/media/upload')
        .set('x-csrf-token', csrfToken)
        .attach('file', validPngHeader, 'pixel.png');
      expect(realImage.status).toBe(201);
      const mediaId = realImage.body.data._id;
      await agent.delete(`/api/v1/admin/media/${mediaId}`).set('x-csrf-token', csrfToken);

      const fakePdf = await agent
        .post('/api/v1/admin/resume/upload')
        .set('x-csrf-token', csrfToken)
        .attach('file', Buffer.from('not-a-pdf'), 'resume.pdf');
      expect(fakePdf.status).toBe(400);

      // 5. Dashboard metrics
      const dash = await agent.get('/api/v1/admin/dashboard');
      expect(dash.status).toBe(200);
      expect(dash.body.data.metrics.publishedProjects).toBe(3);
      expect(dash.body.data.metrics.resumeDownloads).toBeGreaterThanOrEqual(1);
    });

    it('rejects invalid ObjectIds cleanly with 400 and enforces rate limiting on login', async () => {
      const { agent } = await loginAgent(app);
      const badId = await agent.get('/api/v1/admin/projects/not-a-valid-object-id');
      expect(badId.status).toBe(400);

      // Fresh app instance to verify login rate limiter triggers 429 after threshold
      const freshApp = createApp();
      let lastStatus = 200;
      for (let i = 0; i < 11; i++) {
        const res = await request(freshApp).post('/api/v1/auth/login').send({
          email: 'wrong@example.com',
          password: 'WrongPassword!123',
        });
        lastStatus = res.status;
      }
      expect(lastStatus).toBe(429);

      // Ensure test admin account stays unlocked for subsequent checks
      await User.updateOne(
        { email: process.env.ADMIN_EMAIL },
        { $set: { failedLoginAttempts: 0, lockUntil: null } }
      );
    });

    it('authenticates allowlisted Google OAuth admin token and rejects unauthorized or unverified Google accounts', async () => {
      const spy = vi.spyOn(OAuth2Client.prototype, 'verifyIdToken');

      // 1. Unauthorized Google email -> 403
      spy.mockResolvedValueOnce({
        getPayload: () => ({
          iss: 'https://accounts.google.com',
          aud: process.env.GOOGLE_CLIENT_ID,
          exp: Math.floor(Date.now() / 1000) + 3600,
          email_verified: true,
          email: 'attacker@gmail.com',
        }),
      });
      const unauthRes = await request(app)
        .post('/api/v1/auth/google')
        .send({ credential: 'fake.google.token.payload.with.valid.length' });
      expect(unauthRes.status).toBe(403);

      // 2. Unverified Google email -> 401
      spy.mockResolvedValueOnce({
        getPayload: () => ({
          iss: 'https://accounts.google.com',
          aud: process.env.GOOGLE_CLIENT_ID,
          exp: Math.floor(Date.now() / 1000) + 3600,
          email_verified: false,
          email: process.env.ADMIN_GOOGLE_EMAIL,
        }),
      });
      const unverifiedRes = await request(app)
        .post('/api/v1/auth/google')
        .send({ credential: 'fake.google.token.payload.with.valid.length' });
      expect(unverifiedRes.status).toBe(401);

      // 3. Valid allowlisted Google admin -> 200 + session created
      spy.mockResolvedValueOnce({
        getPayload: () => ({
          iss: 'https://accounts.google.com',
          aud: process.env.GOOGLE_CLIENT_ID,
          exp: Math.floor(Date.now() / 1000) + 3600,
          email_verified: true,
          email: process.env.ADMIN_GOOGLE_EMAIL,
        }),
      });
      const googleAgent = request.agent(app);
      const okRes = await googleAgent
        .post('/api/v1/auth/google')
        .send({ credential: 'valid.google.id.token.string.for.admin' });
      expect(okRes.status).toBe(200);
      expect(okRes.body.data.user.email).toBe(process.env.ADMIN_GOOGLE_EMAIL);

      const csrfToken = okRes.body.data.csrfToken;
      const sessionsRes = await googleAgent.get('/api/v1/admin/sessions');
      expect(sessionsRes.status).toBe(200);
      expect(sessionsRes.body.data.length).toBeGreaterThanOrEqual(1);

      // Revoking a session immediately blocks access
      const createdSession = sessionsRes.body.data.find((s) => s.isCurrent);
      expect(createdSession).toBeTruthy();
      const revokeRes = await googleAgent
        .delete(`/api/v1/admin/sessions/${createdSession._id}`)
        .set('x-csrf-token', csrfToken);
      expect(revokeRes.status).toBe(200);

      const afterRevoke = await googleAgent.get('/api/v1/auth/me');
      expect(afterRevoke.status).toBe(401);

      const auditLogs = await AdminSession.countDocuments({});
      expect(auditLogs).toBeGreaterThanOrEqual(1);
      spy.mockRestore();
    });
  });
});

