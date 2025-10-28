import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCredentials, logout, setLoading, selectIsAuthenticated, selectCurrentUser, selectAuthLoading } from '../features/auth/store/authSlice';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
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
        // Validate token and get user info
        await validateToken(token, refreshToken);
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      await clearStoredTokens();
    } finally {
      dispatch(setLoading(false));
      setIsInitialized(true);
    }
  };

  const validateToken = async (token: string, refreshToken: string) => {
    try {
      // TODO: Implement local token validation
      // For now, assume stored tokens are valid and create a local user
      const userData = {
        user: {
          id: 'local-user',
          email: 'user@local.com',
          name: 'Local User',
          role: 'parent' as const,
          familyId: 'local-family',
          level: 1,
          xp: 0,
          tickets: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      };

      dispatch(setCredentials({
        user: userData.user,
        token,
        refreshToken,
      }));
    } catch (error) {
      console.error('Token validation failed:', error);
      await clearStoredTokens();
      dispatch(logout());
    }
  };

  const refreshTokens = async (refreshToken: string) => {
    try {
      // TODO: Implement local token refresh logic
      // For now, just keep the existing tokens
      const data = {
        user: {
          id: 'local-user',
          email: 'user@local.com',
          name: 'Local User',
          role: 'parent' as const,
          familyId: 'local-family',
          level: 1,
          xp: 0,
          tickets: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        token: refreshToken, // Use refresh token as new token
        refreshToken: refreshToken
      };

      await storeTokens(data.token, data.refreshToken);
      dispatch(setCredentials({
        user: data.user,
        token: data.token,
        refreshToken: data.refreshToken,
      }));
    } catch (error) {
      console.error('Token refresh failed:', error);
      await clearStoredTokens();
      dispatch(logout());
    }
  };

  const signIn = async (email: string, password: string) => {
    dispatch(setLoading(true));

    try {
      // TODO: Implement local authentication
      // For now, accept any credentials and create a local session
      const data = {
        user: {
          id: 'local-user',
          email: email,
          name: 'Local User',
          role: 'parent' as const,
          familyId: 'local-family',
          level: 1,
          xp: 0,
          tickets: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        token: `local-token-${Date.now()}`,
        refreshToken: `local-refresh-${Date.now()}`
      };

      await storeTokens(data.token, data.refreshToken);
      dispatch(setCredentials({
        user: data.user,
        token: data.token,
        refreshToken: data.refreshToken,
      }));
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    dispatch(setLoading(true));

    try {
      // TODO: Implement local user registration
      // For now, create a local user account
      const data = {
        user: {
          id: 'local-user',
          email: email,
          name: name,
          role: 'parent' as const,
          familyId: 'local-family',
          level: 1,
          xp: 0,
          tickets: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        token: `local-token-${Date.now()}`,
        refreshToken: `local-refresh-${Date.now()}`
      };

      await storeTokens(data.token, data.refreshToken);
      dispatch(setCredentials({
        user: data.user,
        token: data.token,
        refreshToken: data.refreshToken,
      }));
    } catch (error) {
      console.error('Sign up failed:', error);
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
    }
  };

  const refreshToken = async () => {
    const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    if (refreshToken) {
      await refreshTokens(refreshToken);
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