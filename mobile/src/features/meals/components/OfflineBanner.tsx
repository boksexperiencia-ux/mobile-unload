/**
 * Offline Banner Component
 * Displays network status and sync queue information
 *
 * Features:
 * - Shows when device is offline
 * - Displays pending sync count
 * - Provides manual sync button
 * - Auto-updates based on network status
 * - Accessible with proper screen reader support
 */

import React, { useEffect, useState } from 'react';
import { Box, HStack, VStack, Text, Icon, Button, Pressable } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SyncService, SyncStatus } from '../services/syncService';
import { formatDistanceToNow } from 'date-fns';

interface OfflineBannerProps {
  showWhenOnline?: boolean;
  compact?: boolean;
  onPress?: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  showWhenOnline = false,
  compact = false,
  onPress,
}) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<SyncStatus>(SyncService.getStatus());
  const [lastSyncText, setLastSyncText] = useState<string | null>(null);

  useEffect(() => {
    // Subscribe to sync status updates
    const unsubscribe = SyncService.addListener(setStatus);

    return unsubscribe;
  }, []);

  useEffect(() => {
    // Update last sync text
    if (status.lastSyncTime) {
      const updateLastSyncText = () => {
        try {
          const text = formatDistanceToNow(new Date(status.lastSyncTime!), {
            addSuffix: true,
          });
          setLastSyncText(text);
        } catch (error) {
          setLastSyncText(null);
        }
      };

      updateLastSyncText();
      const interval = setInterval(updateLastSyncText, 60000); // Update every minute

      return () => clearInterval(interval);
    } else {
      setLastSyncText(null);
    }
  }, [status.lastSyncTime]);

  const handleSync = async () => {
    await SyncService.manualSync();
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    }
  };

  // Don't show if online and showWhenOnline is false and no pending syncs
  if (!showWhenOnline && status.isOnline && status.queueLength === 0) {
    return null;
  }

  const bannerColor = status.isOnline
    ? status.queueLength > 0
      ? 'blue.500'
      : 'green.500'
    : 'gray.600';

  const iconName = status.isSyncing
    ? 'cloud-sync'
    : status.isOnline
    ? status.queueLength > 0
      ? 'cloud-upload'
      : 'cloud-check'
    : 'cloud-off-outline';

  const title = status.isSyncing
    ? t('meals.offline.syncing')
    : status.isOnline
    ? status.queueLength > 0
      ? t('meals.offline.changesQueued')
      : t('meals.offline.syncSuccess')
    : t('meals.offline.banner');

  const accessibilityLabel = status.isOnline
    ? `${t('meals.offline.syncPending', { count: status.queueLength })}. ${lastSyncText ? t('meals.offline.lastSynced', { time: lastSyncText }) : ''}`
    : t('meals.offline.description');

  if (compact) {
    return (
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={onPress ? t('meals.accessibility.tapToView') : undefined}
      >
        <HStack
          bg={bannerColor}
          px={3}
          py={2}
          space={2}
          alignItems="center"
        >
          <Icon
            as={MaterialCommunityIcons}
            name={iconName}
            color="white"
            size="sm"
          />
          {status.queueLength > 0 && (
            <Text fontSize="xs" fontWeight="600" color="white">
              {status.queueLength}
            </Text>
          )}
        </HStack>
      </Pressable>
    );
  }

  return (
    <Box
      bg={bannerColor}
      px={4}
      py={3}
      accessibilityRole="alert"
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion="polite"
    >
      <HStack space={3} alignItems="center" justifyContent="space-between">
        <HStack space={2} alignItems="center" flex={1}>
          <Icon
            as={MaterialCommunityIcons}
            name={iconName}
            color="white"
            size="md"
          />
          <VStack flex={1}>
            <Text fontSize="sm" fontWeight="bold" color="white">
              {title}
            </Text>

            {!status.isOnline && (
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('meals.offline.description')}
              </Text>
            )}

            {status.isOnline && status.queueLength > 0 && (
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('meals.offline.syncPending', { count: status.queueLength })}
              </Text>
            )}

            {status.isOnline && status.queueLength === 0 && lastSyncText && (
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('meals.offline.lastSynced', { time: lastSyncText })}
              </Text>
            )}

            {status.lastError && !status.isSyncing && (
              <Text fontSize="xs" color="red.100" fontWeight="600" mt={1}>
                {t('meals.offline.syncFailed')}
              </Text>
            )}
          </VStack>
        </HStack>

        {status.isOnline && status.queueLength > 0 && !status.isSyncing && (
          <Button
            size="sm"
            variant="outline"
            borderColor="white"
            _text={{ color: 'white', fontSize: 'xs', fontWeight: '600' }}
            onPress={handleSync}
            accessibilityLabel={t('meals.offline.syncNow')}
            accessibilityHint="Synchronize pending changes with server"
          >
            {t('meals.offline.syncNow')}
          </Button>
        )}

        {status.isSyncing && (
          <Icon
            as={MaterialCommunityIcons}
            name="loading"
            color="white"
            size="sm"
            // Note: In a real app, you'd animate this
          />
        )}
      </HStack>
    </Box>
  );
};
