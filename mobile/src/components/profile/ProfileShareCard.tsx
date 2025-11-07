import React, { useRef, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Image,
  Badge,
  Spinner,
  useToast,
} from 'native-base';
import { ViewShot } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import type { User } from '@/types/api/auth';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

interface ProfileShareCardProps {
  user: User;
  stats?: {
    totalXP: number;
    missionsCompleted: number;
    achievementsUnlocked: number;
    currentStreak: number;
  };
  topAchievements?: Achievement[];
  mode?: 'pro' | 'play';
  onShareComplete?: (success: boolean) => void;
}

/**
 * ProfileShareCard Component
 *
 * Generates a shareable profile card image showing user stats and achievements.
 * Captures the view as an image and allows sharing to social media or saving to device.
 *
 * Features:
 * - Visual profile card with avatar, stats, achievements
 * - Capture as image using react-native-view-shot
 * - Share via expo-sharing (social media, messages, save)
 * - Loading states during capture/share
 * - Pro/Play mode styling
 * - Full i18n support
 * - Customizable appearance
 */
export function ProfileShareCard({
  user,
  stats,
  topAchievements = [],
  mode = 'pro',
  onShareComplete,
}: ProfileShareCardProps) {
  const { t } = useI18n();
  const toast = useToast();
  const viewShotRef = useRef<ViewShot>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  /**
   * Get rarity color
   */
  const getRarityColor = (rarity: Achievement['rarity']): string => {
    const colors: Record<Achievement['rarity'], string> = {
      common: 'gray.500',
      rare: 'blue.500',
      epic: 'purple.500',
      legendary: 'amber.500',
    };
    return colors[rarity];
  };

  /**
   * Capture and share profile card
   */
  const handleShare = async () => {
    if (!viewShotRef.current) {
      toast.show({
        title: t('common:errors.genericError', 'Something went wrong'),
        status: 'error',
      });
      return;
    }

    setIsCapturing(true);

    try {
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        toast.show({
          title: t('profile:share.notAvailable', 'Sharing not available'),
          description: t(
            'profile:share.notAvailableDescription',
            'Sharing is not available on this device'
          ),
          status: 'warning',
        });
        setIsCapturing(false);
        onShareComplete?.(false);
        return;
      }

      // Capture view as image
      const uri = await viewShotRef.current.capture?.();
      if (!uri) {
        throw new Error('Failed to capture view');
      }

      // Share the image
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: t('profile:share.dialogTitle', 'Share Your NestQuest Profile'),
      });

      toast.show({
        title: t('profile:share.success', 'Profile Shared'),
        description: t('profile:share.successDescription', 'Your profile has been shared'),
        status: 'success',
      });

      onShareComplete?.(true);
    } catch (error) {
      console.error('Failed to share profile:', error);
      toast.show({
        title: t('common:errors.shareFailed', 'Share Failed'),
        description: t('common:errors.tryAgain', 'Please try again'),
        status: 'error',
      });
      onShareComplete?.(false);
    } finally {
      setIsCapturing(false);
    }
  };

  /**
   * Save to device
   */
  const handleSave = async () => {
    if (!viewShotRef.current) {
      toast.show({
        title: t('common:errors.genericError', 'Something went wrong'),
        status: 'error',
      });
      return;
    }

    setIsCapturing(true);

    try {
      // Capture view as image
      const uri = await viewShotRef.current.capture?.();
      if (!uri) {
        throw new Error('Failed to capture view');
      }

      // Create filename with timestamp
      const timestamp = new Date().getTime();
      const filename = `nestquest-profile-${timestamp}.png`;
      const destination = `${FileSystem.documentDirectory}${filename}`;

      // Copy to documents directory
      await FileSystem.copyAsync({
        from: uri,
        to: destination,
      });

      toast.show({
        title: t('profile:share.saved', 'Profile Saved'),
        description: t('profile:share.savedDescription', 'Saved to your device'),
        status: 'success',
      });

      onShareComplete?.(true);
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.show({
        title: t('common:errors.saveFailed', 'Save Failed'),
        description: t('common:errors.tryAgain', 'Please try again'),
        status: 'error',
      });
      onShareComplete?.(false);
    } finally {
      setIsCapturing(false);
    }
  };

  /**
   * Render achievement badge
   */
  const renderAchievement = (achievement: Achievement) => (
    <VStack
      key={achievement.id}
      alignItems="center"
      space={1}
      flex={1}
      maxW="80px"
    >
      <Box
        w="50px"
        h="50px"
        borderRadius="full"
        bg={`${getRarityColor(achievement.rarity).split('.')[0]}.100`}
        borderWidth={2}
        borderColor={getRarityColor(achievement.rarity)}
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize="2xl">{achievement.icon}</Text>
      </Box>
      <Text fontSize="xs" textAlign="center" numberOfLines={2}>
        {achievement.name}
      </Text>
    </VStack>
  );

  return (
    <Box>
      {/* Shareable Card (captured as image) */}
      <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }}>
        <Box
          bg={mode === 'play' ? 'primary.500' : 'white'}
          borderRadius={mode === 'play' ? 16 : 8}
          p={6}
          shadow={3}
          minH="400px"
        >
          <VStack space={4} alignItems="center">
            {/* Header with branding */}
            <HStack
              w="100%"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Text
                fontSize="lg"
                fontWeight="bold"
                color={mode === 'play' ? 'white' : 'gray.800'}
              >
                NestQuest
              </Text>
              <Badge
                colorScheme={mode === 'play' ? 'warning' : 'primary'}
                variant="solid"
              >
                {t('profile:share.level', { level: user.level || 1 })}
              </Badge>
            </HStack>

            {/* Avatar */}
            <Box position="relative">
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  alt={user.name || t('profile:avatar', 'Profile Avatar')}
                  size="xl"
                  borderRadius="full"
                  borderWidth={4}
                  borderColor={mode === 'play' ? 'warning.400' : 'primary.500'}
                />
              ) : (
                <Box
                  w="100px"
                  h="100px"
                  borderRadius="full"
                  bg={mode === 'play' ? 'warning.400' : 'primary.500'}
                  alignItems="center"
                  justifyContent="center"
                  borderWidth={4}
                  borderColor={mode === 'play' ? 'warning.300' : 'primary.400'}
                >
                  <Text color="white" fontSize="3xl" fontWeight="bold">
                    {(user.name || 'U').charAt(0).toUpperCase()}
                  </Text>
                </Box>
              )}
            </Box>

            {/* User info */}
            <VStack alignItems="center" space={1}>
              <Text
                fontSize="2xl"
                fontWeight="bold"
                color={mode === 'play' ? 'white' : 'gray.800'}
              >
                {user.name || t('profile:anonymous', 'Anonymous')}
              </Text>
              {stats && (
                <Text
                  fontSize="md"
                  color={mode === 'play' ? 'warning.100' : 'gray.600'}
                >
                  {t('profile:share.xpLabel', { xp: stats.totalXP })}
                </Text>
              )}
            </VStack>

            {/* Stats grid */}
            {stats && (
              <HStack
                w="100%"
                justifyContent="space-around"
                py={4}
                px={2}
                borderTopWidth={1}
                borderBottomWidth={1}
                borderColor={mode === 'play' ? 'warning.300' : 'gray.200'}
              >
                <VStack alignItems="center" space={1}>
                  <Text
                    fontSize="2xl"
                    fontWeight="bold"
                    color={mode === 'play' ? 'white' : 'primary.600'}
                  >
                    {stats.missionsCompleted}
                  </Text>
                  <Text
                    fontSize="xs"
                    color={mode === 'play' ? 'warning.100' : 'gray.600'}
                  >
                    {t('profile:share.missions', 'Missions')}
                  </Text>
                </VStack>

                <VStack alignItems="center" space={1}>
                  <Text
                    fontSize="2xl"
                    fontWeight="bold"
                    color={mode === 'play' ? 'white' : 'amber.600'}
                  >
                    {stats.achievementsUnlocked}
                  </Text>
                  <Text
                    fontSize="xs"
                    color={mode === 'play' ? 'warning.100' : 'gray.600'}
                  >
                    {t('profile:share.achievements', 'Achievements')}
                  </Text>
                </VStack>

                <VStack alignItems="center" space={1}>
                  <HStack space={1} alignItems="center">
                    <Icon
                      as={MaterialIcons}
                      name="local-fire-department"
                      color={mode === 'play' ? 'warning.300' : 'orange.500'}
                      size="md"
                    />
                    <Text
                      fontSize="2xl"
                      fontWeight="bold"
                      color={mode === 'play' ? 'white' : 'orange.600'}
                    >
                      {stats.currentStreak}
                    </Text>
                  </HStack>
                  <Text
                    fontSize="xs"
                    color={mode === 'play' ? 'warning.100' : 'gray.600'}
                  >
                    {t('profile:share.streak', 'Day Streak')}
                  </Text>
                </VStack>
              </HStack>
            )}

            {/* Top achievements */}
            {topAchievements.length > 0 && (
              <VStack w="100%" space={2}>
                <Text
                  fontSize="sm"
                  fontWeight="600"
                  color={mode === 'play' ? 'warning.100' : 'gray.700'}
                >
                  {t('profile:share.topAchievements', 'Top Achievements')}
                </Text>
                <HStack justifyContent="space-around" w="100%">
                  {topAchievements.slice(0, 3).map(renderAchievement)}
                </HStack>
              </VStack>
            )}

            {/* Footer */}
            <Text
              fontSize="xs"
              color={mode === 'play' ? 'warning.200' : 'gray.500'}
              textAlign="center"
              mt={2}
            >
              {t('profile:share.footer', 'Join me on NestQuest!')}
            </Text>
          </VStack>
        </Box>
      </ViewShot>

      {/* Action buttons (not included in screenshot) */}
      <HStack space={3} mt={4} justifyContent="center">
        <Button
          size="lg"
          colorScheme="primary"
          onPress={handleShare}
          isLoading={isCapturing}
          leftIcon={<Icon as={MaterialIcons} name="share" />}
          flex={1}
        >
          {t('profile:share.shareButton', 'Share')}
        </Button>

        <Button
          size="lg"
          variant="outline"
          colorScheme="primary"
          onPress={handleSave}
          isLoading={isCapturing}
          leftIcon={<Icon as={MaterialIcons} name="save" />}
          flex={1}
        >
          {t('profile:share.saveButton', 'Save')}
        </Button>
      </HStack>

      {/* Loading overlay */}
      {isCapturing && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="rgba(0,0,0,0.3)"
          alignItems="center"
          justifyContent="center"
          borderRadius={8}
        >
          <VStack space={2} alignItems="center">
            <Spinner size="lg" color="white" />
            <Text color="white" fontWeight="600">
              {t('profile:share.processing', 'Processing...')}
            </Text>
          </VStack>
        </Box>
      )}
    </Box>
  );
}

export default ProfileShareCard;
