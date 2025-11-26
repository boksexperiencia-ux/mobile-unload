/**
 * AutopilotSettingsModal Component
 *
 * Modal for configuring global autopilot settings.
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
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import { AutopilotSettings, AutopilotMode } from '../../types/bill';

interface AutopilotSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: AutopilotSettings;
  onSave: (settings: Partial<AutopilotSettings>) => void;
}

export const AutopilotSettingsModal = memo(function AutopilotSettingsModal({
  visible,
  onClose,
  settings,
  onSave,
}: AutopilotSettingsModalProps) {
  const { t } = useTranslation();

  // Form state
  const [globalEnabled, setGlobalEnabled] = useState(settings.globalEnabled);
  const [defaultMode, setDefaultMode] = useState<AutopilotMode>(settings.defaultMode);
  const [defaultReminderDays, setDefaultReminderDays] = useState(settings.defaultReminderDays.toString());
  const [lowBalanceThreshold, setLowBalanceThreshold] = useState(settings.lowBalanceThreshold.toString());
  const [lowBalanceAction, setLowBalanceAction] = useState(settings.lowBalanceAction);
  const [notifyOnPayment, setNotifyOnPayment] = useState(settings.notifyOnPayment);
  const [notifyOnFailure, setNotifyOnFailure] = useState(settings.notifyOnFailure);
  const [notifyOnUpcoming, setNotifyOnUpcoming] = useState(settings.notifyOnUpcoming);
  const [approvalRequired, setApprovalRequired] = useState(settings.approvalRequired);
  const [approvalThreshold, setApprovalThreshold] = useState(settings.approvalThreshold.toString());
  const [weeklyDigest, setWeeklyDigest] = useState(settings.weeklyDigest);
  const [monthlyReport, setMonthlyReport] = useState(settings.monthlyReport);

  // Update state when settings prop changes
  useEffect(() => {
    setGlobalEnabled(settings.globalEnabled);
    setDefaultMode(settings.defaultMode);
    setDefaultReminderDays(settings.defaultReminderDays.toString());
    setLowBalanceThreshold(settings.lowBalanceThreshold.toString());
    setLowBalanceAction(settings.lowBalanceAction);
    setNotifyOnPayment(settings.notifyOnPayment);
    setNotifyOnFailure(settings.notifyOnFailure);
    setNotifyOnUpcoming(settings.notifyOnUpcoming);
    setApprovalRequired(settings.approvalRequired);
    setApprovalThreshold(settings.approvalThreshold.toString());
    setWeeklyDigest(settings.weeklyDigest);
    setMonthlyReport(settings.monthlyReport);
  }, [settings]);

  const handleSave = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    onSave({
      globalEnabled,
      defaultMode,
      defaultReminderDays: parseInt(defaultReminderDays) || 3,
      lowBalanceThreshold: parseFloat(lowBalanceThreshold) || 100,
      lowBalanceAction,
      notifyOnPayment,
      notifyOnFailure,
      notifyOnUpcoming,
      approvalRequired,
      approvalThreshold: parseFloat(approvalThreshold) || 500,
      weeklyDigest,
      monthlyReport,
    });

    onClose();
  }, [
    globalEnabled, defaultMode, defaultReminderDays, lowBalanceThreshold,
    lowBalanceAction, notifyOnPayment, notifyOnFailure, notifyOnUpcoming,
    approvalRequired, approvalThreshold, weeklyDigest, monthlyReport,
    onSave, onClose,
  ]);

  const renderSwitchRow = (
    label: string,
    description: string,
    value: boolean,
    onValueChange: (val: boolean) => void
  ) => (
    <View style={styles.switchRow}>
      <View style={styles.switchInfo}>
        <Text style={styles.switchLabel}>{label}</Text>
        <Text style={styles.switchDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
        thumbColor={value ? theme.colors.primary : theme.colors.text.secondary}
      />
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {t('budget.bills.autopilotSettings', 'Autopilot Settings')}
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {/* Global Toggle */}
            <View style={styles.section}>
              <View style={styles.globalToggle}>
                <View style={styles.globalToggleIcon}>
                  <Ionicons
                    name={globalEnabled ? 'rocket' : 'rocket-outline'}
                    size={32}
                    color={globalEnabled ? theme.colors.success : theme.colors.text.secondary}
                  />
                </View>
                <View style={styles.globalToggleInfo}>
                  <Text style={styles.globalToggleLabel}>
                    {t('budget.bills.autopilotEnabled', 'Autopilot Enabled')}
                  </Text>
                  <Text style={styles.globalToggleDescription}>
                    {globalEnabled
                      ? t('budget.bills.autopilotOn', 'Automatic payments are active')
                      : t('budget.bills.autopilotOff', 'Automatic payments are paused')}
                  </Text>
                </View>
                <Switch
                  value={globalEnabled}
                  onValueChange={setGlobalEnabled}
                  trackColor={{ false: theme.colors.border, true: `${theme.colors.success}50` }}
                  thumbColor={globalEnabled ? theme.colors.success : theme.colors.text.secondary}
                />
              </View>
            </View>

            {/* Default Mode */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('budget.bills.defaultMode', 'Default Mode')}
              </Text>

              <TouchableOpacity
                style={[
                  styles.modeOption,
                  defaultMode === 'full_auto' && styles.modeOptionActive,
                ]}
                onPress={() => setDefaultMode('full_auto')}
              >
                <Ionicons
                  name="flash"
                  size={24}
                  color={defaultMode === 'full_auto' ? theme.colors.primary : theme.colors.text.secondary}
                />
                <View style={styles.modeInfo}>
                  <Text style={[
                    styles.modeLabel,
                    defaultMode === 'full_auto' && styles.modeLabelActive,
                  ]}>
                    {t('budget.bills.fullAuto', 'Full Auto')}
                  </Text>
                  <Text style={styles.modeDescription}>
                    {t('budget.bills.fullAutoLongDesc', 'Bills are paid automatically on their due date without any confirmation required')}
                  </Text>
                </View>
                {defaultMode === 'full_auto' && (
                  <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modeOption,
                  defaultMode === 'semi_auto' && styles.modeOptionActive,
                ]}
                onPress={() => setDefaultMode('semi_auto')}
              >
                <Ionicons
                  name="hand-left"
                  size={24}
                  color={defaultMode === 'semi_auto' ? theme.colors.primary : theme.colors.text.secondary}
                />
                <View style={styles.modeInfo}>
                  <Text style={[
                    styles.modeLabel,
                    defaultMode === 'semi_auto' && styles.modeLabelActive,
                  ]}>
                    {t('budget.bills.semiAuto', 'Semi Auto')}
                  </Text>
                  <Text style={styles.modeDescription}>
                    {t('budget.bills.semiAutoLongDesc', 'Bills are scheduled automatically but require your approval before payment')}
                  </Text>
                </View>
                {defaultMode === 'semi_auto' && (
                  <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                )}
              </TouchableOpacity>
            </View>

            {/* Reminders */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('budget.bills.reminders', 'Reminders')}
              </Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('budget.bills.defaultReminderDays', 'Default reminder days before due')}
                </Text>
                <TextInput
                  style={[styles.input, styles.smallInput]}
                  value={defaultReminderDays}
                  onChangeText={setDefaultReminderDays}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </View>

            {/* Notifications */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('budget.bills.notifications', 'Notifications')}
              </Text>

              {renderSwitchRow(
                t('budget.bills.notifyOnPayment', 'Payment Confirmations'),
                t('budget.bills.notifyOnPaymentDesc', 'Get notified when a payment is made'),
                notifyOnPayment,
                setNotifyOnPayment
              )}

              {renderSwitchRow(
                t('budget.bills.notifyOnFailure', 'Payment Failures'),
                t('budget.bills.notifyOnFailureDesc', 'Get notified if a payment fails'),
                notifyOnFailure,
                setNotifyOnFailure
              )}

              {renderSwitchRow(
                t('budget.bills.notifyOnUpcoming', 'Upcoming Bills'),
                t('budget.bills.notifyOnUpcomingDesc', 'Get reminded of upcoming bills'),
                notifyOnUpcoming,
                setNotifyOnUpcoming
              )}
            </View>

            {/* Safety Settings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('budget.bills.safetySettings', 'Safety Settings')}
              </Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('budget.bills.lowBalanceThreshold', 'Low balance warning threshold')}
                </Text>
                <View style={styles.inputWithPrefix}>
                  <Text style={styles.inputPrefix}>$</Text>
                  <TextInput
                    style={[styles.input, styles.smallInput]}
                    value={lowBalanceThreshold}
                    onChangeText={setLowBalanceThreshold}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('budget.bills.lowBalanceAction', 'When balance is low')}
                </Text>
                <View style={styles.actionOptions}>
                  {(['pause', 'notify', 'proceed'] as const).map((action) => (
                    <TouchableOpacity
                      key={action}
                      style={[
                        styles.actionOption,
                        lowBalanceAction === action && styles.actionOptionActive,
                      ]}
                      onPress={() => setLowBalanceAction(action)}
                    >
                      <Text style={[
                        styles.actionOptionText,
                        lowBalanceAction === action && styles.actionOptionTextActive,
                      ]}>
                        {action === 'pause'
                          ? t('budget.bills.actionPause', 'Pause')
                          : action === 'notify'
                          ? t('budget.bills.actionNotify', 'Notify')
                          : t('budget.bills.actionProceed', 'Proceed')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {renderSwitchRow(
                t('budget.bills.approvalRequired', 'Require Approval for Large Payments'),
                t('budget.bills.approvalRequiredDesc', 'Ask for confirmation on large amounts'),
                approvalRequired,
                setApprovalRequired
              )}

              {approvalRequired && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>
                    {t('budget.bills.approvalThreshold', 'Approval threshold')}
                  </Text>
                  <View style={styles.inputWithPrefix}>
                    <Text style={styles.inputPrefix}>$</Text>
                    <TextInput
                      style={[styles.input, styles.smallInput]}
                      value={approvalThreshold}
                      onChangeText={setApprovalThreshold}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Reports */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('budget.bills.reports', 'Reports')}
              </Text>

              {renderSwitchRow(
                t('budget.bills.weeklyDigest', 'Weekly Digest'),
                t('budget.bills.weeklyDigestDesc', 'Receive a weekly summary of bills'),
                weeklyDigest,
                setWeeklyDigest
              )}

              {renderSwitchRow(
                t('budget.bills.monthlyReport', 'Monthly Report'),
                t('budget.bills.monthlyReportDesc', 'Receive a detailed monthly report'),
                monthlyReport,
                setMonthlyReport
              )}
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {t('budget.bills.saveSettings', 'Save Settings')}
              </Text>
            </TouchableOpacity>

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </View>
      </View>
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
  section: {
    marginTop: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  globalToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background as string,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  globalToggleIcon: {
    marginRight: theme.spacing.md,
  },
  globalToggleInfo: {
    flex: 1,
  },
  globalToggleLabel: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  globalToggleDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  modeOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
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
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  modeLabelActive: {
    color: theme.colors.primary,
  },
  modeDescription: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 4,
    lineHeight: 16,
  },
  field: {
    marginBottom: theme.spacing.md,
  },
  fieldLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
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
  smallInput: {
    width: 80,
    textAlign: 'center',
  },
  inputWithPrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  inputPrefix: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  switchInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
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
  actionOptions: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  actionOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  actionOptionText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
  },
  actionOptionTextActive: {
    color: theme.colors.text.inverse,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  saveButtonText: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.inverse,
  },
  bottomSpacer: {
    height: theme.spacing.xxl,
  },
});

export default AutopilotSettingsModal;
