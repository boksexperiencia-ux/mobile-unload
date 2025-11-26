/**
 * Handoff Checklist Step
 *
 * Fourth step - complete handoff checklist for smooth transfer
 */

import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Checkbox,
  Icon,
  Badge,
  Progress,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState, HandoffChecklistItem } from '../../types/transfer';

interface HandoffChecklistStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

const DEFAULT_CHECKLIST: Omit<HandoffChecklistItem, 'id' | 'completed' | 'completedBy' | 'completedAt'>[] = [
  {
    category: 'preparation',
    item: 'Review all task instructions with partner',
    description: 'Go through instructions together to ensure understanding',
    required: true,
    order: 1,
  },
  {
    category: 'knowledge',
    item: 'Share access to necessary tools and accounts',
    description: 'Provide logins, passwords, or access permissions needed',
    required: true,
    order: 2,
  },
  {
    category: 'knowledge',
    item: 'Explain task context and importance',
    description: 'Help partner understand why this task matters',
    required: true,
    order: 3,
  },
  {
    category: 'resources',
    item: 'Show location of physical resources',
    description: 'Point out where tools, supplies, or materials are kept',
    required: false,
    order: 4,
  },
  {
    category: 'supervision',
    item: 'Schedule initial check-in date',
    description: 'Set up first follow-up to review progress',
    required: true,
    order: 5,
  },
  {
    category: 'preparation',
    item: 'Demonstrate task if possible',
    description: 'Show partner how to complete task the first time',
    required: false,
    order: 6,
  },
  {
    category: 'supervision',
    item: 'Establish communication channel',
    description: 'Agree on how partner can reach you with questions',
    required: true,
    order: 7,
  },
];

export const HandoffChecklistStep: React.FC<HandoffChecklistStepProps> = ({
  wizardState,
  onUpdate,
}) => {
  const { t } = useTranslation();

  // Initialize checklist if empty
  useEffect(() => {
    if (wizardState.checklist.length === 0) {
      const checklist: HandoffChecklistItem[] = DEFAULT_CHECKLIST.map((item, index) => ({
        ...item,
        id: `checklist-${index}`,
        completed: false,
      }));
      onUpdate({ checklist });
    }
  }, []);

  const toggleChecklistItem = (itemId: string) => {
    const updated = wizardState.checklist.map(item =>
      item.id === itemId
        ? {
            ...item,
            completed: !item.completed,
            completedAt: !item.completed ? new Date().toISOString() : undefined,
            completedBy: !item.completed ? 'current-user' : undefined,
          }
        : item
    );
    onUpdate({ checklist: updated });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'preparation':
        return 'clipboard-check-outline';
      case 'knowledge':
        return 'school-outline';
      case 'resources':
        return 'toolbox-outline';
      case 'supervision':
        return 'account-supervisor-outline';
      default:
        return 'check-circle-outline';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'preparation':
        return 'blue';
      case 'knowledge':
        return 'purple';
      case 'resources':
        return 'teal';
      case 'supervision':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const completedCount = wizardState.checklist.filter(item => item.completed).length;
  const requiredCount = wizardState.checklist.filter(item => item.required).length;
  const completedRequiredCount = wizardState.checklist.filter(item => item.required && item.completed).length;
  const progress = (completedCount / Math.max(wizardState.checklist.length, 1)) * 100;

  // Group by category
  const categories = ['preparation', 'knowledge', 'resources', 'supervision'];

  return (
    <ScrollView>
      <VStack space={3} pb={4}>
        {/* Progress Summary */}
        <Box bg="success.50" p={3} borderRadius="md">
          <HStack justifyContent="space-between" alignItems="center" mb={2}>
            <Text fontWeight="600" color="success.700">
              Progress: {completedCount}/{wizardState.checklist.length}
            </Text>
            <Text fontSize="xs" color="success.600">
              {completedRequiredCount}/{requiredCount} required completed
            </Text>
          </HStack>
          <Progress value={progress} colorScheme="success" />
        </Box>

        {/* Warning if required items not completed */}
        {completedRequiredCount < requiredCount && (
          <Box bg="warning.50" p={3} borderRadius="md">
            <HStack space={2} alignItems="center">
              <Icon as={MaterialCommunityIcons} name="alert" size="sm" color="warning.600" />
              <Text fontSize="sm" color="warning.700" flex={1}>
                Please complete all required items before proceeding
              </Text>
            </HStack>
          </Box>
        )}

        {/* Checklist by Category */}
        {categories.map(category => {
          const items = wizardState.checklist.filter(item => item.category === category);
          if (items.length === 0) return null;

          return (
            <Box key={category} borderWidth={1} borderColor="gray.200" borderRadius="md" overflow="hidden">
              {/* Category Header */}
              <HStack
                bg={`${getCategoryColor(category)}.50`}
                p={2}
                alignItems="center"
                space={2}
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name={getCategoryIcon(category)}
                  size="sm"
                  color={`${getCategoryColor(category)}.600`}
                />
                <Text fontWeight="600" fontSize="sm" color={`${getCategoryColor(category)}.700`} textTransform="capitalize">
                  {category}
                </Text>
                <Badge ml="auto" colorScheme={getCategoryColor(category)} variant="subtle">
                  {items.filter(i => i.completed).length}/{items.length}
                </Badge>
              </HStack>

              {/* Category Items */}
              <VStack space={0}>
                {items.map((item, index) => (
                  <Box
                    key={item.id}
                    p={3}
                    borderTopWidth={index > 0 ? 1 : 0}
                    borderTopColor="gray.100"
                    bg={item.completed ? 'gray.50' : 'white'}
                  >
                    <HStack space={3} alignItems="flex-start">
                      <Checkbox
                        value={item.id || ''}
                        isChecked={item.completed}
                        onChange={() => toggleChecklistItem(item.id || '')}
                        accessibilityLabel={item.item || item.title || 'Checklist item'}
                        mt={0.5}
                      />
                      <VStack flex={1} space={1}>
                        <HStack space={2} alignItems="center">
                          <Text
                            fontWeight="500"
                            fontSize="sm"
                            flex={1}
                            strikeThrough={item.completed}
                            color={item.completed ? 'gray.500' : 'gray.800'}
                          >
                            {item.item}
                          </Text>
                          {item.required && !item.completed && (
                            <Badge colorScheme="red" variant="subtle" size="sm">
                              Required
                            </Badge>
                          )}
                        </HStack>
                        <Text
                          fontSize="xs"
                          color={item.completed ? 'gray.400' : 'gray.600'}
                        >
                          {item.description}
                        </Text>
                        {item.completed && item.completedAt && (
                          <Text fontSize="xs" color="success.600">
                            ✓ Completed {new Date(item.completedAt).toLocaleDateString()}
                          </Text>
                        )}
                      </VStack>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </Box>
          );
        })}

        {wizardState.checklist.length === 0 && (
          <Box py={8} alignItems="center">
            <Icon as={MaterialCommunityIcons} name="clipboard-list-outline" size="3xl" color="gray.300" mb={2} />
            <Text color="gray.500">Loading checklist...</Text>
          </Box>
        )}
      </VStack>
    </ScrollView>
  );
};
