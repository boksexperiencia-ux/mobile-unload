import React, { useState } from 'react';
import { View, Text, Image, Dimensions } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { ScreenContainer } from '../../../components/layout';
import { Button } from '../../../components/ui';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  titleKey: string;
  descriptionKey: string;
  image?: string;
  icon: string;
}

const getOnboardingSlides = (): OnboardingSlide[] => [
  {
    id: '1',
    titleKey: 'onboarding:app.slides.welcome.title',
    descriptionKey: 'onboarding:app.slides.welcome.description',
    icon: '🏠',
  },
  {
    id: '2',
    titleKey: 'onboarding:app.slides.missions.title',
    descriptionKey: 'onboarding:app.slides.missions.description',
    icon: '🎯',
  },
  {
    id: '3',
    titleKey: 'onboarding:app.slides.connected.title',
    descriptionKey: 'onboarding:app.slides.connected.description',
    icon: '💬',
  },
  {
    id: '4',
    titleKey: 'onboarding:app.slides.progress.title',
    descriptionKey: 'onboarding:app.slides.progress.description',
    icon: '📈',
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const [currentSlide, setCurrentSlide] = useState(0);

  const onboardingSlides = getOnboardingSlides();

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
          {t(slide.titleKey)}
        </Text>

        {/* Description */}
        <Text style={{
          fontSize: 16,
          color: colors.mutedForeground,
          textAlign: 'center',
          lineHeight: 24,
          maxWidth: 300,
        }}>
          {t(slide.descriptionKey)}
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
          title={isLastSlide ? t('onboarding:app.buttons.getStarted') : t('onboarding:app.buttons.next')}
          onPress={handleNext}
          style={{ marginBottom: 16 }}
        />

        {!isLastSlide && (
          <Button
            title={t('onboarding:app.buttons.skip')}
            onPress={handleSkip}
            variant="ghost"
          />
        )}
      </View>
    </ScreenContainer>
  );
}