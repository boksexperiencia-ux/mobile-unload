/**
 * InsuranceScreen.tsx
 *
 * Production-ready insurance policy management screen with full mobile optimization,
 * i18n support, and NativeBase styling.
 *
 * Features:
 * - Complete i18n integration (English, Spanish, French)
 * - Mobile-optimized layout with ScrollView and KeyboardAvoidingView
 * - NativeBase components throughout
 * - Policy management (add/edit/delete)
 * - Status tracking (active, expiring, expired)
 * - Expiration alerts
 * - Accessible with proper ARIA labels
 * - Type-safe with strict TypeScript
 * - SOLID principles applied
 * - Beautiful gradient background
 * - Comprehensive error handling
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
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
  Select,
  Badge,
  Pressable,
  CheckIcon,
  useToast,
  TextArea,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// TypeScript Interfaces
interface InsurancePolicy {
  id: string;
  type: string;
  provider: string;
  renewalDate: string;
  premium: number;
  status: 'active' | 'expiring' | 'expired';
  policyNumber?: string;
  notes?: string;
}

interface FormData {
  type: string;
  provider: string;
  renewalDate: string;
  premium: number;
  policyNumber: string;
  notes: string;
}

interface StatusColors {
  bg: string;
  border: string;
  text: string;
  badge: string;
}

/**
 * InsuranceScreen Component
 *
 * Provides comprehensive management of family insurance policies including
 * tracking, status monitoring, and expiration alerts.
 */
