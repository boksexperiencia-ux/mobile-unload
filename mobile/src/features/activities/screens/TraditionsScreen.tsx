/**
 * TraditionsScreen.tsx
 *
 * Migrated from: src/pages/Traditions.tsx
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
  TextArea,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Tradition {
  id: string;
  name: string;
  date: string;
  description: string;
  recurrence: string;
  photos: string[];
}

export default function TraditionsScreen() {
  const { t } = useI18n();

  const [traditions, setTraditions] = useState<Tradition[]>([
    { id: '1', name: 'Christmas Dinner', date: '12-25', description: 'Family gathering with special dishes', recurrence: 'Yearly', photos: [] },
    { id: '2', name: 'Summer Vacation', date: '07-01', description: 'Beach trip for two weeks', recurrence: 'Yearly', photos: [] },
    { id: '3', name: 'Birthday Cake Night', date: 'Monthly', description: 'Celebrate birthdays with homemade cake', recurrence: 'Monthly', photos: [] },
    { id: '4', name: 'Movie Night', date: 'Every Friday', description: 'Family movie and popcorn', recurrence: 'Weekly', photos: [] },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    description: '',
    recurrence: 'Yearly',
  });

  const recurrences = ['Daily', 'Weekly', 'Monthly', 'Yearly', 'One-time'];

  const handleAdd = () => {
    if (formData.name && formData.date && formData.description) {
      const newTradition: Tradition = {
        id: Date.now().toString(),
        ...formData,
        photos: [],
      };
      setTraditions([...traditions, newTradition]);
      setFormData({ name: '', date: '', description: '', recurrence: 'Yearly' });
      setShowForm(false);
    }
  };

  const handleEdit = (tradition: Tradition) => {
    setEditingId(tradition.id);
    setFormData({
      name: tradition.name,
      date: tradition.date,
      description: tradition.description,
      recurrence: tradition.recurrence,
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (editingId && formData.name && formData.date && formData.description) {
      setTraditions(traditions.map(t => t.id === editingId ? {
        id: editingId,
        ...formData,
        photos: traditions.find(tr => tr.id === editingId)?.photos || [],
      } : t));
      setEditingId(null);
      setFormData({ name: '', date: '', description: '', recurrence: 'Yearly' });
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    setTraditions(traditions.filter(t => t.id !== id));
  };

  return (
    <LinearGradient colors={['#f59e0b', '#d97706']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <VStack space={6}>
          {/* Header */}
          <Box>
            <Heading size="2xl" color="white" mb={2}>
              {t('activities:traditions.title', '🎄 Traditions')}
            </Heading>
            <Text color="white" fontSize="md" mb={4}>
              {t('activities:traditions.subtitle', 'Document and celebrate family traditions')}
            </Text>
            <Button
              onPress={() => { setShowForm(true); setEditingId(null); }}
              bg="yellow.600"
              _pressed={{ bg: 'yellow.700' }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('activities:traditions.addTradition', '+ Add Tradition')}
            </Button>
          </Box>

          {/* Form */}
          {showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={4}>
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="md">
                  {editingId ? t('activities:traditions.editTradition', 'Edit Tradition') : t('activities:traditions.addNewTradition', 'Add New Tradition')}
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
                    {t('activities:traditions.form.name', 'Tradition Name')}
                  </Text>
                  <Input
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder={t('activities:traditions.form.namePlaceholder', 'Christmas Dinner')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:traditions.form.date', 'Date')}
                  </Text>
                  <Input
                    value={formData.date}
                    onChangeText={(text) => setFormData({ ...formData, date: text })}
                    placeholder={t('activities:traditions.form.datePlaceholder', '12-25 or First Friday of May')}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:traditions.form.description', 'Description')}
                  </Text>
                  <TextArea
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    placeholder={t('activities:traditions.form.descriptionPlaceholder', 'What makes this tradition special...')}
                    h={20}
                    autoCompleteType={undefined}
                  />
                </Box>

                <Box>
                  <Text mb={2} fontWeight="medium">
                    {t('activities:traditions.form.recurrence', 'Recurrence')}
                  </Text>
                  <Select
                    selectedValue={formData.recurrence}
                    onValueChange={(value) => setFormData({ ...formData, recurrence: value })}
                    _selectedItem={{
                      bg: "yellow.600",
                      endIcon: <CheckIcon size="5" />
                    }}
                  >
                    {recurrences.map(r => (
                      <Select.Item key={r} label={r} value={r} />
                    ))}
                  </Select>
                </Box>

                <HStack space={2} mt={2}>
                  <Button
                    flex={1}
                    onPress={editingId ? handleUpdate : handleAdd}
                    bg="yellow.500"
                    _pressed={{ bg: 'yellow.600' }}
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

          {/* Traditions List */}
          <VStack space={4}>
            {traditions.map(tradition => (
              <Box key={tradition.id} bg="white" rounded="lg" shadow={2} p={4}>
                <HStack justifyContent="space-between" alignItems="flex-start">
                  <VStack flex={1} space={2}>
                    <Heading size="md">{tradition.name}</Heading>
                    <HStack space={4}>
                      <HStack alignItems="center" space={1}>
                        <Icon as={Ionicons} name="calendar" size="sm" color="gray.600" />
                        <Text>{tradition.date}</Text>
                      </HStack>
                      <HStack alignItems="center" space={1}>
                        <Icon as={Ionicons} name="repeat" size="sm" color="gray.600" />
                        <Text>{tradition.recurrence}</Text>
                      </HStack>
                    </HStack>
                    <Text color="gray.600">{tradition.description}</Text>
                  </VStack>

                  <HStack space={1}>
                    <IconButton
                      icon={<Icon as={Ionicons} name="create" />}
                      onPress={() => handleEdit(tradition)}
                      variant="ghost"
                      size="sm"
                    />
                    <IconButton
                      icon={<Icon as={Ionicons} name="trash" />}
                      onPress={() => handleDelete(tradition.id)}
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
          {traditions.length === 0 && !showForm && (
            <Box bg="white" rounded="lg" shadow={2} p={6} alignItems="center">
              <Text textAlign="center" color="gray.500">
                {t('activities:traditions.emptyState', 'No traditions yet. Create one to celebrate your family!')}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </LinearGradient>
  );
}
