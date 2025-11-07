import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { ArrowLeft, Plus, X, Calendar, Award } from 'lucide-react-native';
import { createGoal } from '../features/gamification/services/goalService';
import { useI18n } from '@/i18n/hooks';
import type {
  CreateGoalInput,
  GoalCategory,
  GoalPriority,
  ProgressTrackingType,
} from '@/types/goal';

const colors = {
  background: '#1a1a2e',
  card: '#16213e',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  text: '#ffffff',
  textSecondary: '#9ca3af',
  danger: '#ef4444',
};

const categories: GoalCategory[] = [
  'finances',
  'health',
  'education',
  'household',
  'personal',
  'family',
  'other',
];
const priorities: GoalPriority[] = ['low', 'medium', 'high', 'critical'];
const icons = [
  '🎯',
  '✈️',
  '📚',
  '💪',
  '🏠',
  '🎨',
  '💰',
  '🌱',
  '🍳',
  '🎵',
  '🏆',
  '❤️',
  '🚀',
  '⚡',
  '🔥',
];
const trackingTypes: ProgressTrackingType[] = ['manual', 'automatic', 'hybrid'];

const familyMembers = [
  { id: 'user_1', name: 'You' },
  { id: 'member_1', name: 'Parent 1' },
  { id: 'member_2', name: 'Parent 2' },
  { id: 'member_3', name: 'Teen' },
  { id: 'member_4', name: 'Child' },
];

