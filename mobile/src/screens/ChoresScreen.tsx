import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Pressable,
  Heading,
  Center,
  Fab,
  useTheme,
  Badge,
  Progress,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Animated, Dimensions, Modal as RNModal, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';

const { width: screenWidth } = Dimensions.get('window');

interface Chore {
  id: string;
  title: string;
  description: string;
  area: string;
  type: 'obligatory' | 'optional' | 'external';
  priority: 'low' | 'medium' | 'high';
  assignedTo: string;
  reward: {
    xp: number;
    coins: number;
    tickets: number;
  };
  status: 'pending' | 'completed';
}

const MOCK_CHORES: Chore[] = [
  {
    id: '1',
    title: 'Limpiar la cocina',
    description: 'Lavar platos y limpiar encimeras',
    area: 'kitchen',
    type: 'obligatory',
    priority: 'high',
    assignedTo: 'María',
    reward: { xp: 30, coins: 0, tickets: 0 },
    status: 'pending',
  },
  {
    id: '2',
    title: 'Limpiar el baño',
    description: 'Limpiar espejo, inodoro y bañera',
    area: 'bathroom',
    type: 'optional',
    priority: 'medium',
    assignedTo: 'Juan',
    reward: { xp: 0, coins: 50, tickets: 2 },
    status: 'pending',
  },
  {
    id: '3',
    title: 'Barrer la sala',
    description: 'Barrer y recoger la sala',
    area: 'living_room',
    type: 'obligatory',
    priority: 'medium',
    assignedTo: 'Sofia',
    reward: { xp: 20, coins: 0, tickets: 0 },
    status: 'pending',
  },
];

