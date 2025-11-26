/**
 * Follow-Up Scheduler Step
 *
 * Fifth step - schedule check-ins and review sessions
 */

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Input,
  Select,
  FormControl,
  Badge,
  IconButton,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState, WizardFollowUpReminder } from '../../types/transfer';

interface FollowUpSchedulerStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

export const FollowUpSchedulerStep: React.FC<FollowUpSchedulerStepProps> = ({
  wizardState,
  onUpdate,
}) => {
  const { t } = useTranslation();

  const [newFollowUp, setNewFollowUp] = useState<Partial<WizardFollowUpReminder>>({
    type: 'check_in',
    scheduledDate: '',
    duration: 15,
    message: '',
    reminderSettings: {
      enabled: true,
      advanceNotice: 60,
      frequency: 'once',
    },
  });

  const addFollowUp = () => {
    if (!newFollowUp.scheduledDate || !newFollowUp.message) {
      return;
    }

    const followUp: WizardFollowUpReminder = {
      id: `followup-${Date.now()}`,
      taskId: 'all', // Will be assigned to all transferred tasks
      type: newFollowUp.type as WizardFollowUpReminder['type'] || 'check_in',
      scheduledDate: newFollowUp.scheduledDate,
      duration: newFollowUp.duration || 15,
      message: newFollowUp.message,
      description: newFollowUp.message,
      isRecurring: false,
      isCompleted: false,
      reminderSettings: newFollowUp.reminderSettings,
    };

    onUpdate({
      followUps: [...wizardState.followUps, followUp],
    });

    // Reset form
    setNewFollowUp({
      type: 'check_in',
      scheduledDate: '',
      duration: 15,
      message: '',
      reminderSettings: {
        enabled: true,
        advanceNotice: 60,
        frequency: 'once',
      },
    });
  };

  const removeFollowUp = (id: string) => {
    onUpdate({
      followUps: wizardState.followUps.filter(f => f.id !== id),
    });
  };

  const addQuickFollowUp = (daysFromNow: number, type: WizardFollowUpReminder['type'], description: string) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);

    const followUp: WizardFollowUpReminder = {
      id: `followup-${Date.now()}`,
      taskId: 'all',
      type,
      scheduledDate: date.toISOString().split('T')[0],
      duration: 30,
      message: description,
      description,
      isRecurring: false,
      isCompleted: false,
      reminderSettings: {
        enabled: true,
        advanceNotice: 60,
        frequency: 'once',
      },
    };

    onUpdate({
      followUps: [...wizardState.followUps, followUp],
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'check_in':
        return 'chat-outline';
      case 'review':
        return 'clipboard-check-outline';
      case 'training':
        return 'school-outline';
      case 'handoff_complete':
        return 'check-circle-outline';
      default:
        return 'calendar-outline';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'check_in':
        return 'blue';
      case 'review':
        return 'purple';
      case 'training':
        return 'teal';
      case 'handoff_complete':
        return 'green';
      default:
        return 'gray';
    }
  };

  return (
    <ScrollView>
      <VStack space={3} pb={4}>
        {/* Info */}
        <Box bg="blue.50" p={3} borderRadius="md">
          <HStack space={2}>
            <Icon as={MaterialCommunityIcons} name="information-outline" size="sm" color="blue.600" />
            <Text fontSize="sm" color="blue.700" flex={1}>
              Schedule follow-ups to ensure smooth transfer and provide support
            </Text>
          </HStack>
        </Box>

        {/* Quick Presets */}
        <Box>
          <Text fontWeight="500" fontSize="sm" mb={2}>Quick Add</Text>
          <VStack space={2}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Icon as={MaterialCommunityIcons} name="calendar-clock" />}
              onPress={() => addQuickFollowUp(3, 'check_in', 'Initial check-in - How are things going?')}
            >
              3-Day Check-in
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Icon as={MaterialCommunityIcons} name="calendar-week" />}
              onPress={() => addQuickFollowUp(7, 'review', 'Week 1 review - Review progress and answer questions')}
            >
              1-Week Review
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Icon as={MaterialCommunityIcons} name="calendar-month" />}
              onPress={() => addQuickFollowUp(30, 'handoff_complete', 'Final review - Transfer completion assessment')}
            >
              1-Month Completion
            </Button>
          </VStack>
        </Box>

        {/* Custom Follow-Up Form */}
        <Box borderWidth={1} borderColor="gray.200" borderRadius="md" p={3}>
          <Text fontWeight="500" fontSize="sm" mb={3}>Custom Follow-Up</Text>

          <VStack space={2}>
            <FormControl>
              <FormControl.Label>Type</FormControl.Label>
              <Select
                selectedValue={newFollowUp.type}
                onValueChange={(value) => setNewFollowUp({ ...newFollowUp, type: value as WizardFollowUpReminder['type'] })}
              >
                <Select.Item label="Check-in" value="check_in" />
                <Select.Item label="Review" value="review" />
                <Select.Item label="Training" value="training" />
                <Select.Item label="Handoff Complete" value="handoff_complete" />
              </Select>
            </FormControl>

            <FormControl>
              <FormControl.Label>Date (YYYY-MM-DD)</FormControl.Label>
              <Input
                placeholder="2024-01-15"
                value={newFollowUp.scheduledDate}
                onChangeText={(value) => setNewFollowUp({ ...newFollowUp, scheduledDate: value })}
              />
            </FormControl>

            <FormControl>
              <FormControl.Label>Duration (minutes)</FormControl.Label>
              <Input
                keyboardType="number-pad"
                value={String(newFollowUp.duration)}
                onChangeText={(value) => setNewFollowUp({ ...newFollowUp, duration: parseInt(value) || 15 })}
              />
            </FormControl>

            <FormControl>
              <FormControl.Label>Description</FormControl.Label>
              <Input
                placeholder="What will you discuss or review?"
                value={newFollowUp.message}
                onChangeText={(value) => setNewFollowUp({ ...newFollowUp, message: value })}
              />
            </FormControl>

            <Button
              onPress={addFollowUp}
              leftIcon={<Icon as={MaterialCommunityIcons} name="plus" />}
              mt={2}
            >
              Add Follow-Up
            </Button>
          </VStack>
        </Box>

        {/* Scheduled Follow-Ups */}
        <Box>
          <HStack justifyContent="space-between" alignItems="center" mb={2}>
            <Text fontWeight="500" fontSize="sm">Scheduled Follow-Ups</Text>
            <Badge>{wizardState.followUps.length}</Badge>
          </HStack>

          {wizardState.followUps.length > 0 ? (
            <VStack space={2}>
              {wizardState.followUps
                .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
                .map((followUp) => (
                  <Box
                    key={followUp.id}
                    borderWidth={1}
                    borderColor="gray.200"
                    borderRadius="md"
                    p={3}
                  >
                    <HStack justifyContent="space-between" alignItems="flex-start">
                      <HStack space={2} flex={1}>
                        <Icon
                          as={MaterialCommunityIcons}
                          name={getTypeIcon(followUp.type)}
                          size="sm"
                          color={`${getTypeColor(followUp.type)}.500`}
                        />
                        <VStack flex={1}>
                          <Text fontWeight="500" fontSize="sm">{followUp.description}</Text>
                          <HStack space={2} mt={1} flexWrap="wrap">
                            <Badge colorScheme={getTypeColor(followUp.type)} variant="subtle" size="sm">
                              {followUp.type.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" size="sm">
                              <Icon as={MaterialCommunityIcons} name="calendar" size="xs" mr={1} />
                              {new Date(followUp.scheduledDate).toLocaleDateString()}
                            </Badge>
                            <Badge variant="outline" size="sm">
                              <Icon as={MaterialCommunityIcons} name="clock-outline" size="xs" mr={1} />
                              {followUp.duration} min
                            </Badge>
                          </HStack>
                        </VStack>
                      </HStack>
                      <IconButton
                        icon={<Icon as={MaterialCommunityIcons} name="close" />}
                        size="sm"
                        variant="ghost"
                        onPress={() => removeFollowUp(followUp.id)}
                      />
                    </HStack>
                  </Box>
                ))}
            </VStack>
          ) : (
            <Box py={6} alignItems="center" bg="gray.50" borderRadius="md">
              <Icon as={MaterialCommunityIcons} name="calendar-blank-outline" size="lg" color="gray.300" mb={2} />
              <Text color="gray.500" fontSize="sm">No follow-ups scheduled yet</Text>
              <Text color="gray.400" fontSize="xs">Use quick presets or add custom follow-ups</Text>
            </Box>
          )}
        </Box>
      </VStack>
    </ScrollView>
  );
};
