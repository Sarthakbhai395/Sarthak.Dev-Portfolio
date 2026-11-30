import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';

export const fetchPortfolioBootstrap = createAsyncThunk(
  'portfolio/bootstrap',
  async (_, { rejectWithValue }) => {
    try {
      const [settings, projectsRes, experience, skills, services, testimonials] = await Promise.all([
        portfolioApi.getSettings(),
        portfolioApi.getProjects({ limit: 50 }),
        portfolioApi.getExperience(),
        portfolioApi.getSkills(),
        portfolioApi.getServices(),
        portfolioApi.getTestimonials(),
      ]);

      return {
        settings,
        projects: projectsRes?.data || [],
        experience: experience || [],
        skills: skills || [],
        services: services || [],
        testimonials: testimonials || [],
      };
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Unable to load portfolio data.'));
    }
  }
);

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: {
    settings: null,
    projects: [],
    experience: [],
    skills: [],
    services: [],
    testimonials: [],
    status: 'idle',
    error: null,
    loadedAt: null,
  },
  reducers: {
    invalidatePortfolio(state) {
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolioBootstrap.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPortfolioBootstrap.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.settings = action.payload.settings;
        state.projects = action.payload.projects;
        state.experience = action.payload.experience;
        state.skills = action.payload.skills;
        state.services = action.payload.services;
        state.testimonials = action.payload.testimonials;
        state.loadedAt = Date.now();
        state.error = null;
      })
      .addCase(fetchPortfolioBootstrap.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { invalidatePortfolio } = portfolioSlice.actions;
export default portfolioSlice.reducer;

