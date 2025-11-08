import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileSync } from '../../hooks/useProfileSync';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export interface SyncStatusIndicatorProps {
  variant?: 'compact' | 'detailed';
  showRetryButton?: boolean;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  variant = 'compact',
  showRetryButton = true,
}) => {
  const { t } = useI18n();
  const { displayTheme, displayMode } = useTheme();
  const {
    syncStatus,
    isOnline,
    isSyncing,
    syncError,
    retrySyncnc,
    pendingUpdateCount,
  } = useProfileSync();

  const isPro = displayMode === 'pro';

  // Determine display content based on status
  const getStatusContent = () => {
    if (!isOnline) {
      return {
        icon: 'cloud-offline' as const,
        color: '#9CA3AF',
        text: t('profile:sync.offline', 'Offline'),
        showRetry: false,
      };
    }

    if (isSyncing) {
      return {
        icon: null,
        color: displayTheme.colors.primary,
        text: t('profile:sync.syncing', 'Syncing...'),
        showRetry: false,
      };
    }

    if (syncStatus === 'error') {
      return {
        icon: 'alert-circle' as const,
        color: '#EF4444',
        text: t('profile:sync.failed', 'Sync Failed'),
        showRetry: true,
      };
    }

    if (syncStatus === 'synced') {
      return {
        icon: 'checkmark-circle' as const,
        color: '#10B981',
        text: t('profile:sync.synced', 'Synced ✓'),
        showRetry: false,
      };
    }

    // Idle state - don't show anything
    return null;
  };

  const statusContent = getStatusContent();

  if (!statusContent) {
    return null;
  }

  const handleRetry = async () => {
    try {
      await retrySyncnc();
    } catch (error) {
      console.error('Retry sync failed:', error);
    }
  };

  if (variant === 'compact') {
    return (
      <View
        style={[
          styles.compactContainer,
          { gap: isPro ? 4 : 6 },
        ]}
        accessible={true}
        accessibilityRole="text"
        accessibilityLabel={`${statusContent.text}${syncError ? `, ${syncError}` : ''}`}
        accessibilityHint={
          statusContent.showRetry && showRetryButton
            ? t('profile:sync.retryHint', 'Double tap retry button to sync again')
            : undefined
        }
      >
        {isSyncing ? (
          <ActivityIndicator
            size="small"
            color={statusContent.color}
            accessible={false}
          />
        ) : statusContent.icon ? (
          <Ionicons
            name={statusContent.icon}
            size={isPro ? 14 : 16}
            color={statusContent.color}
            accessible={false}
          />
        ) : null}
        <Text
          style={[
            styles.compactText,
            {
              color: statusContent.color,
              fontSize: isPro ? 12 : 13,
              fontWeight: displayTheme.typography.weights.semibold,
            },
          ]}
        >
          {statusContent.text}
        </Text>
        {statusContent.showRetry && showRetryButton && (
          <TouchableOpacity
            onPress={handleRetry}
            style={[
              styles.retryButton,
              {
                paddingHorizontal: isPro ? 6 : 8,
                paddingVertical: isPro ? 2 : 4,
                borderRadius: displayTheme.borderRadius.sm,
                backgroundColor: displayTheme.colors.background,
              },
            ]}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile:sync.retry', 'Retry')}
            accessibilityHint={t('profile:sync.retryHint', 'Double tap to retry syncing')}
          >
            <Text
              style={[
                styles.retryText,
                {
                  color: displayTheme.colors.primary,
                  fontSize: isPro ? 11 : 12,
                  fontWeight: displayTheme.typography.weights.semibold,
                },
              ]}
            >
              {t('profile:sync.retry', 'Retry')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // Detailed variant
  return (
    <View
      style={[
        styles.detailedContainer,
        {
          backgroundColor: displayTheme.colors.surface,
          borderRadius: displayTheme.borderRadius.md,
          padding: isPro ? 12 : 16,
          ...displayTheme.shadows.sm,
        },
      ]}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={`${statusContent.text}${syncError ? `, ${syncError}` : ''}${pendingUpdateCount > 0 ? `, ${pendingUpdateCount} pending updates` : ''}`}
    >
      <View style={[styles.detailedHeader, { gap: isPro ? 8 : 12 }]}>
        {isSyncing ? (
          <ActivityIndicator
            size="small"
            color={statusContent.color}
            accessible={false}
          />
        ) : statusContent.icon ? (
          <Ionicons
            name={statusContent.icon}
            size={isPro ? 18 : 20}
            color={statusContent.color}
            accessible={false}
          />
        ) : null}
        <View style={styles.detailedTextContainer}>
          <Text
            style={[
              styles.detailedTitle,
              {
                color: displayTheme.colors.textPrimary,
                fontSize: isPro ? 14 : 15,
                fontWeight: displayTheme.typography.weights.semibold,
              },
            ]}
          >
            {statusContent.text}
          </Text>
          {syncError && (
            <Text
              style={[
                styles.detailedError,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: isPro ? 11 : 12,
                  marginTop: isPro ? 2 : 4,
                },
              ]}
            >
              {syncError}
            </Text>
          )}
          {pendingUpdateCount > 0 && (
            <Text
              style={[
                styles.detailedPending,
                {
                  color: displayTheme.colors.textSecondary,
                  fontSize: isPro ? 11 : 12,
                  marginTop: isPro ? 2 : 4,
                },
              ]}
            >
              {t('profile:sync.pendingUpdates', '{{count}} pending update(s)', {
                count: pendingUpdateCount,
              })}
            </Text>
          )}
        </View>
      </View>
      {statusContent.showRetry && showRetryButton && (
        <TouchableOpacity
          onPress={handleRetry}
          style={[
            styles.detailedRetryButton,
            {
              backgroundColor: displayTheme.colors.primary,
              borderRadius: displayTheme.borderRadius.md,
              paddingVertical: isPro ? 8 : 10,
              marginTop: isPro ? 8 : 12,
            },
          ]}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('profile:sync.retry', 'Retry')}
          accessibilityHint={t('profile:sync.retryHint', 'Double tap to retry syncing')}
        >
          <Text
            style={[
              styles.detailedRetryText,
              {
                color: '#FFFFFF',
                fontSize: isPro ? 13 : 14,
                fontWeight: displayTheme.typography.weights.semibold,
              },
            ]}
          >
            {t('profile:sync.retry', 'Retry Sync')}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactText: {
    fontSize: 13,
    fontWeight: '600',
  },
  retryButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailedContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
  },
  detailedHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  detailedTextContainer: {
    flex: 1,
  },
  detailedTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  detailedError: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  detailedPending: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  detailedRetryButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  detailedRetryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
