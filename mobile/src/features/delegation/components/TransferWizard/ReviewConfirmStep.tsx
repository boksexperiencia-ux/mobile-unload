/**
 * Review & Confirm Step
 *
 * Final step - review the complete transfer plan and confirm
 */

import React from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  Badge,
  Divider,
  Avatar,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState } from '../../types/transfer';
import type { DelegatedTask } from '../../types';

interface ReviewConfirmStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

export const ReviewConfirmStep: React.FC<ReviewConfirmStepProps> = ({
  wizardState,
}) => {
  const { t } = useTranslation();

  const selectedTasks = wizardState.selectedTasks.filter(t => t.selected);
  const requiredChecklistItems = wizardState.checklist.filter(item => item.required);
  const completedRequiredItems = requiredChecklistItems.filter(item => item.completed);

  return (
    <ScrollView>
      <VStack space={4} pb={4}>
        {/* Success Banner */}
        <Box bg="success.50" p={4} borderRadius="md">
          <HStack space={3} alignItems="center">
            <Icon as={MaterialCommunityIcons} name="check-circle" size="xl" color="success.500" />
            <VStack flex={1}>
              <Heading size="sm" color="success.700">Transfer Plan Ready!</Heading>
              <Text fontSize="sm" color="success.600">
                Review the details below and confirm when ready
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Impact Summary */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={4}>
          <Text fontWeight="600" mb={3}>Expected Impact</Text>
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={2} alignItems="center">
                <Icon as={MaterialCommunityIcons} name="brain" size="sm" color="purple.500" />
                <Text fontSize="sm">Mental Load Reduction</Text>
              </HStack>
              <Badge colorScheme="purple" variant="solid" borderRadius="full" px={3}>
                -{wizardState.estimatedMentalLoadReduction} points
              </Badge>
            </HStack>

            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={2} alignItems="center">
                <Icon as={MaterialCommunityIcons} name="clock-outline" size="sm" color="blue.500" />
                <Text fontSize="sm">Time Reclaimed</Text>
              </HStack>
              <Badge colorScheme="blue" variant="solid" borderRadius="full" px={3}>
                {Math.floor(wizardState.estimatedTimeReclaimed / 60)}h {wizardState.estimatedTimeReclaimed % 60}m
              </Badge>
            </HStack>
          </VStack>
        </Box>

        {/* Tasks Being Transferred */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" overflow="hidden">
          <Box bg="gray.50" p={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <Text fontWeight="600">Tasks Being Transferred</Text>
              <Badge>{selectedTasks.length}</Badge>
            </HStack>
          </Box>
          <VStack space={0}>
            {selectedTasks.map((item, index) => (
              <Box
                key={index}
                p={3}
                borderTopWidth={index > 0 ? 1 : 0}
                borderTopColor="gray.100"
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1}>
                    <Text fontWeight="500" fontSize="sm">
                      {(item.task as DelegatedTask).title}
                    </Text>
                    <HStack space={1} mt={1}>
                      <Badge variant="outline" size="sm">{item.category}</Badge>
                      <Badge colorScheme={item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'orange' : 'green'} size="sm">
                        {item.priority}
                      </Badge>
                    </HStack>
                  </VStack>
                  <Icon as={MaterialCommunityIcons} name="check" size="sm" color="success.500" />
                </HStack>
              </Box>
            ))}
          </VStack>
        </Box>

        {/* Partner Details */}
        {wizardState.selectedPartner && (
          <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={4}>
            <Text fontWeight="600" mb={3}>Transferring To</Text>
            <HStack space={3} alignItems="center">
              <Avatar bg="primary.500" size="md">
                {wizardState.selectedPartner.name.charAt(0)}
              </Avatar>
              <VStack flex={1}>
                <Text fontWeight="500">{wizardState.selectedPartner.name}</Text>
                <Text fontSize="xs" color="gray.600">{wizardState.selectedPartner.email}</Text>
                <HStack space={2} mt={1}>
                  <Badge colorScheme="blue" variant="subtle" size="sm">
                    {wizardState.selectedPartner.currentLoad}% current load
                  </Badge>
                  <Badge colorScheme="green" variant="subtle" size="sm">
                    {wizardState.selectedPartner.performanceHistory?.reliabilityScore || 0}% reliability
                  </Badge>
                </HStack>
              </VStack>
            </HStack>
          </Box>
        )}

        {/* Instructions Summary */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={4}>
          <HStack justifyContent="space-between" alignItems="center" mb={2}>
            <Text fontWeight="600">Instructions Prepared</Text>
            <Badge colorScheme="success">{wizardState.instructions.length} tasks</Badge>
          </HStack>
          <Text fontSize="sm" color="gray.600">
            Detailed step-by-step instructions have been prepared for each task
          </Text>
        </Box>

        {/* Checklist Status */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={4}>
          <HStack justifyContent="space-between" alignItems="center" mb={2}>
            <Text fontWeight="600">Handoff Checklist</Text>
            <Badge colorScheme={completedRequiredItems.length === requiredChecklistItems.length ? 'success' : 'warning'}>
              {completedRequiredItems.length}/{requiredChecklistItems.length} required
            </Badge>
          </HStack>
          {completedRequiredItems.length === requiredChecklistItems.length ? (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialCommunityIcons} name="check-circle" size="sm" color="success.500" />
              <Text fontSize="sm" color="success.600">
                All required checklist items completed
              </Text>
            </HStack>
          ) : (
            <HStack space={2} alignItems="center">
              <Icon as={MaterialCommunityIcons} name="alert" size="sm" color="warning.500" />
              <Text fontSize="sm" color="warning.600">
                {requiredChecklistItems.length - completedRequiredItems.length} required items still pending
              </Text>
            </HStack>
          )}
        </Box>

        {/* Follow-Ups */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={4}>
          <HStack justifyContent="space-between" alignItems="center" mb={2}>
            <Text fontWeight="600">Follow-Up Schedule</Text>
            <Badge colorScheme="blue">{wizardState.followUps.length} sessions</Badge>
          </HStack>
          {wizardState.followUps.length > 0 ? (
            <VStack space={1}>
              {wizardState.followUps
                .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
                .map((followUp, index) => (
                  <HStack key={index} space={2} alignItems="center">
                    <Icon as={MaterialCommunityIcons} name="calendar" size="xs" color="blue.500" />
                    <Text fontSize="sm" color="gray.600" flex={1}>
                      {new Date(followUp.scheduledDate).toLocaleDateString()} - {followUp.type.replace('_', ' ')}
                    </Text>
                  </HStack>
                ))}
            </VStack>
          ) : (
            <Text fontSize="sm" color="gray.500" fontStyle="italic">
              No follow-ups scheduled (optional)
            </Text>
          )}
        </Box>

        {/* Final Notes */}
        <Box bg="blue.50" p={4} borderRadius="md">
          <HStack space={2} alignItems="flex-start">
            <Icon as={MaterialCommunityIcons} name="information-outline" size="sm" color="blue.600" mt={0.5} />
            <VStack flex={1} space={1}>
              <Text fontSize="sm" fontWeight="500" color="blue.700">
                What happens next?
              </Text>
              <Text fontSize="xs" color="blue.600">
                • Your partner will receive a notification with all instructions{'\n'}
                • Tasks will be assigned and tracked in their dashboard{'\n'}
                • Follow-up reminders will be scheduled automatically{'\n'}
                • You can monitor progress and provide support as needed
              </Text>
            </VStack>
          </HStack>
        </Box>
      </VStack>
    </ScrollView>
  );
};
