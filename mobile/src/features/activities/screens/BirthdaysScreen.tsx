/**
 * BirthdaysScreen.tsx
 *
 * Migrated from: src/pages/Birthdays.tsx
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
  Badge,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Birthday {
  id: string;
  person: string;
  date: string;
  reminderDaysBefore: number;
  message?: string;
}

export default function BirthdaysScreen() {
  const { t } = useI18n();

  const [birthdays, setBirthdays] = useState<Birthday[]>([
    { id: '1', person: 'Emma', date: '2024-03-10', reminderDaysBefore: 7, message: 'Princess Emma turns 9!' },
    { id: '2', person: 'Sarah', date: '2024-05-20', reminderDaysBefore: 14, message: 'Sarah\'s birthday month!' },
    { id: '3', person: 'John', date: '2024-12-25', reminderDaysBefore: 30, message: 'John\'s special day!' },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    person: string;
    date: string;
    reminderDaysBefore: number;
    message?: string;
  }>({
    person: '',
    date: '',
    reminderDaysBefore: 7,
    message: '',
  });

  const handleAdd = () => {
    if (formData.person && formData.date) {
      const newBirthday: Birthday = {
        id: Date.now().toString(),
        ...formData,
      };
      setBirthdays([...birthdays, newBirthday]);
      setFormData({ person: '', date: '', reminderDaysBefore: 7, message: '' });
      setShowForm(false);
    }
  };

  const handleEdit = (birthday: Birthday) => {
    setEditingId(birthday.id);
    setFormData(birthday);
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.person && formData.date) {
      setBirthdays(birthdays.map(b => b.id === editingId ? { id: editingId, ...formData } : b));
      setEditingId(null);
      setFormData({ person: '', date: '', reminderDaysBefore: 7, message: '' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setBirthdays(birthdays.filter(b => b.id !== id));
  };

  const isUpcoming = (date: string) => {
    const today = new Date();
    const birthDate = new Date(date);
    const daysUntil = Math.ceil((birthDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 30;
  };

  const daysUntil = (date: string) => {
    const today = new Date();
    const birthDate = new Date(date);
    return Math.ceil((birthDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const sortedBirthdays = [...birthdays].sort((a, b) => {
    const daysA = daysUntil(a.date);
    const daysB = daysUntil(b.date);
    if (daysA > 0 && daysB > 0) return daysA - daysB;
    if (daysA > 0) return -1;
    if (daysB > 0) return 1;
    return daysA - daysB;
  });

  return (
    <LinearGradient colors={['#ec4899', '#db2777']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <VStack space={6}>
          {/* Header */}
          <Box>
            <Heading size="2xl" color="white" mb={2}>
              {t('activities:birthdays.title', '🎂 Birthdays')}
            </Heading>
            <Text color="white" fontSize="md" mb={4}>
              {t('activities:birthdays.subtitle', 'Remember and celebrate special days')}
            </Text>
            <Button
              onPress={() => { setShowForm(true); setEditingId(null); }}
              bg="pink.600"
              _pressed={{ bg: 'pink.700' }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('activities:birthdays.addBirthday', '+ Add Birthday')}
            </Button>
          </Box>

          {/* Form */}
          {showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={4}>
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="md">
                  {editingId ? t('activities:birthdays.editBirthday', 'Edit Birthday') : t('activities:birthdays.addNewBirthday', 'Add New Birthday')}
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
                    {t('activities:birthdays.form.person', 'Person')}
                  </Text>
                  <Input
                    value={formData.person}
                    onChangeText={(text) => setFormData({ ...formData, person: text })}
                    placeholder={t('activities:birthdays.form.personPlaceholder', 'Emma')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:birthdays.form.date', 'Birthday Date')}
                  </Text>
                  <Input
                    value={formData.date}
                    onChangeText={(text) => setFormData({ ...formData, date: text })}
                    placeholder="2024-12-25"
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:birthdays.form.reminder', 'Remind me (days before)')}
                  </Text>
                  <Input
                    value={formData.reminderDaysBefore.toString()}
                    onChangeText={(text) => setFormData({ ...formData, reminderDaysBefore: parseInt(text) || 0 })}
                    keyboardType="number-pad"
                    placeholder="7"
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:birthdays.form.message', 'Message/Note (optional)')}
                  </Text>
                  <Input
                    value={formData.message}
                    onChangeText={(text) => setFormData({ ...formData, message: text })}
                    placeholder={t('activities:birthdays.form.messagePlaceholder', 'Birthday wishes or plans')}
                  />
                </Box>

                <HStack space={2} mt={2}>
                  <Button
                    flex={1}
                    onPress={editingId ? handleUpdate : handleAdd}
                    bg="pink.500"
                    _pressed={{ bg: 'pink.600' }}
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

          {/* Birthdays List */}
          <VStack space={4}>
            {sortedBirthdays.map(birthday => {
              const days = daysUntil(birthday.date);
              const upcoming = isUpcoming(birthday.date);
              return (
                <Box
                  key={birthday.id}
                  bg={upcoming ? 'pink.50' : 'white'}
                  rounded="lg"
                  shadow={2}
                  p={4}
                  borderWidth={upcoming ? 2 : 0}
                  borderColor="pink.200"
                >
                  <HStack justifyContent="space-between" alignItems="flex-start">
                    <VStack flex={1} space={2}>
                      <HStack alignItems="center" space={2}>
                        <Heading size="md">{birthday.person}</Heading>
                        {upcoming && (
                          <Badge colorScheme="pink" variant="solid" rounded="full">
                            <HStack alignItems="center" space={1}>
                              <Icon as={Ionicons} name="alert-circle" size="xs" color="white" />
                              <Text color="white" fontSize="xs">
                                {t('activities:birthdays.inDays', 'In {{count}} days', { count: Math.max(0, days) })}
                              </Text>
                            </HStack>
                          </Badge>
                        )}
                      </HStack>

                      <VStack space={1}>
                        <Text>
                          🎂 {t('activities:birthdays.date', 'Date')}: <Text fontWeight="bold">{birthday.date}</Text>
                        </Text>
                        <Text>
                          🔔 {t('activities:birthdays.remind', 'Remind')}: <Text fontWeight="bold">{birthday.reminderDaysBefore} days before</Text>
                        </Text>
                        {birthday.message && <Text>💭 {birthday.message}</Text>}
                      </VStack>
                    </VStack>

                    <HStack space={1}>
                      <IconButton
                        icon={<Icon as={Ionicons} name="gift" />}
                        variant="ghost"
                        size="sm"
                        colorScheme="pink"
                      />
                      <IconButton
                        icon={<Icon as={Ionicons} name="create" />}
                        onPress={() => handleEdit(birthday)}
                        variant="ghost"
                        size="sm"
                      />
                      <IconButton
                        icon={<Icon as={Ionicons} name="trash" />}
                        onPress={() => handleDelete(birthday.id)}
                        variant="ghost"
                        size="sm"
                        colorScheme="danger"
                      />
                    </HStack>
                  </HStack>
                </Box>
              );
            })}
          </VStack>

          {/* Empty State */}
          {birthdays.length === 0 && !showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={6} alignItems="center">
              <Text textAlign="center" color="gray.500">
                {t('activities:birthdays.emptyState', 'No birthdays yet. Add one to get started!')}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </LinearGradient>
  );
}
