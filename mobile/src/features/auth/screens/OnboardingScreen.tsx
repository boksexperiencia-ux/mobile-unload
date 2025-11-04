import React, { useState } from 'react';
import { View, Text, Image, Dimensions } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { ScreenContainer } from '../../../components/layout';
import { Button } from '../../../components/ui';
import { useTheme } from '../../../../app/contexts/ThemeContext';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  image?: string;
  icon: string;
}

const onboardingSlides: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Welcome to NestQuest',
    description: 'Transform your family life with gamified tasks, rewards, and collaboration.',
    icon: '🏠',
  },
  {
    id: '2',
    title: 'Complete Missions Together',
    description: 'Turn household chores and goals into exciting family missions with XP and rewards.',
    icon: '🎯',
  },
  {
    id: '3',
    title: 'Stay Connected',
    description: 'Keep your family organized with shared calendars, chat, and budget management.',
    icon: '💬',
  },
  {
    id: '4',
    title: 'Track Your Progress',
    description: 'Watch your family grow stronger with achievements, levels, and friendly competition.',
    icon: '📈',
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < onboardingSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = () => {
    navigation.navigate('SignIn' as never);
  };

  const slide = onboardingSlides[currentSlide];
  const isLastSlide = currentSlide === onboardingSlides.length - 1;

  return (
    <ScreenContainer safeArea style={{ justifyContent: 'space-between' }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
        {/* Icon */}
        <View style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 32,
        }}>
          <Text style={{ fontSize: 48 }}>{slide.icon}</Text>
        </View>

        {/* Title */}
        <Text style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: colors.foreground,
          textAlign: 'center',
          marginBottom: 16,
        }}>
          {slide.title}
        </Text>

        {/* Description */}
        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
          lineHeight: 24,
          maxWidth: 300,
        }}>
          {slide.description}
        </Text>
      </View>

      {/* Progress Indicators */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
      }}>
        {onboardingSlides.map((_, index) => (
          <View
            key={index}
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: index === currentSlide ? colors.primary : colors.border,
              marginHorizontal: 4,
            }}
          />
        ))}
      </View>

      {/* Navigation Buttons */}
      <View style={{ paddingHorizontal: 32, paddingBottom: 16 }}>
        <Button
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          style={{ marginBottom: 16 }}
        />
        
        {!isLastSlide && (
          <Button
            title="Skip"
            onPress={handleSkip}
            variant="ghost"
          />
        )}
      </View>
    </ScreenContainer>
  );
}