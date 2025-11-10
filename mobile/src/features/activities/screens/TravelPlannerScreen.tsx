/**
 * TravelPlannerScreen.tsx
 *
 * Migrated from: src/pages/TravelPlanner.tsx
 * Feature: activities
 */

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  IconButton,
  Select,
  CheckIcon,
  Badge,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface TravelPlan {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  participants: string[];
  status: 'planning' | 'confirmed' | 'completed';
  activities: string[];
}

export default function TravelPlannerScreen() {
  const { t } = useI18n();

  const [trips, setTrips] = useState<TravelPlan[]>([
    { id: '1', destination: 'Hawaii', startDate: '2024-12-20', endDate: '2024-12-27', budget: 5000, participants: ['John', 'Sarah', 'Emma'], status: 'planning', activities: ['Beach', 'Snorkeling', 'Hiking'] },
    { id: '2', destination: 'Disneyland', startDate: '2025-07-01', endDate: '2025-07-05', budget: 3000, participants: ['Emma', 'Sarah'], status: 'confirmed', activities: ['Theme Park', 'Shows', 'Dining'] },
    { id: '3', destination: 'New York', startDate: '2025-03-15', endDate: '2025-03-20', budget: 4000, participants: ['John', 'Sarah'], status: 'planning', activities: ['Broadway', 'Museums', 'Shopping'] },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    participants: string;
    status: 'planning' | 'confirmed' | 'completed';
  }>({
    destination: '',
    startDate: '',
    endDate: '',
    budget: 0,
    participants: '',
    status: 'planning',
  });

  const handleAdd = () => {
    if (formData.destination && formData.startDate && formData.endDate && formData.budget > 0) {
      const newTrip: TravelPlan = {
        id: Date.now().toString(),
        ...formData,
        participants: formData.participants.split(',').map(p => p.trim()).filter(Boolean),
        activities: [],
      };
      setTrips([...trips, newTrip]);
      setFormData({ destination: '', startDate: '', endDate: '', budget: 0, participants: '', status: 'planning' });
      setShowForm(false);
    }
  };

  const handleEdit = (trip: TravelPlan) => {
    setEditingId(trip.id);
    setFormData({
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      budget: trip.budget,
      participants: trip.participants.join(', '),
      status: trip.status,
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.destination && formData.startDate && formData.endDate) {
      setTrips(trips.map(t => t.id === editingId ? {
        id: editingId,
        ...formData,
        participants: formData.participants.split(',').map(p => p.trim()).filter(Boolean),
        activities: trips.find(tr => tr.id === editingId)?.activities || [],
      } : t));
      setEditingId(null);
      setFormData({ destination: '', startDate: '', endDate: '', budget: 0, participants: '', status: 'planning' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setTrips(trips.filter(t => t.id !== id));
  };

  const getStatusColorScheme = (status: string) => {
    switch (status) {
      case 'planning': return 'yellow';
      case 'confirmed': return 'green';
      case 'completed': return 'blue';
      default: return 'gray';
    }
  };

  const daysUntil = (date: string) => {
    const today = new Date();
    const tripDate = new Date(date);
    return Math.ceil((tripDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <LinearGradient colors={['#06b6d4', '#0891b2']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <VStack space={6}>
          {/* Header */}
          <Box>
            <Heading size="2xl" color="white" mb={2}>
              {t('activities:travel.title', '🧳 Travel Planner')}
            </Heading>
            <Text color="white" fontSize="md" mb={4}>
              {t('activities:travel.subtitle', 'Plan and organize family trips')}
            </Text>
            <Button
              onPress={() => { setShowForm(true); setEditingId(null); }}
              bg="cyan.600"
              _pressed={{ bg: 'cyan.700' }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('activities:travel.planTrip', '+ Plan Trip')}
            </Button>
          </Box>

          {/* Stats Cards */}
          <HStack space={3}>
            <Box bg="white" rounded="lg" shadow={2} p={4} flex={1}>
              <Text fontSize="xs" color="gray.500" mb={1}>
                {t('activities:travel.planning', 'Planning')}
              </Text>
              <Heading size="xl">{trips.filter(t => t.status === 'planning').length}</Heading>
            </Box>
            <Box bg="white" rounded="lg" shadow={2} p={4} flex={1}>
              <Text fontSize="xs" color="gray.500" mb={1}>
                {t('activities:travel.confirmed', 'Confirmed')}
              </Text>
              <Heading size="xl">{trips.filter(t => t.status === 'confirmed').length}</Heading>
            </Box>
            <Box bg="white" rounded="lg" shadow={2} p={4} flex={1}>
              <Text fontSize="xs" color="gray.500" mb={1}>
                {t('activities:travel.totalBudget', 'Budget')}
              </Text>
              <Heading size="lg">${trips.reduce((sum, t) => sum + t.budget, 0)}</Heading>
            </Box>
          </HStack>

          {/* Form */}
          {showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={4}>
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="md">
                  {editingId ? t('activities:travel.editTrip', 'Edit Trip') : t('activities:travel.planNewTrip', 'Plan New Trip')}
                </Heading>
                <IconButton
                  icon={<Icon as={Ionicons} name="close" />}
                  onPress={() => { setShowForm(false); setEditingId(null); }}
                  variant="ghost"
                />
              </HStack>

              <VStack space={4}>
                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:travel.form.destination', 'Destination')}
                  </Text>
                  <Input
                    value={formData.destination}
                    onChangeText={(text) => setFormData({ ...formData, destination: text })}
                    placeholder={t('activities:travel.form.destinationPlaceholder', 'Hawaii')}
                  />
                </Box>

                <HStack space={2}>
                  <Box flex={1}>
                    <Text mb={2} fontWeight="medium">
                      {t('activities:travel.form.startDate', 'Start Date')}
                    </Text>
                    <Input
                      value={formData.startDate}
                      onChangeText={(text) => setFormData({ ...formData, startDate: text })}
                      placeholder="2024-12-20"
                    />
                  </Box>
                  <Box flex={1}>
                    <Text mb={2} fontWeight="medium">
                      {t('activities:travel.form.endDate', 'End Date')}
                    </Text>
                    <Input
                      value={formData.endDate}
                      onChangeText={(text) => setFormData({ ...formData, endDate: text })}
                      placeholder="2024-12-27"
                    />
                  </Box>
                </HStack>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:travel.form.budget', 'Budget ($)')}
                  </Text>
                  <Input
                    value={formData.budget.toString()}
                    onChangeText={(text) => setFormData({ ...formData, budget: parseFloat(text) || 0 })}
                    keyboardType="number-pad"
                    placeholder="5000"
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:travel.form.participants', 'Participants (comma-separated)')}
                  </Text>
                  <Input
                    value={formData.participants}
                    onChangeText={(text) => setFormData({ ...formData, participants: text })}
                    placeholder={t('activities:travel.form.participantsPlaceholder', 'John, Sarah, Emma')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:travel.form.status', 'Status')}
                  </Text>
                  <Select
                    selectedValue={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                    _selectedItem={{
                      bg: "cyan.600",
                      endIcon: <CheckIcon size="5" />
                    }}
                  >
                    <Select.Item label={t('activities:travel.status.planning', 'Planning')} value="planning" />
                    <Select.Item label={t('activities:travel.status.confirmed', 'Confirmed')} value="confirmed" />
                    <Select.Item label={t('activities:travel.status.completed', 'Completed')} value="completed" />
                  </Select>
                </Box>

                <HStack space={2} mt={2}>
                  <Button
                    flex={1}
                    onPress={editingId ? handleUpdate : handleAdd}
                    bg="cyan.500"
                    _pressed={{ bg: 'cyan.600' }}
                  >
                    {editingId ? t('common:buttons.update', 'Update') : t('activities:travel.plan', 'Plan')}
                  </Button>
                  <Button
                    flex={1}
                    onPress={() => { setShowForm(false); setEditingId(null); }}
                    variant="outline"
                    borderColor="gray.400"
                  >
                    {t('common:buttons.cancel', 'Cancel')}
                  </Button>
                </HStack>
              </VStack>
            </Box>
          )}

          {/* Trips List */}
          <VStack space={4}>
            {trips.map(trip => (
              <Box key={trip.id} bg="white" rounded="lg" shadow={2} p={4}>
                <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <VStack flex={1}>
                    <HStack alignItems="center" space={2} mb={2}>
                      <Heading size="md">{trip.destination}</Heading>
                      <Badge colorScheme={getStatusColorScheme(trip.status)} variant="solid" rounded="full">
                        <Text fontSize="xs" color="white">
                          {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                        </Text>
                      </Badge>
                    </HStack>
                  </VStack>

                  <HStack space={1}>
                    <IconButton
                      icon={<Icon as={Ionicons} name="create" />}
                      onPress={() => handleEdit(trip)}
                      variant="ghost"
                      size="sm"
                    />
                    <IconButton
                      icon={<Icon as={Ionicons} name="trash" />}
                      onPress={() => handleDelete(trip.id)}
                      variant="ghost"
                      size="sm"
                      colorScheme="danger"
                    />
                  </HStack>
                </HStack>

                <VStack space={1}>
                  <HStack alignItems="center" space={2}>
                    <Icon as={Ionicons} name="calendar" size="sm" color="gray.600" />
                    <Text>
                      {trip.startDate} to {trip.endDate} ({daysUntil(trip.startDate)} days away)
                    </Text>
                  </HStack>
                  <HStack alignItems="center" space={2}>
                    <Icon as={Ionicons} name="cash" size="sm" color="gray.600" />
                    <Text>
                      {t('activities:travel.budget', 'Budget')}: ${trip.budget}
                    </Text>
                  </HStack>
                  <Text>
                    👥 {t('activities:travel.participants', 'Participants')}: {trip.participants.join(', ')}
                  </Text>
                </VStack>
              </Box>
            ))}
          </VStack>

          {/* Empty State */}
          {trips.length === 0 && !showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={6} alignItems="center">
              <Text textAlign="center" color="gray.500">
                {t('activities:travel.emptyState', 'No trips planned yet. Start planning your next adventure!')}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </LinearGradient>
  );
}
