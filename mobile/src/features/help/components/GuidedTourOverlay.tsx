import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { GuidedTour, TourStep } from '../types/help';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface GuidedTourOverlayProps {
  tour: GuidedTour;
  visible: boolean;
  onComplete: () => void;
  onSkip: () => void;
  onStepComplete: (stepId: string) => void;
}

export const GuidedTourOverlay: React.FC<GuidedTourOverlayProps> = ({
  tour,
  visible,
  onComplete,
  onSkip,
  onStepComplete,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  const currentStep = tour.steps[currentStepIndex];
  const isLastStep = currentStepIndex === tour.steps.length - 1;
  const progress = ((currentStepIndex + 1) / tour.steps.length) * 100;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);
      setCurrentStepIndex(0);
    }
  }, [visible, fadeAnim, scaleAnim]);

  const handleNext = () => {
    onStepComplete(currentStep.id);
    
    if (isLastStep) {
      onComplete();
    } else {
      // Animate out current step
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStepIndex(currentStepIndex + 1);
        
        // Animate in next step
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStepIndex(currentStepIndex - 1);
        
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  };

  if (!visible || !currentStep) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        {/* Semi-transparent background */}
        <View style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.7)' }]} />
        
        {/* Spotlight effect (if targeting specific element) */}
        {currentStep.targetElement && (
          <View style={[styles.spotlight, { backgroundColor: colors.background }]} />
        )}
        
        {/* Tour content */}
        <Animated.View
          style={[
            styles.tourCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={[styles.tourTitle, { color: colors.text }]}>
                {tour.name}
              </Text>
              <Text style={[styles.stepCounter, { color: colors.textSecondary }]}>
                {t('help:tour.stepOf', { current: currentStepIndex + 1, total: tour.steps.length }, 'Step {{current}} of {{total}}')}
              </Text>
            </View>
            
            <TouchableOpacity onPress={onSkip} style={styles.skipButton}>
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>
                {t('help:tour.skip', 'Skip')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Progress bar */}
          <View style={[styles.progressContainer, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: colors.primary, width: `${progress}%` },
              ]}
            />
          </View>

          {/* Step content */}
          <View style={styles.content}>
            <Text style={[styles.stepTitle, { color: colors.text }]}>
              {currentStep.title}
            </Text>
            <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
              {currentStep.description}
            </Text>

            {/* Action hint */}
            {currentStep.action && currentStep.action !== 'wait' && (
              <View style={styles.actionHint}>
                <Ionicons
                  name={getActionIcon(currentStep.action)}
                  size={16}
                  color={colors.primary}
                />
                <Text style={[styles.actionText, { color: colors.primary }]}>
                  {currentStep.action === 'tap' && t('help:tour.tapToContinue', 'Tap to continue')}
                  {currentStep.action === 'swipe' && t('help:tour.swipeToExplore', 'Swipe to explore')}
                  {currentStep.action === 'scroll' && t('help:tour.scrollToSeeMore', 'Scroll to see more')}
                  {currentStep.action !== 'tap' && currentStep.action !== 'swipe' && currentStep.action !== 'scroll' && t('help:tour.continueWhenReady', 'Continue when ready')}
                </Text>
              </View>
            )}
          </View>

          {/* Navigation buttons */}
          <View style={styles.navigation}>
            <TouchableOpacity
              onPress={handlePrevious}
              style={[
                styles.navButton,
                styles.previousButton,
                currentStepIndex === 0 && styles.disabledButton,
              ]}
              disabled={currentStepIndex === 0}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={currentStepIndex === 0 ? colors.textSecondary : colors.text}
              />
              <Text
                style={[
                  styles.navButtonText,
                  { color: currentStepIndex === 0 ? colors.textSecondary : colors.text },
                ]}
              >
                {t('help:tour.previous', 'Previous')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNext}
              style={[styles.navButton, styles.nextButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.nextButtonText}>
                {isLastStep ? t('help:tour.finish', 'Finish') : t('help:tour.next', 'Next')}
              </Text>
              <Ionicons
                name={isLastStep ? 'checkmark' : 'chevron-forward'}
                size={20}
                color="white"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const getActionIcon = (action: string): any => {
  switch (action) {
    case 'tap':
      return 'finger-print-outline';
    case 'swipe':
      return 'swap-horizontal-outline';
    case 'scroll':
      return 'scroll-outline';
    default:
      return 'information-circle-outline';
  }
};

// Note: This function is now replaced by inline t() calls in the component
// Keeping the function signature for reference but it should use the t() function from the component
const getActionText = (action: string): string => {
  // This function is deprecated - use t() calls directly in component
  switch (action) {
    case 'tap':
      return 'Tap to continue';
    case 'swipe':
      return 'Swipe to explore';
    case 'scroll':
      return 'Scroll to see more';
    default:
      return 'Continue when ready';
  }
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  spotlight: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    // This would be positioned based on target element
  },
  tourCard: {
    width: screenWidth - 32,
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 20,
    paddingBottom: 12,
  },
  headerLeft: {
    flex: 1,
  },
  tourTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  stepCounter: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  skipButton: {
    padding: 4,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    height: 3,
    marginHorizontal: 20,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 1.5,
  },
  content: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  stepDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  actionHint: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 12,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  previousButton: {
    // Transparent background
  },
  nextButton: {
    // Primary color background set inline
  },
  disabledButton: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginHorizontal: 4,
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
});