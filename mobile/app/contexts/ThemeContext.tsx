import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { proTheme, playTheme, type ProTheme, type PlayTheme } from '@/config/themes';

export type Theme = 'light' | 'dark' | 'system';
export type DisplayMode = 'pro' | 'play';

export interface ThemeColors {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  error: string;
  errorForeground: string;
  warning: string;
  warningForeground: string;
  success: string;
  successForeground: string;
  text: string;
  textSecondary: string;
  surface: string;
  border: string;
  input: string;
  ring: string;
}

const lightColors: ThemeColors = {
  primary: '#8B5CF6',
  primaryForeground: '#FFFFFF',
  secondary: '#F1F5F9',
  secondaryForeground: '#0F172A',
  background: '#FFFFFF',
  foreground: '#0F172A',
  card: '#FFFFFF',
  cardForeground: '#0F172A',
  popover: '#FFFFFF',
  popoverForeground: '#0F172A',
  muted: '#F1F5F9',
  mutedForeground: '#64748B',
  accent: '#F1F5F9',
  accentForeground: '#0F172A',
  destructive: '#EF4444',
  destructiveForeground: '#FFFFFF',
  error: '#EF4444',
  errorForeground: '#FFFFFF',
  warning: '#F59E0B',
  warningForeground: '#FFFFFF',
  success: '#10B981',
  successForeground: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  input: '#E2E8F0',
  ring: '#8B5CF6',
};

const darkColors: ThemeColors = {
  primary: '#8B5CF6',
  primaryForeground: '#FFFFFF',
  secondary: '#1E293B',
  secondaryForeground: '#F8FAFC',
  background: '#0F172A',
  foreground: '#F8FAFC',
  card: '#0F172A',
  cardForeground: '#F8FAFC',
  popover: '#0F172A',
  popoverForeground: '#F8FAFC',
  muted: '#1E293B',
  mutedForeground: '#94A3B8',
  accent: '#1E293B',
  accentForeground: '#F8FAFC',
  destructive: '#EF4444',
  destructiveForeground: '#FFFFFF',
  error: '#EF4444',
  errorForeground: '#FFFFFF',
  warning: '#F59E0B',
  warningForeground: '#FFFFFF',
  success: '#10B981',
  successForeground: '#FFFFFF',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  surface: '#1E293B',
  border: '#1E293B',
  input: '#1E293B',
  ring: '#8B5CF6',
};

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  // Display mode (Pro/Play)
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
  displayTheme: typeof proTheme | typeof playTheme;
  // Transition animation value
  transitionOpacity: Animated.Value;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@nestquest_theme';
const DISPLAY_MODE_STORAGE_KEY = '@nestquest_display_mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<Theme>('system');
  const [displayMode, setDisplayModeState] = useState<DisplayMode>('play');
  const [transitionOpacity] = useState(new Animated.Value(1));

  // Determine if dark mode should be active
  const isDark = theme === 'dark' || (theme === 'system' && systemColorScheme === 'dark');

  // Get current colors based on theme
  const colors = isDark ? darkColors : lightColors;

  // Get display theme (Pro or Play)
  const displayTheme = displayMode === 'pro' ? proTheme : playTheme;

  // Load theme and display mode from storage on mount
  useEffect(() => {
    loadTheme();
    loadDisplayMode();
  }, []);

  // Save theme to storage when it changes
  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  // Save display mode to storage when it changes
  useEffect(() => {
    saveDisplayMode(displayMode);
  }, [displayMode]);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
        setThemeState(savedTheme as Theme);
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
    }
  };

  const saveTheme = async (newTheme: Theme) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const loadDisplayMode = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(DISPLAY_MODE_STORAGE_KEY);
      if (savedMode && ['pro', 'play'].includes(savedMode)) {
        setDisplayModeState(savedMode as DisplayMode);
      }
    } catch (error) {
      console.error('Failed to load display mode:', error);
    }
  };

  const saveDisplayMode = async (newMode: DisplayMode) => {
    try {
      await AsyncStorage.setItem(DISPLAY_MODE_STORAGE_KEY, newMode);
    } catch (error) {
      console.error('Failed to save display mode:', error);
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setDisplayMode = (newMode: DisplayMode) => {
    // Animate transition
    Animated.sequence([
      // Fade out
      Animated.timing(transitionOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      // Change mode (happens during fade)
      Animated.timing(transitionOpacity, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Update display mode
      setDisplayModeState(newMode);

      // Fade in
      Animated.timing(transitionOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const value: ThemeContextType = {
    theme,
    colors,
    isDark,
    setTheme,
    displayMode,
    setDisplayMode,
    displayTheme,
    transitionOpacity,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}