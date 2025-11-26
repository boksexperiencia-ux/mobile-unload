/**
 * FeedbackButton Component
 *
 * A floating action button for triggering feedback forms.
 */

import React, { memo, useState, useCallback } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
  View,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { FeedbackFormModal } from './FeedbackFormModal';
import { RatingPromptModal } from './RatingPromptModal';

type FeedbackButtonVariant = 'fab' | 'icon' | 'text' | 'outlined';
type FeedbackButtonAction = 'form' | 'rating' | 'custom';

interface FeedbackButtonProps {
  variant?: FeedbackButtonVariant;
  action?: FeedbackButtonAction;
  label?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  onCustomAction?: () => void;
  showLabel?: boolean;
  disabled?: boolean;
}

export const FeedbackButton = memo(function FeedbackButton({
  variant = 'fab',
  action = 'form',
  label,
  position = 'bottom-right',
  onCustomAction,
  showLabel = false,
  disabled = false,
}: FeedbackButtonProps) {
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Animate button press
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.9,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    if (action === 'custom' && onCustomAction) {
      onCustomAction();
    } else if (action === 'rating') {
      setShowRating(true);
    } else {
      setShowForm(true);
    }
  }, [action, onCustomAction, scaleAnim]);

  const buttonLabel = label || t('feedback.button.label', 'Feedback');

  const getPositionStyle = () => {
    switch (position) {
      case 'bottom-left':
        return { bottom: 20, left: 20 };
      case 'top-right':
        return { top: 100, right: 20 };
      case 'top-left':
        return { top: 100, left: 20 };
      default:
        return { bottom: 20, right: 20 };
    }
  };

  const renderButton = () => {
    switch (variant) {
      case 'icon':
        return (
          <TouchableOpacity
            style={[styles.iconButton, disabled && styles.buttonDisabled]}
            onPress={handlePress}
            disabled={disabled}
            accessibilityLabel={buttonLabel}
            accessibilityRole="button"
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={24}
              color={disabled ? theme.colors.text.secondary : theme.colors.primary}
            />
          </TouchableOpacity>
        );

      case 'text':
        return (
          <TouchableOpacity
            style={[styles.textButton, disabled && styles.buttonDisabled]}
            onPress={handlePress}
            disabled={disabled}
            accessibilityLabel={buttonLabel}
            accessibilityRole="button"
          >
            <Text style={[styles.textButtonLabel, disabled && styles.textDisabled]}>
              {buttonLabel}
            </Text>
          </TouchableOpacity>
        );

      case 'outlined':
        return (
          <TouchableOpacity
            style={[styles.outlinedButton, disabled && styles.buttonDisabled]}
            onPress={handlePress}
            disabled={disabled}
            accessibilityLabel={buttonLabel}
            accessibilityRole="button"
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={20}
              color={disabled ? theme.colors.text.secondary : theme.colors.primary}
            />
            <Text style={[styles.outlinedButtonLabel, disabled && styles.textDisabled]}>
              {buttonLabel}
            </Text>
          </TouchableOpacity>
        );

      default: // fab
        return (
          <Animated.View
            style={[
              styles.fabContainer,
              getPositionStyle(),
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <TouchableOpacity
              style={[styles.fab, disabled && styles.fabDisabled]}
              onPress={handlePress}
              disabled={disabled}
              accessibilityLabel={buttonLabel}
              accessibilityRole="button"
            >
              <Ionicons
                name="chatbubble-ellipses"
                size={24}
                color={theme.colors.text.inverse}
              />
            </TouchableOpacity>
            {showLabel && (
              <View style={styles.fabLabel}>
                <Text style={styles.fabLabelText}>{buttonLabel}</Text>
              </View>
            )}
          </Animated.View>
        );
    }
  };

  return (
    <>
      {renderButton()}

      <FeedbackFormModal
        visible={showForm}
        onClose={() => setShowForm(false)}
      />

      <RatingPromptModal
        visible={showRating}
        onClose={() => setShowRating(false)}
      />
    </>
  );
});

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  fabDisabled: {
    backgroundColor: theme.colors.text.secondary,
  },
  fabLabel: {
    marginLeft: theme.spacing.sm,
    backgroundColor: theme.colors.background as string,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fabLabelText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  iconButton: {
    padding: theme.spacing.sm,
  },
  textButton: {
    padding: theme.spacing.sm,
  },
  textButtonLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.primary,
  },
  outlinedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    gap: theme.spacing.xs,
  },
  outlinedButtonLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  textDisabled: {
    color: theme.colors.text.secondary,
  },
});

export default FeedbackButton;
