/**
 * RatingPromptModal Component
 *
 * A modal that prompts users to rate their experience.
 */

import React, { memo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { StarRating } from './StarRating';
import { userFeedbackService } from '@/services/analytics/userFeedbackService';

interface RatingPromptModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  category?: string;
  onSubmit?: (rating: number, comment?: string) => void;
}

export const RatingPromptModal = memo(function RatingPromptModal({
  visible,
  onClose,
  title,
  message,
  category = 'general',
  onSubmit,
}: RatingPromptModalProps) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (rating === 0) return;

    setIsSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      await userFeedbackService.submitRating(rating, category, comment || undefined);
      onSubmit?.(rating, comment || undefined);

      // Reset and close
      setRating(0);
      setComment('');
      onClose();
    } catch (error) {
      console.error('Failed to submit rating:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  }, [rating, comment, category, onSubmit, onClose]);

  const handleClose = useCallback(() => {
    setRating(0);
    setComment('');
    onClose();
  }, [onClose]);

  const getRatingLabel = useCallback((value: number): string => {
    switch (value) {
      case 1: return t('feedback.rating.terrible', 'Terrible');
      case 2: return t('feedback.rating.poor', 'Poor');
      case 3: return t('feedback.rating.okay', 'Okay');
      case 4: return t('feedback.rating.good', 'Good');
      case 5: return t('feedback.rating.excellent', 'Excellent');
      default: return '';
    }
  }, [t]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />
        <View style={styles.container}>
          <View style={styles.content}>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              accessibilityLabel={t('common.close', 'Close')}
            >
              <Ionicons name="close" size={24} color={theme.colors.text.secondary} />
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {title || t('feedback.rating.title', 'Rate Your Experience')}
              </Text>
              <Text style={styles.message}>
                {message || t('feedback.rating.message', 'How would you rate your experience with NestQuest?')}
              </Text>
            </View>

            {/* Star Rating */}
            <View style={styles.ratingSection}>
              <StarRating
                rating={rating}
                onRatingChange={setRating}
                size={40}
              />
              {rating > 0 && (
                <Text style={styles.ratingLabel}>{getRatingLabel(rating)}</Text>
              )}
            </View>

            {/* Comment Input */}
            <View style={styles.commentSection}>
              <Text style={styles.commentLabel}>
                {t('feedback.rating.commentLabel', 'Additional feedback (optional)')}
              </Text>
              <TextInput
                style={styles.commentInput}
                value={comment}
                onChangeText={setComment}
                placeholder={t('feedback.rating.commentPlaceholder', 'Tell us more about your experience...')}
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={3}
                maxLength={500}
                textAlignVertical="top"
              />
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.skipButton}
                onPress={handleClose}
              >
                <Text style={styles.skipButtonText}>
                  {t('feedback.rating.skip', 'Skip')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  rating === 0 && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={rating === 0 || isSubmitting}
              >
                <Text style={styles.submitButtonText}>
                  {isSubmitting
                    ? t('feedback.rating.submitting', 'Submitting...')
                    : t('feedback.rating.submit', 'Submit Rating')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    width: '90%',
    maxWidth: 400,
  },
  content: {
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    padding: theme.spacing.xs,
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  message: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  ratingSection: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  ratingLabel: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.primary,
  },
  commentSection: {
    marginBottom: theme.spacing.lg,
  },
  commentLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background as string,
    minHeight: 80,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  skipButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.secondary,
  },
  submitButton: {
    flex: 2,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: theme.colors.text.secondary,
  },
  submitButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
});

export default RatingPromptModal;
