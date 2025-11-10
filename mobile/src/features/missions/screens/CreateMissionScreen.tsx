import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput as RNTextInput,
  Alert,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  TextArea,
  Button,
  Pressable,
  useToast,
  Badge,
  Divider,
  Icon,
} from 'native-base';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { useNavigation } from '@/utils/navigation';
import { useAppDispatch, useAppSelector } from '@/store';
import { selectFamilyMembers } from '@/features/family/store/familySlice';
import { createMission } from '@/features/missions/store/missionSlice';
import type { Mission } from '@/features/missions/types';

/**
 * Quest icon options with emojis for visual representation
 */
const QUEST_ICONS = [
  { emoji: '🧹', label: 'Cleaning' },
  { emoji: '📚', label: 'Reading' },
  { emoji: '🏃‍♂️', label: 'Exercise' },
  { emoji: '🍳', label: 'Cooking' },
  { emoji: '🎨', label: 'Creative' },
  { emoji: '🌱', label: 'Garden' },
  { emoji: '🐕', label: 'Pet Care' },
  { emoji: '💻', label: 'Study' },
  { emoji: '🛏️', label: 'Bedroom' },
  { emoji: '🚿', label: 'Hygiene' },
  { emoji: '🎵', label: 'Music' },
  { emoji: '⚽', label: 'Sports' },
] as const;

/**
 * Quest categories with icon mappings
 */
const CATEGORIES = [
  { key: 'home', label: 'Home', icon: 'home', gradientColors: ['#3B82F6', '#10B981'] },
  { key: 'health', label: 'Health', icon: 'favorite', gradientColors: ['#EC4899', '#8B5CF6'] },
  { key: 'learning', label: 'Learning', icon: 'school', gradientColors: ['#8B5CF6', '#3B82F6'] },
  { key: 'family', label: 'Family', icon: 'people', gradientColors: ['#F59E0B', '#EAB308'] },
] as const;

type CategoryKey = typeof CATEGORIES[number]['key'];

/**
 * Repeat frequency options
 */
const REPEAT_OPTIONS = [
  { key: 'none', label: 'One-time quest' },
  { key: 'daily', label: 'Repeat daily' },
  { key: 'weekly', label: 'Repeat weekly' },
  { key: 'monthly', label: 'Repeat monthly' },
] as const;

type RepeatType = typeof REPEAT_OPTIONS[number]['key'];

/**
 * Difficulty levels with color coding
 */
const DIFFICULTY_OPTIONS = [
  { key: 'easy', label: 'Easy', color: '#10B981' },
  { key: 'medium', label: 'Medium', color: '#F59E0B' },
  { key: 'hard', label: 'Hard', color: '#EF4444' },
] as const;

type DifficultyLevel = typeof DIFFICULTY_OPTIONS[number]['key'];

/**
 * Quest form data interface
 */
interface QuestFormData {
  title: string;
  description: string;
  icon: string;
  category: CategoryKey;
  assignees: string[];
  repeatType: RepeatType;
  ticketReward: number;
  xpReward: number;
  checklist: string[];
  difficulty: DifficultyLevel;
}

/**
 * CreateMissionScreen - Comprehensive quest/mission creation screen
 *
 * Features:
 * - Quest title and description input
 * - Icon selection from emoji grid
 * - Category selection with visual gradients
 * - Difficulty selection (easy/medium/hard)
 * - Family member assignment with multi-select
 * - Repeat schedule configuration
 * - Rewards configuration (XP and tickets)
 * - Optional checklist/subtasks
 * - Full accessibility support
 * - Comprehensive i18n
 * - Input validation
 * - Offline-first with Redux integration
 *
 * @returns React component
 */
