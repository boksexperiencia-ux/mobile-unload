/**
 * Feature Flag Context
 *
 * Provides feature flag state management and persistence across the application.
 * Feature flags are stored in AsyncStorage and can be toggled in development mode.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FeatureFlag,
  FeatureFlagConfig,
  DEFAULT_FEATURE_FLAGS,
  FEATURE_FLAGS_STORAGE_KEY,
} from '@/config/featureFlags';

/**
 * Feature Flag Context Type
 */
interface FeatureFlagContextType {
  /**
   * Current feature flag configuration
   */
  flags: FeatureFlagConfig;

  /**
   * Check if a feature is enabled
   */
  isFeatureEnabled: (flag: FeatureFlag) => boolean;

  /**
   * Toggle a feature flag (development only)
   */
  toggleFeature: (flag: FeatureFlag) => Promise<void>;

  /**
   * Set a specific feature flag value
   */
  setFeatureFlag: (flag: FeatureFlag, enabled: boolean) => Promise<void>;

  /**
   * Reset all feature flags to defaults
   */
  resetFeatureFlags: () => Promise<void>;

  /**
   * Whether the context is initialized and ready
   */
  isReady: boolean;
}

/**
 * Feature Flag Context
 */
const FeatureFlagContext = createContext<FeatureFlagContextType | undefined>(
  undefined
);

/**
 * Feature Flag Provider Props
 */
interface FeatureFlagProviderProps {
  children: ReactNode;
  /**
   * Optional initial flags (useful for testing)
   */
  initialFlags?: Partial<FeatureFlagConfig>;
}

/**
 * Feature Flag Provider Component
 *
 * Manages feature flags with AsyncStorage persistence
 */
export const FeatureFlagProvider: React.FC<FeatureFlagProviderProps> = ({
  children,
  initialFlags,
}) => {
  const [flags, setFlags] = useState<FeatureFlagConfig>(DEFAULT_FEATURE_FLAGS);
  const [isReady, setIsReady] = useState(false);

  /**
   * Load feature flags from AsyncStorage on mount
   */
  useEffect(() => {
    const loadFeatureFlags = async () => {
      try {
        const storedFlags = await AsyncStorage.getItem(
          FEATURE_FLAGS_STORAGE_KEY
        );

        if (storedFlags) {
          const parsed = JSON.parse(storedFlags) as FeatureFlagConfig;
          setFlags(parsed);
        } else if (initialFlags) {
          // Use initial flags if provided (useful for testing)
          setFlags({ ...DEFAULT_FEATURE_FLAGS, ...initialFlags });
        }
      } catch (error) {
        console.error('Failed to load feature flags:', error);
        // Fallback to defaults on error
        setFlags(DEFAULT_FEATURE_FLAGS);
      } finally {
        setIsReady(true);
      }
    };

    loadFeatureFlags();
  }, [initialFlags]);

  /**
   * Save feature flags to AsyncStorage
   */
  const saveFeatureFlags = useCallback(
    async (newFlags: FeatureFlagConfig) => {
      try {
        await AsyncStorage.setItem(
          FEATURE_FLAGS_STORAGE_KEY,
          JSON.stringify(newFlags)
        );
        setFlags(newFlags);
      } catch (error) {
        console.error('Failed to save feature flags:', error);
        throw error;
      }
    },
    []
  );

  /**
   * Check if a feature is enabled
   */
  const isFeatureEnabled = useCallback(
    (flag: FeatureFlag): boolean => {
      return flags[flag] ?? false;
    },
    [flags]
  );

  /**
   * Toggle a feature flag
   */
  const toggleFeature = useCallback(
    async (flag: FeatureFlag) => {
      const newFlags = {
        ...flags,
        [flag]: !flags[flag],
      };
      await saveFeatureFlags(newFlags);
    },
    [flags, saveFeatureFlags]
  );

  /**
   * Set a specific feature flag value
   */
  const setFeatureFlag = useCallback(
    async (flag: FeatureFlag, enabled: boolean) => {
      const newFlags = {
        ...flags,
        [flag]: enabled,
      };
      await saveFeatureFlags(newFlags);
    },
    [flags, saveFeatureFlags]
  );

  /**
   * Reset all feature flags to defaults
   */
  const resetFeatureFlags = useCallback(async () => {
    await saveFeatureFlags(DEFAULT_FEATURE_FLAGS);
  }, [saveFeatureFlags]);

  const value: FeatureFlagContextType = {
    flags,
    isFeatureEnabled,
    toggleFeature,
    setFeatureFlag,
    resetFeatureFlags,
    isReady,
  };

  return (
    <FeatureFlagContext.Provider value={value}>
      {children}
    </FeatureFlagContext.Provider>
  );
};

/**
 * Hook to access feature flag context
 *
 * @example
 * ```typescript
 * const { isFeatureEnabled } = useFeatureFlagContext();
 * if (isFeatureEnabled(FeatureFlag.GAMIFICATION)) {
 *   // Show gamification UI
 * }
 * ```
 */
export const useFeatureFlagContext = (): FeatureFlagContextType => {
  const context = useContext(FeatureFlagContext);
  if (!context) {
    throw new Error(
      'useFeatureFlagContext must be used within a FeatureFlagProvider'
    );
  }
  return context;
};

/**
 * Convenience hook to check a single feature flag
 *
 * @example
 * ```typescript
 * const isGamificationEnabled = useFeatureFlag(FeatureFlag.GAMIFICATION);
 * return isGamificationEnabled ? <GamificationUI /> : null;
 * ```
 */
export const useFeatureFlag = (flag: FeatureFlag): boolean => {
  const { isFeatureEnabled } = useFeatureFlagContext();
  return isFeatureEnabled(flag);
};

/**
 * HOC to conditionally render components based on feature flag
 *
 * @example
 * ```typescript
 * const GamificationScreen = withFeatureFlag(
 *   FeatureFlag.GAMIFICATION,
 *   () => <GamificationUI />
 * );
 * ```
 */
export const withFeatureFlag = <P extends object>(
  flag: FeatureFlag,
  Component: React.ComponentType<P>,
  FallbackComponent?: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const isEnabled = useFeatureFlag(flag);

    if (!isEnabled) {
      return FallbackComponent ? <FallbackComponent {...props} /> : null;
    }

    return <Component {...props} />;
  };
};
