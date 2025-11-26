/**
 * Instruction Generator Step
 *
 * Third step - generate detailed instructions for each task
 */

import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Accordion,
  Badge,
  TextArea,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState, TaskInstructions, InstructionStep } from '../../types/transfer';
import type { DelegatedTask } from '../../types';

interface InstructionGeneratorStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

export const InstructionGeneratorStep: React.FC<InstructionGeneratorStepProps> = ({
  wizardState,
  onUpdate,
}) => {
  const { t } = useTranslation();

  // Auto-generate instructions on mount if not already generated
  useEffect(() => {
    if (wizardState.instructions.length === 0) {
      generateInstructions();
    }
  }, []);

  const generateInstructions = () => {
    const selectedTasks = wizardState.selectedTasks.filter(t => t.selected);

    const instructions: TaskInstructions[] = selectedTasks.map(item => {
      const task = item.task as DelegatedTask;
      const taskId = task.id || '';
      const taskTitle = task.title || '';

      // Generate basic instructions based on task
      const steps: InstructionStep[] = [
        {
          order: 1,
          title: 'Review Task Requirements',
          description: `Familiarize yourself with ${taskTitle}`,
          completed: false,
          optional: false,
        },
        {
          order: 2,
          title: 'Gather Resources',
          description: 'Collect all necessary tools and materials',
          completed: false,
          optional: false,
        },
        {
          order: 3,
          title: 'Complete Task',
          description: 'Follow the steps to complete the task',
          completed: false,
          optional: false,
        },
        {
          order: 4,
          title: 'Mark as Done',
          description: 'Update the task status when finished',
          completed: false,
          optional: false,
        },
      ];

      return {
        id: `instruction-${taskId}-${Date.now()}`,
        taskId,
        title: taskTitle,
        taskTitle,
        overview: `Complete guide for ${taskTitle}`,
        steps,
        tips: [
          'Take your time to understand each step',
          'Ask questions if anything is unclear',
          'Update progress as you go',
        ],
        commonMistakes: [
          'Rushing through without reading instructions',
          'Not gathering all resources first',
        ],
        resources: [],
        estimatedDuration: item.estimatedTime,
        difficultyLevel: item.complexity === 'complex' ? 'hard' : item.complexity === 'moderate' ? 'medium' : 'easy',
        isTemplate: false,
        lastUpdated: new Date().toISOString(),
      };
    });

    onUpdate({ instructions });
  };

  const updateInstructionNotes = (taskId: string, notes: string) => {
    const updated = wizardState.instructions.map(inst =>
      inst.taskId === taskId ? { ...inst, customNotes: notes } : inst
    );
    onUpdate({ instructions: updated });
  };

  return (
    <ScrollView>
      <VStack space={3} pb={4}>
        {/* Header */}
        <Box bg="purple.50" p={3} borderRadius="md">
          <HStack space={2} alignItems="center">
            <Icon as={MaterialCommunityIcons} name="file-document-edit-outline" size="md" color="purple.600" />
            <VStack flex={1}>
              <Text fontSize="sm" fontWeight="600" color="purple.700">
                Auto-Generated Instructions
              </Text>
              <Text fontSize="xs" color="purple.600">
                Review and customize the instructions for your partner
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Regenerate Button */}
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Icon as={MaterialCommunityIcons} name="refresh" />}
          onPress={generateInstructions}
        >
          Regenerate Instructions
        </Button>

        {/* Instructions List */}
        {wizardState.instructions.map((instruction, index) => (
          <Accordion key={instruction.taskId} index={[0]}>
            <Accordion.Item>
              <Accordion.Summary>
                <HStack space={2} alignItems="center" flex={1}>
                  <Icon as={MaterialCommunityIcons} name="clipboard-text-outline" size="sm" color="primary.500" />
                  <VStack flex={1}>
                    <Text fontWeight="600">{instruction.taskTitle}</Text>
                    <HStack space={2}>
                      <Badge colorScheme={instruction.difficultyLevel === 'hard' ? 'red' : instruction.difficultyLevel === 'medium' ? 'orange' : 'green'}>
                        {instruction.difficultyLevel}
                      </Badge>
                      <Badge variant="outline">{instruction.steps.length} steps</Badge>
                      <Badge variant="outline">{instruction.estimatedDuration} min</Badge>
                    </HStack>
                  </VStack>
                </HStack>
              </Accordion.Summary>
              <Accordion.Details>
                <VStack space={3} mt={2}>
                  {/* Overview */}
                  <Box>
                    <Text fontWeight="500" fontSize="sm" mb={1}>Overview</Text>
                    <Text fontSize="sm" color="gray.600">{instruction.overview}</Text>
                  </Box>

                  {/* Steps */}
                  <Box>
                    <Text fontWeight="500" fontSize="sm" mb={2}>Steps</Text>
                    {instruction.steps.map((step, i) => (
                      <HStack key={i} space={2} mb={2} alignItems="flex-start">
                        <Box
                          bg="primary.500"
                          w={6}
                          h={6}
                          borderRadius="full"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Text color="white" fontSize="xs" fontWeight="600">{step.order}</Text>
                        </Box>
                        <VStack flex={1}>
                          <Text fontWeight="500" fontSize="sm">{step.title}</Text>
                          <Text fontSize="xs" color="gray.600">{step.description}</Text>
                        </VStack>
                      </HStack>
                    ))}
                  </Box>

                  {/* Tips */}
                  <Box>
                    <Text fontWeight="500" fontSize="sm" mb={1}>Tips</Text>
                    {instruction.tips.map((tip, i) => (
                      <HStack key={i} space={2} mb={1}>
                        <Icon as={MaterialCommunityIcons} name="lightbulb-outline" size="xs" color="warning.500" />
                        <Text fontSize="xs" color="gray.600" flex={1}>{tip}</Text>
                      </HStack>
                    ))}
                  </Box>

                  {/* Custom Notes */}
                  <Box>
                    <Text fontWeight="500" fontSize="sm" mb={1}>Additional Notes (Optional)</Text>
                    {/* @ts-ignore - NativeBase TextArea typing issue */}
                    <TextArea
                      placeholder="Add any specific notes or context..."
                      value={instruction.customNotes || ''}
                      onChangeText={(text: string) => updateInstructionNotes(instruction.taskId, text)}
                    />
                  </Box>
                </VStack>
              </Accordion.Details>
            </Accordion.Item>
          </Accordion>
        ))}

        {wizardState.instructions.length === 0 && (
          <Box py={8} alignItems="center">
            <Icon as={MaterialCommunityIcons} name="file-document-outline" size="3xl" color="gray.300" mb={2} />
            <Text color="gray.500">No instructions generated yet</Text>
          </Box>
        )}
      </VStack>
    </ScrollView>
  );
};
