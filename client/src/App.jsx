import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminRouteGuard } from '@/admin/components/AdminRouteGuard';
import { AdminLayout } from '@/admin/components/AdminLayout';
import { ToastContainer } from '@/components/ui/Toast';
import { SectionSkeleton } from '@/components/ui/Skeleton';

const HomePage = lazy(() => import('@/pages/HomePage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const ProjectCaseStudyPage = lazy(() => import('@/pages/ProjectCaseStudyPage'));
const ExperiencePage = lazy(() => import('@/pages/ExperiencePage'));
const ResumePage = lazy(() => import('@/pages/ResumePage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const AdminLoginPage = lazy(() => import('@/admin/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/admin/pages/AdminDashboardPage'));
const AdminProjectsPage = lazy(() => import('@/admin/pages/AdminProjectsPage'));
const AdminExperiencePage = lazy(() => import('@/admin/pages/AdminExperiencePage'));
const AdminSkillsPage = lazy(() => import('@/admin/pages/AdminSkillsPage'));
const AdminServicesPage = lazy(() => import('@/admin/pages/AdminServicesPage'));
const AdminTestimonialsPage = lazy(() => import('@/admin/pages/AdminTestimonialsPage'));
const AdminMessagesPage = lazy(() => import('@/admin/pages/AdminMessagesPage'));
const AdminResumePage = lazy(() => import('@/admin/pages/AdminResumePage'));
const AdminMediaPage = lazy(() => import('@/admin/pages/AdminMediaPage'));
const AdminSeoPage = lazy(() => import('@/admin/pages/AdminSeoPage'));
const AdminSettingsPage = lazy(() => import('@/admin/pages/AdminSettingsPage'));
const AdminProfilePage = lazy(() => import('@/admin/pages/AdminProfilePage'));
const AdminSecurityPage = lazy(() => import('@/admin/pages/AdminSecurityPage'));

function RouteLoader() {
  return (
    <div className="container-editorial py-16">
      <SectionSkeleton rows={3} />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminRouteGuard />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="experience" element={<AdminExperiencePage />} />
              <Route path="skills" element={<AdminSkillsPage />} />
              <Route path="services" element={<AdminServicesPage />} />
              <Route path="testimonials" element={<AdminTestimonialsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
              <Route path="resume" element={<AdminResumePage />} />
              <Route path="media" element={<AdminMediaPage />} />
              <Route path="seo" element={<AdminSeoPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="profile" element={<AdminProfilePage />} />
              <Route path="security" element={<AdminSecurityPage />} />
            </Route>
          </Route>

          <Route element={<PublicLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
      <ToastContainer />
    </>
  );
}
