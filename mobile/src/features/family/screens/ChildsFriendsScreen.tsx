/**
 * ChildsFriendsScreen.tsx
 *
 * Production-ready child's friends management screen with full mobile optimization,
 * i18n support, and NativeBase styling.
 *
 * Features:
 * - Complete i18n integration (English, Spanish, French)
 * - Mobile-optimized layout with ScrollView and KeyboardAvoidingView
 * - NativeBase components throughout
 * - Trust level categorization with visual indicators
 * - Contact parents via email/phone
 * - Accessible with proper ARIA labels
 * - Type-safe with strict TypeScript
 * - SOLID principles applied
 * - Beautiful gradient background
 * - Comprehensive error handling
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform, Linking, Alert } from 'react-native';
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
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// TypeScript Interfaces
interface ChildFriend {
  id: string;
  name: string;
  school: string;
  parentContact: string;
  parentPhone: string;
  trustLevel: 'high' | 'medium' | 'low';
}

interface FormData {
  name: string;
  school: string;
  parentContact: string;
  parentPhone: string;
  trustLevel: 'high' | 'medium' | 'low';
}

interface TrustLevelColors {
  bg: string;
  border: string;
  text: string;
  badge: string;
}

/**
 * ChildsFriendsScreen Component
 *
 * Provides comprehensive management of child's friend network including
 * contact information, trust levels, and communication capabilities.
 */