export default function CreateGoalScreen(): React.ReactElement {
  const navigation = useNavigation();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('🎯');
  const [selectedCategory, setSelectedCategory] =
    useState<GoalCategory>('personal');
  const [selectedPriority, setSelectedPriority] =
    useState<GoalPriority>('medium');
  const [selectedScope, setSelectedScope] = useState<'personal' | 'family'>(
    'family'
  );
  const [trackingType, setTrackingType] =
    useState<ProgressTrackingType>('manual');
  const [selectedMembers, setSelectedMembers] = useState<string[]>(['user_1']);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showMemberPicker, setShowMemberPicker] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetValue: '',
    unit: '',
    dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0],
  });

  const handleCreateGoal = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:createGoal.errorFillRequired'));
      return;
    }

    if (!formData.dueDate) {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:createGoal.errorSelectDueDate'));
      return;
    }

    try {
      setIsLoading(true);

      const input: CreateGoalInput = {
        title: formData.title,
        description: formData.description,
        category: selectedCategory,
        scope: selectedScope,
        priority: selectedPriority,
        targetDate: formData.dueDate,
        dueDate: formData.dueDate,
        targetValue: formData.targetValue
          ? parseFloat(formData.targetValue)
          : undefined,
        unit: formData.unit || undefined,
        responsibles: selectedMembers,
        trackingType,
      };

      const result = await createGoal(input);
      if (result.success && result.data) {
        Alert.alert(t('budget:createGoal.successTitle'), t('budget:createGoal.successMessage'), [
          {
            text: t('budget:createGoal.ok'),
            onPress: () => {
              navigation.navigate('GoalDetail', { goalId: result.data!.id });
            },
          },
        ]);
      } else {
        Alert.alert(t('budget:createGoal.errorTitle'), result.error || t('budget:createGoal.errorCreateFailed'));
      }
    } catch (error) {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:createGoal.errorCreateFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMember = (memberId: string) => {
    setSelectedMembers(prev =>
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('budget:createGoal.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Icon Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('budget:createGoal.chooseIcon')}</Text>
          <TouchableOpacity
            style={styles.iconSelector}
            onPress={() => setShowIconPicker(true)}
          >
            <Text style={styles.selectedIcon}>{selectedIcon}</Text>
            <Text style={styles.selectorText}>{t('budget:createGoal.tapToChange')}</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.goalTitle')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('budget:createGoal.titlePlaceholder')}
            placeholderTextColor={colors.textSecondary}
            value={formData.title}
            onChangeText={text => setFormData({ ...formData, title: text })}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.description')}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder={t('budget:createGoal.descriptionPlaceholder')}
            placeholderTextColor={colors.textSecondary}
            value={formData.description}
            onChangeText={text =>
              setFormData({ ...formData, description: text })
            }
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.category')}</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text style={styles.selectButtonText}>
              {t(`budget:createGoal.${selectedCategory}`)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.priority')}</Text>
          <View style={styles.buttonGroup}>
            {priorities.map(priority => (
              <TouchableOpacity
                key={priority}
                style={[
                  styles.priorityButton,
                  selectedPriority === priority && styles.priorityButtonActive,
                ]}
                onPress={() => setSelectedPriority(priority)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    selectedPriority === priority &&
                      styles.priorityButtonTextActive,
                  ]}
                >
                  {t(`budget:createGoal.${priority}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Scope */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.goalType')}</Text>
          <View style={styles.scopeButtons}>
            {(['personal', 'family'] as const).map(scope => (
              <TouchableOpacity
                key={scope}
                style={[
                  styles.scopeButton,
                  selectedScope === scope && styles.scopeButtonActive,
                ]}
                onPress={() => setSelectedScope(scope)}
              >
                <Text
                  style={[
                    styles.scopeButtonText,
                    selectedScope === scope && styles.scopeButtonTextActive,
                  ]}
                >
                  {t(`budget:createGoal.${scope}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Target & Unit */}
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={[styles.col, { marginRight: 8 }]}>
              <Text style={styles.label}>{t('budget:createGoal.targetValue')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('budget:createGoal.targetPlaceholder')}
                placeholderTextColor={colors.textSecondary}
                value={formData.targetValue}
                onChangeText={text =>
                  setFormData({ ...formData, targetValue: text })
                }
                keyboardType="decimal-pad"
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t('budget:createGoal.unit')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('budget:createGoal.unitPlaceholder')}
                placeholderTextColor={colors.textSecondary}
                value={formData.unit}
                onChangeText={text => setFormData({ ...formData, unit: text })}
              />
            </View>
          </View>
        </View>

        {/* Due Date */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.dueDate')}</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => {
              // In a real app, use DatePickerIOS or react-native-date-picker
              Alert.prompt(t('budget:createGoal.enterDueDatePrompt'), formData.dueDate, [
                { text: t('budget:createGoal.cancel'), onPress: () => {} },
                {
                  text: t('budget:createGoal.ok'),
                  onPress: (date?: string) => setFormData({ ...formData, dueDate: date || '' }),
                },
              ]);
            }}
          >
            <Calendar size={18} color={colors.primary} />
            <Text style={styles.dateButtonText}>{formData.dueDate}</Text>
          </TouchableOpacity>
        </View>

        {/* Tracking Type */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('budget:createGoal.trackingType')}</Text>
          {trackingTypes.map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.trackingOption,
                trackingType === type && styles.trackingOptionActive,
              ]}
              onPress={() => setTrackingType(type)}
            >
              <View
                style={[
                  styles.radio,
                  trackingType === type && styles.radioActive,
                ]}
              />
              <View style={styles.trackingContent}>
                <Text style={styles.trackingTitle}>
                  {t(`budget:createGoal.${type}`)}
                </Text>
                <Text style={styles.trackingDescription}>
                  {t(`budget:createGoal.${type}Description`)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Responsible Members */}
        <View style={styles.section}>
          <View style={styles.memberHeader}>
            <Text style={styles.label}>{t('budget:createGoal.responsibleMembers')}</Text>
            <TouchableOpacity onPress={() => setShowMemberPicker(true)}>
              <Plus size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.membersList}>
            {selectedMembers.map(memberId => {
              const member = familyMembers.find(m => m.id === memberId);
              return (
                <View key={memberId} style={styles.memberTag}>
                  <Text style={styles.memberTagText}>{member?.name}</Text>
                  <TouchableOpacity onPress={() => toggleMember(memberId)}>
                    <X size={14} color={colors.text} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={[
            styles.createButton,
            isLoading && styles.createButtonDisabled,
          ]}
          onPress={handleCreateGoal}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Award size={20} color="white" />
              <Text style={styles.createButtonText}>{t('budget:createGoal.createButton')}</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Icon Picker Modal */}
      <Modal
        visible={showIconPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowIconPicker(false)}
      >
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('budget:createGoal.selectIcon')}</Text>
            <TouchableOpacity onPress={() => setShowIconPicker(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <View style={styles.iconGrid}>
              {icons.map(icon => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconOption,
                    selectedIcon === icon && styles.iconOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedIcon(icon);
                    setShowIconPicker(false);
                  }}
                >
                  <Text style={styles.iconOptionText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('budget:createGoal.selectCategory')}</Text>
            <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={categories}
            renderItem={({ item: category }) => (
              <TouchableOpacity
                style={styles.modalOption}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={styles.modalOptionText}>
                  {t(`budget:createGoal.${category}`)}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item}
          />
        </SafeAreaView>
      </Modal>

      {/* Member Picker Modal */}
      <Modal
        visible={showMemberPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMemberPicker(false)}
      >
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('budget:createGoal.selectMembers')}</Text>
            <TouchableOpacity onPress={() => setShowMemberPicker(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={familyMembers}
            renderItem={({ item: member }) => (
              <TouchableOpacity
                style={styles.memberOption}
                onPress={() => toggleMember(member.id)}
              >
                <View
                  style={[
                    styles.checkbox,
                    selectedMembers.includes(member.id) &&
                      styles.checkboxActive,
                  ]}
                >
                  {selectedMembers.includes(member.id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
                <Text style={styles.memberOptionText}>{member.name}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item.id}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textArea: {
    textAlignVertical: 'top',
  },
  iconSelector: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  selectorText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  selectButton: {
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  priorityButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  priorityButtonText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  priorityButtonTextActive: {
    color: colors.text,
  },
  scopeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  scopeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  scopeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  scopeButtonText: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  scopeButtonTextActive: {
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
  },
  col: {
    flex: 1,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  dateButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  trackingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  trackingOptionActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    marginRight: 12,
  },
  radioActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  trackingContent: {
    flex: 1,
  },
  trackingTitle: {
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  trackingDescription: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  membersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  memberTagText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '500',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    marginBottom: 16,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 16,
  },
  modal: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  iconOption: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconOptionActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
  },
  iconOptionText: {
    fontSize: 32,
  },
  modalOption: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalOptionText: {
    color: colors.text,
    fontSize: 16,
  },
  memberOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  memberOptionText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
});
