/**
 * PullToRefresh Component
 *
 * Custom pull-to-refresh component with smooth animations
 * and haptic feedback
 */

import React, { useState, useCallback } from 'react';
import { RefreshControl, ScrollView, ScrollViewProps, Platform } from 'react-native';
import { pullToRefreshHaptic, successHaptic } from '../../utils/haptics';
import { theme } from '@/config/theme';

interface PullToRefreshProps extends ScrollViewProps {
  onRefresh: () => Promise<void> | void;
  refreshing?: boolean;
  tintColor?: string;
  title?: string;
  titleColor?: string;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  children,
  onRefresh,
  refreshing: externalRefreshing,
  tintColor = theme.colors.primary,
  title,
  titleColor = theme.colors.text.secondary,
  ...scrollViewProps
}) => {
  const [internalRefreshing, setInternalRefreshing] = useState(false);
  const isRefreshing = externalRefreshing !== undefined ? externalRefreshing : internalRefreshing;

  const handleRefresh = useCallback(async () => {
    // Trigger haptic feedback on pull
    pullToRefreshHaptic();

    if (externalRefreshing === undefined) {
      setInternalRefreshing(true);
    }

    try {
      await onRefresh();
      // Success haptic after refresh completes
      successHaptic();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      if (externalRefreshing === undefined) {
        setInternalRefreshing(false);
      }
    }
  }, [onRefresh, externalRefreshing]);

  return (
    <ScrollView
      {...scrollViewProps}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={tintColor}
          colors={[tintColor]} // Android
          progressBackgroundColor={theme.colors.surface} // Android
          title={title}
          titleColor={titleColor}
          // iOS specific styling
          {...(Platform.OS === 'ios' && {
            progressViewOffset: 0,
          })}
        />
      }
    >
      {children}
    </ScrollView>
  );
};