export default function CreateMissionScreen(): React.JSX.Element {
  const { colors, displayMode } = useTheme();
  const { t } = useI18n();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const familyMembers = useAppSelector(selectFamilyMembers);

  // Form state
  const [formData, setFormData] = useState<QuestFormData>({
    title: '',
    description: '',
    icon: '🧹',
    category: 'home',
    assignees: [],
    repeatType: 'none',
    ticketReward: 10,
    xpReward: 50,
    checklist: [],
    difficulty: 'easy',
  });

  // Checklist input state
  const [newChecklistItem, setNewChecklistItem] = useState('');

  // Loading state
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Toggles assignee selection for a family member
   */
  const toggleAssignee = useCallback((memberId: string) => {
    setFormData((prev) => ({
      ...prev,
      assignees: prev.assignees.includes(memberId)
        ? prev.assignees.filter((id) => id !== memberId)
        : [...prev.assignees, memberId],
    }));
  }, []);

  /**
   * Adds a new checklist item
   */
  const addChecklistItem = useCallback(() => {
    const trimmedItem = newChecklistItem.trim();
    if (trimmedItem) {
      setFormData((prev) => ({
        ...prev,
        checklist: [...prev.checklist, trimmedItem],
      }));
      setNewChecklistItem('');
    }
  }, [newChecklistItem]);

  /**
   * Removes a checklist item by index
   */
  const removeChecklistItem = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index),
    }));
  }, []);

  /**
   * Validates form and creates quest
   */
  const handlePublishQuest = useCallback(async () => {
    // Validation
    if (!formData.title.trim()) {
      Alert.alert(
        t('missions:create.validation.missingTitle', 'Missing Title'),
        t('missions:create.validation.missingTitleDescription', 'Please enter a quest title')
      );
      return;
    }

    if (!formData.description.trim()) {
      Alert.alert(
        t('missions:create.validation.missingDescription', 'Missing Description'),
        t('missions:create.validation.missingDescriptionText', 'Please enter a quest description')
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Create mission object
      const newMission: Omit<Mission, 'id' | 'createdAt'> = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        difficulty: formData.difficulty,
        category: formData.category,
        reward: {
          xp: formData.xpReward,
          tickets: formData.ticketReward,
        },
        status: 'available',
        assignedTo: formData.assignees,
        createdBy: 'current-user', // TODO: Replace with actual user ID
        dueDate: undefined, // Optional field
        progress: {
          currentStep: 0,
          totalSteps: formData.checklist.length || 1,
          completedSteps: [],
          completedBy: {},
        },
        isCollaborative: formData.assignees.length > 1,
        familyId: 'current-family', // TODO: Replace with actual family ID
      };

      // Dispatch create mission action
      await dispatch(createMission({ mission: newMission })).unwrap();

      // Show success toast
      toast.show({
        title: t('missions:create.success.title', 'Quest Created!'),
        description: t('missions:create.success.description', '{{title}} has been added to the Quest Board', {
          title: formData.title,
        }),
        status: 'success',
        duration: 3000,
      });

      // Navigate back
      navigation.goBack();
    } catch (error) {
      console.error('Failed to create quest:', error);
      toast.show({
        title: t('missions:create.error.title', 'Error'),
        description: t('missions:create.error.description', 'Failed to create quest. Please try again.'),
        status: 'error',
        duration: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, dispatch, toast, t, navigation]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        accessible={true}
        accessibilityRole="scrollbar"
        accessibilityLabel={t('missions:create.title', 'Create Quest')}
      >
        {/* Header with gradient background */}
        <LinearGradient
          colors={displayMode === 'play' ? ['#8B5CF6', '#EC4899'] : ['#6366F1', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 24,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}
        >
          <HStack alignItems="center" justifyContent="space-between" mb={2}>
            <HStack alignItems="center" space={2} flex={1}>
              <Icon as={Ionicons} name="sparkles" size="lg" color="white" />
              <Text fontSize="2xl" fontWeight="bold" color="white" numberOfLines={1}>
                {t('missions:create.title', 'Create New Quest')}
              </Text>
            </HStack>
            <Pressable
              onPress={() => navigation.goBack()}
              p={2}
              borderRadius="full"
              _pressed={{ bg: 'rgba(255,255,255,0.2)' }}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('common:buttons.close', 'Close')}
              accessibilityHint={t('common:accessibility.closesScreen', 'Closes the current screen')}
            >
              <Icon as={Ionicons} name="close" size="md" color="white" />
            </Pressable>
          </HStack>
          <Text fontSize="sm" color="rgba(255,255,255,0.9)">
            {t('missions:create.subtitle', 'Design an exciting adventure for your family!')}
          </Text>
        </LinearGradient>

        <VStack space={6} px={5} pt={6}>
          {/* Quest Details Section */}
          <Box
            bg={colors.surface}
            borderRadius="2xl"
            p={5}
            shadow={2}
            accessible={true}
            accessibilityRole="form"
            accessibilityLabel={t('missions:create.questDetails', 'Quest Details')}
          >
            <HStack alignItems="center" space={2} mb={4}>
              <Icon as={Ionicons} name="document-text" size="sm" color={colors.primary} />
              <Text fontSize="lg" fontWeight="600" color={colors.text}>
                {t('missions:create.questDetails', 'Quest Details')}
              </Text>
            </HStack>

            {/* Title Input */}
            <VStack space={2} mb={4}>
              <Text fontSize="sm" fontWeight="500" color={colors.text}>
                {t('missions:create.form.title', 'Quest Title')}
              </Text>
              <Input
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
                placeholder={t('missions:create.form.titlePlaceholder', 'Clean the kitchen thoroughly')}
                placeholderTextColor={colors.mutedForeground}
                bg={colors.background}
                borderColor={colors.border}
                borderRadius="xl"
                px={4}
                py={3}
                fontSize="md"
                color={colors.text}
                _focus={{ borderColor: colors.primary, bg: colors.background }}
                accessible={true}
                accessibilityLabel={t('missions:create.form.title', 'Quest Title')}
                accessibilityHint={t('missions:create.form.titleHint', 'Enter a descriptive title for the quest')}
              />
            </VStack>

            {/* Description Input */}
            <VStack space={2} mb={4}>
              <Text fontSize="sm" fontWeight="500" color={colors.text}>
                {t('missions:create.form.description', 'Description')}
              </Text>
              <TextArea
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder={t(
                  'missions:create.form.descriptionPlaceholder',
                  'Wipe counters, clean dishes, sweep floor...'
                )}
                placeholderTextColor={colors.mutedForeground}
                bg={colors.background}
                borderColor={colors.border}
                borderRadius="xl"
                px={4}
                py={3}
                fontSize="md"
                color={colors.text}
                h={24}
                autoCompleteType={undefined}
                _focus={{ borderColor: colors.primary, bg: colors.background }}
                accessible={true}
                accessibilityLabel={t('missions:create.form.description', 'Description')}
                accessibilityHint={t('missions:create.form.descriptionHint', 'Describe what needs to be done')}
              />
            </VStack>

            {/* Icon Selection */}
            <VStack space={2}>
              <Text fontSize="sm" fontWeight="500" color={colors.text}>
                {t('missions:create.questIcon', 'Quest Icon')}
              </Text>
              <HStack flexWrap="wrap" space={3}>
                {QUEST_ICONS.map((iconOption) => (
                  <Pressable
                    key={iconOption.emoji}
                    onPress={() => setFormData({ ...formData, icon: iconOption.emoji })}
                    w={12}
                    h={12}
                    borderRadius="xl"
                    borderWidth={2}
                    borderColor={formData.icon === iconOption.emoji ? colors.primary : colors.border}
                    bg={formData.icon === iconOption.emoji ? `${colors.primary}10` : colors.background}
                    justifyContent="center"
                    alignItems="center"
                    mb={3}
                    _pressed={{ opacity: 0.6 }}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('missions:create.selectIcon', 'Select icon')}: ${iconOption.label}`}
                    accessibilityState={{ selected: formData.icon === iconOption.emoji }}
                  >
                    <Text fontSize="2xl">{iconOption.emoji}</Text>
                  </Pressable>
                ))}
              </HStack>
            </VStack>
          </Box>

          {/* Category Selection */}
          <Box
            bg={colors.surface}
            borderRadius="2xl"
            p={5}
            shadow={2}
            accessible={true}
            accessibilityRole="radiogroup"
            accessibilityLabel={t('missions:create.form.category', 'Category')}
          >
            <HStack alignItems="center" space={2} mb={4}>
              <Icon as={Ionicons} name="grid" size="sm" color={colors.primary} />
              <Text fontSize="lg" fontWeight="600" color={colors.text}>
                {t('missions:create.form.category', 'Category')}
              </Text>
            </HStack>

            <HStack flexWrap="wrap" space={3}>
              {CATEGORIES.map((category) => {
                const isSelected = formData.category === category.key;
                return (
                  <Pressable
                    key={category.key}
                    onPress={() => setFormData({ ...formData, category: category.key })}
                    flex={1}
                    minW="45%"
                    mb={3}
                    accessible={true}
                    accessibilityRole="radio"
                    accessibilityLabel={t(`missions:tasks.categories.${category.key}`, category.label)}
                    accessibilityState={{ checked: isSelected }}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={category.gradientColors}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          padding: 16,
                          borderRadius: 16,
                        }}
                      >
                        <HStack alignItems="center" space={2}>
                          <Icon as={MaterialIcons} name={category.icon} size="md" color="white" />
                          <Text fontSize="md" fontWeight="600" color="white">
                            {t(`missions:tasks.categories.${category.key}`, category.label)}
                          </Text>
                        </HStack>
                      </LinearGradient>
                    ) : (
                      <Box
                        p={4}
                        borderRadius="xl"
                        borderWidth={2}
                        borderColor={colors.border}
                        bg={colors.background}
                      >
                        <HStack alignItems="center" space={2}>
                          <Icon as={MaterialIcons} name={category.icon} size="md" color={colors.mutedForeground} />
                          <Text fontSize="md" fontWeight="500" color={colors.text}>
                            {t(`missions:tasks.categories.${category.key}`, category.label)}
                          </Text>
                        </HStack>
                      </Box>
                    )}
                  </Pressable>
                );
              })}
            </HStack>
          </Box>

          {/* Difficulty Selection */}
          <Box
            bg={colors.surface}
            borderRadius="2xl"
            p={5}
            shadow={2}
            accessible={true}
            accessibilityRole="radiogroup"
            accessibilityLabel={t('missions:create.form.difficultyLabel', 'Difficulty Level')}
          >
            <HStack alignItems="center" space={2} mb={4}>
              <Icon as={Ionicons} name="flame" size="sm" color="#F59E0B" />
              <Text fontSize="lg" fontWeight="600" color={colors.text}>
                {t('missions:create.form.difficultyLabel', 'Difficulty')}
              </Text>
            </HStack>

            <HStack space={3}>
              {DIFFICULTY_OPTIONS.map((difficulty) => {
                const isSelected = formData.difficulty === difficulty.key;
                return (
                  <Pressable
                    key={difficulty.key}
                    onPress={() => setFormData({ ...formData, difficulty: difficulty.key })}
                    flex={1}
                    p={3}
                    borderRadius="xl"
                    borderWidth={2}
                    borderColor={isSelected ? difficulty.color : colors.border}
                    bg={isSelected ? `${difficulty.color}15` : colors.background}
                    accessible={true}
                    accessibilityRole="radio"
                    accessibilityLabel={t(`missions:create.difficulty.${difficulty.key}`, difficulty.label)}
                    accessibilityState={{ checked: isSelected }}
                  >
                    <Text
                      fontSize="md"
                      fontWeight={isSelected ? '600' : '500'}
                      color={isSelected ? difficulty.color : colors.text}
                      textAlign="center"
                    >
                      {t(`missions:create.difficulty.${difficulty.key}`, difficulty.label)}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          </Box>

          {/* Family Members Assignment */}
          <Box
            bg={colors.surface}
            borderRadius="2xl"
            p={5}
            shadow={2}
            accessible={true}
            accessibilityRole="group"
            accessibilityLabel={t('missions:create.form.assignTo', 'Assign To')}
          >
            <HStack alignItems="center" space={2} mb={4}>
              <Icon as={Ionicons} name="people" size="sm" color={colors.primary} />
              <Text fontSize="lg" fontWeight="600" color={colors.text}>
                {t('missions:create.form.assignTo', 'Assign to Family Members')}
              </Text>
            </HStack>

            {familyMembers.length > 0 ? (
              <HStack flexWrap="wrap" space={3}>
                {familyMembers.map((member) => {
                  const isSelected = formData.assignees.includes(member.id);
                  return (
                    <Pressable
                      key={member.id}
                      onPress={() => toggleAssignee(member.id)}
                      flex={1}
                      minW="45%"
                      p={4}
                      borderRadius="xl"
                      borderWidth={2}
                      borderColor={isSelected ? colors.primary : colors.border}
                      bg={isSelected ? `${colors.primary}10` : colors.background}
                      mb={3}
                      accessible={true}
                      accessibilityRole="checkbox"
                      accessibilityLabel={member.name}
                      accessibilityState={{ checked: isSelected }}
                    >
                      <HStack alignItems="center" space={3}>
                        <Box
                          w={10}
                          h={10}
                          borderRadius="full"
                          bg={isSelected ? colors.primary : colors.muted}
                          justifyContent="center"
                          alignItems="center"
                        >
                          <Text fontSize="xl">{member.avatar || '👤'}</Text>
                        </Box>
                        <VStack flex={1}>
                          <Text fontSize="md" fontWeight="600" color={colors.text} numberOfLines={1}>
                            {member.name}
                          </Text>
                          {member.role && (
                            <Text fontSize="xs" color={colors.mutedForeground}>
                              {member.role}
                            </Text>
                          )}
                        </VStack>
                        {isSelected && (
                          <Icon as={Ionicons} name="checkmark-circle" size="sm" color={colors.primary} />
                        )}
                      </HStack>
                    </Pressable>
                  );
                })}
              </HStack>
            ) : (
              <Text fontSize="sm" color={colors.mutedForeground} textAlign="center" py={4}>
                {t('missions:create.noMembers', 'No family members available')}
              </Text>
            )}
          </Box>

          {/* Repeat and Rewards */}
          <HStack space={3}>
            {/* Repeat Settings */}
            <Box flex={1} bg={colors.surface} borderRadius="2xl" p={5} shadow={2}>
              <HStack alignItems="center" space={2} mb={4}>
                <Icon as={Ionicons} name="repeat" size="sm" color="#10B981" />
                <Text fontSize="md" fontWeight="600" color={colors.text}>
                  {t('missions:create.form.recurring', 'Repeat')}
                </Text>
              </HStack>

              <VStack space={2}>
                {REPEAT_OPTIONS.map((option) => {
                  const isSelected = formData.repeatType === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setFormData({ ...formData, repeatType: option.key })}
                      p={3}
                      borderRadius="lg"
                      borderWidth={1}
                      borderColor={isSelected ? '#10B981' : colors.border}
                      bg={isSelected ? '#10B98115' : colors.background}
                      accessible={true}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label}
                      accessibilityState={{ checked: isSelected }}
                    >
                      <Text
                        fontSize="sm"
                        fontWeight={isSelected ? '600' : '500'}
                        color={isSelected ? '#10B981' : colors.text}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </VStack>
            </Box>

            {/* Rewards */}
            <Box flex={1} bg={colors.surface} borderRadius="2xl" p={5} shadow={2}>
              <HStack alignItems="center" space={2} mb={4}>
                <Icon as={Ionicons} name="trophy" size="sm" color="#EAB308" />
                <Text fontSize="md" fontWeight="600" color={colors.text}>
                  {t('missions:components.createForm.rewards', 'Rewards')}
                </Text>
              </HStack>

              <VStack space={3}>
                {/* Tickets */}
                <VStack space={1}>
                  <Text fontSize="xs" fontWeight="500" color={colors.text}>
                    {t('missions:rewards.tickets', 'Tickets')}
                  </Text>
                  <Input
                    value={String(formData.ticketReward)}
                    onChangeText={(text) => {
                      const parsed = parseInt(text, 10);
                      setFormData({ ...formData, ticketReward: isNaN(parsed) ? 0 : parsed });
                    }}
                    keyboardType="numeric"
                    bg={colors.background}
                    borderColor={colors.border}
                    borderRadius="lg"
                    px={3}
                    py={2}
                    fontSize="sm"
                    color={colors.text}
                    _focus={{ borderColor: '#EAB308', bg: colors.background }}
                    accessible={true}
                    accessibilityLabel={t('missions:rewards.tickets', 'Tickets')}
                    accessibilityHint={t('missions:create.ticketsHint', 'Enter ticket reward amount')}
                  />
                </VStack>

                {/* XP */}
                <VStack space={1}>
                  <Text fontSize="xs" fontWeight="500" color={colors.text}>
                    {t('missions:rewards.xp', 'XP')}
                  </Text>
                  <Input
                    value={String(formData.xpReward)}
                    onChangeText={(text) => {
                      const parsed = parseInt(text, 10);
                      setFormData({ ...formData, xpReward: isNaN(parsed) ? 0 : parsed });
                    }}
                    keyboardType="numeric"
                    bg={colors.background}
                    borderColor={colors.border}
                    borderRadius="lg"
                    px={3}
                    py={2}
                    fontSize="sm"
                    color={colors.text}
                    _focus={{ borderColor: '#EAB308', bg: colors.background }}
                    accessible={true}
                    accessibilityLabel={t('missions:rewards.xp', 'XP')}
                    accessibilityHint={t('missions:create.xpHint', 'Enter XP reward amount')}
                  />
                </VStack>
              </VStack>
            </Box>
          </HStack>

          {/* Quest Steps / Checklist */}
          <Box
            bg={colors.surface}
            borderRadius="2xl"
            p={5}
            shadow={2}
            accessible={true}
            accessibilityRole="group"
            accessibilityLabel={t('missions:create.questSteps', 'Quest Steps')}
          >
            <HStack alignItems="center" space={2} mb={4}>
              <Icon as={Ionicons} name="checkbox" size="sm" color={colors.primary} />
              <Text fontSize="lg" fontWeight="600" color={colors.text}>
                {t('missions:create.questSteps', 'Quest Steps (Optional)')}
              </Text>
            </HStack>

            {/* Add new step */}
            <HStack space={2} mb={4}>
              <Input
                flex={1}
                value={newChecklistItem}
                onChangeText={setNewChecklistItem}
                placeholder={t('missions:create.addStepPlaceholder', 'Add a quest step...')}
                placeholderTextColor={colors.mutedForeground}
                bg={colors.background}
                borderColor={colors.border}
                borderRadius="xl"
                px={4}
                py={3}
                fontSize="md"
                color={colors.text}
                onSubmitEditing={addChecklistItem}
                returnKeyType="done"
                _focus={{ borderColor: colors.primary, bg: colors.background }}
                accessible={true}
                accessibilityLabel={t('missions:create.addStepPlaceholder', 'Add a quest step')}
                accessibilityHint={t('missions:create.addStepHint', 'Enter a step and press add')}
              />
              <Button
                onPress={addChecklistItem}
                bg={colors.primary}
                borderRadius="xl"
                px={4}
                _pressed={{ opacity: 0.8 }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={t('common:buttons.add', 'Add')}
              >
                <Icon as={Ionicons} name="add" size="md" color="white" />
              </Button>
            </HStack>

            {/* Checklist items */}
            {formData.checklist.length > 0 && (
              <VStack space={2}>
                {formData.checklist.map((item, index) => (
                  <Box
                    key={index}
                    p={3}
                    borderRadius="lg"
                    bg={`${colors.primary}10`}
                    accessible={true}
                    accessibilityRole="text"
                    accessibilityLabel={`${t('missions:create.step', 'Step')} ${index + 1}: ${item}`}
                  >
                    <HStack alignItems="center" space={3}>
                      <Icon as={Ionicons} name="checkmark-circle-outline" size="sm" color={colors.primary} />
                      <Text flex={1} fontSize="sm" color={colors.text}>
                        {item}
                      </Text>
                      <Pressable
                        onPress={() => removeChecklistItem(index)}
                        p={1}
                        _pressed={{ opacity: 0.6 }}
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel={t('common:buttons.remove', 'Remove')}
                        accessibilityHint={t('missions:create.removeStepHint', 'Removes this step from the checklist')}
                      >
                        <Icon as={Ionicons} name="close-circle" size="sm" color={colors.error} />
                      </Pressable>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            )}
          </Box>
        </VStack>
      </ScrollView>

      {/* Publish Button - Fixed at bottom */}
      <Box
        position="absolute"
        bottom={0}
        left={0}
        right={0}
        p={5}
        pb={8}
        bg={colors.background}
        borderTopWidth={1}
        borderTopColor={colors.border}
        shadow={6}
      >
        <LinearGradient
          colors={displayMode === 'play' ? ['#8B5CF6', '#EC4899'] : ['#6366F1', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 16 }}
        >
          <Button
            onPress={handlePublishQuest}
            isDisabled={!formData.title.trim() || isSubmitting}
            isLoading={isSubmitting}
            bg="transparent"
            h={14}
            borderRadius="xl"
            _pressed={{ opacity: 0.8 }}
            _disabled={{ opacity: 0.5 }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('missions:create.publishQuest', 'Publish Quest Adventure!')}
            accessibilityHint={t(
              'missions:create.publishHint',
              'Creates the quest and makes it available to assigned family members'
            )}
            accessibilityState={{ disabled: !formData.title.trim() || isSubmitting }}
          >
            <HStack alignItems="center" space={2}>
              <Icon as={Ionicons} name="sparkles" size="md" color="white" />
              <Text fontSize="lg" fontWeight="700" color="white">
                {t('missions:create.publishQuest', 'Publish Quest Adventure!')}
              </Text>
            </HStack>
          </Button>
        </LinearGradient>
      </Box>
    </KeyboardAvoidingView>
  );
}
