/**
 * MedicineCabinetScreen.tsx
 *
 * Migrated from: src/pages/MedicineCabinet.tsx
 * Feature: health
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
  Alert,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Medicine {
  id: string;
  name: string;
  dose: string;
  quantity: number;
  expirationDate: string;
  purpose: string;
}

export default function MedicineCabinetScreen() {
  const { t } = useI18n();
  const toast = useToast();

  const [medicines, setMedicines] = useState<Medicine[]>([
    {
      id: '1',
      name: 'Aspirin',
      dose: '100mg',
      quantity: 15,
      expirationDate: '2025-06-15',
      purpose: 'Pain relief',
    },
    {
      id: '2',
      name: 'Vitamin D',
      dose: '1000IU',
      quantity: 30,
      expirationDate: '2024-12-01',
      purpose: 'Supplement',
    },
    {
      id: '3',
      name: 'Cough Syrup',
      dose: '5ml',
      quantity: 1,
      expirationDate: '2024-11-20',
      purpose: 'Cough relief',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    dose: '',
    quantity: 0,
    expirationDate: '',
    purpose: '',
  });

  const isExpired = (date: string) => new Date(date) < new Date();

  const handleAdd = () => {
    if (!formData.name || !formData.dose || formData.quantity <= 0) {
      toast.show({
        title: t('health:errors.error', 'Error'),
        description: t('health:medicineCabinet.fillRequired', 'Please fill in all required fields'),
        status: 'error',
        duration: 3000,
      });
      return;
    }

    const newMedicine: Medicine = {
      id: Date.now().toString(),
      ...formData,
    };

    setMedicines([...medicines, newMedicine]);
    setFormData({ name: '', dose: '', quantity: 0, expirationDate: '', purpose: '' });
    setShowForm(false);

    toast.show({
      title: t('health:success.medicationAdded', 'Medication added successfully'),
      duration: 3000,
    });
  };

  const handleEdit = (med: Medicine) => {
    setEditingId(med.id);
    setFormData({
      name: med.name,
      dose: med.dose,
      quantity: med.quantity,
      expirationDate: med.expirationDate,
      purpose: med.purpose,
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!editingId || !formData.name || !formData.dose) {
      toast.show({
        title: t('health:errors.error', 'Error'),
        description: t('health:errors.requiredField', 'This field is required'),
        status: 'error',
        duration: 3000,
      });
      return;
    }

    setMedicines(
      medicines.map((m) =>
        m.id === editingId ? { id: editingId, ...formData } : m
      )
    );
    setEditingId(null);
    setFormData({ name: '', dose: '', quantity: 0, expirationDate: '', purpose: '' });
    setShowForm(false);

    toast.show({
      title: t('health:medicineCabinet.updated', 'Medicine updated successfully'),
      duration: 3000,
    });
  };

  const handleDelete = (id: string) => {
    setMedicines(medicines.filter((m) => m.id !== id));
    toast.show({
      title: t('health:medicineCabinet.deleted', 'Medicine removed from cabinet'),
      duration: 3000,
    });
  };

  const expiredCount = medicines.filter((m) => isExpired(m.expirationDate)).length;
  const lowStockCount = medicines.filter((m) => m.quantity < 5).length;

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
                bg="green.500"
                rounded="xl"
                alignItems="center"
                justifyContent="center"
              >
                <Icon as={Ionicons} name="medical" size="lg" color="white" />
              </Box>
              <Heading size="lg">NestQuest</Heading>
            </HStack>

            <Heading size="md" mb={2}>
              💊 {t('health:medicineCabinet.title', 'Medicine Cabinet')}
            </Heading>
            <Text color="gray.600">
              {t('health:medicineCabinet.subtitle', 'Manage household medications')}
            </Text>

            <Button
              mt={4}
              onPress={() => {
                setShowForm(true);
                setEditingId(null);
              }}
              leftIcon={<Icon as={Ionicons} name="add" size="sm" />}
            >
              {t('health:medicineCabinet.addMedicine', 'Add Medicine')}
            </Button>
          </Box>

          {/* Alerts */}
          {(expiredCount > 0 || lowStockCount > 0) && (
            <Box bg="white" p={6} rounded="lg" shadow="2">
              <VStack space={3}>
                {expiredCount > 0 && (
                  <Alert status="error" variant="subtle">
                    <HStack space={2} alignItems="center">
                      <Icon as={Ionicons} name="alert-circle" size="sm" color="error.600" />
                      <Text color="error.700" fontWeight="medium">
                        {t(
                          'health:medicineCabinet.expiredCount',
                          '{{count}} expired medicine(s)',
                          { count: expiredCount }
                        )}
                      </Text>
                    </HStack>
                  </Alert>
                )}
                {lowStockCount > 0 && (
                  <Alert status="warning" variant="subtle">
                    <HStack space={2} alignItems="center">
                      <Icon as={Ionicons} name="warning" size="sm" color="warning.600" />
                      <Text color="warning.700" fontWeight="medium">
                        {t(
                          'health:medicineCabinet.lowStockCount',
                          '{{count}} low stock item(s)',
                          { count: lowStockCount }
                        )}
                      </Text>
                    </HStack>
                  </Alert>
                )}
              </VStack>
            </Box>
          )}

          {/* Add/Edit Form */}
          {showForm && (
            <Box bg="white" p={6} rounded="lg" shadow="2">
              <HStack alignItems="center" justifyContent="space-between" mb={4}>
                <Heading size="sm">
                  {editingId
                    ? t('health:medicineCabinet.editMedicine', 'Edit Medicine')
                    : t('health:medicineCabinet.addNewMedicine', 'Add New Medicine')}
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
                  <FormControl.Label>
                    {t('health:medicineCabinet.medicineName', 'Medicine Name')}
                  </FormControl.Label>
                  <Input
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder={t('health:medicineCabinet.namePlaceholder', 'Aspirin')}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormControl.Label>
                    {t('health:medication.dosage', 'Dosage')}
                  </FormControl.Label>
                  <Input
                    value={formData.dose}
                    onChangeText={(text) => setFormData({ ...formData, dose: text })}
                    placeholder={t('health:medicineCabinet.dosePlaceholder', '100mg')}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormControl.Label>
                    {t('health:medicineCabinet.quantity', 'Quantity')}
                  </FormControl.Label>
                  <Input
                    keyboardType="numeric"
                    value={formData.quantity.toString()}
                    onChangeText={(text) =>
                      setFormData({ ...formData, quantity: parseInt(text) || 0 })
                    }
                    placeholder="15"
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>
                    {t('health:medicineCabinet.expirationDate', 'Expiration Date')}
                  </FormControl.Label>
                  <Input
                    value={formData.expirationDate}
                    onChangeText={(text) =>
                      setFormData({ ...formData, expirationDate: text })
                    }
                    placeholder="YYYY-MM-DD"
                  />
                  <FormControl.HelperText>
                    {t('health:medicineCabinet.dateFormat', 'Format: YYYY-MM-DD')}
                  </FormControl.HelperText>
                </FormControl>

                <FormControl>
                  <FormControl.Label>
                    {t('health:medicineCabinet.purpose', 'Purpose')}
                  </FormControl.Label>
                  <Input
                    value={formData.purpose}
                    onChangeText={(text) => setFormData({ ...formData, purpose: text })}
                    placeholder={t(
                      'health:medicineCabinet.purposePlaceholder',
                      'Pain relief'
                    )}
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

          {/* Medicine List */}
          <VStack space={3}>
            {medicines.map((med) => {
              const expired = isExpired(med.expirationDate);
              const lowStock = med.quantity < 5;

              return (
                <Box
                  key={med.id}
                  p={4}
                  bg={expired ? 'red.50' : lowStock ? 'orange.50' : 'white'}
                  borderWidth={1}
                  borderColor={
                    expired ? 'red.200' : lowStock ? 'orange.200' : 'gray.200'
                  }
                  rounded="lg"
                  shadow="1"
                >
                  <VStack space={3}>
                    <HStack alignItems="center" justifyContent="space-between">
                      <VStack flex={1}>
                        <HStack space={2} alignItems="center" mb={1}>
                          <Heading size="sm">{med.name}</Heading>
                          {expired && (
                            <Badge colorScheme="error">
                              {t('health:medicineCabinet.expired', 'Expired')}
                            </Badge>
                          )}
                          {lowStock && !expired && (
                            <Badge colorScheme="warning">
                              {t('health:medicineCabinet.lowStock', 'Low Stock')}
                            </Badge>
                          )}
                        </HStack>

                        <VStack space={1}>
                          <Text fontSize="sm" color="gray.600">
                            <Text fontWeight="medium">
                              {t('health:medication.dosage', 'Dosage')}:
                            </Text>{' '}
                            {med.dose}
                          </Text>
                          <Text fontSize="sm" color="gray.600">
                            <Text fontWeight="medium">
                              {t('health:medicineCabinet.quantity', 'Quantity')}:
                            </Text>{' '}
                            {med.quantity}
                          </Text>
                          {med.purpose && (
                            <Text fontSize="sm" color="gray.600">
                              <Text fontWeight="medium">
                                {t('health:medicineCabinet.purpose', 'Purpose')}:
                              </Text>{' '}
                              {med.purpose}
                            </Text>
                          )}
                          <Text fontSize="sm" color="gray.600">
                            <Text fontWeight="medium">
                              {t('health:medicineCabinet.expires', 'Expires')}:
                            </Text>{' '}
                            {med.expirationDate}
                          </Text>
                        </VStack>
                      </VStack>

                      <HStack space={2}>
                        <Pressable onPress={() => handleEdit(med)}>
                          <Box p={2}>
                            <Icon as={Ionicons} name="create-outline" size="md" color="blue.500" />
                          </Box>
                        </Pressable>
                        <Pressable onPress={() => handleDelete(med.id)}>
                          <Box p={2}>
                            <Icon as={Ionicons} name="trash-outline" size="md" color="red.500" />
                          </Box>
                        </Pressable>
                      </HStack>
                    </HStack>
                  </VStack>
                </Box>
              );
            })}
          </VStack>

          {/* Empty State */}
          {medicines.length === 0 && !showForm && (
            <Box bg="white" p={8} rounded="lg" shadow="2" alignItems="center">
              <Icon as={Ionicons} name="medical-outline" size="3xl" color="gray.400" mb={4} />
              <Text fontSize="lg" fontWeight="medium" color="gray.600" textAlign="center">
                {t('health:medicineCabinet.noMedicines', 'No medicines recorded')}
              </Text>
              <Text fontSize="sm" color="gray.500" textAlign="center" mt={2}>
                {t(
                  'health:medicineCabinet.addToStart',
                  'Add one to get started!'
                )}
              </Text>
            </Box>
          )}
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
