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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>
            Skip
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
          Welcome to NestQuest!
        </Text>
        
        <Text style={[styles.subtitle, { color: colors.primary }]}>
          Your Family Adventure Begins
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          NestQuest helps families stay organized, communicate better, and have fun together through gamified tasks and shared experiences.
        </Text>

        {/* Features Preview */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureRow}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                Family Missions
              </Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="wallet-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                Budget Tracking
              </Text>
            </View>
          </View>
          
          <View style={styles.featureRow}>
            <View style={styles.feature}>
              <Ionicons name="calendar-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                Family Calendar
              </Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="chatbubbles-outline" size={24} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                Family Chat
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
          <Text style={styles.getStartedText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </TouchableOpacity>

        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Takes about 10 minutes to set up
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