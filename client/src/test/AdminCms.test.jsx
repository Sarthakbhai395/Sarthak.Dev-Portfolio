import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/store/slices/authSlice';
import portfolioReducer from '@/store/slices/portfolioSlice';
import uiReducer from '@/store/slices/uiSlice';
import { MotionProvider } from '@/context/MotionContext';
import { AdminRouteGuard } from '@/admin/components/AdminRouteGuard';
import AdminLoginPage from '@/admin/pages/AdminLoginPage';
import AdminDashboardPage from '@/admin/pages/AdminDashboardPage';
import AdminResumePage from '@/admin/pages/AdminResumePage';
import { portfolioApi } from '@/services/portfolioApi';

vi.mock('@/services/portfolioApi', () => ({
  portfolioApi: {
    initCsrf: vi.fn().mockResolvedValue('csrf-token'),
    login: vi.fn(),
    googleLogin: vi.fn(),
    logout: vi.fn().mockResolvedValue(null),
    getMe: vi.fn(),
    getDashboard: vi.fn(),
    adminGetSettings: vi.fn(),
    adminUploadResume: vi.fn(),
    getResumeDownloadUrl: vi.fn(() => '/api/v1/resume/download'),
  },
}));

function renderAdmin(ui, { route = '/admin', authState = {} } = {}) {
  const testStore = configureStore({
    reducer: {
      auth: authReducer,
      portfolio: portfolioReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: null,
        status: 'idle',
        checked: false,
        error: null,
        ...authState,
      },
    },
  });

  return render(
    <HelmetProvider>
      <Provider store={testStore}>
        <MemoryRouter
          initialEntries={[route]}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <MotionProvider>{ui}</MotionProvider>
        </MemoryRouter>
      </Provider>
    </HelmetProvider>
  );
}

describe('Milestones 4 & 5: Admin CMS, Auth Guard & Resume Workflows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated visitors from /admin to /admin/login', async () => {
    portfolioApi.getMe.mockRejectedValue(new Error('Unauthorized'));

    renderAdmin(
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminRouteGuard />}>
          <Route index element={<div>Secret Dashboard</div>} />
        </Route>
      </Routes>,
      { route: '/admin' }
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Admin CMS Sign In/i })).toBeInTheDocument();
    });
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('logs in admin user and renders live dashboard metrics', async () => {
    const user = userEvent.setup();
    portfolioApi.getMe.mockRejectedValue(new Error('Not logged in'));
    portfolioApi.login.mockResolvedValue({
      user: { id: 'u1', name: 'Sarthak Bhatnagar', email: 'admin@example.com', role: 'admin' },
    });
    portfolioApi.getDashboard.mockResolvedValue({
      metrics: {
        publishedProjects: 3,
        draftProjects: 1,
        totalEnquiries: 4,
        unreadEnquiries: 2,
        resumeDownloads: 9,
        projectVisits: 17,
      },
      recentActivities: [
        {
          id: 'act-1',
          type: 'inquiry',
          title: 'New inquiry from Hiring Manager',
          detail: 'Full Stack Opportunity',
          timestamp: new Date().toISOString(),
        },
      ],
    });

    renderAdmin(
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminRouteGuard />}>
          <Route index element={<AdminDashboardPage />} />
        </Route>
      </Routes>,
      { route: '/admin/login' }
    );

    await user.type(screen.getByLabelText(/Admin Email/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'StrongPass!2026');
    await user.click(screen.getByRole('button', { name: /Sign In to Dashboard/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Portfolio Dashboard/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Published Projects')).toBeInTheDocument();
    expect(screen.getByText('New inquiry from Hiring Manager')).toBeInTheDocument();
  });

  it('allows admin to inspect and replace the resume PDF', async () => {
    portfolioApi.adminGetSettings.mockResolvedValue({
      resume: {
        url: '/uploads/resumes/sarthak-bhatnagar-resume.pdf',
        filename: 'sarthak-bhatnagar-resume.pdf',
        updatedAt: new Date().toISOString(),
      },
    });

    renderAdmin(<AdminResumePage />, {
      authState: {
        user: { id: 'u1', name: 'Sarthak Bhatnagar', email: 'admin@example.com', role: 'admin' },
        status: 'authenticated',
        checked: true,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('sarthak-bhatnagar-resume.pdf')).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/Replace Resume PDF/i)).toBeInTheDocument();
  });
});

