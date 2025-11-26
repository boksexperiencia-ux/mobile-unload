/**
 * Feature Flag Context Tests
 */

import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FeatureFlagProvider,
  useFeatureFlagContext,
  useFeatureFlag,
  withFeatureFlag,
} from '../FeatureFlagContext';
import {
  FeatureFlag,
  DEFAULT_FEATURE_FLAGS,
  FEATURE_FLAGS_STORAGE_KEY,
} from '@/config/featureFlags';
import { Text } from 'react-native';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('FeatureFlagContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('FeatureFlagProvider', () => {
    it('should initialize with default flags when no stored flags exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      expect(result.current.flags).toEqual(DEFAULT_FEATURE_FLAGS);
    });

    it('should load flags from AsyncStorage on mount', async () => {
      const storedFlags = {
        ...DEFAULT_FEATURE_FLAGS,
        [FeatureFlag.GAMIFICATION]: true,
      };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(storedFlags)
      );

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      expect(result.current.flags[FeatureFlag.GAMIFICATION]).toBe(true);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith(
        FEATURE_FLAGS_STORAGE_KEY
      );
    });

    it('should use initial flags if provided and no stored flags exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const initialFlags = {
        [FeatureFlag.ARCADE]: true,
      };

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider initialFlags={initialFlags}>
          {children}
        </FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      expect(result.current.flags[FeatureFlag.ARCADE]).toBe(true);
    });

    it('should handle AsyncStorage errors gracefully', async () => {
      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(
        new Error('Storage error')
      );

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      expect(result.current.flags).toEqual(DEFAULT_FEATURE_FLAGS);
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('isFeatureEnabled', () => {
    it('should return true for enabled flags', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      // Mental load features should be enabled by default
      expect(
        result.current.isFeatureEnabled(FeatureFlag.MENTAL_LOAD_DASHBOARD)
      ).toBe(true);
    });

    it('should return false for disabled flags', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      // Gamification features should be disabled by default
      expect(result.current.isFeatureEnabled(FeatureFlag.GAMIFICATION)).toBe(
        false
      );
    });
  });

  describe('toggleFeature', () => {
    it('should toggle a feature flag', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      const initialValue =
        result.current.flags[FeatureFlag.GAMIFICATION];

      await act(async () => {
        await result.current.toggleFeature(FeatureFlag.GAMIFICATION);
      });

      expect(result.current.flags[FeatureFlag.GAMIFICATION]).toBe(
        !initialValue
      );
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('setFeatureFlag', () => {
    it('should set a feature flag to a specific value', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      await act(async () => {
        await result.current.setFeatureFlag(FeatureFlag.ARCADE, true);
      });

      expect(result.current.flags[FeatureFlag.ARCADE]).toBe(true);
    });
  });

  describe('resetFeatureFlags', () => {
    it('should reset all flags to defaults', async () => {
      const customFlags = {
        ...DEFAULT_FEATURE_FLAGS,
        [FeatureFlag.GAMIFICATION]: true,
        [FeatureFlag.ARCADE]: true,
      };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(customFlags)
      );
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(() => useFeatureFlagContext(), { wrapper });

      await waitFor(() => {
        expect(result.current.isReady).toBe(true);
      });

      await act(async () => {
        await result.current.resetFeatureFlags();
      });

      expect(result.current.flags).toEqual(DEFAULT_FEATURE_FLAGS);
    });
  });

  describe('useFeatureFlag hook', () => {
    it('should return the flag value', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <FeatureFlagProvider>{children}</FeatureFlagProvider>
      );

      const { result } = renderHook(
        () => useFeatureFlag(FeatureFlag.MENTAL_LOAD_DASHBOARD),
        { wrapper }
      );

      await waitFor(() => {
        expect(result.current).toBe(true);
      });
    });
  });

  describe('withFeatureFlag HOC', () => {
    it('should render component when flag is enabled', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({
          ...DEFAULT_FEATURE_FLAGS,
          [FeatureFlag.ARCADE]: true,
        })
      );

      const TestComponent = () => <Text>Test Component</Text>;
      const WrappedComponent = withFeatureFlag(
        FeatureFlag.ARCADE,
        TestComponent
      );

      const { findByText } = require('@testing-library/react-native').render(
        <FeatureFlagProvider>
          <WrappedComponent />
        </FeatureFlagProvider>
      );

      await waitFor(async () => {
        await findByText('Test Component');
      });
    });

    it('should not render component when flag is disabled', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const TestComponent = () => <Text>Test Component</Text>;
      const WrappedComponent = withFeatureFlag(
        FeatureFlag.GAMIFICATION,
        TestComponent
      );

      const { queryByText } = require('@testing-library/react-native').render(
        <FeatureFlagProvider>
          <WrappedComponent />
        </FeatureFlagProvider>
      );

      await waitFor(() => {
        expect(queryByText('Test Component')).toBeNull();
      });
    });

    it('should render fallback component when flag is disabled', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

      const TestComponent = () => <Text>Main Component</Text>;
      const FallbackComponent = () => <Text>Fallback Component</Text>;
      const WrappedComponent = withFeatureFlag(
        FeatureFlag.GAMIFICATION,
        TestComponent,
        FallbackComponent
      );

      const { findByText } = require('@testing-library/react-native').render(
        <FeatureFlagProvider>
          <WrappedComponent />
        </FeatureFlagProvider>
      );

      await waitFor(async () => {
        await findByText('Fallback Component');
      });
    });
  });

  describe('context usage outside provider', () => {
    it('should throw error when used outside provider', () => {
      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      expect(() => {
        renderHook(() => useFeatureFlagContext());
      }).toThrow('useFeatureFlagContext must be used within a FeatureFlagProvider');

      consoleErrorSpy.mockRestore();
    });
  });
});
