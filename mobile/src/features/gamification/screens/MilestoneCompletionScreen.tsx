/**
 * MilestoneCompletionScreen.tsx
 *
 * Migrated from: src/pages/MilestoneCompletion.tsx
 * Feature: gamification
 *
 * A simplified React Native version of the milestone completion screen.
 * Celebrates completed milestones with rewards display.
 */

import React from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Center,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router, useRoute } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

export default function MilestoneCompletion() {
  const { t } = useI18n();
  const route = useRoute();
  const milestoneId = route.params.id as string;

  // Mock milestone data
  const milestone = {
    id: milestoneId || '1',
    title: t('gamification:milestones.completed', 'Milestone Completed!'),
    description: t('gamification:milestones.description', 'You have achieved a new milestone'),
    points: 500,
    badge: 'star',
    rewards: [
      { id: '1', name: t('gamification:rewards.points', 'Points'), value: '500' },
      { id: '2', name: t('gamification:rewards.badge', 'Badge'), value: 'Gold Star' },
    ],
  };

  return (
    <ScrollView>
      <VStack space={6} p={4}>
        {/* Celebration Header */}
        <Center>
          <VStack space={4} alignItems="center">
            <Box
              bg="yellow.100"
              p={6}
              borderRadius="full"
              borderWidth={4}
              borderColor="yellow.400"
            >
              <Icon as={Ionicons} name="trophy" size="4xl" color="yellow.600" />
            </Box>

            <VStack space={2} alignItems="center">
              <Heading size="xl" textAlign="center">
                {t('gamification:milestones.congratulations', 'Congratulations!')}
              </Heading>
              <Text fontSize="lg" textAlign="center" color="gray.600">
                {milestone.title}
              </Text>
            </VStack>
          </VStack>
        </Center>

        <Divider />

        {/* Milestone Details */}
        <Box bg="white" p={4} borderRadius="lg" shadow={2}>
          <VStack space={3}>
            <Heading size="md">
              {t('gamification:milestones.details', 'Milestone Details')}
            </Heading>
            <Text color="gray.600">{milestone.description}</Text>

            <HStack space={2} flexWrap="wrap">
              <Badge colorScheme="success" variant="solid">
                +{milestone.points} {t('gamification:points', 'Points')}
              </Badge>
              <Badge colorScheme="warning" variant="outline">
                {milestone.badge}
              </Badge>
            </HStack>
          </VStack>
        </Box>

        <Divider />

        {/* Rewards */}
        <VStack space={3}>
          <Heading size="md">{t('gamification:rewards.title', 'Rewards Earned')}</Heading>

          {milestone.rewards.map((reward) => (
            <Box key={reward.id} bg="primary.50" p={3} borderRadius="md">
              <HStack justifyContent="space-between" alignItems="center">
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="gift" size="md" color="primary.600" />
                  <Text fontWeight="medium">{reward.name}</Text>
                </HStack>
                <Text fontWeight="bold" color="primary.600">
                  {reward.value}
                </Text>
              </HStack>
            </Box>
          ))}
        </VStack>

        <Divider />

        {/* Actions */}
        <VStack space={2}>
          <Button
            onPress={() => router.push('/achievements')}
            leftIcon={<Icon as={Ionicons} name="trophy-outline" />}
          >
            {t('gamification:viewAchievements', 'View All Achievements')}
          </Button>

          <Button
            variant="outline"
            onPress={() => router.push('/dashboard')}
            leftIcon={<Icon as={Ionicons} name="home-outline" />}
          >
            {t('common:buttons.backToDashboard', 'Back to Dashboard')}
          </Button>
        </VStack>

        {/* Share Section */}
        <Box bg="info.50" p={4} borderRadius="lg">
          <VStack space={2}>
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="share-social" size="md" color="info.600" />
              <Heading size="sm">
                {t('gamification:shareSuccess', 'Share Your Success')}
              </Heading>
            </HStack>
            <Text fontSize="sm" color="gray.600">
              {t('gamification:shareDescription', 'Let your family know about your achievement!')}
            </Text>
            <Button size="sm" variant="outline" colorScheme="info">
              {t('common:buttons.share', 'Share')}
            </Button>
          </VStack>
        </Box>
      </VStack>
    </ScrollView>
  );
}