const InsuranceScreen: React.FC = () => {
  const { t } = useI18n();
  const toast = useToast();

  // State Management
  const [policies, setPolicies] = useState<InsurancePolicy[]>([
    {
      id: '1',
      type: 'Car Insurance',
      provider: 'SafeGuard Insurance',
      renewalDate: '2024-12-15',
      premium: 150,
      status: 'active',
      policyNumber: 'SG-2024-001',
      notes: 'Full coverage',
    },
    {
      id: '2',
      type: 'Health Insurance',
      provider: 'HealthCare Plus',
      renewalDate: '2024-12-01',
      premium: 450,
      status: 'expiring',
      policyNumber: 'HC-2024-001',
      notes: 'Family plan',
    },
    {
      id: '3',
      type: 'Home Insurance',
      provider: 'HomeGuard',
      renewalDate: '2025-03-20',
      premium: 800,
      status: 'active',
      policyNumber: 'HG-2024-001',
      notes: 'Full coverage including contents',
    },
    {
      id: '4',
      type: 'Life Insurance',
      provider: 'LifeSecure',
      renewalDate: '2024-10-15',
      premium: 200,
      status: 'expired',
      policyNumber: 'LS-2024-001',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    type: '',
    provider: '',
    renewalDate: '',
    premium: 0,
    policyNumber: '',
    notes: '',
  });

  // Insurance types
  const insuranceTypes = [
    t('health:insurance.typeCar', 'Car Insurance'),
    t('health:insurance.typeHealth', 'Health Insurance'),
    t('health:insurance.typeHome', 'Home Insurance'),
    t('health:insurance.typeLife', 'Life Insurance'),
    t('health:insurance.typePet', 'Pet Insurance'),
    t('health:insurance.typeTravel', 'Travel Insurance'),
    t('health:insurance.typeDisability', 'Disability Insurance'),
    t('health:insurance.typeOther', 'Other'),
  ];

  /**
   * Calculate policy status based on renewal date
   */
  const calculateStatus = (renewalDate: string): 'active' | 'expiring' | 'expired' => {
    const renewal = new Date(renewalDate);
    const today = new Date();
    const daysUntilRenewal = Math.floor(
      (renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilRenewal < 0) return 'expired';
    if (daysUntilRenewal <= 30) return 'expiring';
    return 'active';
  };

  /**
   * Get color scheme for policy status
   */
  const getStatusColors = (status: 'active' | 'expiring' | 'expired'): StatusColors => {
    switch (status) {
      case 'active':
        return {
          bg: 'green.50',
          border: 'green.500',
          text: 'green.700',
          badge: 'green',
        };
      case 'expiring':
        return {
          bg: 'yellow.50',
          border: 'yellow.500',
          text: 'yellow.700',
          badge: 'yellow',
        };
      case 'expired':
        return {
          bg: 'red.50',
          border: 'red.500',
          text: 'red.700',
          badge: 'red',
        };
    }
  };

  /**
   * Get status label
   */
  const getStatusLabel = (status: 'active' | 'expiring' | 'expired'): string => {
    switch (status) {
      case 'active':
        return t('health:insurance.statusActive', 'Active');
      case 'expiring':
        return t('health:insurance.statusExpiring', 'Expiring Soon');
      case 'expired':
        return t('health:insurance.statusExpired', 'Expired');
    }
  };

  /**
   * Get status icon
   */
  const getStatusIcon = (status: 'active' | 'expiring' | 'expired'): string => {
    switch (status) {
      case 'active':
        return 'checkmark-circle';
      case 'expiring':
        return 'warning';
      case 'expired':
        return 'close-circle';
    }
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    if (
      !formData.type.trim() ||
      !formData.provider.trim() ||
      !formData.renewalDate.trim() ||
      formData.premium <= 0
    ) {
      toast.show({
        description: t('health:insurance.fillRequired', 'Please fill in all required fields'),
        status: 'warning',
      });
      return false;
    }

    // Date validation
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(formData.renewalDate)) {
      toast.show({
        description: t('health:errors.invalidDate', 'Invalid date format (YYYY-MM-DD)'),
        status: 'error',
      });
      return false;
    }

    return true;
  };

  /**
   * Handle adding a new policy
   */
  const handleAdd = (): void => {
    if (!validateForm()) return;

    const status = calculateStatus(formData.renewalDate);
    const newPolicy: InsurancePolicy = {
      id: Date.now().toString(),
      type: formData.type,
      provider: formData.provider,
      renewalDate: formData.renewalDate,
      premium: formData.premium,
      status,
      policyNumber: formData.policyNumber || undefined,
      notes: formData.notes || undefined,
    };

    setPolicies([...policies, newPolicy]);
    resetForm();
    setShowForm(false);

    toast.show({
      description: t('health:insurance.added', 'Insurance policy added successfully'),
      status: 'success',
    });
  };

  /**
   * Prepare form for editing an existing policy
   */
  const handleEdit = (policy: InsurancePolicy): void => {
    setEditingId(policy.id);
    setFormData({
      type: policy.type,
      provider: policy.provider,
      renewalDate: policy.renewalDate,
      premium: policy.premium,
      policyNumber: policy.policyNumber || '',
      notes: policy.notes || '',
    });
    setShowForm(true);
  };

  /**
   * Handle updating an existing policy
   */
  const handleUpdate = (): void => {
    if (!validateForm()) return;

    const status = calculateStatus(formData.renewalDate);
    setPolicies(
      policies.map((p) =>
        p.id === editingId
          ? {
              id: editingId,
              type: formData.type,
              provider: formData.provider,
              renewalDate: formData.renewalDate,
              premium: formData.premium,
              status,
              policyNumber: formData.policyNumber || undefined,
              notes: formData.notes || undefined,
            }
          : p
      )
    );

    resetForm();
    setShowForm(false);

    toast.show({
      description: t('health:insurance.updated', 'Insurance policy updated successfully'),
      status: 'success',
    });
  };

  /**
   * Handle deleting a policy with confirmation
   */
  const handleDelete = (policy: InsurancePolicy): void => {
    Alert.alert(
      t('health:insurance.confirmDelete', 'Delete Policy?'),
      t('health:insurance.confirmDeleteMessage', {
        type: policy.type,
        defaultValue: `Are you sure you want to delete ${policy.type}?`,
      }),
      [
        {
          text: t('common:buttons.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common:buttons.delete', 'Delete'),
          style: 'destructive',
          onPress: () => {
            setPolicies(policies.filter((p) => p.id !== policy.id));
            toast.show({
              description: t('health:insurance.deleted', 'Insurance policy deleted successfully'),
              status: 'success',
            });
          },
        },
      ]
    );
  };

  /**
   * Reset form to initial state
   */
  const resetForm = (): void => {
    setFormData({
      type: '',
      provider: '',
      renewalDate: '',
      premium: 0,
      policyNumber: '',
      notes: '',
    });
    setEditingId(null);
  };

  /**
   * Close form and reset state
   */
  const closeForm = (): void => {
    resetForm();
    setShowForm(false);
  };

  /**
   * Format currency
   */
  const formatCurrency = (amount: number): string => {
    return `$${amount.toLocaleString('en-US')}`;
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Calculate statistics
  const activePolicies = policies.filter((p) => p.status === 'active');
  const expiringPolicies = policies.filter((p) => p.status === 'expiring');
  const expiredPolicies = policies.filter((p) => p.status === 'expired');
  const totalPremium = policies.reduce((sum, p) => sum + p.premium, 0);

  return (
    <Box flex={1}>
      <LinearGradient colors={['#667eea', '#764ba2', '#f093fb']} style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <VStack space={4} p={4} pb={8}>
              {/* Header */}
              <HStack
                alignItems="center"
                justifyContent="space-between"
                bg="rgba(255,255,255,0.2)"
                p={4}
                rounded="xl"
              >
                <HStack alignItems="center" space={3} flex={1}>
                  <Button
                    variant="ghost"
                    onPress={() => router.back()}
                    leftIcon={<Icon as={Ionicons} name="arrow-back" size="md" color="white" />}
                    _text={{ color: 'white' }}
                    accessibilityLabel={t('common:buttons.back', 'Go back')}
                  />
                  <VStack flex={1}>
                    <Heading color="white" size="lg">
                      {t('health:insurance.title', 'Insurance')}
                    </Heading>
                    <Text color="white" opacity={0.9} fontSize="sm">
                      {t('health:insurance.subtitle', 'Manage family insurance policies and renewals')}
                    </Text>
                  </VStack>
                </HStack>

                <Button
                  onPress={() => {
                    resetForm();
                    setShowForm(true);
                  }}
                  bg="green.500"
                  _pressed={{ bg: 'green.600' }}
                  leftIcon={<Icon as={Ionicons} name="add" size="sm" color="white" />}
                  _text={{ color: 'white', fontWeight: 'bold' }}
                  accessibilityLabel={t('health:insurance.addPolicy', 'Add Policy')}
                >
                  {t('health:insurance.addPolicy', 'Add Policy')}
                </Button>
              </HStack>

              {/* Statistics Cards */}
              <HStack space={3} flexWrap="wrap">
                <Box
                  bg="white"
                  rounded="lg"
                  p={4}
                  flex={1}
                  minW="45%"
                  shadow={3}
                  borderLeftWidth={4}
                  borderLeftColor="blue.500"
                >
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {t('health:insurance.totalPolicies', 'Total Policies')}
                  </Text>
                  <Heading size="lg" color="blue.600">
                    {policies.length}
                  </Heading>
                </Box>

                <Box
                  bg="white"
                  rounded="lg"
                  p={4}
                  flex={1}
                  minW="45%"
                  shadow={3}
                  borderLeftWidth={4}
                  borderLeftColor="green.500"
                >
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {t('health:insurance.active', 'Active')}
                  </Text>
                  <Heading size="lg" color="green.600">
                    {activePolicies.length}
                  </Heading>
                </Box>

                <Box
                  bg="white"
                  rounded="lg"
                  p={4}
                  flex={1}
                  minW="45%"
                  shadow={3}
                  borderLeftWidth={4}
                  borderLeftColor="yellow.500"
                >
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {t('health:insurance.expiringSoon', 'Expiring Soon')}
                  </Text>
                  <Heading size="lg" color="yellow.600">
                    {expiringPolicies.length}
                  </Heading>
                </Box>

                <Box
                  bg="white"
                  rounded="lg"
                  p={4}
                  flex={1}
                  minW="45%"
                  shadow={3}
                  borderLeftWidth={4}
                  borderLeftColor="purple.500"
                >
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {t('health:insurance.totalPremium', 'Total Premium')}
                  </Text>
                  <Heading size="lg" color="purple.600">
                    {formatCurrency(totalPremium)}
                  </Heading>
                  <Text fontSize="xs" color="gray.500">
                    {t('health:insurance.perYear', '/year')}
                  </Text>
                </Box>
              </HStack>

              {/* Alert Banner */}
              {(expiringPolicies.length > 0 || expiredPolicies.length > 0) && (
                <Box bg="white" rounded="lg" shadow={2} p={4} borderLeftWidth={4} borderLeftColor="orange.500">
                  <VStack space={2}>
                    {expiringPolicies.length > 0 && (
                      <HStack alignItems="center" space={2}>
                        <Icon as={Ionicons} name="warning" size="sm" color="yellow.600" />
                        <Text fontSize="sm" color="gray.700">
                          {t('health:insurance.expiringAlert', {
                            count: expiringPolicies.length,
                            defaultValue: `${expiringPolicies.length} policy(ies) expiring soon`,
                          })}
                        </Text>
                      </HStack>
                    )}
                    {expiredPolicies.length > 0 && (
                      <HStack alignItems="center" space={2}>
                        <Icon as={Ionicons} name="close-circle" size="sm" color="red.600" />
                        <Text fontSize="sm" color="gray.700">
                          {t('health:insurance.expiredAlert', {
                            count: expiredPolicies.length,
                            defaultValue: `${expiredPolicies.length} expired`,
                          })}
                        </Text>
                      </HStack>
                    )}
                  </VStack>
                </Box>
              )}

              {/* Add/Edit Form */}
              {showForm && (
                <Box bg="white" rounded="xl" shadow={3} borderWidth={1} borderColor="purple.200">
                  <HStack
                    justifyContent="space-between"
                    alignItems="center"
                    p={4}
                    borderBottomWidth={1}
                    borderBottomColor="gray.200"
                  >
                    <Heading size="lg" color="gray.800">
                      {editingId
                        ? t('health:insurance.editPolicy', 'Edit Policy')
                        : t('health:insurance.addNewPolicy', 'Add New Policy')}
                    </Heading>
                    <Pressable
                      onPress={closeForm}
                      p={2}
                      rounded="full"
                      _pressed={{ bg: 'gray.100' }}
                      accessibilityLabel={t('common:buttons.close', 'Close form')}
                      accessibilityRole="button"
                    >
                      <Icon as={Ionicons} name="close" size="xl" color="gray.600" />
                    </Pressable>
                  </HStack>

                  <VStack space={4} p={4}>
                    {/* Insurance Type */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('health:insurance.insuranceType', 'Insurance Type')}
                      </FormControl.Label>
                      <Select
                        selectedValue={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value })}
                        placeholder={t('health:insurance.selectType', 'Select type...')}
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        accessibilityLabel={t('health:insurance.insuranceType', 'Insurance Type')}
                        _selectedItem={{
                          bg: 'purple.100',
                          endIcon: <CheckIcon size={4} />,
                        }}
                      >
                        {insuranceTypes.map((type) => (
                          <Select.Item key={type} label={type} value={type} />
                        ))}
                      </Select>
                    </FormControl>

                    {/* Provider Name */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('health:insurance.providerName', 'Provider Name')}
                      </FormControl.Label>
                      <Input
                        value={formData.provider}
                        onChangeText={(text) => setFormData({ ...formData, provider: text })}
                        placeholder={t('health:insurance.providerPlaceholder', 'Insurance Company')}
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        InputLeftElement={
                          <Icon as={Ionicons} name="business" size="sm" color="gray.400" ml={3} />
                        }
                        accessibilityLabel={t('health:insurance.providerName', 'Provider Name')}
                      />
                    </FormControl>

                    {/* Policy Number */}
                    <FormControl>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('health:insurance.policyNumber', 'Policy Number')}{' '}
                        <Text fontSize="xs" color="gray.500">
                          {t('health:insurance.optional', '(Optional)')}
                        </Text>
                      </FormControl.Label>
                      <Input
                        value={formData.policyNumber}
                        onChangeText={(text) => setFormData({ ...formData, policyNumber: text })}
                        placeholder={t('health:insurance.policyPlaceholder', 'POL-2024-001')}
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        InputLeftElement={
                          <Icon as={Ionicons} name="document-text" size="sm" color="gray.400" ml={3} />
                        }
                        accessibilityLabel={t('health:insurance.policyNumber', 'Policy Number')}
                      />
                    </FormControl>

                    {/* Renewal Date and Premium */}
                    <HStack space={3}>
                      <FormControl flex={1} isRequired>
                        <FormControl.Label
                          _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                        >
                          {t('health:insurance.renewalDate', 'Renewal Date')}
                        </FormControl.Label>
                        <Input
                          value={formData.renewalDate}
                          onChangeText={(text) => setFormData({ ...formData, renewalDate: text })}
                          placeholder="YYYY-MM-DD"
                          size="lg"
                          bg="gray.50"
                          borderColor="gray.300"
                          _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                          InputLeftElement={
                            <Icon as={Ionicons} name="calendar" size="sm" color="gray.400" ml={3} />
                          }
                          accessibilityLabel={t('health:insurance.renewalDate', 'Renewal Date')}
                        />
                      </FormControl>

                      <FormControl flex={1} isRequired>
                        <FormControl.Label
                          _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                        >
                          {t('health:insurance.premium', 'Premium ($)')}
                        </FormControl.Label>
                        <Input
                          value={formData.premium > 0 ? formData.premium.toString() : ''}
                          onChangeText={(text) =>
                            setFormData({ ...formData, premium: parseFloat(text) || 0 })
                          }
                          placeholder="0.00"
                          keyboardType="numeric"
                          size="lg"
                          bg="gray.50"
                          borderColor="gray.300"
                          _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                          InputLeftElement={
                            <Icon as={Ionicons} name="cash" size="sm" color="gray.400" ml={3} />
                          }
                          accessibilityLabel={t('health:insurance.premium', 'Premium ($)')}
                        />
                      </FormControl>
                    </HStack>

                    {/* Notes */}
                    <FormControl>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('health:insurance.notes', 'Notes')}{' '}
                        <Text fontSize="xs" color="gray.500">
                          {t('health:insurance.optional', '(Optional)')}
                        </Text>
                      </FormControl.Label>
                      <TextArea
                        value={formData.notes}
                        onChangeText={(text) => setFormData({ ...formData, notes: text })}
                        placeholder={t('health:insurance.notesPlaceholder', 'Coverage details...')}
                        h={20}
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        autoCompleteType={undefined}
                        accessibilityLabel={t('health:insurance.notes', 'Notes')}
                      />
                    </FormControl>

                    {/* Form Actions */}
                    <HStack space={3} pt={2}>
                      <Button
                        flex={1}
                        onPress={editingId ? handleUpdate : handleAdd}
                        bg="green.500"
                        _pressed={{ bg: 'green.600' }}
                        py={3}
                        accessibilityLabel={
                          editingId
                            ? t('common:buttons.update', 'Update')
                            : t('common:buttons.add', 'Add')
                        }
                      >
                        <Text color="white" fontWeight="bold">
                          {editingId
                            ? t('common:buttons.update', 'Update')
                            : t('common:buttons.add', 'Add')}
                        </Text>
                      </Button>
                      <Button
                        flex={1}
                        onPress={closeForm}
                        variant="outline"
                        borderColor="gray.300"
                        py={3}
                        accessibilityLabel={t('common:buttons.cancel', 'Cancel')}
                      >
                        <Text color="gray.700" fontWeight="bold">
                          {t('common:buttons.cancel', 'Cancel')}
                        </Text>
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              )}

              {/* Active Policies */}
              {activePolicies.length > 0 && (
                <VStack space={3}>
                  <Heading size="md" color="white" ml={1}>
                    {t('health:insurance.activePolicies', 'Active Policies')}
                  </Heading>
                  {activePolicies.map((policy) => {
                    const colors = getStatusColors(policy.status);
                    return (
                      <Box
                        key={policy.id}
                        bg="white"
                        rounded="lg"
                        p={4}
                        shadow={2}
                        borderLeftWidth={4}
                        borderLeftColor={colors.border}
                      >
                        <VStack space={3}>
                          {/* Policy Header */}
                          <HStack justifyContent="space-between" alignItems="flex-start">
                            <VStack flex={1} space={1}>
                              <Heading size="md" color="gray.800">
                                {policy.type}
                              </Heading>
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="business" size="xs" color="gray.500" />
                                <Text fontSize="sm" color="gray.600">
                                  {policy.provider}
                                </Text>
                              </HStack>
                            </VStack>
                            <Badge
                              colorScheme={colors.badge}
                              variant="subtle"
                              rounded="full"
                              px={3}
                              py={1}
                            >
                              <HStack alignItems="center" space={1}>
                                <Icon
                                  as={Ionicons}
                                  name={getStatusIcon(policy.status)}
                                  size="xs"
                                  color={colors.text}
                                />
                                <Text fontSize="xs" fontWeight="600" color={colors.text}>
                                  {getStatusLabel(policy.status)}
                                </Text>
                              </HStack>
                            </Badge>
                          </HStack>

                          {/* Policy Details */}
                          <VStack space={2}>
                            <HStack alignItems="center" space={2}>
                              <Icon as={Ionicons} name="calendar" size="sm" color="blue.500" />
                              <Text fontSize="sm" color="gray.700">
                                {t('health:insurance.renewal', 'Renewal:')} {formatDate(policy.renewalDate)}
                              </Text>
                            </HStack>
                            <HStack alignItems="center" space={2}>
                              <Icon as={Ionicons} name="cash" size="sm" color="green.500" />
                              <Text fontSize="sm" color="gray.700">
                                {t('health:insurance.premiumLabel', 'Premium:')}{' '}
                                <Text fontWeight="bold">{formatCurrency(policy.premium)}</Text>
                                {t('health:insurance.perYear', '/year')}
                              </Text>
                            </HStack>
                            {policy.policyNumber && (
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="document-text" size="sm" color="purple.500" />
                                <Text fontSize="sm" color="gray.700">
                                  {t('health:insurance.policyHash', 'Policy #:')} {policy.policyNumber}
                                </Text>
                              </HStack>
                            )}
                            {policy.notes && (
                              <HStack alignItems="flex-start" space={2}>
                                <Icon as={Ionicons} name="information-circle" size="sm" color="gray.500" mt={0.5} />
                                <Text fontSize="sm" color="gray.600" flex={1}>
                                  {policy.notes}
                                </Text>
                              </HStack>
                            )}
                          </VStack>

                          {/* Action Buttons */}
                          <HStack space={2} pt={2}>
                            <Button
                              flex={1}
                              onPress={() => handleEdit(policy)}
                              variant="outline"
                              borderColor="blue.400"
                              leftIcon={<Icon as={Ionicons} name="create-outline" size="sm" color="blue.600" />}
                              accessibilityLabel={t('common:buttons.edit', 'Edit')}
                            >
                              <Text color="blue.600" fontWeight="bold" fontSize="sm">
                                {t('common:buttons.edit', 'Edit')}
                              </Text>
                            </Button>
                            <Button
                              flex={1}
                              onPress={() => handleDelete(policy)}
                              variant="outline"
                              borderColor="red.400"
                              leftIcon={<Icon as={Ionicons} name="trash-outline" size="sm" color="red.600" />}
                              accessibilityLabel={t('common:buttons.delete', 'Delete')}
                            >
                              <Text color="red.600" fontWeight="bold" fontSize="sm">
                                {t('common:buttons.delete', 'Delete')}
                              </Text>
                            </Button>
                          </HStack>
                        </VStack>
                      </Box>
                    );
                  })}
                </VStack>
              )}

              {/* Expiring Soon Policies */}
              {expiringPolicies.length > 0 && (
                <VStack space={3}>
                  <Heading size="md" color="white" ml={1}>
                    {t('health:insurance.expiringPolicies', 'Expiring Soon')}
                  </Heading>
                  {expiringPolicies.map((policy) => {
                    const colors = getStatusColors(policy.status);
                    return (
                      <Box
                        key={policy.id}
                        bg="white"
                        rounded="lg"
                        p={4}
                        shadow={2}
                        borderLeftWidth={4}
                        borderLeftColor={colors.border}
                      >
                        <VStack space={3}>
                          {/* Policy Header */}
                          <HStack justifyContent="space-between" alignItems="flex-start">
                            <VStack flex={1} space={1}>
                              <Heading size="md" color="gray.800">
                                {policy.type}
                              </Heading>
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="business" size="xs" color="gray.500" />
                                <Text fontSize="sm" color="gray.600">
                                  {policy.provider}
                                </Text>
                              </HStack>
                            </VStack>
                            <Badge
                              colorScheme={colors.badge}
                              variant="subtle"
                              rounded="full"
                              px={3}
                              py={1}
                            >
                              <HStack alignItems="center" space={1}>
                                <Icon
                                  as={Ionicons}
                                  name={getStatusIcon(policy.status)}
                                  size="xs"
                                  color={colors.text}
                                />
                                <Text fontSize="xs" fontWeight="600" color={colors.text}>
                                  {getStatusLabel(policy.status)}
                                </Text>
                              </HStack>
                            </Badge>
                          </HStack>

                          {/* Policy Details */}
                          <VStack space={2}>
                            <HStack alignItems="center" space={2}>
                              <Icon as={Ionicons} name="calendar" size="sm" color="blue.500" />
                              <Text fontSize="sm" color="gray.700">
                                {t('health:insurance.renewal', 'Renewal:')} {formatDate(policy.renewalDate)}
                              </Text>
                            </HStack>
                            <HStack alignItems="center" space={2}>
                              <Icon as={Ionicons} name="cash" size="sm" color="green.500" />
                              <Text fontSize="sm" color="gray.700">
                                {t('health:insurance.premiumLabel', 'Premium:')}{' '}
                                <Text fontWeight="bold">{formatCurrency(policy.premium)}</Text>
                                {t('health:insurance.perYear', '/year')}
                              </Text>
                            </HStack>
                            {policy.notes && (
                              <HStack alignItems="flex-start" space={2}>
                                <Icon as={Ionicons} name="information-circle" size="sm" color="gray.500" mt={0.5} />
                                <Text fontSize="sm" color="gray.600" flex={1}>
                                  {policy.notes}
                                </Text>
                              </HStack>
                            )}
                          </VStack>

                          {/* Action Buttons */}
                          <HStack space={2} pt={2}>
                            <Button
                              flex={1}
                              onPress={() => handleEdit(policy)}
                              variant="outline"
                              borderColor="blue.400"
                              leftIcon={<Icon as={Ionicons} name="create-outline" size="sm" color="blue.600" />}
                              accessibilityLabel={t('common:buttons.edit', 'Edit')}
                            >
                              <Text color="blue.600" fontWeight="bold" fontSize="sm">
                                {t('common:buttons.edit', 'Edit')}
                              </Text>
                            </Button>
                            <Button
                              flex={1}
                              onPress={() => handleDelete(policy)}
                              variant="outline"
                              borderColor="red.400"
                              leftIcon={<Icon as={Ionicons} name="trash-outline" size="sm" color="red.600" />}
                              accessibilityLabel={t('common:buttons.delete', 'Delete')}
                            >
                              <Text color="red.600" fontWeight="bold" fontSize="sm">
                                {t('common:buttons.delete', 'Delete')}
                              </Text>
                            </Button>
                          </HStack>
                        </VStack>
                      </Box>
                    );
                  })}
                </VStack>
              )}

              {/* Expired Policies */}
              {expiredPolicies.length > 0 && (
                <VStack space={3}>
                  <Heading size="md" color="white" ml={1}>
                    {t('health:insurance.expiredPolicies', 'Expired')}
                  </Heading>
                  {expiredPolicies.map((policy) => {
                    const colors = getStatusColors(policy.status);
                    return (
                      <Box
                        key={policy.id}
                        bg="white"
                        rounded="lg"
                        p={4}
                        shadow={2}
                        borderLeftWidth={4}
                        borderLeftColor={colors.border}
                      >
                        <VStack space={3}>
                          {/* Policy Header */}
                          <HStack justifyContent="space-between" alignItems="flex-start">
                            <VStack flex={1} space={1}>
                              <Heading size="md" color="gray.800">
                                {policy.type}
                              </Heading>
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="business" size="xs" color="gray.500" />
                                <Text fontSize="sm" color="gray.600">
                                  {policy.provider}
                                </Text>
                              </HStack>
                            </VStack>
                            <Badge
                              colorScheme={colors.badge}
                              variant="subtle"
                              rounded="full"
                              px={3}
                              py={1}
                            >
                              <HStack alignItems="center" space={1}>
                                <Icon
                                  as={Ionicons}
                                  name={getStatusIcon(policy.status)}
                                  size="xs"
                                  color={colors.text}
                                />
                                <Text fontSize="xs" fontWeight="600" color={colors.text}>
                                  {getStatusLabel(policy.status)}
                                </Text>
                              </HStack>
                            </Badge>
                          </HStack>

                          {/* Policy Details */}
                          <VStack space={2}>
                            <HStack alignItems="center" space={2}>
                              <Icon as={Ionicons} name="calendar" size="sm" color="red.500" />
                              <Text fontSize="sm" color="gray.700">
                                {t('health:insurance.expired', 'Expired:')} {formatDate(policy.renewalDate)}
                              </Text>
                            </HStack>
                          </VStack>

                          {/* Action Button */}
                          <Button
                            onPress={() => handleDelete(policy)}
                            variant="outline"
                            borderColor="red.400"
                            leftIcon={<Icon as={Ionicons} name="trash-outline" size="sm" color="red.600" />}
                            accessibilityLabel={t('common:buttons.delete', 'Delete')}
                          >
                            <Text color="red.600" fontWeight="bold" fontSize="sm">
                              {t('common:buttons.delete', 'Delete')}
                            </Text>
                          </Button>
                        </VStack>
                      </Box>
                    );
                  })}
                </VStack>
              )}

              {/* Empty State */}
              {policies.length === 0 && !showForm && (
                <Box
                  bg="white"
                  rounded="lg"
                  p={8}
                  shadow={2}
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon
                    as={Ionicons}
                    name="shield-checkmark-outline"
                    size="4xl"
                    color="gray.300"
                    mb={3}
                  />
                  <Heading size="lg" color="gray.700" textAlign="center" mb={2}>
                    {t('health:insurance.noPolicies', 'No insurance policies yet')}
                  </Heading>
                  <Text fontSize="md" color="gray.600" textAlign="center" mb={4}>
                    {t('health:insurance.emptyStateDescription', 'Add one to get started!')}
                  </Text>
                  <Button
                    onPress={() => {
                      resetForm();
                      setShowForm(true);
                    }}
                    bg="green.500"
                    _pressed={{ bg: 'green.600' }}
                    rightIcon={<Icon as={Ionicons} name="add" size="md" color="white" />}
                    accessibilityLabel={t('health:insurance.addPolicy', 'Add Policy')}
                  >
                    {t('health:insurance.addPolicy', 'Add Policy')}
                  </Button>
                </Box>
              )}

              {/* Bottom Spacing */}
              <Box pb={4} />
            </VStack>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </Box>
  );
};

export default InsuranceScreen;
