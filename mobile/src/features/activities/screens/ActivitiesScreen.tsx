/**
 * ActivitiesScreen.tsx
 *
 * Migrated from: src/pages/Activities.tsx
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
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Activity {
  id: string;
  title: string;
  member: string;
  day: string;
  time: string;
  location: string;
  coach?: string;
}

export default function ActivitiesScreen() {
  const { t } = useI18n();

  const [activities, setActivities] = useState<Activity[]>([
    { id: '1', title: 'Soccer Practice', member: 'Emma', day: 'Monday', time: '15:00', location: 'Central Park', coach: 'Coach Mike' },
    { id: '2', title: 'Piano Lessons', member: 'Emma', day: 'Wednesday', time: '16:30', location: 'Music Academy', coach: 'Mrs. Johnson' },
    { id: '3', title: 'Tennis Lessons', member: 'John', day: 'Saturday', time: '10:00', location: 'Tennis Court', coach: 'Coach Carlos' },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    member: string;
    day: string;
    time: string;
    location: string;
    coach?: string;
  }>({
    title: '',
    member: '',
    day: 'Monday',
    time: '',
    location: '',
    coach: '',
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleAdd = () => {
    if (formData.title && formData.member && formData.time && formData.location) {
      const newActivity: Activity = {
        id: Date.now().toString(),
        ...formData,
      };
      setActivities([...activities, newActivity]);
      setFormData({ title: '', member: '', day: 'Monday', time: '', location: '', coach: '' });
      setShowForm(false);
    }
  };

  const handleEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setFormData(activity);
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.title && formData.member) {
      setActivities(activities.map(a => a.id === editingId ? { id: editingId, ...formData } : a));
      setEditingId(null);
      setFormData({ title: '', member: '', day: 'Monday', time: '', location: '', coach: '' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setActivities(activities.filter(a => a.id !== id));
  };

  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const sortedActivities = [...activities].sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

  return (
    <LinearGradient colors={['#7c3aed', '#9333ea']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <VStack space={6}>
          {/* Header */}
          <Box>
            <Heading size="2xl" color="white" mb={2}>
              {t('activities:title', '🎒 Activities')}
            </Heading>
            <Text color="white" fontSize="md" mb={4}>
              {t('activities:subtitle', 'Manage extracurricular activities and classes')}
            </Text>
            <Button
              onPress={() => { setShowForm(true); setEditingId(null); }}
              bg="teal.500"
              _pressed={{ bg: 'teal.600' }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('activities:addActivity', '+ Add Activity')}
            </Button>
          </Box>

          {/* Form */}
          {showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={4}>
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="md">
                  {editingId ? t('activities:editActivity', 'Edit Activity') : t('activities:addNewActivity', 'Add New Activity')}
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
                    {t('activities:form.activityName', 'Activity Name')}
                  </Text>
                  <Input
                    value={formData.title}
                    onChangeText={(text) => setFormData({ ...formData, title: text })}
                    placeholder={t('activities:form.activityPlaceholder', 'Soccer Practice')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:form.member', 'Member')}
                  </Text>
                  <Input
                    value={formData.member}
                    onChangeText={(text) => setFormData({ ...formData, member: text })}
                    placeholder={t('activities:form.memberPlaceholder', 'Emma')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:form.day', 'Day')}
                  </Text>
                  <Select
                    selectedValue={formData.day}
                    onValueChange={(value) => setFormData({ ...formData, day: value })}
                    _selectedItem={{
                      bg: "teal.600",
                      endIcon: <CheckIcon size="5" />
                    }}
                  >
                    {days.map(d => (
                      <Select.Item key={d} label={d} value={d} />
                    ))}
                  </Select>
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:form.time', 'Time')}
                  </Text>
                  <Input
                    value={formData.time}
                    onChangeText={(text) => setFormData({ ...formData, time: text })}
                    placeholder="15:00"
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:form.location', 'Location')}
                  </Text>
                  <Input
                    value={formData.location}
                    onChangeText={(text) => setFormData({ ...formData, location: text })}
                    placeholder={t('activities:form.locationPlaceholder', 'Central Park')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:form.coach', 'Coach/Instructor (optional)')}
                  </Text>
                  <Input
                    value={formData.coach}
                    onChangeText={(text) => setFormData({ ...formData, coach: text })}
                    placeholder={t('activities:form.coachPlaceholder', 'Coach Mike')}
                  />
                </Box>

                <HStack space={2} mt={2}>
                  <Button
                    flex={1}
                    onPress={editingId ? handleUpdate : handleAdd}
                    bg="teal.500"
                    _pressed={{ bg: 'teal.600' }}
                  >
                    {editingId ? t('common:buttons.update', 'Update') : t('common:buttons.add', 'Add')}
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

          {/* Activities List */}
          <VStack space={4}>
            {sortedActivities.map(activity => (
              <Box key={activity.id} bg="white" rounded="lg" shadow={2} p={4}>
                <HStack justifyContent="space-between" alignItems="flex-start">
                  <VStack flex={1} space={2}>
                    <Heading size="md">{activity.title}</Heading>
                    <VStack space={1}>
                      <Text>
                        👤 {t('activities:member', 'Member')}: <Text fontWeight="bold">{activity.member}</Text>
                      </Text>
                      <HStack alignItems="center" space={2}>
                        <Icon as={Ionicons} name="time" size="sm" />
                        <Text>{activity.day} at {activity.time}</Text>
                      </HStack>
                      <HStack alignItems="center" space={2}>
                        <Icon as={Ionicons} name="location" size="sm" />
                        <Text>{activity.location}</Text>
                      </HStack>
                      {activity.coach && (
                        <Text>
                          👨‍🏫 {t('activities:coach', 'Coach')}: <Text fontWeight="bold">{activity.coach}</Text>
                        </Text>
                      )}
                    </VStack>
                  </VStack>

                  <HStack space={1}>
                    <IconButton
                      icon={<Icon as={Ionicons} name="create" />}
                      onPress={() => handleEdit(activity)}
                      variant="ghost"
                      size="sm"
                    />
                    <IconButton
                      icon={<Icon as={Ionicons} name="trash" />}
                      onPress={() => handleDelete(activity.id)}
                      variant="ghost"
                      size="sm"
                      colorScheme="danger"
                    />
                  </HStack>
                </HStack>
              </Box>
            ))}
          </VStack>

          {/* Empty State */}
          {activities.length === 0 && !showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={6} alignItems="center">
              <Text textAlign="center" color="gray.500">
                {t('activities:emptyState', 'No activities yet. Add one to get started!')}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </LinearGradient>
  );
}