export default function ChoresScreen() {
  const navigation = useNavigation();
  const theme = useTheme();
  const { t } = useI18n();
  const [chores, setChores] = useState<Chore[]>(MOCK_CHORES);
  const [filteredArea, setFilteredArea] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedChore, setSelectedChore] = useState<Chore | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const AREAS = [
    { id: 'kitchen', label: t('missions:chores.areas.kitchen', 'Kitchen'), emoji: '🍳', color: 'orange' },
    { id: 'bathroom', label: t('missions:chores.areas.bathroom', 'Bathroom'), emoji: '🚿', color: 'blue' },
    { id: 'living_room', label: t('missions:chores.areas.livingRoom', 'Living Room'), emoji: '🛋️', color: 'purple' },
    { id: 'bedroom', label: t('missions:chores.areas.bedroom', 'Bedroom'), emoji: '🛏️', color: 'indigo' },
    { id: 'laundry', label: t('missions:chores.areas.laundry', 'Laundry'), emoji: '🧺', color: 'green' },
    { id: 'exterior', label: t('missions:chores.areas.exterior', 'Exterior'), emoji: '🌳', color: 'lime' },
  ];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const filteredChores = filteredArea
    ? chores.filter(c => c.area === filteredArea)
    : chores;

  const pendingChores = filteredChores.filter(c => c.status === 'pending');
  const completedChores = filteredChores.filter(c => c.status === 'completed');
  const completionRate =
    chores.length > 0
      ? Math.round(
          (chores.filter(c => c.status === 'completed').length /
            chores.length) *
            100
        )
      : 0;

  const getAreaEmoji = (areaId: string) => {
    return AREAS.find(a => a.id === areaId)?.emoji || '📋';
  };

  const getAreaColor = (areaId: string) => {
    return AREAS.find(a => a.id === areaId)?.color || 'gray';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'obligatory':
        return 'red';
      case 'optional':
        return 'green';
      case 'external':
        return 'purple';
      default:
        return 'gray';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'obligatory':
        return t('missions:chores.types.obligatory', 'Obligatory');
      case 'optional':
        return t('missions:chores.types.optional', 'Optional');
      case 'external':
        return t('missions:chores.types.external', 'External');
      default:
        return type;
    }
  };

  const handleCompleteChore = (choreId: string) => {
    setChores(
      chores.map(c => (c.id === choreId ? { ...c, status: 'completed' } : c))
    );
    setSelectedChore(null);
  };

  const handleSelectChore = (chore: Chore) => {
    setSelectedChore(chore);
    setShowModal(true);
  };

  const stats = {
    total: chores.length,
    completed: chores.filter(c => c.status === 'completed').length,
    pending: pendingChores.length,
    obligatory: chores.filter(c => c.type === 'obligatory').length,
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['right', 'left', 'bottom']}>
      <Box flex={1} bg="white" safeArea>
        {/* Header */}
        <LinearGradient
          colors={['#3B82F6', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingBottom: 20 }}
        >
          <VStack space={2} px={4} pt={2}>
            <Heading color="white" size="xl" numberOfLines={1}>
              🏠 {t('missions:chores.title', 'Chores')}
            </Heading>
            <Text color="white:alpha.80" fontSize="sm">
              {t('missions:chores.subtitle', 'Keep the home organized and earn rewards')}
            </Text>
          </VStack>
        </LinearGradient>

        <ScrollView showsVerticalScrollIndicator={false} flex={1}>
          {/* Stats Cards */}
          <VStack space={3} px={4} pt={4}>
            {/* Progress Card */}
            <Box bg="blue.100" p={4} rounded="lg" shadow={1}>
              <HStack justifyContent="space-between" alignItems="center" mb={2}>
                <Text fontSize="sm" color="blue.800" fontWeight="bold">
                  {t('missions:chores.stats.overallProgress', 'Overall Progress')}
                </Text>
                <Badge bg="blue.600" rounded="full" px={2}>
                  <Text color="white" fontSize="xs" fontWeight="bold">
                    {completionRate}%
                  </Text>
                </Badge>
              </HStack>
              <Progress
                value={completionRate}
                bg="blue.200"
                _filledTrack={{ bg: 'blue.600' }}
                size="sm"
                rounded="full"
              />
              <Text fontSize="xs" color="blue.700" mt={2}>
                {t('missions:chores.stats.completedOf', '{{completed}} of {{total}} completed', { completed: stats.completed, total: stats.total })}
              </Text>
            </Box>

            {/* Stats Grid */}
            <HStack space={2}>
              <Box flex={1} bg="red.100" p={3} rounded="lg" shadow={1}>
                <Text fontSize="xs" color="red.700">
                  {t('missions:chores.stats.pending', 'Pending')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="red.800">
                  {stats.pending}
                </Text>
              </Box>
              <Box flex={1} bg="green.100" p={3} rounded="lg" shadow={1}>
                <Text fontSize="xs" color="green.700">
                  {t('missions:chores.stats.completed', 'Completed')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="green.800">
                  {stats.completed}
                </Text>
              </Box>
              <Box flex={1} bg="purple.100" p={3} rounded="lg" shadow={1}>
                <Text fontSize="xs" color="purple.700">
                  {t('missions:chores.stats.obligatory', 'Obligatory')}
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="purple.800">
                  {stats.obligatory}
                </Text>
              </Box>
            </HStack>

            {/* Area Filters */}
            <VStack space={2}>
              <Text fontSize="sm" fontWeight="bold" color="gray.800">
                {t('missions:chores.filters.filterByArea', 'Filter by Area')}
              </Text>
              <HStack space={2} flexWrap="wrap">
                <Pressable
                  onPress={() => setFilteredArea(null)}
                  px={3}
                  py={2}
                  rounded="full"
                  bg={filteredArea === null ? 'blue.600' : 'gray.200'}
                >
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color={filteredArea === null ? 'white' : 'gray.700'}
                  >
                    {t('missions:chores.areas.all', 'All')}
                  </Text>
                </Pressable>

                {AREAS.map(area => (
                  <Pressable
                    key={area.id}
                    onPress={() => setFilteredArea(area.id)}
                    px={3}
                    py={2}
                    rounded="full"
                    bg={filteredArea === area.id ? 'blue.600' : 'gray.200'}
                  >
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      color={filteredArea === area.id ? 'white' : 'gray.700'}
                    >
                      {area.emoji} {area.label}
                    </Text>
                  </Pressable>
                ))}
              </HStack>
            </VStack>

            {/* Pending Chores */}
            {pendingChores.length > 0 && (
              <VStack space={2}>
                <Heading size="md" color="gray.900">
                  📋 {t('missions:chores.sections.pending', 'Pending ({{count}})', { count: pendingChores.length })}
                </Heading>
                {pendingChores.map(chore => (
                  <Pressable
                    key={chore.id}
                    onPress={() => handleSelectChore(chore)}
                  >
                    <Box
                      bg="white"
                      p={3}
                      rounded="lg"
                      shadow={1}
                      borderLeftWidth={4}
                      borderColor={getAreaColor(chore.area)}
                    >
                      <HStack
                        justifyContent="space-between"
                        alignItems="flex-start"
                        mb={1}
                      >
                        <VStack flex={1} space={1}>
                          <HStack alignItems="center" space={2}>
                            <Text fontSize="2xl">
                              {getAreaEmoji(chore.area)}
                            </Text>
                            <VStack flex={1}>
                              <Text
                                fontSize="sm"
                                fontWeight="bold"
                                color="gray.900"
                              >
                                {chore.title}
                              </Text>
                              <Text fontSize="xs" color="gray.600">
                                👤 {chore.assignedTo}
                              </Text>
                            </VStack>
                          </HStack>
                        </VStack>
                        <Badge
                          bg={getTypeColor(chore.type)}
                          rounded="full"
                          px={2}
                        >
                          <Text color="white" fontSize="xs" fontWeight="bold">
                            {getTypeLabel(chore.type).slice(0, 3)}
                          </Text>
                        </Badge>
                      </HStack>

                      {/* Rewards */}
                      {(chore.reward.xp > 0 ||
                        chore.reward.coins > 0 ||
                        chore.reward.tickets > 0) && (
                        <HStack
                          space={3}
                          mt={2}
                          pt={2}
                          borderTopWidth={1}
                          borderTopColor="gray.100"
                        >
                          {chore.reward.xp > 0 && (
                            <HStack alignItems="center" space={1}>
                              <Text fontSize="lg">⚡</Text>
                              <Text
                                fontSize="xs"
                                fontWeight="bold"
                                color="purple.600"
                              >
                                {chore.reward.xp} XP
                              </Text>
                            </HStack>
                          )}
                          {chore.reward.coins > 0 && (
                            <HStack alignItems="center" space={1}>
                              <Text fontSize="lg">💰</Text>
                              <Text
                                fontSize="xs"
                                fontWeight="bold"
                                color="amber.600"
                              >
                                {chore.reward.coins}
                              </Text>
                            </HStack>
                          )}
                          {chore.reward.tickets > 0 && (
                            <HStack alignItems="center" space={1}>
                              <Text fontSize="lg">🎟️</Text>
                              <Text
                                fontSize="xs"
                                fontWeight="bold"
                                color="yellow.600"
                              >
                                {chore.reward.tickets}
                              </Text>
                            </HStack>
                          )}
                        </HStack>
                      )}
                    </Box>
                  </Pressable>
                ))}
              </VStack>
            )}

            {/* Completed Chores */}
            {completedChores.length > 0 && (
              <VStack space={2}>
                <Heading size="md" color="gray.900">
                  ✅ {t('missions:chores.sections.completed', 'Completed ({{count}})', { count: completedChores.length })}
                </Heading>
                {completedChores.map(chore => (
                  <Box
                    key={chore.id}
                    bg="green.50"
                    p={3}
                    rounded="lg"
                    shadow={1}
                    opacity={0.7}
                  >
                    <HStack alignItems="center" space={2}>
                      <Text fontSize="2xl">{getAreaEmoji(chore.area)}</Text>
                      <VStack flex={1}>
                        <Text
                          fontSize="sm"
                          fontWeight="bold"
                          color="gray.900"
                          strikeThrough
                        >
                          {chore.title}
                        </Text>
                        <Text fontSize="xs" color="green.700">
                          ✅ {t('missions:chores.modal.completed', 'Completed')}
                        </Text>
                      </VStack>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            )}

            {/* Empty State */}
            {chores.length === 0 && (
              <Center py={12}>
                <Text fontSize="lg" color="gray.600" textAlign="center">
                  🎉 {t('missions:chores.empty.noTasks', 'No pending tasks')}
                </Text>
              </Center>
            )}
          </VStack>

          <Box h={20} />
        </ScrollView>

        {/* Chore Detail Modal */}
        <RNModal
          visible={showModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowModal(false)}
        >
          <RNView style={modalStyles.overlay}>
            <RNView style={modalStyles.modalContent}>
              <RNView style={modalStyles.header}>
                <Text fontSize="lg" fontWeight="bold">
                  {selectedChore?.title}
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)} style={modalStyles.closeButton}>
                  <Text style={modalStyles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </RNView>

              <ScrollView style={modalStyles.body}>
                <VStack space={4}>
                  {/* Area Info */}
                  <Box bg="gray.100" p={3} rounded="lg">
                    <Text fontSize="xs" color="gray.600" mb={1}>
                      {t('missions:chores.modal.area', 'Area')}
                    </Text>
                    <HStack alignItems="center" space={2}>
                      <Text fontSize="2xl">
                        {getAreaEmoji(selectedChore?.area || '')}
                      </Text>
                      <Text fontSize="sm" fontWeight="bold" color="gray.900">
                        {AREAS.find(a => a.id === selectedChore?.area)?.label}
                      </Text>
                    </HStack>
                  </Box>

                  {/* Description */}
                  <Box>
                    <Text fontSize="xs" color="gray.600" mb={1}>
                      {t('missions:chores.modal.description', 'Description')}
                    </Text>
                    <Text fontSize="sm" color="gray.800">
                      {selectedChore?.description}
                    </Text>
                  </Box>

                  {/* Type & Priority */}
                  <HStack space={3}>
                    <Box flex={1} bg="gray.100" p={2} rounded="lg">
                      <Text fontSize="xs" color="gray.600" mb={1}>
                        {t('missions:chores.modal.type', 'Type')}
                      </Text>
                      <Badge bg={getTypeColor(selectedChore?.type || '')}>
                        <Text color="white" fontSize="xs" fontWeight="bold">
                          {getTypeLabel(selectedChore?.type || '')}
                        </Text>
                      </Badge>
                    </Box>
                    <Box flex={1} bg="gray.100" p={2} rounded="lg">
                      <Text fontSize="xs" color="gray.600" mb={1}>
                        {t('missions:chores.modal.priority', 'Priority')}
                      </Text>
                      <Text
                        fontSize="sm"
                        fontWeight="bold"
                        color={
                          selectedChore?.priority === 'high'
                            ? 'red.600'
                            : selectedChore?.priority === 'medium'
                              ? 'orange.600'
                              : 'blue.600'
                        }
                      >
                        {selectedChore?.priority === 'high'
                          ? `🔴 ${t('missions:chores.priority.high', 'High')}`
                          : selectedChore?.priority === 'medium'
                            ? `🟡 ${t('missions:chores.priority.medium', 'Medium')}`
                            : `🟢 ${t('missions:chores.priority.low', 'Low')}`}
                      </Text>
                    </Box>
                  </HStack>

                  {/* Rewards */}
                  {selectedChore &&
                    (selectedChore.reward.xp > 0 ||
                      selectedChore.reward.coins > 0 ||
                      selectedChore.reward.tickets > 0) && (
                      <Box
                        bg="yellow.50"
                        p={3}
                        rounded="lg"
                        borderLeftWidth={4}
                        borderColor="yellow.500"
                      >
                        <Text
                          fontSize="xs"
                          color="yellow.700"
                          fontWeight="bold"
                          mb={2}
                        >
                          ⭐ {t('missions:chores.modal.rewardsForCompleting', 'Rewards for completing')}
                        </Text>
                        <VStack space={1}>
                          {selectedChore.reward.xp > 0 && (
                            <HStack alignItems="center" space={2}>
                              <Text fontSize="lg">⚡</Text>
                              <Text
                                fontSize="sm"
                                color="purple.600"
                                fontWeight="bold"
                              >
                                {selectedChore.reward.xp} XP
                              </Text>
                            </HStack>
                          )}
                          {selectedChore.reward.coins > 0 && (
                            <HStack alignItems="center" space={2}>
                              <Text fontSize="lg">💰</Text>
                              <Text
                                fontSize="sm"
                                color="amber.600"
                                fontWeight="bold"
                              >
                                {selectedChore.reward.coins} {t('missions:chores.modal.coins', 'Coins')}
                              </Text>
                            </HStack>
                          )}
                          {selectedChore.reward.tickets > 0 && (
                            <HStack alignItems="center" space={2}>
                              <Text fontSize="lg">🎟️</Text>
                              <Text
                                fontSize="sm"
                                color="yellow.600"
                                fontWeight="bold"
                              >
                                {selectedChore.reward.tickets} {t('missions:rewards.tickets', 'Tickets')}
                              </Text>
                            </HStack>
                          )}
                        </VStack>
                      </Box>
                    )}
                </VStack>
              </ScrollView>

              <RNView style={modalStyles.footer}>
                {selectedChore?.status === 'pending' ? (
                  <HStack space={2} width="100%">
                    <Button
                      flex={1}
                      variant="ghost"
                      onPress={() => setShowModal(false)}
                    >
                      {t('missions:chores.modal.cancel', 'Cancel')}
                    </Button>
                    <Button
                      flex={1}
                      bg="green.600"
                      onPress={() => {
                        if (selectedChore) {
                          handleCompleteChore(selectedChore.id);
                        }
                        setShowModal(false);
                      }}
                    >
                      ✓ {t('missions:chores.modal.complete', 'Complete')}
                    </Button>
                  </HStack>
                ) : (
                  <Button
                    flex={1}
                    variant="ghost"
                    onPress={() => setShowModal(false)}
                  >
                    {t('missions:chores.modal.close', 'Close')}
                  </Button>
                )}
              </RNView>
            </RNView>
          </RNView>
        </RNModal>

        {/* FAB for adding chore */}
        <Fab
          renderInPortal={false}
          icon={<Ionicons name="add" size={24} color="white" />}
          bg="blue.600"
          onPress={() => {
            // Navigate to create chore or open form
          }}
        />
      </Box>
    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  body: {
    padding: 16,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
});
