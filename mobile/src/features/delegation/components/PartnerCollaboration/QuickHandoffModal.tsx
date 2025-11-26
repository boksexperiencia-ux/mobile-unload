/**
 * QuickHandoffModal Component
 *
 * A quick modal for delegating tasks to your partner with minimal friction.
 */

import React, { memo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';

interface PartnerInfo {
  id: string;
  name: string;
  avatar?: string;
}

interface QuickHandoffModalProps {
  visible: boolean;
  onClose: () => void;
  partner: PartnerInfo;
  onSubmit: (handoff: {
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    category: string;
    needsFollowUp: boolean;
  }) => void;
}

const CATEGORIES = [
  { id: 'household', label: 'Household', icon: 'home-outline' },
  { id: 'kids', label: 'Kids', icon: 'people-outline' },
  { id: 'errands', label: 'Errands', icon: 'car-outline' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar-outline' },
  { id: 'shopping', label: 'Shopping', icon: 'cart-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

const PRIORITIES = [
  { id: 'low', label: 'Low', color: theme.colors.success },
  { id: 'medium', label: 'Medium', color: theme.colors.warning },
  { id: 'high', label: 'High', color: theme.colors.error },
];

export const QuickHandoffModal = memo(function QuickHandoffModal({
  visible,
  onClose,
  partner,
  onSubmit,
}: QuickHandoffModalProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [category, setCategory] = useState('household');
  const [needsFollowUp, setNeedsFollowUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category,
        needsFollowUp,
      });

      // Reset and close
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('household');
      setNeedsFollowUp(false);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  }, [title, description, priority, category, needsFollowUp, onSubmit, onClose]);

  const handleClose = useCallback(() => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setCategory('household');
    setNeedsFollowUp(false);
    onClose();
  }, [onClose]);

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
            <View style={styles.headerLeft}>
              <Ionicons name="arrow-redo" size={24} color={theme.colors.primary} />
              <Text style={styles.headerTitle}>
                {t('delegation.handoff.title', 'Hand off to {{name}}', {
                  name: partner.name,
                })}
              </Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Task Title */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('delegation.handoff.taskTitle', 'What needs to be done?')} *
              </Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder={t('delegation.handoff.titlePlaceholder', 'e.g., Pick up groceries')}
                placeholderTextColor={theme.colors.text.secondary}
                maxLength={100}
              />
            </View>

            {/* Description (optional) */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('delegation.handoff.details', 'Details (optional)')}
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder={t(
                  'delegation.handoff.detailsPlaceholder',
                  'Any specific instructions or context...'
                )}
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={3}
                maxLength={500}
                textAlignVertical="top"
              />
            </View>

            {/* Category */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('delegation.handoff.category', 'Category')}
              </Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryButton,
                      category === cat.id && styles.categoryButtonActive,
                    ]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={20}
                      color={category === cat.id ? theme.colors.text.inverse : theme.colors.text.primary}
                    />
                    <Text
                      style={[
                        styles.categoryText,
                        category === cat.id && styles.categoryTextActive,
                      ]}
                    >
                      {t(`delegation.categories.${cat.id}`, cat.label)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Priority */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('delegation.handoff.priority', 'Priority')}
              </Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[
                      styles.priorityButton,
                      priority === p.id && {
                        backgroundColor: p.color,
                        borderColor: p.color,
                      },
                    ]}
                    onPress={() => setPriority(p.id as 'low' | 'medium' | 'high')}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        priority === p.id && styles.priorityTextActive,
                      ]}
                    >
                      {t(`delegation.priority.${p.id}`, p.label)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Follow-up toggle */}
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => setNeedsFollowUp(!needsFollowUp)}
            >
              <View style={styles.toggleLeft}>
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={theme.colors.text.primary}
                />
                <Text style={styles.toggleLabel}>
                  {t('delegation.handoff.followUp', 'Remind me to follow up')}
                </Text>
              </View>
              <View
                style={[
                  styles.toggle,
                  needsFollowUp && styles.toggleActive,
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    needsFollowUp && styles.toggleKnobActive,
                  ]}
                />
              </View>
            </TouchableOpacity>
          </ScrollView>

          {/* Submit Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                (!title.trim() || isSubmitting) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!title.trim() || isSubmitting}
            >
              <Ionicons
                name="paper-plane"
                size={20}
                color={theme.colors.text.inverse}
              />
              <Text style={styles.submitButtonText}>
                {isSubmitting
                  ? t('delegation.handoff.sending', 'Sending...')
                  : t('delegation.handoff.send', 'Hand Off Task')}
              </Text>
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  headerTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  field: {
    marginBottom: theme.spacing.md,
  },
  label: {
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.xs,
  },
  categoryButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.primary,
  },
  categoryTextActive: {
    color: theme.colors.text.inverse,
  },
  priorityRow: {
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
  priorityText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  priorityTextActive: {
    color: theme.colors.text.inverse,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  toggleLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: theme.colors.primary,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.background as string,
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
  },
  footer: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.sm,
  },
  submitButtonDisabled: {
    backgroundColor: theme.colors.text.secondary,
  },
  submitButtonText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
});

export default QuickHandoffModal;
