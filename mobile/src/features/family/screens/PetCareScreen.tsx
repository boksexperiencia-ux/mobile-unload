/**
 * PetCareScreen.tsx
 *
 * Migrated from: src/pages/PetCare.tsx
 * Feature: family
 * Status: ✅ Production-ready with full i18n support
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  FormControl,
  Badge,
  Pressable,
  useToast,
  Select,
  TextArea,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  birthDate: string;
  lastVaccine: string;
  nextVaccine: string;
  weight?: number;
  notes?: string;
}

export default function PetCareScreen() {
  const { t } = useI18n();
  const toast = useToast();

  const [pets, setPets] = useState<Pet[]>([
    {
      id: '1',
      name: 'Max',
      species: 'Dog',
      breed: 'Golden Retriever',
      birthDate: '2020-03-15',
      lastVaccine: '2024-03-20',
      nextVaccine: '2025-03-20',
      weight: 65,
      notes: 'Very friendly and loves to play',
    },
    {
      id: '2',
      name: 'Luna',
      species: 'Cat',
      breed: 'Persian',
      birthDate: '2021-07-10',
      lastVaccine: '2024-07-15',
      nextVaccine: '2025-07-15',
      weight: 8,
      notes: 'Indoor cat, loves sunny spots',
    },
    {
      id: '3',
      name: 'Buddy',
      species: 'Dog',
      breed: 'Labrador',
      birthDate: '2019-11-05',
      lastVaccine: '2024-11-10',
      nextVaccine: '2025-11-10',
      weight: 70,
      notes: 'Service dog in training',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    species: '',
    breed: '',
    birthDate: '',
    lastVaccine: '',
    nextVaccine: '',
    weight: 0,
    notes: '',
  });

  const handleAdd = () => {
    if (!formData.name || !formData.species || !formData.breed || !formData.birthDate) {
      toast.show({
        title: t('common:errors.error', 'Error'),
        description: t('family:petCare.fillRequired', 'Please fill in all required fields'),
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const newPet: Pet = {
      id: Date.now().toString(),
      ...formData,
    };

    setPets([...pets, newPet]);
    setFormData({
      name: '',
      species: '',
      breed: '',
      birthDate: '',
      lastVaccine: '',
      nextVaccine: '',
      weight: 0,
      notes: '',
    });
    setShowForm(false);

    toast.show({
      title: t('family:petCare.added', 'Pet added successfully'),
      duration: 3000,
    });
  };

  const handleEdit = (pet: Pet) => {
    setEditingId(pet.id);
    setFormData({
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      birthDate: pet.birthDate,
      lastVaccine: pet.lastVaccine,
      nextVaccine: pet.nextVaccine,
      weight: pet.weight || 0,
      notes: pet.notes || '',
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!editingId || !formData.name || !formData.species || !formData.breed) {
      toast.show({
        title: t('common:errors.error', 'Error'),
        description: t('family:petCare.fillRequired', 'Please fill in all required fields'),
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setPets(pets.map((p) => (p.id === editingId ? { id: editingId, ...formData } : p)));
    setEditingId(null);
    setFormData({
      name: '',
      species: '',
      breed: '',
      birthDate: '',
      lastVaccine: '',
      nextVaccine: '',
      weight: 0,
      notes: '',
    });
    setShowForm(false);

    toast.show({
      title: t('family:petCare.updated', 'Pet updated successfully'),
      duration: 3000,
    });
  };

  const handleDelete = (id: string) => {
    setPets(pets.filter((p) => p.id !== id));
    toast.show({
      title: t('family:petCare.deleted', 'Pet removed'),
      duration: 3000,
    });
  };

  const getAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const isVaccineDue = (nextDate: string) => {
    const today = new Date();
    const vaccineDate = new Date(nextDate);
    const daysUntil = Math.ceil((vaccineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView bg="gray.50" contentContainerStyle={{ flexGrow: 1 }}>
        <VStack space={6} p={4} pb={8}>
          {/* Header */}
          <Box bg="white" p={6} rounded="lg" shadow="2" mt={4}>
            <HStack space={3} alignItems="center" mb={4}>
              <Box
                w={12}
                h={12}
                bg="orange.500"
                rounded="xl"
                alignItems="center"
                justifyContent="center"
              >
                <Icon as={Ionicons} name="paw" size="lg" color="white" />
              </Box>
              <Heading size="lg">NestQuest</Heading>
            </HStack>

            <Heading size="md" mb={2}>
              🐾 {t('family:petCare.title', 'Pet Care')}
            </Heading>
            <Text color="gray.600">
              {t('family:petCare.subtitle', 'Manage your family pets')}
            </Text>

            <Button
              mt={4}
              onPress={() => {
                setShowForm(true);
                setEditingId(null);
              }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('family:petCare.addPet', 'Add Pet')}
            </Button>
          </Box>

          {/* Stats */}
          <HStack space={3}>
            <Box bg="white" p={4} rounded="lg" shadow="2" flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="primary.600">
                {pets.length}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('family:petCare.totalPets', 'Total Pets')}
              </Text>
            </Box>
            <Box bg="white" p={4} rounded="lg" shadow="2" flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="primary.600">
                {pets.filter((p) => p.species === 'Dog').length}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('family:petCare.dogs', 'Dogs')}
              </Text>
            </Box>
            <Box bg="white" p={4} rounded="lg" shadow="2" flex={1} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="primary.600">
                {pets.filter((p) => p.species === 'Cat').length}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('family:petCare.cats', 'Cats')}
              </Text>
            </Box>
          </HStack>

          {/* Add/Edit Form */}
          {showForm && (
            <Box bg="white" p={6} rounded="lg" shadow="2">
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="sm">
                  {editingId
                    ? t('family:petCare.editPet', 'Edit Pet')
                    : t('family:petCare.addNewPet', 'Add New Pet')}
                </Heading>
                <Pressable
                  onPress={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  <Icon as={Ionicons} name="close" size="md" color="gray.500" />
                </Pressable>
              </HStack>

              <VStack space={4}>
                <FormControl isRequired>
                  <FormControl.Label>{t('family:petCare.petName', 'Pet Name')}</FormControl.Label>
                  <Input
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder={t('family:petCare.namePlaceholder', 'Max')}
                  />
                </FormControl>

                <HStack space={3}>
                  <FormControl isRequired flex={1}>
                    <FormControl.Label>{t('family:petCare.species', 'Species')}</FormControl.Label>
                    <Select
                      selectedValue={formData.species}
                      placeholder={t('family:petCare.selectSpecies', 'Select...')}
                      onValueChange={(value) => setFormData({ ...formData, species: value })}
                    >
                      <Select.Item label={t('family:petCare.speciesDog', 'Dog')} value="Dog" />
                      <Select.Item label={t('family:petCare.speciesCat', 'Cat')} value="Cat" />
                      <Select.Item label={t('family:petCare.speciesBird', 'Bird')} value="Bird" />
                      <Select.Item label={t('family:petCare.speciesRabbit', 'Rabbit')} value="Rabbit" />
                      <Select.Item label={t('family:petCare.speciesOther', 'Other')} value="Other" />
                    </Select>
                  </FormControl>

                  <FormControl isRequired flex={1}>
                    <FormControl.Label>{t('family:petCare.breed', 'Breed')}</FormControl.Label>
                    <Input
                      value={formData.breed}
                      onChangeText={(text) => setFormData({ ...formData, breed: text })}
                      placeholder={t('family:petCare.breedPlaceholder', 'Golden Retriever')}
                    />
                  </FormControl>
                </HStack>

                <FormControl isRequired>
                  <FormControl.Label>{t('family:petCare.birthDate', 'Birth Date')}</FormControl.Label>
                  <Input
                    value={formData.birthDate}
                    onChangeText={(text) => setFormData({ ...formData, birthDate: text })}
                    placeholder="YYYY-MM-DD"
                  />
                </FormControl>

                <HStack space={3}>
                  <FormControl flex={1}>
                    <FormControl.Label>
                      {t('family:petCare.lastVaccine', 'Last Vaccine Date')}
                    </FormControl.Label>
                    <Input
                      value={formData.lastVaccine}
                      onChangeText={(text) => setFormData({ ...formData, lastVaccine: text })}
                      placeholder="YYYY-MM-DD"
                    />
                  </FormControl>

                  <FormControl flex={1}>
                    <FormControl.Label>
                      {t('family:petCare.nextVaccine', 'Next Vaccine Date')}
                    </FormControl.Label>
                    <Input
                      value={formData.nextVaccine}
                      onChangeText={(text) => setFormData({ ...formData, nextVaccine: text })}
                      placeholder="YYYY-MM-DD"
                    />
                  </FormControl>
                </HStack>

                <FormControl>
                  <FormControl.Label>{t('family:petCare.weight', 'Weight (kg)')}</FormControl.Label>
                  <Input
                    keyboardType="decimal-pad"
                    value={formData.weight.toString()}
                    onChangeText={(text) =>
                      setFormData({ ...formData, weight: parseFloat(text) || 0 })
                    }
                    placeholder="10.5"
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>
                    {t('family:petCare.notes', 'Notes (optional)')}
                  </FormControl.Label>
                  <TextArea
                    value={formData.notes}
                    onChangeText={(text) => setFormData({ ...formData, notes: text })}
                    placeholder={t(
                      'family:petCare.notesPlaceholder',
                      'Special care instructions...'
                    )}
                    h={20}
                    autoCompleteType={undefined}
                  />
                </FormControl>

                <HStack space={3}>
                  <Button flex={1} onPress={editingId ? handleUpdate : handleAdd}>
                    {editingId
                      ? t('common:buttons.update', 'Update')
                      : t('common:buttons.add', 'Add')}
                  </Button>
                  <Button
                    flex={1}
                    variant="outline"
                    onPress={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                  >
                    {t('common:buttons.cancel', 'Cancel')}
                  </Button>
                </HStack>
              </VStack>
            </Box>
          )}

          {/* Pet List */}
          <VStack space={3}>
            {pets.map((pet) => (
              <Box
                key={pet.id}
                p={4}
                bg={isVaccineDue(pet.nextVaccine) ? 'yellow.50' : 'white'}
                borderWidth={1}
                borderColor={isVaccineDue(pet.nextVaccine) ? 'yellow.300' : 'gray.200'}
                borderLeftWidth={4}
                borderLeftColor={isVaccineDue(pet.nextVaccine) ? 'yellow.500' : 'primary.500'}
                rounded="lg"
                shadow="1"
              >
                <VStack space={3}>
                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack flex={1}>
                      <HStack space={2} alignItems="center" mb={1}>
                        <Heading size="sm">{pet.name}</Heading>
                        <Badge colorScheme="blue">{pet.species}</Badge>
                      </HStack>

                      <VStack space={1}>
                        <Text fontSize="sm" color="gray.600">
                          🐾 {t('family:petCare.breedLabel', 'Breed')}: {pet.breed}
                        </Text>
                        <Text fontSize="sm" color="gray.600">
                          🎂 {t('family:petCare.ageLabel', 'Age')}: {getAge(pet.birthDate)}{' '}
                          {t('family:petCare.years', 'years')}
                        </Text>
                        {pet.weight > 0 && (
                          <Text fontSize="sm" color="gray.600">
                            ⚖️ {t('family:petCare.weightLabel', 'Weight')}: {pet.weight} kg
                          </Text>
                        )}
                        <HStack space={1} alignItems="center">
                          <Icon as={Ionicons} name="medical-outline" size="xs" color="gray.500" />
                          <Text fontSize="sm" color="gray.600">
                            {t('family:petCare.vaccine', 'Vaccine')}: {pet.lastVaccine}
                          </Text>
                          {isVaccineDue(pet.nextVaccine) && (
                            <Badge colorScheme="warning" ml={2}>
                              {t('family:petCare.dueSoon', 'Due Soon')}
                            </Badge>
                          )}
                        </HStack>
                        {pet.notes && (
                          <Text fontSize="sm" color="gray.600">
                            📝 {pet.notes}
                          </Text>
                        )}
                      </VStack>
                    </VStack>

                    <HStack space={2}>
                      <Pressable onPress={() => handleEdit(pet)}>
                        <Box p={2}>
                          <Icon as={Ionicons} name="create-outline" size="md" color="blue.500" />
                        </Box>
                      </Pressable>
                      <Pressable onPress={() => handleDelete(pet.id)}>
                        <Box p={2}>
                          <Icon as={Ionicons} name="trash-outline" size="md" color="red.500" />
                        </Box>
                      </Pressable>
                    </HStack>
                  </HStack>
                </VStack>
              </Box>
            ))}
          </VStack>

          {/* Empty State */}
          {pets.length === 0 && !showForm && (
            <Box bg="white" p={8} rounded="lg" shadow="2" alignItems="center">
              <Icon as={Ionicons} name="paw-outline" size="3xl" color="gray.400" mb={4} />
              <Text fontSize="lg" fontWeight="medium" color="gray.600" textAlign="center">
                {t('family:petCare.noPets', 'No pets yet')}
              </Text>
              <Text fontSize="sm" color="gray.500" textAlign="center" mt={2}>
                {t('family:petCare.addFurryFriends', 'Add your furry friends!')}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
