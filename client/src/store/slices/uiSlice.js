import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    commandPaletteOpen: false,
    terminalOpen: false,
    mobileMenuOpen: false,
    toasts: [],
  },
  reducers: {
    setCommandPaletteOpen(state, action) {
      state.commandPaletteOpen = Boolean(action.payload);
    },
    toggleCommandPalette(state) {
      state.commandPaletteOpen = !state.commandPaletteOpen;
    },
    setTerminalOpen(state, action) {
      state.terminalOpen = Boolean(action.payload);
    },
    setMobileMenuOpen(state, action) {
      state.mobileMenuOpen = Boolean(action.payload);
    },
    pushToast(state, action) {
      const id = action.payload.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        variant: action.payload.variant || 'info',
        title: action.payload.title || '',
        message: action.payload.message || '',
      });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  setCommandPaletteOpen,
  toggleCommandPalette,
  setTerminalOpen,
  setMobileMenuOpen,
  pushToast,
  dismissToast,
} = uiSlice.actions;

export default uiSlice.reducer;
