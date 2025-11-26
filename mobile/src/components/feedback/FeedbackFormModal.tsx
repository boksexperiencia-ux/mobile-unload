/**
 * FeedbackFormModal Component
 *
 * A comprehensive feedback form for bug reports and feature requests.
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
import { userFeedbackService } from '@/services/analytics/userFeedbackService';

type FeedbackType = 'bug_report' | 'feature_request' | 'general';
type Priority = 'low' | 'medium' | 'high';

interface FeedbackFormModalProps {
  visible: boolean;
  onClose: () => void;
  initialType?: FeedbackType;
  onSubmit?: (success: boolean) => void;
}

export const FeedbackFormModal = memo(function FeedbackFormModal({
  visible,
  onClose,
  initialType = 'general',
  onSubmit,
}: FeedbackFormModalProps) {
  const { t } = useTranslation();
  const [feedbackType, setFeedbackType] = useState<FeedbackType>(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Bug report specific fields
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [expectedBehavior, setExpectedBehavior] = useState('');
  const [actualBehavior, setActualBehavior] = useState('');

  // Feature request specific fields
  const [useCase, setUseCase] = useState('');

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = t('feedback.form.errors.titleRequired', 'Title is required');
    }
    if (!description.trim()) {
      newErrors.description = t('feedback.form.errors.descriptionRequired', 'Description is required');
    }

    if (feedbackType === 'bug_report') {
      if (!stepsToReproduce.trim()) {
        newErrors.stepsToReproduce = t('feedback.form.errors.stepsRequired', 'Steps to reproduce are required');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [title, description, feedbackType, stepsToReproduce, t]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsSubmitting(true);

    try {
      if (feedbackType === 'bug_report') {
        const steps = stepsToReproduce.split('\n').filter(s => s.trim());
        await userFeedbackService.submitBugReport(
          title.trim(),
          description.trim(),
          steps,
          expectedBehavior.trim(),
          actualBehavior.trim()
        );
      } else if (feedbackType === 'feature_request') {
        await userFeedbackService.submitFeatureRequest(
          title.trim(),
          description.trim(),
          useCase.trim(),
          priority
        );
      } else {
        await userFeedbackService.submitFeedback({
          type: 'general',
          title: title.trim(),
          description: description.trim(),
          category: 'general',
          priority,
          metadata: {},
        });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSubmit?.(true);
      handleReset();
      onClose();
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      onSubmit?.(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    feedbackType,
    title,
    description,
    priority,
    stepsToReproduce,
    expectedBehavior,
    actualBehavior,
    useCase,
    validate,
    onSubmit,
    onClose,
  ]);

  const handleReset = useCallback(() => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStepsToReproduce('');
    setExpectedBehavior('');
    setActualBehavior('');
    setUseCase('');
    setErrors({});
  }, []);

  const handleClose = useCallback(() => {
    handleReset();
    onClose();
  }, [handleReset, onClose]);

  const renderTypeSelector = () => (
    <View style={styles.typeSelector}>
      {(['bug_report', 'feature_request', 'general'] as FeedbackType[]).map((type) => (
        <TouchableOpacity
          key={type}
          style={[
            styles.typeButton,
            feedbackType === type && styles.typeButtonActive,
          ]}
          onPress={() => setFeedbackType(type)}
        >
          <Ionicons
            name={
              type === 'bug_report'
                ? 'bug-outline'
                : type === 'feature_request'
                ? 'bulb-outline'
                : 'chatbubble-outline'
            }
            size={20}
            color={feedbackType === type ? theme.colors.text.inverse : theme.colors.text.primary}
          />
          <Text
            style={[
              styles.typeButtonText,
              feedbackType === type && styles.typeButtonTextActive,
            ]}
          >
            {type === 'bug_report'
              ? t('feedback.form.types.bug', 'Bug')
              : type === 'feature_request'
              ? t('feedback.form.types.feature', 'Feature')
              : t('feedback.form.types.general', 'General')}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPrioritySelector = () => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {t('feedback.form.priority', 'Priority')}
      </Text>
      <View style={styles.prioritySelector}>
        {(['low', 'medium', 'high'] as Priority[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.priorityButton,
              priority === p && styles.priorityButtonActive,
              priority === p && {
                backgroundColor:
                  p === 'low'
                    ? theme.colors.success
                    : p === 'medium'
                    ? theme.colors.warning
                    : theme.colors.error,
              },
            ]}
            onPress={() => setPriority(p)}
          >
            <Text
              style={[
                styles.priorityButtonText,
                priority === p && styles.priorityButtonTextActive,
              ]}
            >
              {p === 'low'
                ? t('feedback.form.priorityLow', 'Low')
                : p === 'medium'
                ? t('feedback.form.priorityMedium', 'Medium')
                : t('feedback.form.priorityHigh', 'High')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('feedback.form.title', 'Send Feedback')}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
            >
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Type Selector */}
            {renderTypeSelector()}

            {/* Title */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                {t('feedback.form.titleField', 'Title')} *
              </Text>
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                value={title}
                onChangeText={setTitle}
                placeholder={t('feedback.form.titlePlaceholder', 'Brief summary of your feedback')}
                placeholderTextColor={theme.colors.text.secondary}
                maxLength={100}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title}</Text>
              )}
            </View>

            {/* Description */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                {t('feedback.form.description', 'Description')} *
              </Text>
              <TextInput
                style={[styles.textArea, errors.description && styles.inputError]}
                value={description}
                onChangeText={setDescription}
                placeholder={t('feedback.form.descriptionPlaceholder', 'Provide more details...')}
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={4}
                maxLength={2000}
                textAlignVertical="top"
              />
              {errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}
            </View>

            {/* Bug Report Fields */}
            {feedbackType === 'bug_report' && (
              <>
                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>
                    {t('feedback.form.stepsToReproduce', 'Steps to Reproduce')} *
                  </Text>
                  <TextInput
                    style={[styles.textArea, errors.stepsToReproduce && styles.inputError]}
                    value={stepsToReproduce}
                    onChangeText={setStepsToReproduce}
                    placeholder={t('feedback.form.stepsPlaceholder', '1. Go to...\n2. Click on...\n3. See error')}
                    placeholderTextColor={theme.colors.text.secondary}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                  {errors.stepsToReproduce && (
                    <Text style={styles.errorText}>{errors.stepsToReproduce}</Text>
                  )}
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>
                    {t('feedback.form.expectedBehavior', 'Expected Behavior')}
                  </Text>
                  <TextInput
                    style={styles.textArea}
                    value={expectedBehavior}
                    onChangeText={setExpectedBehavior}
                    placeholder={t('feedback.form.expectedPlaceholder', 'What did you expect to happen?')}
                    placeholderTextColor={theme.colors.text.secondary}
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>
                    {t('feedback.form.actualBehavior', 'Actual Behavior')}
                  </Text>
                  <TextInput
                    style={styles.textArea}
                    value={actualBehavior}
                    onChangeText={setActualBehavior}
                    placeholder={t('feedback.form.actualPlaceholder', 'What actually happened?')}
                    placeholderTextColor={theme.colors.text.secondary}
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                  />
                </View>
              </>
            )}

            {/* Feature Request Fields */}
            {feedbackType === 'feature_request' && (
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>
                  {t('feedback.form.useCase', 'Use Case')}
                </Text>
                <TextInput
                  style={styles.textArea}
                  value={useCase}
                  onChangeText={setUseCase}
                  placeholder={t('feedback.form.useCasePlaceholder', 'How would this feature help you?')}
                  placeholderTextColor={theme.colors.text.secondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            )}

            {/* Priority */}
            {renderPrioritySelector()}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting
                  ? t('feedback.form.submitting', 'Submitting...')
                  : t('feedback.form.submit', 'Submit Feedback')}
              </Text>
            </TouchableOpacity>

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: theme.colors.background as string,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  scrollView: {
    paddingHorizontal: theme.spacing.lg,
  },
  typeSelector: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.xs,
  },
  typeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeButtonText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  typeButtonTextActive: {
    color: theme.colors.text.inverse,
  },
  fieldContainer: {
    marginBottom: theme.spacing.md,
  },
  fieldLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background as string,
  },
  textArea: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    backgroundColor: theme.colors.background as string,
    minHeight: 80,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  prioritySelector: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  priorityButtonActive: {
    borderColor: 'transparent',
  },
  priorityButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  priorityButtonTextActive: {
    color: theme.colors.text.inverse,
  },
  submitButton: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: theme.colors.text.secondary,
  },
  submitButtonText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  bottomSpacer: {
    height: theme.spacing.xl,
  },
});

export default FeedbackFormModal;
