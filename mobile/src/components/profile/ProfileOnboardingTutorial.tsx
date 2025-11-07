/**
 * ProfileOnboardingTutorial Component
 *
 * Step-by-step tutorial for first-time profile setup.
 * Guides users through avatar selection, name entry, mode selection, and preferences.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../app/contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Step {
  id: string;
  title: string;
  description: string;
  hint: string;
  icon: string;
}

export interface ProfileOnboardingTutorialProps {
  visible: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export const ProfileOnboardingTutorial: React.FC<ProfileOnboardingTutorialProps> = ({
  visible,
  onComplete,
  onSkip,
}) => {
  const { t } = useI18n();
  const { displayMode, displayTheme } = useTheme();
  const [currentStep, setCurrentStep] = useState(0);

  const steps: Step[] = [
    {
      id: 'welcome',
      title: t('profile:onboarding.welcome.title', 'Welcome to NestQuest!'),
      description: t(
        'profile:onboarding.welcome.description',
        'Let\'s set up your profile to get the most out of the app. This will only take a minute!'
      ),
      hint: t('profile:onboarding.welcome.hint', 'Complete your profile to earn bonus XP!'),
      icon: '👋',
    },
    {
      id: 'avatar',
      title: t('profile:onboarding.avatar.title', 'Choose Your Avatar'),
      description: t(
        'profile:onboarding.avatar.description',
        'Pick an avatar that represents you! You can change it anytime.'
      ),
      hint: t('profile:onboarding.avatar.hint', 'Unlock more avatars as you level up!'),
      icon: '🎭',
    },
    {
      id: 'name',
      title: t('profile:onboarding.name.title', 'Tell Us Your Name'),
      description: t(
        'profile:onboarding.name.description',
        'How would you like to be called in the app?'
      ),
      hint: t('profile:onboarding.name.hint', 'You can also add a fun bio later!'),
      icon: '✏️',
    },
    {
      id: 'mode',
      title: t('profile:onboarding.mode.title', 'Choose Your Experience'),
      description: t(
        'profile:onboarding.mode.description',
        'Select Pro for a clean, efficient interface or Play for a fun, animated experience.'
      ),
      hint: t('profile:onboarding.mode.hint', 'You can switch modes anytime in settings.'),
      icon: '🎨',
    },
    {
      id: 'preferences',
      title: t('profile:onboarding.preferences.title', 'Set Your Preferences'),
      description: t(
        'profile:onboarding.preferences.description',
        'Choose your language, theme, and notification preferences.'
      ),
      hint: t('profile:onboarding.preferences.hint', 'All settings can be changed later.'),
      icon: '⚙️',
    },
    {
      id: 'complete',
      title: t('profile:onboarding.complete.title', 'You\'re All Set!'),
      description: t(
        'profile:onboarding.complete.description',
        'Your profile is ready! Start exploring and earning XP with your family.'
      ),
      hint: t('profile:onboarding.complete.hint', 'Complete your first mission to level up!'),
      icon: '🎉',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  const progress = ((currentStep + 1) / steps.length) * 100;
  const currentStepData = steps[currentStep];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleSkip}
      presentationStyle="pageSheet"
    >
      <View style={[styles.container, { backgroundColor: displayTheme.colors.background }]}>
        {/* Header with Skip Button */}
        <View style={[styles.header, { backgroundColor: displayTheme.colors.surface }]}>
          <Text style={[styles.headerTitle, { color: displayTheme.colors.textPrimary }]}>
            {t('profile:onboarding.title', 'Profile Setup')}
          </Text>
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <Text style={[styles.skipButtonText, { color: displayTheme.colors.textSecondary }]}>
              {t('common:buttons.skip', 'Skip')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress Bar */}
        <View style={[styles.progressBarContainer, { backgroundColor: displayTheme.colors.border }]}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progress}%`, backgroundColor: displayTheme.colors.primary },
            ]}
          />
        </View>

        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <Text style={[styles.stepText, { color: displayTheme.colors.textSecondary }]}>
            {t('profile:onboarding.step', 'Step')} {currentStep + 1} {t('common:of', 'of')}{' '}
            {steps.length}
          </Text>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={[
            styles.contentContainer,
            displayMode === 'play' && styles.contentContainerPlay,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: displayTheme.colors.surface,
                width: displayMode === 'play' ? 120 : 100,
                height: displayMode === 'play' ? 120 : 100,
              },
            ]}
          >
            <Text style={[styles.icon, displayMode === 'play' && styles.iconPlay]}>
              {currentStepData.icon}
            </Text>
          </View>

          {/* Title */}
          <Text
            style={[
              styles.title,
              { color: displayTheme.colors.textPrimary },
              displayMode === 'play' && styles.titlePlay,
            ]}
          >
            {currentStepData.title}
          </Text>

          {/* Description */}
          <Text
            style={[
              styles.description,
              { color: displayTheme.colors.textSecondary },
              displayMode === 'play' && styles.descriptionPlay,
            ]}
          >
            {currentStepData.description}
          </Text>

          {/* Hint Box */}
          <View
            style={[
              styles.hintBox,
              {
                backgroundColor: displayMode === 'play'
                  ? `${displayTheme.colors.primary}20`
                  : displayTheme.colors.surface,
                borderColor: displayTheme.colors.primary,
              },
            ]}
          >
            <Text style={[styles.hintIcon]}>💡</Text>
            <Text
              style={[
                styles.hintText,
                { color: displayTheme.colors.textPrimary },
              ]}
            >
              {currentStepData.hint}
            </Text>
          </View>

          {/* Step-Specific Content */}
          {currentStepData.id === 'welcome' && (
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>✓</Text>
                <Text style={[styles.benefitText, { color: displayTheme.colors.textPrimary }]}>
                  {t('profile:onboarding.benefits.xp', 'Earn XP and level up')}
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>✓</Text>
                <Text style={[styles.benefitText, { color: displayTheme.colors.textPrimary }]}>
                  {t('profile:onboarding.benefits.achievements', 'Unlock achievements')}
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>✓</Text>
                <Text style={[styles.benefitText, { color: displayTheme.colors.textPrimary }]}>
                  {t('profile:onboarding.benefits.customize', 'Customize your experience')}
                </Text>
              </View>
            </View>
          )}

          {currentStepData.id === 'complete' && (
            <View style={styles.rewardBox}>
              <Text style={[styles.rewardTitle, { color: displayTheme.colors.success }]}>
                🎁 {t('profile:onboarding.reward', 'Welcome Bonus')}
              </Text>
              <Text style={[styles.rewardText, { color: displayTheme.colors.textPrimary }]}>
                +100 XP • +50 {t('profile:stats.tickets', 'Tickets')}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Navigation Buttons */}
        <View style={[styles.footer, { backgroundColor: displayTheme.colors.surface }]}>
          <View style={styles.footerButtons}>
            {currentStep > 0 && (
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.backButton,
                  {
                    backgroundColor: displayTheme.colors.background,
                    borderColor: displayTheme.colors.border,
                  },
                ]}
                onPress={handleBack}
              >
                <Text style={[styles.backButtonText, { color: displayTheme.colors.textPrimary }]}>
                  {t('common:buttons.back', 'Back')}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                styles.nextButton,
                { backgroundColor: displayTheme.colors.primary },
                currentStep === 0 && styles.nextButtonFull,
              ]}
              onPress={handleNext}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === steps.length - 1
                  ? t('common:buttons.getStarted', 'Get Started')
                  : t('common:buttons.next', 'Next')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  skipButton: {
    padding: 8,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 4,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  stepIndicator: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    alignItems: 'center',
  },
  contentContainerPlay: {
    padding: 28,
  },
  iconContainer: {
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 48,
  },
  iconPlay: {
    fontSize: 56,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  titlePlay: {
    fontSize: 28,
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  descriptionPlay: {
    fontSize: 18,
    lineHeight: 28,
  },
  hintBox: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    marginBottom: 24,
    width: '100%',
  },
  hintIcon: {
    fontSize: 20,
  },
  hintText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  benefitsList: {
    width: '100%',
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitIcon: {
    fontSize: 18,
    color: '#10B981',
  },
  benefitText: {
    fontSize: 16,
  },
  rewardBox: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#10B98120',
    borderWidth: 2,
    borderColor: '#10B981',
    alignItems: 'center',
    width: '100%',
  },
  rewardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  rewardText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 20,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    borderWidth: 1,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    // backgroundColor set dynamically
  },
  nextButtonFull: {
    flex: 1,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
