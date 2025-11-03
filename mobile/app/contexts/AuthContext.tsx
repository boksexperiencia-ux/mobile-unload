import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import {
  setCredentials,
  logout,
  setLoading,
  setError,
  selectIsAuthenticated,
  selectCurrentUser,
  selectAuthLoading,
  User
} from '../../src/features/auth/store/authSlice';

/**
 * AuthContext - Thin wrapper around Redux for authentication
 *
 * This context provides convenience methods for authentication operations
 * while delegating all state management to Redux. This ensures a single
 * source of truth for auth state.
 */

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_STORAGE_KEY = '@nestquest_token';
const REFRESH_TOKEN_STORAGE_KEY = '@nestquest_refresh_token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  // Get auth state from Redux (single source of truth)
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);
  const isLoading = useAppSelector(selectAuthLoading);

  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize auth state on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    dispatch(setLoading(true));

    try {
      const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);

      if (token && refreshToken) {
        // Validate token and restore session
        await validateToken(token, refreshToken);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      dispatch(setError('Failed to initialize authentication'));
      await clearStoredTokens();
    } finally {
      dispatch(setLoading(false));
      setIsInitialized(true);
    }
  };

  const validateToken = async (token: string, refreshToken: string) => {
    try {
      // In a real app, validate token with backend
      // For local/offline mode, restore from stored data
      const userData: User = {
        id: 'local-user',
        email: 'user@local.com',
        name: 'Local User',
        role: 'parent',
        familyId: 'local-family',
        level: 1,
        xp: 0,
        tickets: 0,
      };

      dispatch(setCredentials({
        user: userData,
        token,
        refreshToken,
      }));
    } catch (error) {
      console.error('Token validation failed:', error);
      await clearStoredTokens();
      dispatch(logout());
    }
  };

  const signIn = async (email: string, password: string) => {
    dispatch(setLoading(true));

    try {
      // In a real app, call authentication API
      // For local/offline mode, create session
      const userData: User = {
        id: `user-${Date.now()}`,
        email,
        name: 'Local User',
        role: 'parent',
        familyId: 'local-family',
        level: 1,
        xp: 0,
        tickets: 0,
      };

      const token = `token-${Date.now()}`;
      const refreshToken = `refresh-${Date.now()}`;

      await storeTokens(token, refreshToken);

      dispatch(setCredentials({
        user: userData,
        token,
        refreshToken,
      }));
    } catch (error) {
      console.error('Sign in failed:', error);
      dispatch(setError('Sign in failed. Please try again.'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    dispatch(setLoading(true));

    try {
      // In a real app, call registration API
      // For local/offline mode, create account
      const userData: User = {
        id: `user-${Date.now()}`,
        email,
        name,
        role: 'parent',
        familyId: 'local-family',
        level: 1,
        xp: 0,
        tickets: 0,
      };

      const token = `token-${Date.now()}`;
      const refreshToken = `refresh-${Date.now()}`;

      await storeTokens(token, refreshToken);

      dispatch(setCredentials({
        user: userData,
        token,
        refreshToken,
      }));
    } catch (error) {
      console.error('Sign up failed:', error);
      dispatch(setError('Sign up failed. Please try again.'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signOut = async () => {
    try {
      await clearStoredTokens();
      dispatch(logout());
    } catch (error) {
      console.error('Sign out failed:', error);
      dispatch(setError('Sign out failed. Please try again.'));
    }
  };

  const refreshToken = async () => {
    const storedRefreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    if (storedRefreshToken) {
      // In a real app, call token refresh API
      // For now, keep existing session
      console.log('Token refresh requested');
    }
  };

  const storeTokens = async (token: string, refreshToken: string) => {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    await AsyncStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  };

  const clearStoredTokens = async () => {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    await AsyncStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  };

  const value: AuthContextType = {
    isAuthenticated,
    isLoading: isLoading || !isInitialized,
    user,
    signIn,
    signUp,
    signOut,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}