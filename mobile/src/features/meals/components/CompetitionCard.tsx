import React from 'react';
import { Box, HStack, VStack, Text, Icon, Badge, Progress, Pressable } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { FamilyCompetition } from '../types/gamification';
import { format, differenceInDays } from 'date-fns';

interface CompetitionCardProps {
  competition: FamilyCompetition;
  currentUserId: string;
  onPress?: () => void;
}

/**
 * Competition Card Component
 * Displays a single competition with status and user's rank
 */
export const CompetitionCard: React.FC<CompetitionCardProps> = ({
  competition,
  currentUserId,
  onPress,
}) => {
  const { t } = useTranslation();
  const isActive = competition.status === 'active';
  const isUpcoming = competition.status === 'upcoming';
  const isCompleted = competition.status === 'completed';

  const daysRemaining = differenceInDays(
    new Date(competition.endDate),
    new Date()
  );

  const userEntry = competition.leaderboard.find(
    (entry) => entry.userId === currentUserId
  );

  const userRank = userEntry?.rank || '-';
  const userScore = userEntry?.score || 0;

  const statusColor = {
    active: 'green',
    upcoming: 'blue',
    completed: 'gray',
    cancelled: 'red',
  }[competition.status];

  return (
    <Pressable onPress={onPress}>
      {({ isPressed }) => (
        <Box
          bg="white"
          borderRadius="lg"
          borderWidth={2}
          borderColor={isActive ? 'primary.500' : 'gray.200'}
          p={4}
          mb={3}
          shadow={isActive ? 3 : 1}
          style={{ transform: [{ scale: isPressed ? 0.98 : 1 }] }}
        >
          <VStack space={3}>
            {/* Header */}
            <HStack justifyContent="space-between" alignItems="flex-start">
              <HStack space={3} flex={1} alignItems="center">
                <Box bg={`${statusColor}.100`} borderRadius="full" p={3}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name={competition.type.includes('cooking') ? 'chef-hat' : 'trophy'}
                    size="md"
                    color={`${statusColor}.600`}
                  />
                </Box>
                <VStack flex={1}>
                  <Text fontSize="md" fontWeight="bold" color="gray.800">
                    {competition.name}
                  </Text>
                  <Text fontSize="xs" color="gray.500" numberOfLines={2}>
                    {competition.description}
                  </Text>
                </VStack>
              </HStack>

              <Badge
                bg={`${statusColor}.500`}
                _text={{
                  color: 'white',
                  fontSize: 'xs',
                  fontWeight: 'bold',
                  textTransform: 'capitalize',
                }}
                borderRadius="md"
              >
                {competition.status}
              </Badge>
            </HStack>

            {/* Time Info */}
            <HStack space={2} alignItems="center" bg="gray.50" borderRadius="md" p={2}>
              <Icon
                as={MaterialCommunityIcons}
                name="clock-outline"
                size="sm"
                color="gray.600"
              />
              {isActive && (
                <Text fontSize="xs" color="gray.700">
                  {t('meals.competitions.endsIn')} {daysRemaining} {t('meals.streaks.day', { count: daysRemaining })}
                </Text>
              )}
              {isUpcoming && (
                <Text fontSize="xs" color="gray.700">
                  {t('meals.competitions.startDate')}: {format(new Date(competition.startDate), 'MMM d')}
                </Text>
              )}
              {isCompleted && (
                <Text fontSize="xs" color="gray.700">
                  {t('meals.competitions.endDate')}: {format(new Date(competition.endDate), 'MMM d')}
                </Text>
              )}
            </HStack>

            {/* Participants */}
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space={2} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="account-group"
                  size="sm"
                  color="gray.600"
                />
                <Text fontSize="xs" color="gray.600">
                  {competition.participants.length} {t('meals.competitions.participants')}
                </Text>
              </HStack>

              {isActive && userEntry && (
                <HStack space={2} alignItems="center">
                  <Badge
                    bg={userRank === 1 ? 'yellow.500' : 'gray.500'}
                    borderRadius="md"
                    _text={{ color: 'white', fontSize: 'xs', fontWeight: 'bold' }}
                  >
                    #{userRank}
                  </Badge>
                  <Text fontSize="xs" fontWeight="600" color="gray.700">
                    {userScore} {t('meals.competitions.points')}
                  </Text>
                </HStack>
              )}
            </HStack>

            {/* Progress for active competitions */}
            {isActive && (
              <VStack space={1}>
                <HStack justifyContent="space-between">
                  <Text fontSize="xs" color="gray.500">
                    {t('meals.achievements.progress')}
                  </Text>
                  <Text fontSize="xs" color="gray.600" fontWeight="600">
                    Day {competition.duration - daysRemaining + 1}/{competition.duration}
                  </Text>
                </HStack>
                <Progress
                  value={((competition.duration - daysRemaining + 1) / competition.duration) * 100}
                  bg="gray.200"
                  _filledTrack={{ bg: 'primary.500' }}
                  size="sm"
                />
              </VStack>
            )}

            {/* Rewards Preview */}
            {competition.rewards.length > 0 && (
              <HStack space={2} bg="yellow.50" borderRadius="md" p={2} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="gift"
                  size="sm"
                  color="yellow.600"
                />
                <Text fontSize="xs" color="yellow.800">
                  {t('meals.competitions.winner')}: +{competition.rewards[0].xp} XP
                  {competition.rewards[0].tickets && ` • ${competition.rewards[0].tickets} tickets`}
                </Text>
              </HStack>
            )}
          </VStack>
        </Box>
      )}
    </Pressable>
  );
};
