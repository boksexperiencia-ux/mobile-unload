import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Input,
  TextArea,
  Select,
  Heading,
  FormControl,
  useToast,
  CheckIcon,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addMission } from '@/features/missions/store/missionSlice';
import type { FamilyMember } from '@/features/family/store/familySlice';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform, TouchableOpacity } from 'react-native';
import { useI18n } from '@/i18n/hooks';

export default function CreateQuestScreen() {
  const { t } = useI18n();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const familyMembers = useAppSelector((state: any) => state.family.members);
  const currentUser = familyMembers[0];

  const difficultyOptions = useMemo(() => [
    { label: t('missions:create.difficulty.easyWithXP'), value: 'easy', xp: 15, tickets: 5, color: '#10B981' },
    { label: t('missions:create.difficulty.mediumWithXP'), value: 'medium', xp: 40, tickets: 15, color: '#F59E0B' },
    { label: t('missions:create.difficulty.hardWithXP'), value: 'hard', xp: 80, tickets: 30, color: '#EF4444' },
  ], [t]);

  const categoryOptions = useMemo(() => [
    { label: `🏠 ${t('missions:create.categories.household')}`, value: 'household' },
    { label: `📚 ${t('missions:create.categories.learning')}`, value: 'learning' },
    { label: `❤️ ${t('missions:create.categories.health')}`, value: 'health' },
    { label: `👨‍👩‍👧‍👦 ${t('missions:create.categories.family')}`, value: 'family' },
    { label: `👤 ${t('missions:create.categories.personal')}`, value: 'personal' },
  ], [t]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [category, setCategory] = useState('household');
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [assignedMembers, setAssignedMembers] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedDifficulty = difficultyOptions.find(d => d.value === difficulty)!;

  const handleMemberToggle = (memberId: string) => {
    if (assignedMembers.includes(memberId)) {
      setAssignedMembers(assignedMembers.filter(id => id !== memberId));
    } else {
      setAssignedMembers([...assignedMembers, memberId]);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.show({
        title: t('missions:create.validation.missingTitle'),
        description: t('missions:create.validation.missingTitleDescription'),
        bg: 'error.500',
      });
      return;
    }

    if (!description.trim()) {
      toast.show({
        title: t('missions:create.validation.missingDescription'),
        description: t('missions:create.validation.missingDescriptionText'),
        bg: 'error.500',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const newMission = {
        id: `mission_${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        difficulty,
        category,
        reward: {
          xp: selectedDifficulty.xp,
          tickets: selectedDifficulty.tickets,
        },
        status: 'available' as const,
        assignedTo: assignedMembers.length > 0 ? assignedMembers : [currentUser?.id || 'user1'],
        createdBy: currentUser?.id || 'user1',
        createdAt: new Date().toISOString(),
        dueDate: dueDate?.toISOString(),
        progress: {
          currentStep: 0,
          totalSteps: 1,
          completedSteps: [],
          completedBy: {},
        },
        isCollaborative: assignedMembers.length > 1,
        familyId: 'family1',
      };

      dispatch(addMission(newMission));

      toast.show({
        title: t('missions:create.success.title'),
        description: t('missions:create.success.description', { title }),
        bg: 'success.500',
      });

      navigation.goBack();
    } catch (error) {
      console.error('Error creating quest:', error);
      toast.show({
        title: t('missions:create.error.title'),
        description: t('missions:create.error.description'),
        bg: 'error.500',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
      <HStack
        px={4}
        py={4}
        alignItems="center"
        justifyContent="space-between"
        bg="white"
        shadow={2}
      >
        <Button
          variant="ghost"
          size="sm"
          onPress={() => navigation.goBack()}
          leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          borderRadius="xl"
        >
          {t('missions:create.cancel')}
        </Button>

        <Heading size="lg" color="magical.purple">
          {t('missions:create.title')}
        </Heading>

        <Box w={16} />
      </HStack>

      <ScrollView flex={1} px={4} py={6}>
        <VStack space={6}>
          {/* Quest Title */}
          <FormControl isRequired>
            <FormControl.Label>{t('missions:create.form.title')}</FormControl.Label>
            <Input
              placeholder={t('missions:create.form.titlePlaceholder')}
              value={title}
              onChangeText={setTitle}
              size="lg"
              borderRadius="xl"
              bg="white"
              _focus={{
                bg: 'white',
                borderColor: 'magical.purple',
              }}
            />
          </FormControl>

          {/* Description */}
          <FormControl isRequired>
            <FormControl.Label>{t('missions:create.form.description')}</FormControl.Label>
            <TextArea
              placeholder={t('missions:create.form.descriptionPlaceholder')}
              value={description}
              onChangeText={setDescription}
              h={32}
              borderRadius="xl"
              bg="white"
              _focus={{
                bg: 'white',
                borderColor: 'magical.purple',
              }}
              {...({} as any)}
            />
          </FormControl>

          {/* Difficulty */}
          <FormControl>
            <FormControl.Label>{t('missions:create.form.difficulty')}</FormControl.Label>
            <VStack space={3}>
              {difficultyOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setDifficulty(option.value as any)}
                >
                  <Box
                    bg={difficulty === option.value ? `${option.color}20` : 'white'}
                    borderWidth={2}
                    borderColor={difficulty === option.value ? option.color : 'gray.200'}
                    borderRadius="2xl"
                    p={4}
                  >
                    <HStack justifyContent="space-between" alignItems="center">
                      <VStack>
                        <Text fontWeight="bold" fontSize="md" color="gray.800">
                          {option.label}
                        </Text>
                        <HStack space={3} mt={2}>
                          <HStack alignItems="center" space={1}>
                            <Ionicons name="flash" size={16} color="#8B5CF6" />
                            <Text fontSize="sm" fontWeight="medium" color="magical.purple">
                              {option.xp} {t('missions:rewards.xp')}
                            </Text>
                          </HStack>
                          <HStack alignItems="center" space={1}>
                            <Ionicons name="diamond" size={16} color="#F59E0B" />
                            <Text fontSize="sm" fontWeight="medium" color="magical.yellow">
                              {option.tickets} {t('missions:rewards.tickets')}
                            </Text>
                          </HStack>
                        </HStack>
                      </VStack>
                      {difficulty === option.value && (
                        <Box
                          w={8}
                          h={8}
                          borderRadius="full"
                          bg={option.color}
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Ionicons name="checkmark" size={20} color="white" />
                        </Box>
                      )}
                    </HStack>
                  </Box>
                </TouchableOpacity>
              ))}
            </VStack>
          </FormControl>

          {/* Category */}
          <FormControl>
            <FormControl.Label>{t('missions:create.form.category')}</FormControl.Label>
            <Select
              selectedValue={category}
              onValueChange={setCategory}
              size="lg"
              borderRadius="xl"
              bg="white"
              _selectedItem={{
                bg: 'magical.purple:alpha.20',
                endIcon: <CheckIcon size="5" />,
              }}
            >
              {categoryOptions.map((option) => (
                <Select.Item key={option.value} label={option.label} value={option.value} />
              ))}
            </Select>
          </FormControl>

          {/* Due Date */}
          <FormControl>
            <FormControl.Label>{t('missions:create.form.dueDateOptional')}</FormControl.Label>
            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
              <Box
                bg="white"
                borderWidth={1}
                borderColor="gray.200"
                borderRadius="xl"
                p={4}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <Text color={dueDate ? 'gray.800' : 'gray.400'}>
                    {dueDate ? dueDate.toLocaleDateString() : t('missions:create.form.selectDueDate')}
                  </Text>
                  <Ionicons name="calendar" size={20} color="#8B5CF6" />
                </HStack>
              </Box>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dueDate || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setDueDate(selectedDate);
                  }
                }}
              />
            )}
          </FormControl>

          {/* Assign Members */}
          <FormControl>
            <FormControl.Label>{t('missions:create.form.assignTo')}</FormControl.Label>
            <VStack space={2}>
              {familyMembers.map((member: FamilyMember) => (
                <TouchableOpacity
                  key={member.id}
                  onPress={() => handleMemberToggle(member.id)}
                >
                  <Box
                    bg={assignedMembers.includes(member.id) ? 'magical.purple:alpha.20' : 'white'}
                    borderWidth={1}
                    borderColor={assignedMembers.includes(member.id) ? 'magical.purple' : 'gray.200'}
                    borderRadius="xl"
                    p={3}
                  >
                    <HStack justifyContent="space-between" alignItems="center">
                      <HStack space={3} alignItems="center">
                        <Box
                          w={10}
                          h={10}
                          borderRadius="full"
                          bg="magical.purple"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Text color="white" fontWeight="bold">
                            {member.name.charAt(0)}
                          </Text>
                        </Box>
                        <VStack>
                          <Text fontWeight="medium" color="gray.800">
                            {member.name}
                          </Text>
                          <Text fontSize="xs" color="gray.500">
                            {t('missions:create.memberLevel', { level: member.stats.level })}
                          </Text>
                        </VStack>
                      </HStack>
                      {assignedMembers.includes(member.id) && (
                        <Box
                          w={6}
                          h={6}
                          borderRadius="full"
                          bg="magical.purple"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Ionicons name="checkmark" size={16} color="white" />
                        </Box>
                      )}
                    </HStack>
                  </Box>
                </TouchableOpacity>
              ))}
            </VStack>
          </FormControl>

          {/* Submit Button */}
          <Button
            variant="magical"
            size="lg"
            borderRadius="2xl"
            onPress={handleSubmit}
            isLoading={isSubmitting}
            isDisabled={isSubmitting || !title.trim() || !description.trim()}
            leftIcon={<Ionicons name="add-circle" size={20} color="white" />}
            py={4}
            shadow={6}
          >
            {t('missions:create.submit')}
          </Button>

          {/* Bottom padding */}
          <Box h={6} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
