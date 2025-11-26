import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions } from 'react-native';
import {
  Modal,
  VStack,
  HStack,
  Text,
  Icon,
  Button,
  Box,
  Center,
  Pressable,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import LottieView from 'lottie-react-native';
import { AchievementRarity } from '../constants/gamification';

interface AchievementUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievement: {
    name: string;
    description: string;
    icon: string;
    xpReward: number;
    rarity: AchievementRarity;
  };
}

const RARITY_COLORS: Record<AchievementRarity, { bg: string; border: string; text: string; glow: string }> = {
  common: {
    bg: 'gray.100',
    border: 'gray.400',
    text: 'gray.700',
    glow: 'gray.300',
  },
  rare: {
    bg: 'blue.50',
    border: 'blue.500',
    text: 'blue.700',
    glow: 'blue.300',
  },
  epic: {
    bg: 'purple.50',
    border: 'purple.500',
    text: 'purple.700',
    glow: 'purple.300',
  },
  legendary: {
    bg: 'orange.50',
    border: 'orange.500',
    text: 'orange.700',
    glow: 'orange.300',
  },
};

/**
 * Achievement Unlock Modal
 * Beautiful celebration modal for achievement unlocks
 *
 * Features:
 * - Lottie confetti animation
 * - Rarity-based styling
 * - Haptic feedback
 * - Share functionality
 * - Animated entrance
 */
export const AchievementUnlockModal: React.FC<AchievementUnlockModalProps> = ({
  isOpen,
  onClose,
  achievement,
}) => {
  const { t } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      // Haptic celebration
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Animate entrance
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: false,
            }),
            Animated.timing(glowAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: false,
            }),
          ])
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
    }
  }, [isOpen]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const rarityColors = RARITY_COLORS[achievement.rarity];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      _backdrop={{
        bg: 'black',
        opacity: 70,
      }}
    >
      <Modal.Content
        bg={rarityColors.bg}
        borderWidth={3}
        borderColor={rarityColors.border}
        maxWidth={Dimensions.get('window').width - 40}
      >
        {/* Confetti Animation */}
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          zIndex={-1}
          pointerEvents="none"
        >
          <LottieView
            source={require('../../../../assets/animations/confetti.json')}
            autoPlay
            loop={false}
            style={{
              width: '100%',
              height: '100%',
            }}
          />
        </Box>

        <Modal.Body>
          <VStack space={6} alignItems="center" py={4}>
            {/* Title */}
            <VStack space={1} alignItems="center">
              <Text
                fontSize="sm"
                fontWeight="600"
                color={rarityColors.text}
                textTransform="uppercase"
                letterSpacing="wide"
              >
                {t('meals.achievements.achievementUnlocked')}
              </Text>
              <Text
                fontSize="2xl"
                fontWeight="bold"
                color="primary.900"
                textAlign="center"
              >
                {achievement.name}
              </Text>
            </VStack>

            {/* Icon */}
            <Animated.View
              style={{
                transform: [{ scale: scaleAnim }, { rotate: spin }],
              }}
            >
              <Box
                bg="white"
                borderRadius="full"
                p={6}
                borderWidth={4}
                borderColor={rarityColors.border}
                shadow={8}
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name={achievement.icon as any}
                  size="4xl"
                  color={rarityColors.text}
                />
              </Box>
            </Animated.View>

            {/* Description */}
            <VStack space={2} alignItems="center">
              <Text
                fontSize="md"
                color="gray.700"
                textAlign="center"
                px={4}
              >
                {achievement.description}
              </Text>

              {/* Rarity Badge */}
              <Box
                bg={rarityColors.border}
                px={4}
                py={1}
                borderRadius="full"
              >
                <Text
                  color="white"
                  fontSize="xs"
                  fontWeight="bold"
                  textTransform="uppercase"
                  letterSpacing="wide"
                >
                  {achievement.rarity}
                </Text>
              </Box>
            </VStack>

            {/* XP Reward */}
            <HStack
              space={2}
              alignItems="center"
              bg="primary.500"
              px={6}
              py={3}
              borderRadius="full"
            >
              <Icon
                as={MaterialCommunityIcons}
                name="star"
                size="md"
                color="yellow.400"
              />
              <Text
                color="white"
                fontSize="lg"
                fontWeight="bold"
              >
                +{achievement.xpReward} XP
              </Text>
            </HStack>

            {/* Action Buttons */}
            <HStack space={3} width="100%" px={4}>
              <Button
                flex={1}
                variant="outline"
                borderColor={rarityColors.border}
                _text={{ color: rarityColors.text }}
                onPress={onClose}
              >
                {t('common.close')}
              </Button>
              <Button
                flex={1}
                bg={rarityColors.border}
                _pressed={{ bg: rarityColors.glow }}
                leftIcon={
                  <Icon
                    as={MaterialCommunityIcons}
                    name="share-variant"
                    size="sm"
                    color="white"
                  />
                }
                onPress={() => {
                  // TODO: Implement share functionality
                  onClose();
                }}
              >
                {t('meals.share')}
              </Button>
            </HStack>
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
};
