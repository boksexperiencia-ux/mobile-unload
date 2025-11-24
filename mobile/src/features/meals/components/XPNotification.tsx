import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Box, Text, HStack, Icon } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';

interface XPNotificationProps {
  amount: number;
  description: string;
  multiplier?: number;
  visible: boolean;
  onHide?: () => void;
}

/**
 * XP Notification Component
 * Displays a floating XP gain notification with animation
 *
 * Features:
 * - Floats up from bottom with fade in/out
 * - Shows XP amount with multiplier if applicable
 * - Haptic feedback on show
 * - Auto-hides after 2 seconds
 */
export const XPNotification: React.FC<XPNotificationProps> = ({
  amount,
  description,
  multiplier = 1,
  visible,
  onHide,
}) => {
  const { t } = useTranslation();
  const translateY = useRef(new Animated.Value(100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Animate in
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 6,
        }),
      ]).start();

      // Auto-hide after 2 seconds
      const timer = setTimeout(() => {
        hideNotification();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideNotification = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onHide) {
        onHide();
      }
    });
  };

  if (!visible) {
    return null;
  }

  const displayAmount = Math.floor(amount * multiplier);
  const hasMultiplier = multiplier > 1;

  return (
    <Box
      position="absolute"
      top={20}
      left={0}
      right={0}
      alignItems="center"
      zIndex={9999}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.container,
          {
            opacity,
            transform: [{ translateY }, { scale }],
          },
        ]}
      >
        <Box
          bg="primary.500"
          borderRadius="full"
          px={6}
          py={3}
          shadow={8}
          borderWidth={2}
          borderColor="primary.300"
        >
          <HStack space={2} alignItems="center">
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
              letterSpacing="wide"
            >
              {t('meals.xp.earned', { amount: displayAmount })}
            </Text>
            {hasMultiplier && (
              <Box
                bg="yellow.500"
                borderRadius="md"
                px={2}
                py={0.5}
              >
                <Text
                  color="primary.900"
                  fontSize="xs"
                  fontWeight="bold"
                >
                  {multiplier}x
                </Text>
              </Box>
            )}
          </HStack>
          <Text
            color="primary.100"
            fontSize="xs"
            textAlign="center"
            mt={1}
          >
            {description}
          </Text>
        </Box>
      </Animated.View>
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
});
