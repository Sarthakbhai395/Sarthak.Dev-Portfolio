import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminRouteGuard } from '@/admin/components/AdminRouteGuard';
import { AdminLayout } from '@/admin/components/AdminLayout';
import { ToastContainer } from '@/components/ui/Toast';
import { SectionSkeleton } from '@/components/ui/Skeleton';

import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import ProjectsPage from '@/pages/ProjectsPage';
import ProjectCaseStudyPage from '@/pages/ProjectCaseStudyPage';
import ExperiencePage from '@/pages/ExperiencePage';
import ResumePage from '@/pages/ResumePage';
import ContactPage from '@/pages/ContactPage';
import NotFoundPage from '@/pages/NotFoundPage';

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

function LazyAdmin({ component: Component }) {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Component />
    </Suspense>
  );
}

export default function App() {
  return (
    <>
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

        <Route path="/admin/login" element={<LazyAdmin component={AdminLoginPage} />} />
        <Route path="/admin" element={<AdminRouteGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<LazyAdmin component={AdminDashboardPage} />} />
            <Route path="projects" element={<LazyAdmin component={AdminProjectsPage} />} />
            <Route path="experience" element={<LazyAdmin component={AdminExperiencePage} />} />
            <Route path="skills" element={<LazyAdmin component={AdminSkillsPage} />} />
            <Route path="services" element={<LazyAdmin component={AdminServicesPage} />} />
            <Route path="testimonials" element={<LazyAdmin component={AdminTestimonialsPage} />} />
            <Route path="messages" element={<LazyAdmin component={AdminMessagesPage} />} />
            <Route path="resume" element={<LazyAdmin component={AdminResumePage} />} />
            <Route path="media" element={<LazyAdmin component={AdminMediaPage} />} />
            <Route path="seo" element={<LazyAdmin component={AdminSeoPage} />} />
            <Route path="settings" element={<LazyAdmin component={AdminSettingsPage} />} />
            <Route path="profile" element={<LazyAdmin component={AdminProfilePage} />} />
            <Route path="security" element={<LazyAdmin component={AdminSecurityPage} />} />
          </Route>
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}
