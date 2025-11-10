import { router, usePathname, useGlobalSearchParams, useLocalSearchParams as expoUseLocalSearchParams } from 'expo-router';

/**
 * Expo Router navigation utilities
 * Provides compatibility layer for components migrating from React Navigation
 */

export const useNavigation = () => {
  return {
    navigate: (route: string, params?: Record<string, any>) => {
      if (params) {
        router.push({ pathname: route, params });
      } else {
        router.push(route);
      }
    },
    goBack: () => router.back(),
    canGoBack: () => router.canGoBack(),
    replace: (route: string, params?: Record<string, any>) => {
      if (params) {
        router.replace({ pathname: route, params });
      } else {
        router.replace(route);
      }
    },
    push: (route: string, params?: Record<string, any>) => {
      if (params) {
        router.push({ pathname: route, params });
      } else {
        router.push(route);
      }
    },
  };
};

export const useRoute = () => {
  const pathname = usePathname();
  const params = useGlobalSearchParams();

  return {
    name: pathname,
    params,
  };
};

// Export router and hooks directly for convenience
export { router };
export { expoUseLocalSearchParams as useLocalSearchParams };
