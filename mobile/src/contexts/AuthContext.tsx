import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  setCredentials,
  logout,
  setLoading,
  setError,
  selectIsAuthenticated,
  selectCurrentUser,
  selectAuthLoading,
  User
} from '@/features/auth/store/authSlice';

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

const TOKEN_STORAGE_KEY = 'nestquest_auth_token';
const REFRESH_TOKEN_STORAGE_KEY = 'nestquest_refresh_token';
const SECURE_STORE_OPTIONS = {
  keychainService: 'nestquest-auth',
};

/**
 * Generate a cryptographically secure random token
 */
async function generateSecureToken(prefix: string = 'token'): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  const hexString = Array.from(new Uint8Array(randomBytes))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${hexString}_${Date.now()}`;
}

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
      const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY, SECURE_STORE_OPTIONS);
      const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_STORAGE_KEY, SECURE_STORE_OPTIONS);

      if (token && refreshToken) {
        // Validate token and restore session
        await validateToken(token, refreshToken);
      }
    } catch (error) {
      if (__DEV__) {
        console.error('Failed to initialize auth:', error);
      }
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
      if (__DEV__) {
        console.error('Token validation failed:', error);
      }
      await clearStoredTokens();
      dispatch(logout());
    }
  };

  const signIn = async (email: string, password: string) => {
    dispatch(setLoading(true));

    try {
      // In a real app, call authentication API
      // For local/offline mode, create session with secure tokens
      const userIdBytes = await Crypto.getRandomBytesAsync(16);
      const uniqueId = Array.from(new Uint8Array(userIdBytes))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      const userData: User = {
        id: `user-${uniqueId}`,
        email,
        name: 'Local User',
        role: 'parent',
        familyId: 'local-family',
        level: 1,
        xp: 0,
        tickets: 0,
      };

      // Generate cryptographically secure tokens
      const token = await generateSecureToken('auth');
      const refreshToken = await generateSecureToken('refresh');

      await storeTokens(token, refreshToken);

      dispatch(setCredentials({
        user: userData,
        token,
        refreshToken,
      }));
    } catch (error) {
      if (__DEV__) {
        console.error('Sign in failed:', error);
      }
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
      // For local/offline mode, create account with secure tokens
      const userIdBytes = await Crypto.getRandomBytesAsync(16);
      const uniqueId = Array.from(new Uint8Array(userIdBytes))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      const userData: User = {
        id: `user-${uniqueId}`,
        email,
        name,
        role: 'parent',
        familyId: 'local-family',
        level: 1,
        xp: 0,
        tickets: 0,
      };

      // Generate cryptographically secure tokens
      const token = await generateSecureToken('auth');
      const refreshToken = await generateSecureToken('refresh');

      await storeTokens(token, refreshToken);

      dispatch(setCredentials({
        user: userData,
        token,
        refreshToken,
      }));
    } catch (error) {
      if (__DEV__) {
        console.error('Sign up failed:', error);
      }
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
      if (__DEV__) {
        console.error('Sign out failed:', error);
      }
      dispatch(setError('Sign out failed. Please try again.'));
    }
  };

  const refreshToken = async () => {
    const storedRefreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_STORAGE_KEY, SECURE_STORE_OPTIONS);
    if (storedRefreshToken) {
      // In a real app, call token refresh API
      // For now, keep existing session
      if (__DEV__) {
        console.log('Token refresh requested');
      }
    }
  };

  const storeTokens = async (token: string, refreshToken: string) => {
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token, SECURE_STORE_OPTIONS);
    await SecureStore.setItemAsync(REFRESH_TOKEN_STORAGE_KEY, refreshToken, SECURE_STORE_OPTIONS);
  };

  const clearStoredTokens = async () => {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY, SECURE_STORE_OPTIONS);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_STORAGE_KEY, SECURE_STORE_OPTIONS);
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
