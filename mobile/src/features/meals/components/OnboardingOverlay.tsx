import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  StatusBar,
  Platform,
  ViewStyle,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Button,
  Icon,
  useTheme,
  Heading,
  useColorModeValue,
} from 'native-base';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ONBOARDING_KEY = '@meal_planner_onboarding_completed';

interface SpotlightPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  spotlightTarget?: 'create' | 'calendar' | 'shopping' | null;
  position?: SpotlightPosition;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'step1',
    title: 'Create Meal Plans',
    description: 'Plan your meals for the week manually or let AI generate them based on your preferences',
    icon: 'chef-hat',
    spotlightTarget: 'create',
    position: { top: 120, left: 20, width: SCREEN_WIDTH - 40, height: 80 },
  },
  {
    id: 'step2',
    title: 'Add Recipes to Calendar',
    description: 'Drag and drop recipes to organize your week. Swap meals anytime with smart alternatives',
    icon: 'calendar-month',
    spotlightTarget: 'calendar',
    position: { top: 220, left: 20, width: SCREEN_WIDTH - 40, height: 400 },
  },
  {
    id: 'step3',
    title: 'Generate Shopping Lists',
    description: 'Automatically create shopping lists from your meal plans. Never forget an ingredient!',
    icon: 'cart',
    spotlightTarget: 'shopping',
    position: { top: SCREEN_HEIGHT - 200, left: SCREEN_WIDTH - 80, width: 60, height: 60 },
  },
];

interface OnboardingOverlayProps {
  isVisible: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  isVisible,
  onComplete,
  onSkip,
}) => {
  const theme = useTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(50);
  const spotlightScale = useSharedValue(0);
  const pulseAnim = useSharedValue(1);

  const bgOverlay = useColorModeValue(
    'rgba(0, 0, 0, 0.8)',
    'rgba(0, 0, 0, 0.9)'
  );
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const accentColor = theme.colors.primary[500];

  useEffect(() => {
    if (isVisible) {
      // Animate in
      fadeAnim.value = withTiming(1, { duration: 300 });
      slideAnim.value = withTiming(0, { duration: 400 });
      spotlightScale.value = withDelay(300, withTiming(1, { duration: 500 }));

      // Start pulse animation for spotlight
      pulseAnim.value = withSequence(
        withTiming(1.1, { duration: 1000 }),
        withTiming(1, { duration: 1000 }),
        withTiming(1.1, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      );
    }
  }, [isVisible, currentStep]);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      // Animate out current step
      slideAnim.value = withTiming(-50, { duration: 200 });
      fadeAnim.value = withTiming(0, { duration: 200 });

      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        // Animate in next step
        slideAnim.value = 50;
        fadeAnim.value = withTiming(1, { duration: 300 });
        slideAnim.value = withTiming(0, { duration: 400 });
      }, 200);
    }
  };

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      onComplete();
    } catch (error) {
      console.error('Failed to save onboarding completion:', error);
      onComplete();
    }
  };

  const handleSkip = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      onSkip();
    } catch (error) {
      console.error('Failed to save onboarding completion:', error);
      onSkip();
    }
  };

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const animatedSpotlightStyle = useAnimatedStyle(() => {
    const step = ONBOARDING_STEPS[currentStep];
    if (!step.position) return {};

    return {
      position: 'absolute' as const,
      top: step.position.top,
      left: step.position.left,
      width: step.position.width,
      height: step.position.height,
      borderRadius: 12,
      borderWidth: 3,
      borderColor: accentColor,
      backgroundColor: 'transparent',
      transform: [{ scale: spotlightScale.value * pulseAnim.value }],
    };
  });

  const currentStepData = ONBOARDING_STEPS[currentStep];

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: bgOverlay }}>
        {/* Spotlight effect */}
        {currentStepData.position && (
          <Animated.View style={animatedSpotlightStyle} pointerEvents="none" />
        )}

        {/* Content */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: 100,
              left: 20,
              right: 20,
              backgroundColor: cardBg,
              borderRadius: 20,
              padding: 24,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 10,
            },
            animatedContainerStyle,
          ]}
        >
          <VStack space={4}>
            {/* Progress dots */}
            <HStack space={2} alignSelf="center">
              {ONBOARDING_STEPS.map((step, index) => (
                <Box
                  key={step.id}
                  w={2}
                  h={2}
                  borderRadius="full"
                  bg={index === currentStep ? 'primary.500' : 'gray.300'}
                />
              ))}
            </HStack>

            {/* Icon and title */}
            <VStack space={3} alignItems="center">
              <Box
                p={4}
                borderRadius="full"
                bg={`${accentColor}20`}
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name={currentStepData.icon as any}
                  size="2xl"
                  color={accentColor}
                />
              </Box>

              <Heading size="lg" textAlign="center" color={textColor}>
                {currentStepData.title}
              </Heading>

              <Text
                style={{
                  fontSize: 16,
                  color: textColor,
                  textAlign: 'center',
                  lineHeight: 24,
                }}
              >
                {currentStepData.description}
              </Text>
            </VStack>

            {/* Action buttons */}
            <HStack space={3} justifyContent="center">
              <Button
                variant="ghost"
                onPress={handleSkip}
                _text={{ color: 'gray.500' }}
              >
                Skip Tour
              </Button>

              {currentStep === ONBOARDING_STEPS.length - 1 ? (
                <Button
                  onPress={handleGetStarted}
                  bg="primary.500"
                  _pressed={{ bg: 'primary.600' }}
                  px={8}
                  borderRadius="full"
                >
                  Get Started
                </Button>
              ) : (
                <Button
                  onPress={handleNext}
                  bg="primary.500"
                  _pressed={{ bg: 'primary.600' }}
                  px={8}
                  borderRadius="full"
                  rightIcon={
                    <Icon
                      as={MaterialCommunityIcons}
                      name="arrow-right"
                      size="sm"
                    />
                  }
                >
                  Next
                </Button>
              )}
            </HStack>
          </VStack>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Hook to check and trigger onboarding
export const useOnboarding = () => {
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
      setShouldShowOnboarding(!completed);
    } catch (error) {
      console.error('Failed to check onboarding status:', error);
      setShouldShowOnboarding(false);
    } finally {
      setIsLoading(false);
    }
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem(ONBOARDING_KEY);
      setShouldShowOnboarding(true);
    } catch (error) {
      console.error('Failed to reset onboarding:', error);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setShouldShowOnboarding(false);
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    }
  };

  return {
    shouldShowOnboarding,
    isLoading,
    resetOnboarding,
    completeOnboarding,
  };
};

export default OnboardingOverlay;