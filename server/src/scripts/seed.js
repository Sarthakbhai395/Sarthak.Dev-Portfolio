import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Skill } from '../models/Skill.js';
import { Service } from '../models/Service.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { SeoMetadata } from '../models/SeoMetadata.js';
import { generateDefaultResumePdf } from '../utils/pdfGenerator.js';
import { UPLOADS_ROOT } from '../services/storageService.js';

export async function seedPortfolioDatabase({ reset = false } = {}) {
  if (!env.adminSeed.password || env.adminSeed.password.length < 8) {
    throw new Error(
      'ADMIN_INITIAL_PASSWORD must be configured (minimum 8 characters) before running seed.'
    );
  }

  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Experience.deleteMany({}),
      Skill.deleteMany({}),
      Service.deleteMany({}),
      SiteSetting.deleteMany({}),
      SeoMetadata.deleteMany({}),
    ]);
  }

  // 1. Seed initial Admin user (idempotent by email; no public admin registration)
  const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);
  await User.findOneAndUpdate(
    { email: env.adminSeed.email.toLowerCase() },
    {
      $setOnInsert: {
        name: env.adminSeed.name,
        email: env.adminSeed.email.toLowerCase(),
        passwordHash,
        role: 'admin',
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );

  // 2. Provision canonical user PDF resume (or generate fallback if canonical asset absent)
  const defaultResumePath = path.join(UPLOADS_ROOT, 'resumes', 'sarthak-bhatnagar-resume.pdf');
  const canonicalResumeAsset = path.resolve(UPLOADS_ROOT, '../assets/sarthak-bhatnagar-resume.pdf');
  if (fs.existsSync(canonicalResumeAsset)) {
    await fs.promises.mkdir(path.dirname(defaultResumePath), { recursive: true });
    await fs.promises.copyFile(canonicalResumeAsset, defaultResumePath);
  } else if (!fs.existsSync(defaultResumePath)) {
    await generateDefaultResumePdf(defaultResumePath);
  }

  await SiteSetting.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: {
        key: 'default',
        fullName: 'Sarthak Bhatnagar',
        professionalTitle: 'Full Stack Developer | MERN & MEAN',
        availabilityStatus: 'available',
        availabilityLabel: 'Available for Full Stack Roles & Select Projects',
        heroHeadline: 'Full Stack Developer | MERN & MEAN',
        heroSubheadline:
          'Building modern, scalable and meaningful digital experiences through clean engineering, thoughtful design and powerful web technologies.',
        introSummary:
          'Building modern, scalable and meaningful digital experiences through clean engineering, thoughtful design and powerful web technologies.',
        aboutBio:
          'I am a Full Stack Developer with approximately two years of hands-on experience building modern web applications, scalable backend services, responsive interfaces, REST APIs, authentication systems and database-driven digital products. My primary expertise includes JavaScript, React.js, Angular, Node.js, Express.js, MongoDB and SQL databases.',
        developmentPhilosophy:
          'Clean engineering, explicit validation boundaries, secure authentication flows, and responsive interfaces designed for long-term maintainability.',
        professionalInterests: [
          'MERN & MEAN Web Applications',
          'REST API Architecture & Security',
          'Authentication & Access Control',
          'MongoDB & SQL Schema Modeling',
        ],
        developmentProcess: [
          {
            stepNumber: '01',
            title: 'Discovery & Architecture',
            description:
              'Clarify functional requirements, user journeys, and data entities before implementation.',
          },
          {
            stepNumber: '02',
            title: 'Schema & API Contracts',
            description:
              'Design indexed MongoDB or SQL schemas, validation rules, and versioned REST API endpoints.',
          },
          {
            stepNumber: '03',
            title: 'Frontend & Integration',
            description:
              'Build accessible, responsive React or Angular interfaces integrated cleanly with backend state.',
          },
          {
            stepNumber: '04',
            title: 'Security & Testing',
            description:
              'Verify authentication, CSRF/XSS protection, rate limiting, and automated test suites.',
          },
          {
            stepNumber: '05',
            title: 'Deployment & Monitoring',
            description:
              'Configure isolated production environments, media pipelines, and operational documentation.',
          },
        ],
        resume: {
          url: '/uploads/resumes/sarthak-bhatnagar-resume.pdf',
          publicId: 'local/resumes/sarthak-bhatnagar-resume.pdf',
          filename: 'sarthak-bhatnagar-resume.pdf',
          provider: 'local',
          updatedAt: new Date(),
        },
        contactEmail: 'sarthakbhatnagar2005@gmail.com',
        location: 'India',
        socialLinks: {
          github: 'https://github.com/Sarthakbhai395',
          linkedin: 'https://www.linkedin.com/in/sarthak-bhatnagar-801a02343/',
          x: '',
          website: '',
        },
      },
    },
    { upsert: true, new: true }
  );

  // 3. Seed Featured Projects (strictly factual, editable via Admin CMS)
  const seedProjects = [
    {
      title: 'Learn to Earn Labs',
      slug: 'learntoearn-labs',
      shortDescription:
        'Web platform for an IT, business development, and management training institute offering practical programs, study resources, and articles.',
      category: 'EdTech',
      featured: true,
      status: 'published',
      displayOrder: 1,
      role: 'Full Stack Developer',
      developmentPeriod: '2024',
      overview:
        'Learn to Earn Labs (learntoearnlabs.com) is an educational and professional training platform associated with 9Pages Tech Solutions Pvt. Ltd., presenting structured training tracks, learning notes, and student information.',
      problemStatement:
        'Prospective learners needed a clear, responsive web presence to browse training programs, access study materials, and submit program inquiries online.',
      solution:
        'Built and maintained responsive web modules presenting training offerings, resource listings, and structured inquiry pathways.',
      contribution:
        'Contributed full-stack web engineering across interface components, dynamic content flows, and backend integration.',
      responsibilities: [
        'Implemented responsive frontend views and structured program navigation',
        'Connected frontend pages to backend data endpoints and inquiry workflows',
        'Maintained clean cross-device layout consistency and form validation',
      ],
      techStack: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      features: [
        'Structured training program catalog',
        'Learning resource and blog sections',
        'Responsive desktop and mobile navigation',
        'Validated inquiry and contact workflows',
      ],
      challenges:
        'Organizing multi-track program details and study materials so students can navigate clearly across mobile and desktop viewports.',
      verifiedResults:
        'Live production web platform accessible at https://learntoearnlabs.com/ (detailed outcomes editable in the Admin CMS).',
      liveUrl: 'https://learntoearnlabs.com/',
      repoUrl: '',
      thumbnail: {
        url: '/projects/learntoearn-labs.jpg',
        publicId: '',
        alt: 'Learn to Earn Labs platform banner',
        caption: 'Learn to Earn Labs',
      },
    },
    {
      title: 'Khushburat',
      slug: 'khushburat',
      shortDescription:
        'Direct-to-consumer Indian lifestyle and fragrance e-commerce web platform showcasing fine perfumes, bath rituals, and curated gift sets.',
      category: 'E-Commerce',
      featured: true,
      status: 'published',
      displayOrder: 2,
      role: 'Full Stack Developer',
      developmentPeriod: '2024 – 2025',
      overview:
        'Khushburat (khushburat.com) is an Indian direct-to-consumer fragrance and lifestyle brand combining perfumery collections, bath and body products, and gift sets online.',
      problemStatement:
        'The storefront required an editorial brand experience capable of presenting fragrance collections, product variants, and gift combos cleanly across mobile and desktop devices.',
      solution:
        'Developed responsive storefront interfaces and structured product browsing workflows tailored for direct-to-consumer shopping.',
      contribution:
        'Engineered responsive UI sections, interactive product browsing flows, and supporting web integrations.',
      responsibilities: [
        'Built responsive product catalog and collection views',
        'Implemented interactive navigation and product detail layouts',
        'Ensured consistent typography, spacing, and mobile usability',
      ],
      techStack: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      features: [
        'D2C fragrance and gift combo catalog',
        'Collection and category browsing',
        'Responsive mobile-first storefront layouts',
      ],
      challenges:
        'Balancing visual storytelling around packaging and fragrance notes with crisp product discoverability.',
      verifiedResults:
        'Live production storefront accessible at https://khushburat.com/ (additional details configurable in the Admin CMS).',
      liveUrl: 'https://khushburat.com/',
      repoUrl: '',
      thumbnail: {
        url: '/projects/khushburat.jpg',
        publicId: '',
        alt: 'Khushburat e-commerce storefront banner',
        caption: 'Khushburat',
      },
    },
    {
      title: 'WishStone',
      slug: 'wishstone',
      shortDescription:
        'Mindful daily rituals and wellness e-commerce platform presenting hand-crafted ritual stones, bundles, and intention-focused products.',
      category: 'E-Commerce',
      featured: true,
      status: 'published',
      displayOrder: 3,
      role: 'Full Stack Developer',
      developmentPeriod: '2025',
      overview:
        'WishStone (wishstone.in) is an Indian e-commerce platform centered on mindful daily rituals, manifestation accessories, and curated product bundles.',
      problemStatement:
        'Visitors needed a distraction-free web storefront explaining the brand philosophy while making ritual kits and bundles easy to explore and purchase.',
      solution:
        'Implemented clean responsive storefront templates, product detail flows, and reliable web application behavior.',
      contribution:
        'Contributed full-stack web engineering and responsive UI implementation.',
      responsibilities: [
        'Developed responsive product presentation and narrative sections',
        'Integrated catalog filtering and interactive storefront flows',
        'Verified cross-browser behavior and responsive layout stability',
      ],
      techStack: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
      features: [
        'Curated product and bundle catalog',
        'Brand narrative and philosophy presentation',
        'Responsive shopping experience across devices',
      ],
      challenges:
        'Structuring editorial brand context alongside clear product calls-to-action without visual clutter.',
      verifiedResults:
        'Live production storefront accessible at https://www.wishstone.in/ (editable via the Admin CMS).',
      liveUrl: 'https://www.wishstone.in/',
      repoUrl: '',
      thumbnail: {
        url: '/projects/wishstone.jpg',
        publicId: '',
        alt: 'WishStone mindful rituals storefront banner',
        caption: 'WishStone',
      },
    },
  ];

  for (const proj of seedProjects) {
    await Project.findOneAndUpdate(
      { slug: proj.slug },
      { $setOnInsert: proj },
      { upsert: true, new: true }
    );
  }

  // 4. Seed Work Experience (exact companies and dates provided; zero invented claims)
  const existingExpCount = await Experience.countDocuments({ isDeleted: false });
  if (existingExpCount === 0) {
    await Experience.insertMany([
      {
        company: 'Dream Flute Production Pvt. Ltd.',
        organizationImage: {
          url: '/organizations/dreamflute-production.jpg',
          publicId: '',
          alt: 'Dream Flute Production Pvt. Ltd. logo',
        },
        role: 'Full Stack Developer',
        location: 'India',
        employmentType: 'Full-Time',
        startDateLabel: 'March 2025',
        endDateLabel: 'November 2026',
        isCurrent: false,
        displayOrder: 1,
        summary:
          'Full-stack web application engineering covering responsive frontend interfaces, backend API services, authentication flows, and database-driven product features (editable via Admin CMS).',
        responsibilities: [
          'Built modern web applications and responsive user interfaces using JavaScript, React.js, and Angular',
          'Developed REST APIs and scalable backend services with Node.js and Express.js',
          'Designed and integrated MongoDB and SQL database schemas with validation and authentication',
        ],
        technologies: ['JavaScript', 'React.js', 'Angular', 'Node.js', 'Express.js', 'MongoDB', 'SQL'],
        contributions: [
          'Delivered end-to-end full-stack product features across frontend and backend layers',
        ],
        achievements: [],
        relatedProjects: ['WishStone'],
        status: 'published',
      },
      {
        company: '9Pages Tech Solutions Pvt. Ltd.',
        organizationImage: {
          url: '/organizations/ninepages-tech.png',
          publicId: '',
          alt: '9Pages Tech Solutions Pvt. Ltd. logo',
        },
        role: 'Full Stack Developer',
        location: 'India',
        employmentType: 'Full-Time',
        startDateLabel: 'January 2024',
        endDateLabel: 'January 2025',
        isCurrent: false,
        displayOrder: 2,
        summary:
          'Full-stack development building web platforms, RESTful backend services, authentication systems, and database-backed digital products (editable via Admin CMS).',
        responsibilities: [
          'Implemented responsive frontend interfaces and reusable UI components',
          'Built RESTful backend endpoints and authentication workflows using Node.js and Express.js',
          'Worked with MongoDB and SQL databases for structured application data persistence',
        ],
        technologies: ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'SQL'],
        contributions: [
          'Supported production web delivery and full-stack feature development',
        ],
        achievements: [],
        relatedProjects: ['Learn to Earn Labs', 'Khushburat'],
        status: 'published',
      },
    ]);
  }

  // 5. Seed Skills across all 9 BRD 3.5 categories
  const existingSkillsCount = await Skill.countDocuments({ isDeleted: false });
  if (existingSkillsCount === 0) {
    await Skill.insertMany([
      // Frontend Development
      { name: 'JavaScript (ES2023+)', category: 'Frontend Development', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'React.js', category: 'Frontend Development', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'Angular', category: 'Frontend Development', proficiencyLevel: 'Proficient', displayOrder: 3 },
      { name: 'Tailwind CSS & Vite', category: 'Frontend Development', proficiencyLevel: 'Core', displayOrder: 4 },
      // Backend Development
      { name: 'Node.js', category: 'Backend Development', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'Express.js', category: 'Backend Development', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'MVC & Service-Repository', category: 'Backend Development', proficiencyLevel: 'Core', displayOrder: 3 },
      // Database Management
      { name: 'MongoDB Atlas', category: 'Database Management', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'Mongoose ODM', category: 'Database Management', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'SQL Databases', category: 'Database Management', proficiencyLevel: 'Proficient', displayOrder: 3 },
      // Authentication
      { name: 'JWT & Session Management', category: 'Authentication', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'HTTP-Only Cookies & CSRF', category: 'Authentication', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'Google OAuth & bcrypt', category: 'Authentication', proficiencyLevel: 'Core', displayOrder: 3 },
      // API Development
      { name: 'REST API Architecture', category: 'API Development', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'Zod / Joi Validation', category: 'API Development', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'Rate Limiting & Helmet', category: 'API Development', proficiencyLevel: 'Core', displayOrder: 3 },
      // State Management
      { name: 'Redux Toolkit', category: 'State Management', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'React Context & Hooks', category: 'State Management', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'RxJS / Angular Services', category: 'State Management', proficiencyLevel: 'Proficient', displayOrder: 3 },
      // Animation
      { name: 'GSAP ScrollTrigger', category: 'Animation', proficiencyLevel: 'Proficient', displayOrder: 1 },
      { name: 'Framer Motion', category: 'Animation', proficiencyLevel: 'Proficient', displayOrder: 2 },
      { name: 'Three.js / R3F', category: 'Animation', proficiencyLevel: 'Familiar', displayOrder: 3 },
      // Testing
      { name: 'Vitest & React Testing Library', category: 'Testing', proficiencyLevel: 'Proficient', displayOrder: 1 },
      { name: 'Supertest API Testing', category: 'Testing', proficiencyLevel: 'Proficient', displayOrder: 2 },
      { name: 'Playwright E2E', category: 'Testing', proficiencyLevel: 'Proficient', displayOrder: 3 },
      // DevOps and Deployment
      { name: 'Git & GitHub', category: 'DevOps and Deployment', proficiencyLevel: 'Core', displayOrder: 1 },
      { name: 'Vercel & Render', category: 'DevOps and Deployment', proficiencyLevel: 'Core', displayOrder: 2 },
      { name: 'Cloudinary & SMTP/Resend', category: 'DevOps and Deployment', proficiencyLevel: 'Core', displayOrder: 3 },
    ]);
  }

  // 6. Seed Services covering all 8 BRD 3.6 offerings
  const seedServices = [
    {
      title: 'Full Stack Development',
      slug: 'full-stack-development',
      summary: 'Complete web application delivery spanning database modeling, REST APIs, and responsive UI.',
      deliverables: ['End-to-end architecture', 'Database & API integration', 'Production deployment'],
      displayOrder: 1,
      status: 'published',
    },
    {
      title: 'MERN Development',
      slug: 'mern-development',
      summary: 'Scalable applications built with MongoDB, Express.js, React.js, and Node.js.',
      deliverables: ['React + Vite SPAs', 'Express REST APIs', 'Mongoose schemas & indexing'],
      displayOrder: 2,
      status: 'published',
    },
    {
      title: 'MEAN Development',
      slug: 'mean-development',
      summary: 'Structured enterprise-ready applications using MongoDB, Express.js, Angular, and Node.js.',
      deliverables: ['Modular Angular views', 'RxJS state flows', 'Node.js backend services'],
      displayOrder: 3,
      status: 'published',
    },
    {
      title: 'API Development',
      slug: 'api-development',
      summary: 'Versioned RESTful APIs with strict Zod/Joi validation, JWT/OAuth security, and rate limiting.',
      deliverables: ['Versioned /api/v1 routes', 'Auth & RBAC middleware', 'Automated Supertest coverage'],
      displayOrder: 4,
      status: 'published',
    },
    {
      title: 'E-commerce Development',
      slug: 'e-commerce-development',
      summary: 'Conversion-focused D2C product catalogs, variant browsing, and responsive storefront workflows.',
      deliverables: ['Product & bundle catalogs', 'Mobile-first UI', 'Media optimization'],
      displayOrder: 5,
      status: 'published',
    },
    {
      title: 'Admin Dashboard Development',
      slug: 'admin-dashboard-development',
      summary: 'Secure, role-protected CMS dashboards with CRUD workflows, analytics events, and media uploads.',
      deliverables: ['Protected /admin interfaces', 'Audit logging & session controls', 'File upload validation'],
      displayOrder: 6,
      status: 'published',
    },
    {
      title: 'Website Maintenance',
      slug: 'website-maintenance',
      summary: 'Ongoing feature updates, dependency hygiene, security hardening, and bug resolution.',
      deliverables: ['Security patches', 'Schema & UI updates', 'Regression verification'],
      displayOrder: 7,
      status: 'published',
    },
    {
      title: 'Performance Optimization',
      slug: 'performance-optimization',
      summary: 'Code splitting, lazy loading, database indexing, and accessibility refinement for Core Web Vitals.',
      deliverables: ['Bundle splitting', 'MongoDB query indexing', 'Semantic accessibility & SEO'],
      displayOrder: 8,
      status: 'published',
    },
  ];

  for (const svc of seedServices) {
    await Service.findOneAndUpdate(
      { slug: svc.slug },
      { $setOnInsert: svc },
      { upsert: true, new: true }
    );
  }

  // 7. Seed SEO Metadata
  const seoDocs = [
    {
      pageKey: 'home',
      title: 'Sarthak Bhatnagar — Full Stack Developer | MERN & MEAN',
      description:
        'Portfolio of Sarthak Bhatnagar, Full Stack Developer with ~2 years of experience building MERN & MEAN web applications, REST APIs, authentication systems, and database-driven products.',
      canonicalPath: '/',
    },
    {
      pageKey: 'about',
      title: 'About',
      description:
        'Professional summary, career timeline, and engineering philosophy of Sarthak Bhatnagar, MERN & MEAN Full Stack Developer.',
      canonicalPath: '/about',
    },
    {
      pageKey: 'projects',
      title: 'Projects & Case Studies',
      description:
        'Explore production web applications and technical case studies including Learn to Earn Labs, Khushburat, and WishStone.',
      canonicalPath: '/projects',
    },
    {
      pageKey: 'experience',
      title: 'Work Experience & Technical Skills',
      description:
        'Employment history at Dream Flute Production Pvt. Ltd. and 9Pages Tech Solutions Pvt. Ltd. plus full-stack technical skills.',
      canonicalPath: '/experience',
    },
    {
      pageKey: 'resume',
      title: 'Resume',
      description: 'Preview and download the PDF resume of Sarthak Bhatnagar, Full Stack Developer.',
      canonicalPath: '/resume',
    },
    {
      pageKey: 'contact',
      title: 'Contact',
      description:
        'Contact Sarthak Bhatnagar (sarthakbhatnagar2005@gmail.com) for full-stack software engineering roles or technical inquiries.',
      canonicalPath: '/contact',
    },
  ];

  for (const doc of seoDocs) {
    await SeoMetadata.findOneAndUpdate(
      { pageKey: doc.pageKey },
      { $setOnInsert: doc },
      { upsert: true, new: true }
    );
  }
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isDirectExecution) {
  connectDatabase(env.mongodbUri)
    .then(() => seedPortfolioDatabase())
    .then(() => {
      console.log('[Seed] Portfolio database seeded successfully.');
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('[Seed] Failed:', err);
      await disconnectDatabase();
      process.exit(1);
    });
}
