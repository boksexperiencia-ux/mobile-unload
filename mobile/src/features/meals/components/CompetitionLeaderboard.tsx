import React from 'react';
import { Box, HStack, VStack, Text, Icon, Avatar, Badge } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FamilyCompetition } from '../types/gamification';

interface CompetitionLeaderboardProps {
  competition: FamilyCompetition;
  currentUserId: string;
}

/**
 * Competition Leaderboard Component
 * Displays ranked list of participants
 */
export const CompetitionLeaderboard: React.FC<CompetitionLeaderboardProps> = ({
  competition,
  currentUserId,
}) => {
  const sortedLeaderboard = [...competition.leaderboard].sort((a, b) => a.rank - b.rank);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return { name: 'trophy', color: 'yellow.600' };
      case 2:
        return { name: 'medal', color: 'gray.500' };
      case 3:
        return { name: 'medal', color: 'orange.600' };
      default:
        return { name: 'account', color: 'gray.400' };
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'yellow.500';
      case 2:
        return 'gray.400';
      case 3:
        return 'orange.500';
      default:
        return 'gray.600';
    }
  };

  return (
    <VStack space={2}>
      {sortedLeaderboard.map((entry) => {
        const isCurrentUser = entry.userId === currentUserId;
        const rankIcon = getRankIcon(entry.rank);
        const badgeColor = getRankBadgeColor(entry.rank);

        return (
          <Box
            key={entry.userId}
            bg={isCurrentUser ? 'primary.50' : 'white'}
            borderWidth={isCurrentUser ? 2 : 1}
            borderColor={isCurrentUser ? 'primary.500' : 'gray.200'}
            borderRadius="lg"
            p={3}
          >
            <HStack space={3} alignItems="center">
              {/* Rank */}
              <Box width={10} alignItems="center">
                {entry.rank <= 3 ? (
                  <Icon
                    as={MaterialCommunityIcons}
                    name={rankIcon.name as any}
                    size="lg"
                    color={rankIcon.color}
                  />
                ) : (
                  <Text fontSize="lg" fontWeight="bold" color="gray.600">
                    {entry.rank}
                  </Text>
                )}
              </Box>

              {/* Avatar */}
              <Avatar
                size="sm"
                source={entry.avatar ? { uri: entry.avatar } : undefined}
                bg="primary.500"
              >
                {entry.userName.charAt(0).toUpperCase()}
              </Avatar>

              {/* Name */}
              <VStack flex={1}>
                <HStack space={2} alignItems="center">
                  <Text
                    fontSize="md"
                    fontWeight={isCurrentUser ? 'bold' : '600'}
                    color={isCurrentUser ? 'primary.700' : 'gray.800'}
                  >
                    {entry.userName}
                  </Text>
                  {isCurrentUser && (
                    <Badge
                      bg="primary.500"
                      _text={{ color: 'white', fontSize: '2xs', fontWeight: 'bold' }}
                      borderRadius="sm"
                    >
                      You
                    </Badge>
                  )}
                </HStack>
                <Text fontSize="xs" color="gray.500">
                  Last updated: {new Date(entry.lastUpdated).toLocaleDateString()}
                </Text>
              </VStack>

              {/* Score */}
              <VStack alignItems="flex-end">
                <Text fontSize="xl" fontWeight="bold" color={badgeColor}>
                  {entry.score}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  points
                </Text>
              </VStack>
            </HStack>
          </Box>
        );
      })}
    </VStack>
  );
};
