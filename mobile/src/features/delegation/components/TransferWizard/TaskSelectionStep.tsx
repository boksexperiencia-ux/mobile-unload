/**
 * Task Selection Step
 *
 * First step of transfer wizard - select which tasks/responsibilities to transfer
 */

import React, { useState, useMemo } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Checkbox,
  Badge,
  Icon,
  Input,
  Select,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState, TaskTransferItem, TaskCategory } from '../../types/transfer';
import type { DelegatedTask } from '../../types';
import { useAppSelector } from '@/store';
import { selectDelegatedTasks } from '../../store/delegationSlice';

interface TaskSelectionStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

export const TaskSelectionStep: React.FC<TaskSelectionStepProps> = ({
  wizardState,
  onUpdate,
}) => {
  const { t } = useTranslation();
  const existingTasks = useAppSelector(selectDelegatedTasks);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Convert existing tasks to transfer items if not already set
  useMemo(() => {
    if (wizardState.selectedTasks.length === 0 && existingTasks.length > 0) {
      const transferItems: TaskTransferItem[] = existingTasks.map(task => ({
        id: task.id,
        task,
        selected: false,
        priority: task.priority,
        complexity: (task.estimatedTime || 0) > 60 ? 'complex' : (task.estimatedTime || 0) > 30 ? 'moderate' : 'simple',
        frequency: task.isRecurring ? 'weekly' : 'once',
        estimatedTime: task.estimatedTime || 30,
        mentalLoadScore: task.mentalLoadReduction || 10,
        category: (task.category as TaskCategory) || 'Other',
        dependencies: [],
      }));

      onUpdate({ selectedTasks: transferItems });
    }
  }, [existingTasks, wizardState.selectedTasks.length]);

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    return wizardState.selectedTasks.filter(item => {
      const matchesSearch =
        searchQuery === '' ||
        ('title' in item.task && item.task.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        filterCategory === 'all' || item.category === filterCategory;

      return matchesSearch && matchesCategory;
    });
  }, [wizardState.selectedTasks, searchQuery, filterCategory]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(wizardState.selectedTasks.map(item => item.category));
    return ['all', ...Array.from(cats)];
  }, [wizardState.selectedTasks]);

  // Toggle task selection
  const toggleTask = (taskId: string) => {
    const updatedTasks = wizardState.selectedTasks.map(item => {
      if ('id' in item.task && item.task.id === taskId) {
        return { ...item, selected: !item.selected };
      }
      return item;
    });

    // Calculate estimated metrics
    const selectedTasks = updatedTasks.filter(t => t.selected);
    const totalMentalLoad = selectedTasks.reduce((sum, t) => sum + t.mentalLoadScore, 0);
    const totalTime = selectedTasks.reduce((sum, t) => sum + t.estimatedTime, 0);

    onUpdate({
      selectedTasks: updatedTasks,
      estimatedMentalLoadReduction: totalMentalLoad,
      estimatedTimeReclaimed: totalTime,
    });
  };

  const selectedCount = wizardState.selectedTasks.filter(t => t.selected).length;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      default:
        return 'green';
    }
  };

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'complex':
        return 'alert-circle';
      case 'moderate':
        return 'alert';
      default:
        return 'check-circle';
    }
  };

  const renderTaskItem = ({ item }: { item: TaskTransferItem }) => {
    const task = item.task as DelegatedTask;
    const taskId = task.id || '';
    const taskTitle = task.title || '';
    const taskDescription = task.description || '';

    return (
      <TouchableOpacity onPress={() => toggleTask(taskId)}>
        <Box
          bg={item.selected ? 'primary.50' : 'white'}
          borderWidth={item.selected ? 2 : 1}
          borderColor={item.selected ? 'primary.500' : 'gray.200'}
          borderRadius="md"
          p={3}
          mb={2}
        >
          <HStack space={3} alignItems="flex-start">
            <Checkbox
              value={taskId}
              isChecked={item.selected}
              onChange={() => toggleTask(taskId)}
              accessibilityLabel={`Select ${taskTitle}`}
            />

            <VStack flex={1} space={1}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontWeight="600" flex={1}>
                  {taskTitle}
                </Text>
                <Badge colorScheme={getPriorityColor(item.priority)} variant="subtle">
                  {item.priority}
                </Badge>
              </HStack>

              {taskDescription && (
                <Text fontSize="sm" color="gray.600" numberOfLines={2}>
                  {taskDescription}
                </Text>
              )}

              <HStack space={2} mt={1} flexWrap="wrap">
                <Badge variant="outline" colorScheme="gray">
                  <Icon
                    as={MaterialCommunityIcons}
                    name={getComplexityIcon(item.complexity || 'simple')}
                    size="xs"
                    mr={1}
                  />
                  {item.complexity || 'simple'}
                </Badge>

                <Badge variant="outline" colorScheme="blue">
                  <Icon as={MaterialCommunityIcons} name="clock-outline" size="xs" mr={1} />
                  {item.estimatedTime} min
                </Badge>

                <Badge variant="outline" colorScheme="purple">
                  <Icon as={MaterialCommunityIcons} name="brain" size="xs" mr={1} />
                  ML: {item.mentalLoadScore}
                </Badge>

                <Badge variant="outline" colorScheme="teal">
                  {item.category}
                </Badge>
              </HStack>
            </VStack>
          </HStack>
        </Box>
      </TouchableOpacity>
    );
  };

  return (
    <VStack flex={1} space={3}>
      {/* Search and Filter */}
      <VStack space={2}>
        <Input
          placeholder={t('delegation:transfer.searchTasks')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftElement={
            <Icon
              as={MaterialCommunityIcons}
              name="magnify"
              size="sm"
              ml={2}
              color="gray.400"
            />
          }
        />

        <Select
          selectedValue={filterCategory}
          onValueChange={setFilterCategory}
          placeholder={t('delegation:transfer.filterCategory')}
        >
          {categories.map(cat => (
            <Select.Item
              key={cat}
              label={cat === 'all' ? t('common:all') : cat}
              value={cat}
            />
          ))}
        </Select>
      </VStack>

      {/* Selection Summary */}
      <HStack
        bg="info.50"
        p={3}
        borderRadius="md"
        justifyContent="space-between"
        alignItems="center"
      >
        <VStack>
          <Text fontWeight="600" color="info.700">
            {selectedCount} {t('delegation:transfer.tasksSelected')}
          </Text>
          {selectedCount > 0 && (
            <Text fontSize="xs" color="info.600">
              {wizardState.estimatedTimeReclaimed} min • ML reduction: {wizardState.estimatedMentalLoadReduction}
            </Text>
          )}
        </VStack>
        {selectedCount > 0 && (
          <Icon as={MaterialCommunityIcons} name="check-circle" size="md" color="success.500" />
        )}
      </HStack>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => (item.task as DelegatedTask).id || item.id}
        ListEmptyComponent={
          <Box py={8} alignItems="center">
            <Icon
              as={MaterialCommunityIcons}
              name="clipboard-text-outline"
              size="3xl"
              color="gray.300"
              mb={2}
            />
            <Text color="gray.500">{t('delegation:transfer.noTasksAvailable')}</Text>
          </Box>
        }
      />
    </VStack>
  );
};
