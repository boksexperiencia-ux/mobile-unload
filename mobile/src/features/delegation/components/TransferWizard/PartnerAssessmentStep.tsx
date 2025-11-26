/**
 * Partner Assessment Step
 *
 * Second step - select partner and assess their capability for the transfer
 */

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Text,
  Radio,
  Badge,
  Icon,
  Progress,
  Divider,
  Avatar,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { TransferWizardState, PartnerProfile } from '../../types/transfer';

interface PartnerAssessmentStepProps {
  wizardState: TransferWizardState;
  onUpdate: (updates: Partial<TransferWizardState>) => void;
}

// Mock partner data - in production, this would come from Redux or API
const MOCK_PARTNERS: PartnerProfile[] = [
  {
    id: 'partner-1',
    name: 'Alex Johnson',
    email: 'alex@example.com',
    avatar: undefined,
    availability: {
      weeklyHours: 20,
      timeSlots: {},
      blackoutDates: [],
    },
    capabilities: [],
    experienceLevels: {} as Record<string, any>,
    skills: [
      { skill: 'Cooking', level: 'intermediate', lastAssessed: '2024-01-15', confidence: 75, completedTasks: 12, successRate: 92 },
      { skill: 'Childcare', level: 'advanced', lastAssessed: '2024-01-10', confidence: 90, completedTasks: 25, successRate: 95 },
    ],
    preferences: {
      preferredCategories: ['Childcare', 'Meals'],
      avoidCategories: ['Finance'],
      preferredTimeOfDay: 'evening',
      maxTasksPerDay: 3,
      reminderFrequency: 'daily',
      communicationStyle: 'detailed',
    },
    performanceHistory: {
      tasksCompleted: 37,
      onTimeRate: 92,
      qualityScore: 4.5,
      reliabilityScore: 88,
      strongAreas: ['Childcare', 'Meals'],
      improvementAreas: ['Time management'],
    },
    currentLoad: 45,
    maxCapacity: 10,
    trainingNeeds: ['Budget management'],
  },
  {
    id: 'partner-2',
    name: 'Sam Martinez',
    email: 'sam@example.com',
    availability: {
      weeklyHours: 15,
      timeSlots: {},
      blackoutDates: [],
    },
    capabilities: [],
    experienceLevels: {} as Record<string, any>,
    skills: [
      { skill: 'Household', level: 'beginner', lastAssessed: '2024-01-20', confidence: 60, completedTasks: 5, successRate: 80 },
      { skill: 'Finance', level: 'intermediate', lastAssessed: '2024-01-18', confidence: 70, completedTasks: 8, successRate: 88 },
    ],
    preferences: {
      preferredCategories: ['Household', 'Finance'],
      avoidCategories: ['Cooking'],
      preferredTimeOfDay: 'morning',
      maxTasksPerDay: 2,
      reminderFrequency: 'weekly',
      communicationStyle: 'brief',
    },
    performanceHistory: {
      tasksCompleted: 13,
      onTimeRate: 85,
      qualityScore: 4.0,
      reliabilityScore: 82,
      strongAreas: ['Organization', 'Planning'],
      improvementAreas: ['Cooking', 'Meal planning'],
    },
    currentLoad: 30,
    maxCapacity: 8,
    trainingNeeds: ['Meal preparation'],
  },
];