const ChildsFriendsScreen: React.FC = () => {
  const { t } = useI18n();
  const toast = useToast();

  // State Management
  const [friends, setFriends] = useState<ChildFriend[]>([
    {
      id: '1',
      name: 'Lucas',
      school: 'PS 123',
      parentContact: 'maria@email.com',
      parentPhone: '555-0001',
      trustLevel: 'high',
    },
    {
      id: '2',
      name: 'Sophie',
      school: 'PS 123',
      parentContact: 'john@email.com',
      parentPhone: '555-0002',
      trustLevel: 'high',
    },
    {
      id: '3',
      name: 'Oliver',
      school: 'PS 123',
      parentContact: 'robert@email.com',
      parentPhone: '555-0003',
      trustLevel: 'medium',
    },
    {
      id: '4',
      name: 'Mia',
      school: 'PS 123',
      parentContact: 'anna@email.com',
      parentPhone: '555-0004',
      trustLevel: 'high',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    school: '',
    parentContact: '',
    parentPhone: '',
    trustLevel: 'medium',
  });

  /**
   * Get color scheme for trust level
   */
  const getTrustLevelColors = (level: 'high' | 'medium' | 'low'): TrustLevelColors => {
    switch (level) {
      case 'high':
        return {
          bg: 'green.50',
          border: 'green.400',
          text: 'green.700',
          badge: 'green',
        };
      case 'medium':
        return {
          bg: 'yellow.50',
          border: 'yellow.400',
          text: 'yellow.700',
          badge: 'yellow',
        };
      case 'low':
        return {
          bg: 'orange.50',
          border: 'orange.400',
          text: 'orange.700',
          badge: 'orange',
        };
    }
  };

  /**
   * Get trust level label
   */
  const getTrustLevelLabel = (level: 'high' | 'medium' | 'low'): string => {
    switch (level) {
      case 'high':
        return t('family:childsFriends.trustLevelHigh', 'High Trust');
      case 'medium':
        return t('family:childsFriends.trustLevelMedium', 'Medium Trust');
      case 'low':
        return t('family:childsFriends.trustLevelLow', 'Low Trust');
    }
  };

  /**
   * Validate form data
   */
  const validateForm = (): boolean => {
    if (!formData.name.trim() || !formData.school.trim() || !formData.parentContact.trim()) {
      toast.show({
        description: t('family:childsFriends.fillRequired', 'Please fill in all required fields'),
        status: 'warning',
      });
      return false;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.parentContact)) {
      toast.show({
        description: t('common:validation.invalidEmail', 'Invalid email address'),
        status: 'error',
      });
      return false;
    }

    return true;
  };

  /**
   * Handle adding a new friend
   */
  const handleAdd = (): void => {
    if (!validateForm()) return;

    const newFriend: ChildFriend = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      school: formData.school.trim(),
      parentContact: formData.parentContact.trim(),
      parentPhone: formData.parentPhone.trim(),
      trustLevel: formData.trustLevel,
    };

    setFriends([...friends, newFriend]);
    resetForm();
    setShowForm(false);

    toast.show({
      description: t('family:childsFriends.added', 'Friend added successfully'),
      status: 'success',
    });
  };

  /**
   * Prepare form for editing an existing friend
   */
  const handleEdit = (friend: ChildFriend): void => {
    setEditingId(friend.id);
    setFormData({
      name: friend.name,
      school: friend.school,
      parentContact: friend.parentContact,
      parentPhone: friend.parentPhone,
      trustLevel: friend.trustLevel,
    });
    setShowForm(true);
  };

  /**
   * Handle updating an existing friend
   */
  const handleUpdate = (): void => {
    if (!validateForm()) return;

    setFriends(
      friends.map((f) =>
        f.id === editingId
          ? {
              id: editingId,
              name: formData.name.trim(),
              school: formData.school.trim(),
              parentContact: formData.parentContact.trim(),
              parentPhone: formData.parentPhone.trim(),
              trustLevel: formData.trustLevel,
            }
          : f
      )
    );

    resetForm();
    setShowForm(false);

    toast.show({
      description: t('family:childsFriends.updated', 'Friend updated successfully'),
      status: 'success',
    });
  };

  /**
   * Handle deleting a friend with confirmation
   */
  const handleDelete = (friend: ChildFriend): void => {
    Alert.alert(
      t('family:childsFriends.confirmDelete', 'Remove Friend?'),
      t('family:childsFriends.confirmDeleteMessage', { name: friend.name }),
      [
        {
          text: t('common:buttons.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('common:buttons.delete', 'Delete'),
          style: 'destructive',
          onPress: () => {
            setFriends(friends.filter((f) => f.id !== friend.id));
            toast.show({
              description: t('family:childsFriends.deleted', 'Friend removed successfully'),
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
      name: '',
      school: '',
      parentContact: '',
      parentPhone: '',
      trustLevel: 'medium',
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
   * Handle calling parent/guardian
   */
  const handleCall = (phone: string): void => {
    if (!phone) {
      toast.show({
        description: t('family:childsFriends.phoneOptional', 'No phone number available'),
        status: 'info',
      });
      return;
    }

    Linking.openURL(`tel:${phone}`).catch(() => {
      toast.show({
        description: t('common:errors.boundary.message', 'Unable to make call'),
        status: 'error',
      });
    });
  };

  /**
   * Handle emailing parent/guardian
   */
  const handleEmail = (email: string): void => {
    Linking.openURL(`mailto:${email}`).catch(() => {
      toast.show({
        description: t('common:errors.boundary.message', 'Unable to open email'),
        status: 'error',
      });
    });
  };

  // Sort friends by trust level (high -> medium -> low)
  const sortedFriends = [...friends].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.trustLevel] - order[b.trustLevel];
  });

  // Calculate statistics
  const highTrustCount = friends.filter((f) => f.trustLevel === 'high').length;
  const mediumTrustCount = friends.filter((f) => f.trustLevel === 'medium').length;
  const lowTrustCount = friends.filter((f) => f.trustLevel === 'low').length;

  return (
    <Box flex={1}>
      <LinearGradient colors={['#FF9A56', '#FF6B9D', '#C364C6']} style={{ flex: 1 }}>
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
                      {t('family:childsFriends.title', "Child's Friends")}
                    </Heading>
                    <Text color="white" opacity={0.9} fontSize="sm">
                      {t('family:childsFriends.subtitle', 'Manage friend network and contacts')}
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
                  accessibilityLabel={t('family:childsFriends.addFriend', 'Add Friend')}
                >
                  {t('family:childsFriends.addFriend', 'Add Friend')}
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
                    {t('family:childsFriends.totalFriends', 'Total Friends')}
                  </Text>
                  <Heading size="lg" color="blue.600">
                    {friends.length}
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
                    {t('family:childsFriends.highTrust', 'High Trust')}
                  </Text>
                  <Heading size="lg" color="green.600">
                    {highTrustCount}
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
                    {t('family:childsFriends.mediumTrust', 'Medium Trust')}
                  </Text>
                  <Heading size="lg" color="yellow.600">
                    {mediumTrustCount}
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
                  borderLeftColor="orange.500"
                >
                  <Text fontSize="sm" color="gray.600" mb={2}>
                    {t('family:childsFriends.lowTrust', 'Low Trust')}
                  </Text>
                  <Heading size="lg" color="orange.600">
                    {lowTrustCount}
                  </Heading>
                </Box>
              </HStack>

              {/* Add/Edit Form */}
              {showForm && (
                <Box bg="white" rounded="xl" shadow={3} borderWidth={1} borderColor="purple.200">
                  <HStack justifyContent="space-between" alignItems="center" p={4} borderBottomWidth={1} borderBottomColor="gray.200">
                    <Heading size="lg" color="gray.800">
                      {editingId
                        ? t('family:childsFriends.editFriend', 'Edit Friend')
                        : t('family:childsFriends.addNewFriend', 'Add New Friend')}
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
                    {/* Friend Name */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('family:childsFriends.friendName', "Friend's Name")}
                      </FormControl.Label>
                      <Input
                        value={formData.name}
                        onChangeText={(text) => setFormData({ ...formData, name: text })}
                        placeholder={t('family:childsFriends.namePlaceholder', 'Lucas')}
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        accessibilityLabel={t('family:childsFriends.friendName', "Friend's Name")}
                      />
                    </FormControl>

                    {/* School */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('family:childsFriends.school', 'School')}
                      </FormControl.Label>
                      <Input
                        value={formData.school}
                        onChangeText={(text) => setFormData({ ...formData, school: text })}
                        placeholder={t('family:childsFriends.schoolPlaceholder', 'PS 123')}
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        accessibilityLabel={t('family:childsFriends.school', 'School')}
                      />
                    </FormControl>

                    {/* Parent Contact Email */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('family:childsFriends.parentContact', 'Parent/Guardian Email')}
                      </FormControl.Label>
                      <Input
                        value={formData.parentContact}
                        onChangeText={(text) => setFormData({ ...formData, parentContact: text })}
                        placeholder={t('family:childsFriends.emailPlaceholder', 'parent@email.com')}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        InputLeftElement={
                          <Icon as={Ionicons} name="mail" size="sm" color="gray.400" ml={3} />
                        }
                        accessibilityLabel={t('family:childsFriends.parentContact', 'Parent/Guardian Email')}
                      />
                    </FormControl>

                    {/* Parent Phone (Optional) */}
                    <FormControl>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('family:childsFriends.parentPhone', 'Parent/Guardian Phone')}{' '}
                        <Text fontSize="xs" color="gray.500">
                          {t('family:childsFriends.phoneOptional', '(Optional)')}
                        </Text>
                      </FormControl.Label>
                      <Input
                        value={formData.parentPhone}
                        onChangeText={(text) => setFormData({ ...formData, parentPhone: text })}
                        placeholder={t('family:childsFriends.phonePlaceholder', '555-0001')}
                        keyboardType="phone-pad"
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        _focus={{ bg: 'white', borderColor: 'purple.500', borderWidth: 2 }}
                        InputLeftElement={
                          <Icon as={Ionicons} name="call" size="sm" color="gray.400" ml={3} />
                        }
                        accessibilityLabel={t('family:childsFriends.parentPhone', 'Parent/Guardian Phone')}
                      />
                    </FormControl>

                    {/* Trust Level */}
                    <FormControl isRequired>
                      <FormControl.Label
                        _text={{ fontSize: 'sm', fontWeight: 'semibold', color: 'gray.700' }}
                      >
                        {t('family:childsFriends.trustLevel', 'Trust Level')}
                      </FormControl.Label>
                      <Select
                        selectedValue={formData.trustLevel}
                        onValueChange={(value) =>
                          setFormData({ ...formData, trustLevel: value as 'high' | 'medium' | 'low' })
                        }
                        size="lg"
                        bg="gray.50"
                        borderColor="gray.300"
                        accessibilityLabel={t('family:childsFriends.trustLevel', 'Trust Level')}
                        _selectedItem={{
                          bg: 'purple.100',
                          endIcon: <CheckIcon size={4} />,
                        }}
                      >
                        <Select.Item
                          label={t('family:childsFriends.trustHigh', 'High - Trusted friend')}
                          value="high"
                        />
                        <Select.Item
                          label={t('family:childsFriends.trustMedium', 'Medium - Known friend')}
                          value="medium"
                        />
                        <Select.Item
                          label={t('family:childsFriends.trustLow', 'Low - New or minimal contact')}
                          value="low"
                        />
                      </Select>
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

              {/* Friends List */}
              {sortedFriends.length > 0 ? (
                <VStack space={3}>
                  {sortedFriends.map((friend) => {
                    const colors = getTrustLevelColors(friend.trustLevel);
                    return (
                      <Box
                        key={friend.id}
                        bg="white"
                        rounded="lg"
                        p={4}
                        shadow={2}
                        borderLeftWidth={4}
                        borderLeftColor={colors.border}
                      >
                        <VStack space={3}>
                          {/* Friend Header */}
                          <HStack justifyContent="space-between" alignItems="flex-start">
                            <VStack flex={1} space={1}>
                              <Heading size="md" color="gray.800">
                                {friend.name}
                              </Heading>
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="school" size="xs" color="gray.500" />
                                <Text fontSize="sm" color="gray.600">
                                  {t('family:childsFriends.schoolLabel', 'School:')} {friend.school}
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
                                {friend.trustLevel === 'high' && (
                                  <Icon as={Ionicons} name="checkmark-circle" size="xs" color="green.600" />
                                )}
                                <Text fontSize="xs" fontWeight="600" color={colors.text}>
                                  {getTrustLevelLabel(friend.trustLevel)}
                                </Text>
                              </HStack>
                            </Badge>
                          </HStack>

                          {/* Contact Information */}
                          <VStack space={2}>
                            <Pressable
                              onPress={() => handleEmail(friend.parentContact)}
                              accessibilityRole="button"
                              accessibilityLabel={t('family:childsFriends.emailParent', 'Email parent/guardian')}
                            >
                              <HStack alignItems="center" space={2}>
                                <Icon as={Ionicons} name="mail" size="sm" color="blue.500" />
                                <Text fontSize="sm" color="blue.600" underline>
                                  {friend.parentContact}
                                </Text>
                              </HStack>
                            </Pressable>
                            {friend.parentPhone && (
                              <Pressable
                                onPress={() => handleCall(friend.parentPhone)}
                                accessibilityRole="button"
                                accessibilityLabel={t('family:childsFriends.callParent', 'Call parent/guardian')}
                              >
                                <HStack alignItems="center" space={2}>
                                  <Icon as={Ionicons} name="call" size="sm" color="green.500" />
                                  <Text fontSize="sm" color="green.600" underline>
                                    {friend.parentPhone}
                                  </Text>
                                </HStack>
                              </Pressable>
                            )}
                          </VStack>

                          {/* Action Buttons */}
                          <HStack space={2} pt={2}>
                            <Button
                              flex={1}
                              onPress={() => handleEdit(friend)}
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
                              onPress={() => handleDelete(friend)}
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
              ) : (
                // Empty State
                !showForm && (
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
                      name="people-outline"
                      size="4xl"
                      color="gray.300"
                      mb={3}
                    />
                    <Heading size="lg" color="gray.700" textAlign="center" mb={2}>
                      {t('family:childsFriends.noFriends', 'No friends added yet')}
                    </Heading>
                    <Text fontSize="md" color="gray.600" textAlign="center" mb={4}>
                      {t('family:childsFriends.emptyStateDescription', "Start building your child's friend network!")}
                    </Text>
                    <Button
                      onPress={() => {
                        resetForm();
                        setShowForm(true);
                      }}
                      bg="green.500"
                      _pressed={{ bg: 'green.600' }}
                      rightIcon={<Icon as={Ionicons} name="add" size="md" color="white" />}
                      accessibilityLabel={t('family:childsFriends.addFriend', 'Add Friend')}
                    >
                      {t('family:childsFriends.addFriend', 'Add Friend')}
                    </Button>
                  </Box>
                )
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

export default ChildsFriendsScreen;
