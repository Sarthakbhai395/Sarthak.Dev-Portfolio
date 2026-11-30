import { describe, expect, it, vi, beforeEach } from 'vitest';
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
import { Navbar } from '@/components/layout/Navbar';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { DeveloperTerminal } from '@/components/layout/DeveloperTerminal';
import { ContactSection } from '@/components/sections/ContactSection';
import ProjectsPage from '@/pages/ProjectsPage';
import ProjectCaseStudyPage from '@/pages/ProjectCaseStudyPage';
import { portfolioApi } from '@/services/portfolioApi';

vi.mock('@/services/portfolioApi', () => ({
  portfolioApi: {
    getSettings: vi.fn(),
    getSeo: vi.fn().mockResolvedValue(null),
    getProjects: vi.fn(),
    getProjectBySlug: vi.fn(),
    getExperience: vi.fn().mockResolvedValue([]),
    getSkills: vi.fn().mockResolvedValue([]),
    getServices: vi.fn().mockResolvedValue([]),
    getTestimonials: vi.fn().mockResolvedValue([]),
    submitContact: vi.fn(),
    trackEvent: vi.fn().mockResolvedValue(null),
    getResumeDownloadUrl: vi.fn(() => '/api/v1/resume/download'),
  },
}));

function renderWithProviders(ui, { route = '/', preloadedPortfolio = {} } = {}) {
  const testStore = configureStore({
    reducer: {
      auth: authReducer,
      portfolio: portfolioReducer,
      ui: uiReducer,
    },
    preloadedState: {
      portfolio: {
        settings: {
          fullName: 'Sarthak Bhatnagar',
          professionalTitle: 'Full Stack Developer | MERN & MEAN Stack Developer',
          availabilityStatus: 'available',
          availabilityLabel: 'Available for Full Stack Roles',
          contactEmail: 'contact@sarthakbhatnagar.dev',
        },
        projects: [
          {
            _id: 'p1',
            slug: 'learntoearn-labs',
            title: 'Learn2Earn Labs',
            category: 'EdTech',
            featured: true,
            shortDescription: 'IT and management training platform.',
            liveUrl: 'https://learntoearnlabs.com/',
            techStack: ['React.js', 'Node.js', 'MongoDB'],
          },
        ],
        experience: [],
        skills: [],
        services: [],
        testimonials: [],
        status: 'succeeded',
        error: null,
        loadedAt: Date.now(),
        ...preloadedPortfolio,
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

describe('Milestone 2: Public Portfolio Frontend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders navigation links and opens Command Palette with Ctrl+K', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Navbar />
        <CommandPalette />
      </>
    );

    expect(screen.getByText('Sarthak Bhatnagar')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Work/i })).toBeInTheDocument();

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: /Command palette/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Jump to page/i)).toBeInTheDocument();
  });

  it('runs safe interactive developer terminal commands against portfolio state', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeveloperTerminal />);

    await user.keyboard('{Control>}`{/Control}');
    const input = screen.getByLabelText(/Developer terminal command input/i);
    await user.type(input, 'whoami{Enter}');
    expect(screen.getByText(/Full Stack Developer \| MERN & MEAN/i)).toBeInTheDocument();
  });

  it('filters projects by category and search query on ProjectsPage', async () => {
    const user = userEvent.setup();
    portfolioApi.getProjects.mockResolvedValue({
      data: [
        {
          _id: '1',
          slug: 'learntoearn-labs',
          title: 'Learn2Earn Labs',
          category: 'EdTech',
          featured: true,
          shortDescription: 'Training institute platform',
          liveUrl: 'https://learntoearnlabs.com/',
          techStack: ['React.js', 'Node.js'],
        },
        {
          _id: '2',
          slug: 'khushburat',
          title: 'Khushburat',
          category: 'E-Commerce',
          featured: true,
          shortDescription: 'Fragrance D2C platform',
          liveUrl: 'https://khushburat.com/',
          techStack: ['React.js', 'Express.js'],
        },
      ],
      categories: ['EdTech', 'E-Commerce'],
      meta: { total: 2, page: 1, totalPages: 1 },
    });

    renderWithProviders(<ProjectsPage />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Learn2Earn Labs' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Khushburat' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'E-Commerce' }));
    await waitFor(() => {
      expect(portfolioApi.getProjects).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: 'E-Commerce' })
      );
    });
  });

  it('renders detailed case study route with all structured sections', async () => {
    portfolioApi.getProjectBySlug.mockResolvedValue({
      _id: '3',
      slug: 'wishstone',
      title: 'WishStone',
      category: 'E-Commerce',
      featured: true,
      shortDescription: 'Mindful daily rituals storefront.',
      overview: 'Web storefront for daily ritual products.',
      problemStatement: 'Needed clear product storytelling and smooth catalog navigation.',
      solution: 'Responsive catalog and checkout integration.',
      contribution: 'Full-stack architecture and responsive UI.',
      responsibilities: ['Built frontend components', 'Integrated REST endpoints'],
      features: ['Product catalog', 'Responsive mobile checkout'],
      challenges: 'Maintaining clean page speed with rich imagery.',
      verifiedResults: 'Deployed to production at wishstone.in.',
      techStack: ['React.js', 'Node.js', 'MongoDB'],
      liveUrl: 'https://www.wishstone.in/',
    });

    renderWithProviders(
      <Routes>
        <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
      </Routes>,
      { route: '/projects/wishstone' }
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'WishStone' })).toBeInTheDocument();
    });
    expect(screen.getByText(/Problem Statement/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Results/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visit Live Site/i })).toHaveAttribute(
      'href',
      'https://www.wishstone.in/'
    );
  });

  it('validates contact form fields and submits valid inquiries', async () => {
    const user = userEvent.setup();
    portfolioApi.submitContact.mockResolvedValue({
      success: true,
      message: 'Message received successfully.',
    });

    renderWithProviders(
      <ContactSection
        settings={{
          availabilityStatus: 'available',
          contactEmail: 'contact@sarthakbhatnagar.dev',
        }}
      />
    );

    await user.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please enter your name/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Name/i), 'Alex Rivera');
    await user.type(screen.getByLabelText(/Email/i), 'alex@example.com');
    await user.type(screen.getByLabelText(/Subject/i), 'Full Stack Role Inquiry');
    await user.type(
      screen.getByLabelText(/Message/i),
      'We would like to discuss a full stack MERN role.'
    );

    await user.click(screen.getByRole('button', { name: /Send Message/i }));

    await waitFor(() => {
      expect(portfolioApi.submitContact).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Alex Rivera',
          email: 'alex@example.com',
          subject: 'Full Stack Role Inquiry',
        })
      );
      expect(screen.getByText(/Message received successfully/i)).toBeInTheDocument();
    });
  });
});