export const PartnerAssessmentStep: React.FC<PartnerAssessmentStepProps> = ({
  wizardState,
  onUpdate,
}) => {
  const { t } = useTranslation();
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    wizardState.selectedPartner?.id || ''
  );

  const handleSelectPartner = (partnerId: string) => {
    const partner = MOCK_PARTNERS.find(p => p.id === partnerId);
    if (partner) {
      setSelectedPartnerId(partnerId);
      onUpdate({ selectedPartner: partner });
    }
  };

  const getLoadColor = (load: number) => {
    if (load < 40) return 'success';
    if (load < 70) return 'warning';
    return 'error';
  };

  const getSkillLevelColor = (level: string) => {
    switch (level) {
      case 'expert':
        return 'purple';
      case 'advanced':
        return 'blue';
      case 'intermediate':
        return 'teal';
      default:
        return 'gray';
    }
  };

  const calculateCompatibility = (partner: PartnerProfile): number => {
    // Calculate compatibility score based on:
    // 1. Current load (lower is better)
    // 2. Skills matching task categories
    // 3. Performance history

    const loadScore = (100 - partner.currentLoad) / 2; // Max 50 points

    const selectedTasks = wizardState.selectedTasks.filter(t => t.selected);
    const taskCategories = new Set(selectedTasks.map(t => t.category));

    const skillMatches = (partner.skills || []).filter(s =>
      Array.from(taskCategories).some(cat => cat.toLowerCase().includes((s.skill || '').toLowerCase()))
    );
    const skillScore = (skillMatches.length / Math.max(taskCategories.size, 1)) * 30; // Max 30 points

    const performanceScore = ((partner.performanceHistory?.reliabilityScore || 0) / 100) * 20; // Max 20 points

    return Math.round(loadScore + skillScore + performanceScore);
  };

  const renderPartnerCard = (partner: PartnerProfile) => {
    const compatibility = calculateCompatibility(partner);
    const isSelected = selectedPartnerId === partner.id;

    return (
      <Box
        key={partner.id}
        borderWidth={isSelected ? 2 : 1}
        borderColor={isSelected ? 'primary.500' : 'gray.200'}
        borderRadius="lg"
        p={4}
        mb={3}
        bg={isSelected ? 'primary.50' : 'white'}
      >
        <Radio.Group
          name="partnerSelection"
          value={selectedPartnerId}
          onChange={handleSelectPartner}
        >
          <Radio value={partner.id} accessibilityLabel={`Select ${partner.name}`}>
            <VStack space={3} ml={2} flex={1}>
              {/* Partner Header */}
              <HStack space={3} alignItems="center">
                <Avatar bg="primary.500" size="md">
                  {partner.name.charAt(0)}
                </Avatar>
                <VStack flex={1}>
                  <Text fontWeight="600" fontSize="md">
                    {partner.name}
                  </Text>
                  <Text fontSize="xs" color="gray.600">
                    {partner.email}
                  </Text>
                </VStack>
                <Badge colorScheme={compatibility >= 70 ? 'success' : compatibility >= 50 ? 'warning' : 'error'}>
                  {compatibility}% Match
                </Badge>
              </HStack>

              <Divider />

              {/* Current Load */}
              <VStack space={1}>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" fontWeight="500">Current Load</Text>
                  <Text fontSize="sm" color="gray.600">{partner.currentLoad}%</Text>
                </HStack>
                <Progress value={partner.currentLoad} colorScheme={getLoadColor(partner.currentLoad)} />
                <Text fontSize="xs" color="gray.500">
                  {partner.performanceHistory?.tasksCompleted || 0} tasks completed • {partner.performanceHistory?.onTimeRate || 0}% on-time rate
                </Text>
              </VStack>

              {/* Skills */}
              <VStack space={1}>
                <Text fontSize="sm" fontWeight="500">Skills</Text>
                <HStack space={1} flexWrap="wrap">
                  {(partner.skills || []).map(skill => (
                    <Badge
                      key={skill.skill}
                      colorScheme={getSkillLevelColor(skill.level)}
                      variant="subtle"
                      mb={1}
                    >
                      {skill.skill} ({skill.level})
                    </Badge>
                  ))}
                  {(partner.skills || []).length === 0 && (
                    <Text fontSize="xs" color="gray.500">No skills assessed yet</Text>
                  )}
                </HStack>
              </VStack>

              {/* Performance Metrics */}
              <HStack space={4}>
                <VStack flex={1} alignItems="center" bg="gray.50" p={2} borderRadius="md">
                  <Text fontSize="xs" color="gray.600">Quality</Text>
                  <HStack alignItems="center">
                    <Icon as={MaterialCommunityIcons} name="star" size="xs" color="warning.500" />
                    <Text fontWeight="600">{(partner.performanceHistory?.qualityScore || 0).toFixed(1)}</Text>
                  </HStack>
                </VStack>
                <VStack flex={1} alignItems="center" bg="gray.50" p={2} borderRadius="md">
                  <Text fontSize="xs" color="gray.600">Reliability</Text>
                  <Text fontWeight="600">{partner.performanceHistory?.reliabilityScore || 0}</Text>
                </VStack>
                <VStack flex={1} alignItems="center" bg="gray.50" p={2} borderRadius="md">
                  <Text fontSize="xs" color="gray.600">Availability</Text>
                  <Text fontWeight="600">{partner.availability.weeklyHours}h/wk</Text>
                </VStack>
              </HStack>

              {/* Strong Areas */}
              {(partner.performanceHistory?.strongAreas || []).length > 0 && (
                <HStack alignItems="flex-start" space={2}>
                  <Icon as={MaterialCommunityIcons} name="check-circle" size="sm" color="success.500" />
                  <VStack flex={1}>
                    <Text fontSize="xs" fontWeight="500" color="success.700">Strong in:</Text>
                    <Text fontSize="xs" color="success.600">
                      {(partner.performanceHistory?.strongAreas || []).join(', ')}
                    </Text>
                  </VStack>
                </HStack>
              )}

              {/* Training Needs */}
              {(partner.trainingNeeds || []).length > 0 && (
                <HStack alignItems="flex-start" space={2}>
                  <Icon as={MaterialCommunityIcons} name="school-outline" size="sm" color="info.500" />
                  <VStack flex={1}>
                    <Text fontSize="xs" fontWeight="500" color="info.700">May need training:</Text>
                    <Text fontSize="xs" color="info.600">
                      {(partner.trainingNeeds || []).join(', ')}
                    </Text>
                  </VStack>
                </HStack>
              )}
            </VStack>
          </Radio>
        </Radio.Group>
      </Box>
    );
  };

  return (
    <ScrollView>
      <VStack space={3} pb={4}>
        {/* Info Banner */}
        <Box bg="blue.50" p={3} borderRadius="md">
          <HStack space={2} alignItems="flex-start">
            <Icon as={MaterialCommunityIcons} name="information-outline" size="sm" color="blue.600" />
            <VStack flex={1}>
              <Text fontSize="sm" color="blue.700" fontWeight="500">
                {t('delegation:transfer.partnerAssessmentInfo')}
              </Text>
              <Text fontSize="xs" color="blue.600" mt={1}>
                Select a partner who has the availability, skills, and capacity to take on these tasks successfully.
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Selected Tasks Summary */}
        {wizardState.selectedTasks.filter(t => t.selected).length > 0 && (
          <Box bg="gray.50" p={3} borderRadius="md">
            <Heading size="xs" mb={2}>Transferring {wizardState.selectedTasks.filter(t => t.selected).length} Tasks</Heading>
            <HStack space={1} flexWrap="wrap">
              {Array.from(new Set(wizardState.selectedTasks.filter(t => t.selected).map(t => t.category))).map(cat => (
                <Badge key={cat} variant="outline" mb={1}>
                  {cat}
                </Badge>
              ))}
            </HStack>
          </Box>
        )}

        {/* Partner List */}
        {MOCK_PARTNERS.map(renderPartnerCard)}

        {/* No Partners Message */}
        {MOCK_PARTNERS.length === 0 && (
          <Box py={8} alignItems="center">
            <Icon
              as={MaterialCommunityIcons}
              name="account-multiple-outline"
              size="3xl"
              color="gray.300"
              mb={2}
            />
            <Text color="gray.500">{t('delegation:transfer.noPartnersAvailable')}</Text>
          </Box>
        )}
      </VStack>
    </ScrollView>
  );
};
