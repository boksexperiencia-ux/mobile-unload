import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserPreferences {
  mode: 'pro' | 'play';
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'es' | 'fr';
  notifications: {
    enabled: boolean;
    push: boolean;
    sound: boolean;
    vibration: boolean;
    categories: {
      tasks: boolean;
      calendar: boolean;
      budget: boolean;
      health: boolean;
      chat: boolean;
      achievements: boolean;
      family: boolean;
    };
    quietHours?: {
      enabled: boolean;
      start: string; // "22:00"
      end: string; // "07:00"
    };
  };
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'family' | 'private';
  showActivityFeed: boolean;
  showAchievements: boolean;
  showStats: boolean;
  allowFamilyChat: boolean;
  allowDirectMessages: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  username?: string;
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai';
  bio?: string;
  favoriteColor?: string;
  role: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  familyId: string;
  level: number;
  xp: number;
  tickets: number;
  preferences?: UserPreferences;
  privacySettings?: PrivacySettings;
  profileCompletionPercentage?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setCredentials: (
      state,
      action: PayloadAction<{
        user: User;
        token: string;
        refreshToken: string;
      }>
    ) => {
      const { user, token, refreshToken } = action.payload;
      state.user = user;
      state.token = token;
      state.refreshToken = refreshToken;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    },
    updateAvatar: (state, action: PayloadAction<{ avatar: string; avatarType: 'upload' | 'preset' | 'ai' }>) => {
      if (state.user) {
        state.user.avatar = action.payload.avatar;
        state.user.avatarType = action.payload.avatarType;
      }
    },
    updatePreferences: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      if (state.user) {
        state.user.preferences = {
          ...state.user.preferences,
          ...action.payload,
        } as UserPreferences;
      }
    },
    updatePrivacySettings: (state, action: PayloadAction<Partial<PrivacySettings>>) => {
      if (state.user) {
        state.user.privacySettings = {
          ...state.user.privacySettings,
          ...action.payload,
        } as PrivacySettings;
      }
    },
    updateProfileCompletion: (state, action: PayloadAction<number>) => {
      if (state.user) {
        state.user.profileCompletionPercentage = action.payload;
      }
    },
  },
});

export const {
  setLoading,
  setCredentials,
  updateUser,
  setError,
  clearError,
  logout,
  updateAvatar,
  updatePreferences,
  updatePrivacySettings,
  updateProfileCompletion,
} = authSlice.actions;

export default authSlice.reducer;

// Selectors
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectUser = (state: { auth: AuthState }) => state.auth.user; // Alias for consistency
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectUserRole = (state: { auth: AuthState }) => state.auth.user?.role;
export const selectUserLevel = (state: { auth: AuthState }) => state.auth.user?.level || 1;
export const selectUserXP = (state: { auth: AuthState }) => state.auth.user?.xp || 0;
export const selectUserTickets = (state: { auth: AuthState }) => state.auth.user?.tickets || 0;
export const selectUserPreferences = (state: { auth: AuthState }) => state.auth.user?.preferences;
export const selectUserMode = (state: { auth: AuthState }) => state.auth.user?.preferences?.mode || 'play';
export const selectProfileCompletionPercentage = (state: { auth: AuthState }) =>
  state.auth.user?.profileCompletionPercentage || 0;