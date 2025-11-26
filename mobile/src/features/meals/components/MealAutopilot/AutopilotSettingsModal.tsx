/**
 * AutopilotSettingsModal Component
 *
 * Modal for configuring meal autopilot settings.
 */

import React, { memo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';
import {
  MealAutopilotSettings,
  GenerationStrategy,
  AutopilotSchedule,
  GENERATION_STRATEGIES,
  UpdateAutopilotSettingsRequest,
} from '../../types/autopilot';

interface AutopilotSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  settings: MealAutopilotSettings;
  onSave: (updates: UpdateAutopilotSettingsRequest) => void;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

export const AutopilotSettingsModal = memo(function AutopilotSettingsModal({
  visible,
  onClose,
  settings,
  onSave,
}: AutopilotSettingsModalProps) {
  const { t } = useTranslation();

  // Form state
  const [schedule, setSchedule] = useState<AutopilotSchedule>(settings.schedule);
  const [generateOnDay, setGenerateOnDay] = useState(settings.generateOnDay);
  const [planAheadDays, setPlanAheadDays] = useState(settings.planAheadDays.toString());
  const [strategy, setStrategy] = useState<GenerationStrategy>(settings.generationStrategy);
  const [planBreakfast, setPlanBreakfast] = useState(settings.planBreakfast);
  const [planLunch, setPlanLunch] = useState(settings.planLunch);
  const [planDinner, setPlanDinner] = useState(settings.planDinner);
  const [planSnacks, setPlanSnacks] = useState(settings.planSnacks);
  const [favoriteRecipeBias, setFavoriteRecipeBias] = useState(settings.favoriteRecipeBias.toString());
  const [newRecipeFrequency, setNewRecipeFrequency] = useState(settings.newRecipeFrequency.toString());
  const [weeklyBudget, setWeeklyBudget] = useState(settings.weeklyBudget?.toString() || '');
  const [planLeftovers, setPlanLeftovers] = useState(settings.planLeftovers);
  const [requireApproval, setRequireApproval] = useState(settings.requireApproval);
  const [notifyOnGeneration, setNotifyOnGeneration] = useState(settings.notifyOnGeneration);

  // Reset form when settings change
  useEffect(() => {
    setSchedule(settings.schedule);
    setGenerateOnDay(settings.generateOnDay);
    setPlanAheadDays(settings.planAheadDays.toString());
    setStrategy(settings.generationStrategy);
    setPlanBreakfast(settings.planBreakfast);
    setPlanLunch(settings.planLunch);
    setPlanDinner(settings.planDinner);
    setPlanSnacks(settings.planSnacks);
    setFavoriteRecipeBias(settings.favoriteRecipeBias.toString());
    setNewRecipeFrequency(settings.newRecipeFrequency.toString());
    setWeeklyBudget(settings.weeklyBudget?.toString() || '');
    setPlanLeftovers(settings.planLeftovers);
    setRequireApproval(settings.requireApproval);
    setNotifyOnGeneration(settings.notifyOnGeneration);
  }, [settings]);

  const handleSave = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    onSave({
      schedule,
      generateOnDay,
      planAheadDays: parseInt(planAheadDays) || 7,
      generationStrategy: strategy,
      planBreakfast,
      planLunch,
      planDinner,
      planSnacks,
      favoriteRecipeBias: parseInt(favoriteRecipeBias) || 50,
      newRecipeFrequency: parseInt(newRecipeFrequency) || 20,
      weeklyBudget: weeklyBudget ? parseFloat(weeklyBudget) : undefined,
      planLeftovers,
      requireApproval,
      notifyOnGeneration,
    });

    onClose();
  }, [
    schedule, generateOnDay, planAheadDays, strategy,
    planBreakfast, planLunch, planDinner, planSnacks,
    favoriteRecipeBias, newRecipeFrequency, weeklyBudget,
    planLeftovers, requireApproval, notifyOnGeneration,
    onSave, onClose,
  ]);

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
              {t('meals.autopilot.settings', 'Autopilot Settings')}
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {/* Strategy Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.planningStrategy', 'Planning Strategy')}
              </Text>
              <View style={styles.strategyGrid}>
                {(Object.entries(GENERATION_STRATEGIES) as [GenerationStrategy, typeof GENERATION_STRATEGIES[GenerationStrategy]][]).map(
                  ([key, info]) => (
                    <TouchableOpacity
                      key={key}
                      style={[
                        styles.strategyOption,
                        strategy === key && styles.strategyOptionActive,
                      ]}
                      onPress={() => setStrategy(key)}
                    >
                      <Ionicons
                        name={info.icon as any}
                        size={24}
                        color={strategy === key ? theme.colors.primary : theme.colors.text.secondary}
                      />
                      <Text style={[
                        styles.strategyOptionName,
                        strategy === key && styles.strategyOptionNameActive,
                      ]}>
                        {info.name}
                      </Text>
                      <Text style={styles.strategyOptionDesc} numberOfLines={2}>
                        {info.description}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>

            {/* Schedule */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.schedule', 'Schedule')}
              </Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('meals.autopilot.generateOn', 'Generate on')}
                </Text>
                <View style={styles.daysGrid}>
                  {DAYS_OF_WEEK.map((day) => (
                    <TouchableOpacity
                      key={day.value}
                      style={[
                        styles.dayOption,
                        generateOnDay === day.value && styles.dayOptionActive,
                      ]}
                      onPress={() => setGenerateOnDay(day.value)}
                    >
                      <Text style={[
                        styles.dayOptionText,
                        generateOnDay === day.value && styles.dayOptionTextActive,
                      ]}>
                        {day.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('meals.autopilot.planAhead', 'Plan ahead (days)')}
                </Text>
                <TextInput
                  style={[styles.input, styles.smallInput]}
                  value={planAheadDays}
                  onChangeText={setPlanAheadDays}
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </View>

            {/* Meal Types */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.mealTypes', 'Meal Types to Plan')}
              </Text>

              {[
                { key: 'breakfast', value: planBreakfast, setter: setPlanBreakfast },
                { key: 'lunch', value: planLunch, setter: setPlanLunch },
                { key: 'dinner', value: planDinner, setter: setPlanDinner },
                { key: 'snacks', value: planSnacks, setter: setPlanSnacks },
              ].map(({ key, value, setter }) => (
                <View key={key} style={styles.switchRow}>
                  <Text style={styles.switchLabel}>
                    {t(`meals.types.${key}`, key.charAt(0).toUpperCase() + key.slice(1))}
                  </Text>
                  <Switch
                    value={value}
                    onValueChange={setter}
                    trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
                    thumbColor={value ? theme.colors.primary : theme.colors.text.secondary}
                  />
                </View>
              ))}
            </View>

            {/* Recipe Preferences */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.recipePrefs', 'Recipe Preferences')}
              </Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('meals.autopilot.favoriteBias', 'Favorite recipe preference')}
                </Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{favoriteRecipeBias}%</Text>
                  <TextInput
                    style={[styles.input, styles.smallInput]}
                    value={favoriteRecipeBias}
                    onChangeText={setFavoriteRecipeBias}
                    keyboardType="number-pad"
                    maxLength={3}
                  />
                </View>
                <Text style={styles.fieldHint}>
                  {t('meals.autopilot.favoriteBiasHint', 'Higher = more favorites in plans')}
                </Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('meals.autopilot.newRecipes', 'New recipe frequency')}
                </Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{newRecipeFrequency}%</Text>
                  <TextInput
                    style={[styles.input, styles.smallInput]}
                    value={newRecipeFrequency}
                    onChangeText={setNewRecipeFrequency}
                    keyboardType="number-pad"
                    maxLength={3}
                  />
                </View>
                <Text style={styles.fieldHint}>
                  {t('meals.autopilot.newRecipesHint', 'How often to try new recipes')}
                </Text>
              </View>

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>
                    {t('meals.autopilot.planLeftovers', 'Plan for leftovers')}
                  </Text>
                  <Text style={styles.switchHint}>
                    {t('meals.autopilot.planLeftoversHint', 'Use larger batches strategically')}
                  </Text>
                </View>
                <Switch
                  value={planLeftovers}
                  onValueChange={setPlanLeftovers}
                  trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
                  thumbColor={planLeftovers ? theme.colors.primary : theme.colors.text.secondary}
                />
              </View>
            </View>

            {/* Budget */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.budget', 'Budget')}
              </Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>
                  {t('meals.autopilot.weeklyBudget', 'Weekly grocery budget')}
                </Text>
                <View style={styles.budgetInput}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <TextInput
                    style={[styles.input, styles.budgetInputField]}
                    value={weeklyBudget}
                    onChangeText={setWeeklyBudget}
                    placeholder="Optional"
                    placeholderTextColor={theme.colors.text.secondary}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>

            {/* Notifications */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('meals.autopilot.notifications', 'Notifications')}
              </Text>

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>
                    {t('meals.autopilot.notifyGeneration', 'Notify when plan is ready')}
                  </Text>
                  <Text style={styles.switchHint}>
                    {t('meals.autopilot.notifyGenerationHint', 'Get notified when a new plan is generated')}
                  </Text>
                </View>
                <Switch
                  value={notifyOnGeneration}
                  onValueChange={setNotifyOnGeneration}
                  trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
                  thumbColor={notifyOnGeneration ? theme.colors.primary : theme.colors.text.secondary}
                />
              </View>

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>
                    {t('meals.autopilot.requireApproval', 'Require approval')}
                  </Text>
                  <Text style={styles.switchHint}>
                    {t('meals.autopilot.requireApprovalHint', 'Review plans before they become active')}
                  </Text>
                </View>
                <Switch
                  value={requireApproval}
                  onValueChange={setRequireApproval}
                  trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}50` }}
                  thumbColor={requireApproval ? theme.colors.primary : theme.colors.text.secondary}
                />
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {t('meals.autopilot.saveSettings', 'Save Settings')}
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
  strategyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  strategyOption: {
    width: '48%',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  strategyOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: `${theme.colors.primary}10`,
  },
  strategyOptionName: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
    marginTop: theme.spacing.xs,
  },
  strategyOptionNameActive: {
    color: theme.colors.primary,
  },
  strategyOptionDesc: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 4,
  },
  field: {
    marginBottom: theme.spacing.md,
  },
  fieldLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  fieldHint: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 4,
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
    width: 60,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayOption: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dayOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dayOptionText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  dayOptionTextActive: {
    color: theme.colors.text.inverse,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  switchLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  switchHint: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
    maxWidth: '80%',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  sliderValue: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.primary,
    width: 50,
  },
  budgetInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  currencySymbol: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  budgetInputField: {
    flex: 1,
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
