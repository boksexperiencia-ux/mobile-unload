/**
 * AddBillModal Component
 *
 * Modal for creating or editing recurring bills.
 */

import React, { memo, useState, useCallback, useEffect } from 'react';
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
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import {
  RecurringBill,
  CreateBillRequest,
  BillFrequency,
  AutopilotMode,
  BILL_CATEGORIES,
} from '../../types/bill';

interface AddBillModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (bill: CreateBillRequest) => void;
  editBill?: RecurringBill | null;
}

export const AddBillModal = memo(function AddBillModal({
  visible,
  onClose,
  onSubmit,
  editBill,
}: AddBillModalProps) {
  const { t } = useTranslation();
  const isEditing = !!editBill;

  // Form state
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [payee, setPayee] = useState('');
  const [category, setCategory] = useState<string>('utilities');
  const [frequency, setFrequency] = useState<BillFrequency>('monthly');
  const [dueDay, setDueDay] = useState('1');
  const [autopilotEnabled, setAutopilotEnabled] = useState(false);
  const [autopilotMode, setAutopilotMode] = useState<AutopilotMode>('semi_auto');
  const [reminderDays, setReminderDays] = useState('3');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal opens/closes or edit bill changes
  useEffect(() => {
    if (visible && editBill) {
      setName(editBill.name);
      setAmount(editBill.amount.toString());
      setPayee(editBill.payee);
      setCategory(editBill.category);
      setFrequency(editBill.frequency);
      setDueDay(editBill.dueDay.toString());
      setAutopilotEnabled(editBill.autopilotEnabled);
      setAutopilotMode(editBill.autopilotMode);
      setReminderDays(editBill.reminderDays.toString());
      setNotes(editBill.notes || '');
    } else if (visible) {
      resetForm();
    }
  }, [visible, editBill]);

  const resetForm = () => {
    setName('');
    setAmount('');
    setPayee('');
    setCategory('utilities');
    setFrequency('monthly');
    setDueDay('1');
    setAutopilotEnabled(false);
    setAutopilotMode('semi_auto');
    setReminderDays('3');
    setNotes('');
    setErrors({});
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = t('budget.bills.errors.nameRequired', 'Bill name is required');
    }
    if (!amount.trim() || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      newErrors.amount = t('budget.bills.errors.amountRequired', 'Valid amount is required');
    }
    if (!payee.trim()) {
      newErrors.payee = t('budget.bills.errors.payeeRequired', 'Payee is required');
    }
    const dueDayNum = parseInt(dueDay);
    if (isNaN(dueDayNum) || dueDayNum < 1 || dueDayNum > 31) {
      newErrors.dueDay = t('budget.bills.errors.dueDayInvalid', 'Due day must be 1-31');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(() => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Calculate next due date
    const now = new Date();
    const nextDueDate = new Date(now.getFullYear(), now.getMonth(), parseInt(dueDay));
    if (nextDueDate <= now) {
      nextDueDate.setMonth(nextDueDate.getMonth() + 1);
    }

    const billData: CreateBillRequest = {
      name: name.trim(),
      amount: parseFloat(amount),
      payee: payee.trim(),
      category,
      frequency,
      dueDay: parseInt(dueDay),
      nextDueDate: nextDueDate.toISOString(),
      autopilotEnabled,
      autopilotMode,
      reminderDays: parseInt(reminderDays) || 3,
      notes: notes.trim() || undefined,
    };

    onSubmit(billData);
    onClose();
  }, [
    name, amount, payee, category, frequency, dueDay,
    autopilotEnabled, autopilotMode, reminderDays, notes,
    onSubmit, onClose,
  ]);

  const frequencies: { value: BillFrequency; label: string }[] = [
    { value: 'weekly', label: t('budget.bills.frequency.weekly', 'Weekly') },
    { value: 'biweekly', label: t('budget.bills.frequency.biweekly', 'Bi-weekly') },
    { value: 'monthly', label: t('budget.bills.frequency.monthly', 'Monthly') },
    { value: 'quarterly', label: t('budget.bills.frequency.quarterly', 'Quarterly') },
    { value: 'yearly', label: t('budget.bills.frequency.yearly', 'Yearly') },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditing
                ? t('budget.bills.editBill', 'Edit Bill')
                : t('budget.bills.addBill', 'Add New Bill')}
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Bill Name */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.name', 'Bill Name')} *
              </Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={name}
                onChangeText={setName}
                placeholder={t('budget.bills.namePlaceholder', 'e.g., Electric Bill')}
                placeholderTextColor={theme.colors.text.secondary}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Amount */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.amount', 'Amount')} *
              </Text>
              <View style={styles.amountContainer}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={[styles.input, styles.amountInput, errors.amount && styles.inputError]}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0.00"
                  placeholderTextColor={theme.colors.text.secondary}
                  keyboardType="decimal-pad"
                />
              </View>
              {errors.amount && <Text style={styles.errorText}>{errors.amount}</Text>}
            </View>

            {/* Payee */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.payee', 'Payee')} *
              </Text>
              <TextInput
                style={[styles.input, errors.payee && styles.inputError]}
                value={payee}
                onChangeText={setPayee}
                placeholder={t('budget.bills.payeePlaceholder', 'e.g., Power Company')}
                placeholderTextColor={theme.colors.text.secondary}
              />
              {errors.payee && <Text style={styles.errorText}>{errors.payee}</Text>}
            </View>

            {/* Category */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.category', 'Category')}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoryScroll}
              >
                {BILL_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      category === cat.id && { backgroundColor: cat.color },
                    ]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={16}
                      color={category === cat.id ? theme.colors.text.inverse : cat.color}
                    />
                    <Text
                      style={[
                        styles.categoryChipText,
                        category === cat.id && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Frequency */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.frequency.label', 'Frequency')}
              </Text>
              <View style={styles.frequencyGrid}>
                {frequencies.map((freq) => (
                  <TouchableOpacity
                    key={freq.value}
                    style={[
                      styles.frequencyChip,
                      frequency === freq.value && styles.frequencyChipActive,
                    ]}
                    onPress={() => setFrequency(freq.value)}
                  >
                    <Text
                      style={[
                        styles.frequencyChipText,
                        frequency === freq.value && styles.frequencyChipTextActive,
                      ]}
                    >
                      {freq.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Due Day */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.dueDay', 'Due Day of Month')} *
              </Text>
              <TextInput
                style={[styles.input, styles.smallInput, errors.dueDay && styles.inputError]}
                value={dueDay}
                onChangeText={setDueDay}
                placeholder="1"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="number-pad"
                maxLength={2}
              />
              {errors.dueDay && <Text style={styles.errorText}>{errors.dueDay}</Text>}
            </View>

            {/* Autopilot Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="rocket" size={20} color={theme.colors.primary} />
                <Text style={styles.sectionTitle}>
                  {t('budget.bills.autopilotSettings', 'Autopilot Settings')}
                </Text>
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchInfo}>
                  <Text style={styles.switchLabel}>
                    {t('budget.bills.enableAutopilot', 'Enable Autopilot')}
                  </Text>
                  <Text style={styles.switchDescription}>
                    {t('budget.bills.autopilotDescription', 'Automatically schedule payments')}
                  </Text>
                </View>
                <Switch
                  value={autopilotEnabled}
                  onValueChange={setAutopilotEnabled}
                  trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
                  thumbColor={autopilotEnabled ? theme.colors.primary : theme.colors.text.secondary}
                />
              </View>

              {autopilotEnabled && (
                <View style={styles.autopilotModes}>
                  <TouchableOpacity
                    style={[
                      styles.modeOption,
                      autopilotMode === 'full_auto' && styles.modeOptionActive,
                    ]}
                    onPress={() => setAutopilotMode('full_auto')}
                  >
                    <Ionicons
                      name="flash"
                      size={20}
                      color={autopilotMode === 'full_auto' ? theme.colors.primary : theme.colors.text.secondary}
                    />
                    <View style={styles.modeInfo}>
                      <Text style={[
                        styles.modeLabel,
                        autopilotMode === 'full_auto' && styles.modeLabelActive,
                      ]}>
                        {t('budget.bills.fullAuto', 'Full Auto')}
                      </Text>
                      <Text style={styles.modeDescription}>
                        {t('budget.bills.fullAutoDesc', 'Pay automatically on due date')}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.modeOption,
                      autopilotMode === 'semi_auto' && styles.modeOptionActive,
                    ]}
                    onPress={() => setAutopilotMode('semi_auto')}
                  >
                    <Ionicons
                      name="hand-left"
                      size={20}
                      color={autopilotMode === 'semi_auto' ? theme.colors.primary : theme.colors.text.secondary}
                    />
                    <View style={styles.modeInfo}>
                      <Text style={[
                        styles.modeLabel,
                        autopilotMode === 'semi_auto' && styles.modeLabelActive,
                      ]}>
                        {t('budget.bills.semiAuto', 'Semi Auto')}
                      </Text>
                      <Text style={styles.modeDescription}>
                        {t('budget.bills.semiAutoDesc', 'Schedule but require approval')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Reminder Days */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.reminderDays', 'Reminder Days Before Due')}
              </Text>
              <TextInput
                style={[styles.input, styles.smallInput]}
                value={reminderDays}
                onChangeText={setReminderDays}
                placeholder="3"
                placeholderTextColor={theme.colors.text.secondary}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>

            {/* Notes */}
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('budget.bills.notes', 'Notes')}
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder={t('budget.bills.notesPlaceholder', 'Add any notes...')}
                placeholderTextColor={theme.colors.text.secondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {isEditing
                  ? t('budget.bills.saveBill', 'Save Bill')
                  : t('budget.bills.addBill', 'Add Bill')}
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
  field: {
    marginTop: theme.spacing.md,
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
  inputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.error,
    marginTop: 4,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginRight: theme.spacing.xs,
  },
  amountInput: {
    flex: 1,
  },
  smallInput: {
    width: 80,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryScroll: {
    flexDirection: 'row',
    marginTop: theme.spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.xs,
    gap: 4,
  },
  categoryChipText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.primary,
  },
  categoryChipTextActive: {
    color: theme.colors.text.inverse,
  },
  frequencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  frequencyChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  frequencyChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  frequencyChipText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  frequencyChipTextActive: {
    color: theme.colors.text.inverse,
  },
  section: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchInfo: {
    flex: 1,
  },
  switchLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  switchDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  autopilotModes: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  modeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  modeOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: `${theme.colors.primary}10`,
  },
  modeInfo: {
    flex: 1,
  },
  modeLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  modeLabelActive: {
    color: theme.colors.primary,
  },
  modeDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.lg,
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

export default AddBillModal;
