/**
 * QuickFeedbackModal Component
 *
 * A simple yes/no feedback modal for quick responses.
 */

import React, { memo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { userFeedbackService } from '@/services/analytics/userFeedbackService';

interface QuickFeedbackModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  question: string;
  category?: string;
  onResponse?: (helpful: boolean) => void;
}

export const QuickFeedbackModal = memo(function QuickFeedbackModal({
  visible,
  onClose,
  title,
  question,
  category = 'feature_feedback',
  onResponse,
}: QuickFeedbackModalProps) {
  const { t } = useTranslation();

  const handleResponse = useCallback(
    async (helpful: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      try {
        await userFeedbackService.submitFeedback({
          type: 'usability',
          title: question,
          description: helpful ? 'User found this helpful' : 'User did not find this helpful',
          category,
          priority: 'low',
          metadata: {
            helpful,
            quick_feedback: true,
          },
        });

        onResponse?.(helpful);
        onClose();
      } catch (error) {
        console.error('Failed to submit quick feedback:', error);
        onClose();
      }
    },
    [question, category, onResponse, onClose]
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.container}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            accessibilityLabel={t('common.close', 'Close')}
          >
            <Ionicons name="close" size={20} color={theme.colors.text.secondary} />
          </TouchableOpacity>

          {/* Content */}
          {title && <Text style={styles.title}>{title}</Text>}
          <Text style={styles.question}>{question}</Text>

          {/* Buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.noButton]}
              onPress={() => handleResponse(false)}
            >
              <Ionicons name="thumbs-down-outline" size={24} color={theme.colors.error} />
              <Text style={[styles.buttonText, styles.noButtonText]}>
                {t('feedback.quick.no', 'No')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.yesButton]}
              onPress={() => handleResponse(true)}
            >
              <Ionicons name="thumbs-up-outline" size={24} color={theme.colors.success} />
              <Text style={[styles.buttonText, styles.yesButtonText]}>
                {t('feedback.quick.yes', 'Yes')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
    backgroundColor: theme.colors.background as string,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginHorizontal: theme.spacing.lg,
    maxWidth: 320,
    width: '100%',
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
  title: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  question: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    gap: theme.spacing.xs,
  },
  noButton: {
    borderColor: theme.colors.error,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  yesButton: {
    borderColor: theme.colors.success,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  buttonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
  },
  noButtonText: {
    color: theme.colors.error,
  },
  yesButtonText: {
    color: theme.colors.success,
  },
});

export default QuickFeedbackModal;
