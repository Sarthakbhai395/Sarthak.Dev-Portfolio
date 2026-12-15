import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { portfolioApi } from '@/services/portfolioApi';
import { extractErrorMessage } from '@/services/apiClient';

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const data = await portfolioApi.getMe();
      if (!data || data.authenticated === false || !data.user) {
        return { authenticated: false, user: null };
      }
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, 'Not authenticated'));
    }
  },
  {
    condition: (_, { getState }) => {
      const auth = getState()?.auth;
      return Boolean(auth) && !auth.checked && auth.status !== 'loading';
    },
  }
);

export const loginAdmin = createAsyncThunk('auth/loginAdmin', async (credentials, { rejectWithValue }) => {
  try {
    await portfolioApi.initCsrf();
    return await portfolioApi.login(credentials);
  } catch (error) {
    return rejectWithValue(extractErrorMessage(error, 'Invalid credentials'));
  }
});

export const logoutAdmin = createAsyncThunk('auth/logoutAdmin', async () => {
  try {
    await portfolioApi.logout();
  } catch {
    // Clear client state even if session cookie expired
  }
  return null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    status: 'idle',
    checked: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        const resolvedUser = action.payload?.user ?? (action.payload?.email ? action.payload : null);
        if (resolvedUser) {
          state.status = 'authenticated';
          state.user = resolvedUser;
        } else {
          state.status = 'unauthenticated';
          state.user = null;
        }
        state.checked = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
        state.checked = true;
      })
      .addCase(loginAdmin.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload?.user || action.payload;
        state.checked = true;
        state.error = null;
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.user = null;
        state.error = action.payload;
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
        state.checked = true;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
