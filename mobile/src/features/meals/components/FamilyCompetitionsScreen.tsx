import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Button,
  Icon,
  Select,
  Modal,
  Input,
  TextArea,
  Center,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppSelector, useAppDispatch } from '@/store';
import { createCompetition } from '../store/mealStatsSlice';
import { COMPETITION_TYPES, type CompetitionTypeKey } from '../constants/gamification';
import { FamilyCompetition } from '../types/gamification';
import { CompetitionCard } from './CompetitionCard';
import { CompetitionLeaderboard } from './CompetitionLeaderboard';

type FilterType = 'all' | 'active' | 'upcoming' | 'completed';

/**
 * Family Competitions Screen
 * Browse and manage family cooking competitions
 */
export const FamilyCompetitionsScreen: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const currentUserId = useAppSelector((state) => state.auth?.user?.id || 'user-001');
  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');
  const familyMembers = useAppSelector((state) => state.family.members || []);
  const competitions = useAppSelector((state) => state.mealStats.competitions || []);

  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedCompetition, setSelectedCompetition] = useState<FamilyCompetition | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newCompetitionType, setNewCompetitionType] = useState<CompetitionTypeKey>('WEEKLY_COOKING');

  // Filter competitions
  const filteredCompetitions = useMemo(() => {
    if (filter === 'all') return competitions;
    return competitions.filter((c) => c.status === filter);
  }, [competitions, filter]);

  const activeCount = competitions.filter((c) => c.status === 'active').length;
  const upcomingCount = competitions.filter((c) => c.status === 'upcoming').length;

  const handleCreateCompetition = () => {
    const competitionType = COMPETITION_TYPES[newCompetitionType];
    const now = new Date();
    const endDate = new Date(now.getTime() + competitionType.duration * 24 * 60 * 60 * 1000);

    const newCompetition: FamilyCompetition = {
      id: `comp_${Date.now()}`,
      familyId,
      type: newCompetitionType,
      name: competitionType.name,
      description: competitionType.description,
      status: 'active',
      startDate: now.toISOString(),
      endDate: endDate.toISOString(),
      duration: competitionType.duration,
      participants: familyMembers.map((member) => ({
        userId: member.id,
        userName: member.name,
        avatar: member.avatar,
        joinedAt: now.toISOString(),
        status: 'active',
      })),
      createdBy: currentUserId,
      metric: competitionType.metric,
      minParticipants: competitionType.minParticipants,
      maxParticipants: competitionType.maxParticipants,
      isPublic: true,
      rewards: [
        { place: 1, xp: 500, tickets: 50, badge: 'competition_winner' },
        { place: 2, xp: 300, tickets: 30 },
        { place: 3, xp: 150, tickets: 15 },
      ],
      leaderboard: familyMembers.map((member, index) => ({
        userId: member.id,
        userName: member.name,
        avatar: member.avatar,
        rank: index + 1,
        score: 0,
        lastUpdated: now.toISOString(),
      })),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    dispatch(createCompetition(newCompetition));
    setCreateModalOpen(false);
  };

  return (
    <Box flex={1} bg="white">
      {/* Header */}
      <Box bg="primary.500" px={4} pt={6} pb={4}>
        <VStack space={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="white">
              {t('meals.competitions.title')}
            </Text>
            <Button
              size="sm"
              variant="outline"
              borderColor="white"
              _text={{ color: 'white', fontWeight: 'bold' }}
              leftIcon={
                <Icon as={MaterialCommunityIcons} name="plus" size="sm" color="white" />
              }
              onPress={() => setCreateModalOpen(true)}
            >
              {t('meals.competitions.createCompetition')}
            </Button>
          </HStack>

          <HStack space={3}>
            <Box flex={1} bg="primary.600" borderRadius="lg" p={3}>
              <Text fontSize="xs" color="primary.100">
                {t('meals.competitions.active')}
              </Text>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {activeCount}
              </Text>
            </Box>
            <Box flex={1} bg="primary.600" borderRadius="lg" p={3}>
              <Text fontSize="xs" color="primary.100">
                {t('meals.competitions.upcoming')}
              </Text>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {upcomingCount}
              </Text>
            </Box>
          </HStack>
        </VStack>
      </Box>

      {/* Filter */}
      <Box px={4} py={3} bg="gray.50" borderBottomWidth={1} borderBottomColor="gray.200">
        <Select
          selectedValue={filter}
          onValueChange={(value) => setFilter(value as FilterType)}
          fontSize="sm"
          _selectedItem={{
            bg: 'primary.100',
            endIcon: <Icon as={MaterialCommunityIcons} name="check" size="sm" />,
          }}
        >
          <Select.Item label={t('meals.all')} value="all" />
          <Select.Item label={t('meals.competitions.active')} value="active" />
          <Select.Item label={t('meals.competitions.upcoming')} value="upcoming" />
          <Select.Item label={t('meals.competitions.completed')} value="completed" />
        </Select>
      </Box>

      {/* Competition List */}
      <ScrollView flex={1} px={4} py={4}>
        {filteredCompetitions.length === 0 ? (
          <Center py={10}>
            <Icon
              as={MaterialCommunityIcons}
              name="trophy-outline"
              size="4xl"
              color="gray.300"
            />
            <Text mt={4} fontSize="md" color="gray.500" textAlign="center">
              {t('meals.competitions.noCompetitions')}
            </Text>
            <Text fontSize="sm" color="gray.400" textAlign="center" mt={2}>
              Create a new competition to challenge your family!
            </Text>
          </Center>
        ) : (
          <VStack space={0}>
            {filteredCompetitions.map((competition) => (
              <CompetitionCard
                key={competition.id}
                competition={competition}
                currentUserId={currentUserId}
                onPress={() => setSelectedCompetition(competition)}
              />
            ))}
          </VStack>
        )}
      </ScrollView>

      {/* Create Competition Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        size="lg"
      >
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{t('meals.competitions.createCompetition')}</Modal.Header>
          <Modal.Body>
            <VStack space={4}>
              <VStack space={2}>
                <Text fontSize="sm" fontWeight="600" color="gray.700">
                  {t('meals.mealPlans.mealType')}
                </Text>
                <Select
                  selectedValue={newCompetitionType}
                  onValueChange={(value) => setNewCompetitionType(value as CompetitionTypeKey)}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <Icon as={MaterialCommunityIcons} name="check" size="sm" />,
                  }}
                >
                  {Object.entries(COMPETITION_TYPES).map(([key, type]) => (
                    <Select.Item key={key} label={type.name} value={key} />
                  ))}
                </Select>
                <Text fontSize="xs" color="gray.500">
                  {COMPETITION_TYPES[newCompetitionType].description}
                </Text>
              </VStack>

              <Box bg="blue.50" p={3} borderRadius="md">
                <HStack space={2} alignItems="center" mb={2}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="information"
                    size="sm"
                    color="blue.600"
                  />
                  <Text fontSize="sm" fontWeight="600" color="blue.900">
                    Competition Details
                  </Text>
                </HStack>
                <VStack space={1}>
                  <Text fontSize="xs" color="blue.700">
                    Duration: {COMPETITION_TYPES[newCompetitionType].duration} {t('meals.streaks.day', { count: COMPETITION_TYPES[newCompetitionType].duration })}
                  </Text>
                  <Text fontSize="xs" color="blue.700">
                    {t('meals.competitions.participants')}: {familyMembers.length} family members
                  </Text>
                  <Text fontSize="xs" color="blue.700">
                    {t('meals.competitions.prize')}: 1st (+500 XP), 2nd (+300 XP), 3rd (+150 XP)
                  </Text>
                </VStack>
              </Box>
            </VStack>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button
                variant="ghost"
                onPress={() => setCreateModalOpen(false)}
              >
                {t('meals.reset')}
              </Button>
              <Button onPress={handleCreateCompetition}>
                {t('meals.competitions.createCompetition')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>

      {/* Competition Detail Modal */}
      {selectedCompetition && (
        <Modal
          isOpen={!!selectedCompetition}
          onClose={() => setSelectedCompetition(null)}
          size="xl"
        >
          <Modal.Content>
            <Modal.CloseButton />
            <Modal.Header>{selectedCompetition.name}</Modal.Header>
            <Modal.Body>
              <VStack space={4}>
                <Text fontSize="sm" color="gray.600">
                  {selectedCompetition.description}
                </Text>

                <Divider />

                <VStack space={2}>
                  <Text fontSize="md" fontWeight="bold" color="gray.800">
                    {t('meals.competitions.leaderboard')}
                  </Text>
                  <CompetitionLeaderboard
                    competition={selectedCompetition}
                    currentUserId={currentUserId}
                  />
                </VStack>

                {selectedCompetition.rewards.length > 0 && (
                  <>
                    <Divider />
                    <VStack space={2}>
                      <Text fontSize="md" fontWeight="bold" color="gray.800">
                        {t('meals.competitions.prize')}
                      </Text>
                      {selectedCompetition.rewards.map((reward) => (
                        <HStack
                          key={reward.place}
                          space={3}
                          bg="yellow.50"
                          p={3}
                          borderRadius="md"
                          alignItems="center"
                        >
                          <Icon
                            as={MaterialCommunityIcons}
                            name={
                              reward.place === 1
                                ? 'trophy'
                                : reward.place === 2
                                ? 'medal'
                                : 'medal-outline'
                            }
                            size="md"
                            color="yellow.600"
                          />
                          <VStack flex={1}>
                            <Text fontSize="sm" fontWeight="600" color="gray.800">
                              {reward.place}
                              {reward.place === 1 ? 'st' : reward.place === 2 ? 'nd' : 'rd'} Place
                            </Text>
                            <Text fontSize="xs" color="gray.600">
                              +{reward.xp} XP
                              {reward.tickets && ` • ${reward.tickets} tickets`}
                            </Text>
                          </VStack>
                        </HStack>
                      ))}
                    </VStack>
                  </>
                )}
              </VStack>
            </Modal.Body>
          </Modal.Content>
        </Modal>
      )}
    </Box>
  );
};
