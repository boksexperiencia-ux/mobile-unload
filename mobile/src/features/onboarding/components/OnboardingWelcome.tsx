import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

const { width: screenWidth } = Dimensions.get('window');

interface OnboardingWelcomeProps {
  onGetStarted: () => void;
  onSkip: () => void;
}

export const OnboardingWelcome: React.FC<OnboardingWelcomeProps> = ({
  onGetStarted,
  onSkip,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>
            {t('onboarding:welcome.buttons.skip')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo/Icon */}
        <View style={[styles.logoContainer, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="rocket-outline" size={64} color={colors.primary} />
        </View>

        {/* Welcome Text */}
        <Text style={[styles.title, { color: colors.text }]}>
          {t('onboarding:welcome.title')}
        </Text>

        <Text style={[styles.subtitle, { color: colors.primary }]}>
          {t('onboarding:welcome.subtitle')}
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {t('onboarding:welcome.description')}
        </Text>

        {/* Features Preview */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureRow}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                {t('onboarding:welcome.features.missions')}
              </Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="wallet-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                {t('onboarding:welcome.features.budget')}
              </Text>
            </View>
          </View>

          <View style={styles.featureRow}>
            <View style={styles.feature}>
              <Ionicons name="calendar-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                {t('onboarding:welcome.features.calendar')}
              </Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="chatbubbles-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                {t('onboarding:welcome.features.chat')}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.getStartedButton, { backgroundColor: colors.primary }]}
          onPress={onGetStarted}
        >
          <Text style={styles.getStartedText}>{t('onboarding:welcome.buttons.getStarted')}</Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </TouchableOpacity>

        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          {t('onboarding:welcome.setupTime')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  skipButton: {
    padding: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 40,
  },
  featuresContainer: {
    width: '100%',
    maxWidth: 300,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  feature: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  featureText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 40,
    alignItems: 'center',
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 16,
  },
  getStartedText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
  },
});