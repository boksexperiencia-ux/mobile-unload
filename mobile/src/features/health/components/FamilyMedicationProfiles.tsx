import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Avatar,
  Badge,
  Button,
  IconButton,
  ScrollView,
  Pressable,
  Modal,
  FormControl,
  Input,
  Select,
  TextArea,
  Switch,
  Divider,
  useToast,
  Icon,
  Fab,
  Alert,
} from 'native-base';
import { MaterialIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  fetchFamilyMedicationProfiles,
  saveFamilyMemberProfile,
} from '../store/healthSlice';
import { FamilyMemberMedicationProfile } from '../types/health';
import { router } from '@/utils/navigation';

interface Props {
  familyId: string;
  onSelectMember?: (memberId: string) => void;
}

export const FamilyMedicationProfiles: React.FC<Props> = ({
  familyId,
  onSelectMember,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const { familyMedicationProfiles, loading } = useAppSelector(
    (state) => state.health
  );

  const [selectedProfile, setSelectedProfile] = useState<FamilyMemberMedicationProfile | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Partial<FamilyMemberMedicationProfile>>({});

  useEffect(() => {
    dispatch(fetchFamilyMedicationProfiles(familyId));
  }, [dispatch, familyId]);

  const handleSaveProfile = async () => {
    try {
      if (!editingProfile.familyMemberId || !editingProfile.memberName) {
        toast.show({
          description: t('health.medication.profiles.requiredFields'),
        });
        return;
      }

      await dispatch(saveFamilyMemberProfile(editingProfile as FamilyMemberMedicationProfile)).unwrap();

      toast.show({
        description: t('health.medication.profiles.profileSaved'),
      });

      setShowEditModal(false);
      setShowAddModal(false);
      setEditingProfile({});

      // Refresh profiles
      dispatch(fetchFamilyMedicationProfiles(familyId));
    } catch (error) {
      toast.show({
        description: t('health.medication.profiles.saveFailed'),
      });
    }
  };

  const getMemberTypeColor = (type: string) => {
    switch (type) {
      case 'adult': return 'primary';
      case 'teen': return 'info';
      case 'child': return 'warning';
      case 'infant': return 'pink';
      case 'senior': return 'purple';
      default: return 'gray';
    }
  };

  const getMemberTypeIcon = (type: string) => {
    switch (type) {
      case 'adult': return 'person';
      case 'teen': return 'school';
      case 'child': return 'child-care';
      case 'infant': return 'baby-changing-station';
      case 'senior': return 'elderly';
      default: return 'person';
    }
  };

  const handleProfileSelect = (profile: FamilyMemberMedicationProfile) => {
    setSelectedProfile(profile);
    if (onSelectMember) {
      onSelectMember(profile.familyMemberId);
    }
  };

  const handleEditProfile = (profile: FamilyMemberMedicationProfile) => {
    setEditingProfile(profile);
    setShowEditModal(true);
  };

  const handleAddProfile = () => {
    setEditingProfile({
      familyMemberId: '',
      memberName: '',
      memberType: 'adult',
      allergies: [],
      conditions: [],
      medications: [],
      medicationHistory: [],
      preferences: {
        reminderVibration: true,
        caregiverNotifications: false,
      },
    });
    setShowAddModal(true);
  };

  return (
    <Box flex={1}>
      <VStack space={4} p={4}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <Heading size="md">
            <Icon as={FontAwesome5} name="users" size="sm" mr={2} />
            {t('health.medication.profiles.title')}
          </Heading>
          <IconButton
            icon={<Icon as={MaterialIcons} name="add" />}
            onPress={handleAddProfile}
            size="sm"
            colorScheme="primary"
          />
        </HStack>

        {/* Profile Cards */}
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space={3}>
            {familyMedicationProfiles.length === 0 ? (
              <Alert status="info">
                <VStack space={2} flexShrink={1} w="100%">
                  <HStack flexShrink={1} space={2} alignItems="center">
                    <Alert.Icon />
                    <Text fontSize="md">
                      {t('health.medication.profiles.noProfiles')}
                    </Text>
                  </HStack>
                  <Button
                    size="sm"
                    variant="outline"
                    onPress={handleAddProfile}
                    startIcon={<Icon as={MaterialIcons} name="add" />}
                  >
                    {t('health.medication.profiles.addFirst')}
                  </Button>
                </VStack>
              </Alert>
            ) : (
              familyMedicationProfiles.map((profile) => (
                <Pressable
                  key={profile.familyMemberId}
                  onPress={() => handleProfileSelect(profile)}
                >
                  <Box
                    bg={selectedProfile?.familyMemberId === profile.familyMemberId ? 'primary.50' : 'white'}
                    rounded="lg"
                    shadow={2}
                    p={4}
                    borderWidth={selectedProfile?.familyMemberId === profile.familyMemberId ? 2 : 0}
                    borderColor="primary.500"
                  >
                    <HStack space={3} alignItems="flex-start">
                      <Avatar
                        bg={`${getMemberTypeColor(profile.memberType)}.500`}
                        size="md"
                      >
                        <Icon
                          as={MaterialIcons}
                          name={getMemberTypeIcon(profile.memberType)}
                          color="white"
                          size="md"
                        />
                      </Avatar>

                      <VStack flex={1} space={2}>
                        <HStack justifyContent="space-between" alignItems="center">
                          <Text fontWeight="bold" fontSize="lg">
                            {profile.memberName}
                          </Text>
                          <Badge colorScheme={getMemberTypeColor(profile.memberType)}>
                            {profile.memberType}
                          </Badge>
                        </HStack>

                        {profile.memberAge && (
                          <Text fontSize="sm" color="gray.600">
                            {t('health.medication.profiles.age')}: {profile.memberAge} years
                          </Text>
                        )}

                        <HStack space={2} flexWrap="wrap">
                          <HStack space={1} alignItems="center">
                            <Icon as={FontAwesome5} name="pills" size="xs" color="primary.500" />
                            <Text fontSize="xs">
                              {profile.medications.length} {t('health.medication.profiles.medications')}
                            </Text>
                          </HStack>

                          {profile.allergies && profile.allergies.length > 0 && (
                            <HStack space={1} alignItems="center">
                              <Icon as={MaterialIcons} name="warning" size="xs" color="warning.500" />
                              <Text fontSize="xs">
                                {profile.allergies.length} {t('health.medication.profiles.allergies')}
                              </Text>
                            </HStack>
                          )}

                          {profile.conditions && profile.conditions.length > 0 && (
                            <HStack space={1} alignItems="center">
                              <Icon as={MaterialIcons} name="healing" size="xs" color="info.500" />
                              <Text fontSize="xs">
                                {profile.conditions.length} {t('health.medication.profiles.conditions')}
                              </Text>
                            </HStack>
                          )}
                        </HStack>

                        {/* Allergies List */}
                        {profile.allergies && profile.allergies.length > 0 && (
                          <Box bg="warning.50" p={2} rounded="md">
                            <Text fontSize="xs" fontWeight="bold" color="warning.700">
                              {t('health.medication.profiles.allergies')}:
                            </Text>
                            <Text fontSize="xs" color="warning.600">
                              {profile.allergies.join(', ')}
                            </Text>
                          </Box>
                        )}

                        {/* Emergency Info */}
                        {profile.emergencyInfo?.primaryDoctor && (
                          <HStack space={1} alignItems="center">
                            <Icon as={MaterialIcons} name="local-hospital" size="xs" color="red.500" />
                            <Text fontSize="xs" color="gray.600">
                              Dr. {profile.emergencyInfo.primaryDoctor}
                            </Text>
                          </HStack>
                        )}

                        {/* Action Buttons */}
                        <HStack space={2} mt={2}>
                          <Button
                            size="sm"
                            variant="outline"
                            onPress={() => handleEditProfile(profile)}
                            startIcon={<Icon as={MaterialIcons} name="edit" size="xs" />}
                          >
                            {t('common.edit')}
                          </Button>
                          <Button
                            size="sm"
                            variant="solid"
                            colorScheme="primary"
                            onPress={() => router.push(`/medication/member/${profile.familyMemberId}`)}
                            startIcon={<Icon as={MaterialIcons} name="visibility" size="xs" />}
                          >
                            {t('health.medication.profiles.viewMedications')}
                          </Button>
                        </HStack>
                      </VStack>
                    </HStack>
                  </Box>
                </Pressable>
              ))
            )}
          </VStack>
        </ScrollView>

        {/* Edit/Add Profile Modal */}
        <Modal
          isOpen={showEditModal || showAddModal}
          onClose={() => {
            setShowEditModal(false);
            setShowAddModal(false);
            setEditingProfile({});
          }}
          size="lg"
        >
          <Modal.Content>
            <Modal.CloseButton />
            <Modal.Header>
              {showAddModal
                ? t('health.medication.profiles.addProfile')
                : t('health.medication.profiles.editProfile')}
            </Modal.Header>
            <Modal.Body>
              <ScrollView>
                <VStack space={4}>
                  {/* Basic Info */}
                  <FormControl isRequired>
                    <FormControl.Label>
                      {t('health.medication.profiles.memberName')}
                    </FormControl.Label>
                    <Input
                      value={editingProfile.memberName || ''}
                      onChangeText={(text) =>
                        setEditingProfile({ ...editingProfile, memberName: text })
                      }
                    />
                  </FormControl>

                  <HStack space={3}>
                    <FormControl flex={1}>
                      <FormControl.Label>
                        {t('health.medication.profiles.memberType')}
                      </FormControl.Label>
                      <Select
                        selectedValue={editingProfile.memberType || 'adult'}
                        onValueChange={(value) =>
                          setEditingProfile({ ...editingProfile, memberType: value as any })
                        }
                      >
                        <Select.Item label={t('health.medication.profiles.adult')} value="adult" />
                        <Select.Item label={t('health.medication.profiles.teen')} value="teen" />
                        <Select.Item label={t('health.medication.profiles.child')} value="child" />
                        <Select.Item label={t('health.medication.profiles.infant')} value="infant" />
                        <Select.Item label={t('health.medication.profiles.senior')} value="senior" />
                      </Select>
                    </FormControl>

                    <FormControl flex={1}>
                      <FormControl.Label>
                        {t('health.medication.profiles.age')}
                      </FormControl.Label>
                      <Input
                        value={editingProfile.memberAge?.toString() || ''}
                        onChangeText={(text) =>
                          setEditingProfile({
                            ...editingProfile,
                            memberAge: parseInt(text) || undefined,
                          })
                        }
                        keyboardType="numeric"
                      />
                    </FormControl>
                  </HStack>

                  <Divider />

                  {/* Medical Info */}
                  <FormControl>
                    <FormControl.Label>
                      {t('health.medication.profiles.allergies')}
                    </FormControl.Label>
                    {/* @ts-ignore - NativeBase TextArea typing issue */}
                    <TextArea
                      value={editingProfile.allergies?.join(', ') || ''}
                      onChangeText={(text: string) =>
                        setEditingProfile({
                          ...editingProfile,
                          allergies: text.split(',').map((a) => a.trim()).filter(Boolean),
                        })
                      }
                      placeholder={t('health.medication.profiles.allergiesPlaceholder')}
                    />
                    <FormControl.HelperText>
                      {t('health.medication.profiles.separateCommas')}
                    </FormControl.HelperText>
                  </FormControl>

                  <FormControl>
                    <FormControl.Label>
                      {t('health.medication.profiles.conditions')}
                    </FormControl.Label>
                    {/* @ts-ignore - NativeBase TextArea typing issue */}
                    <TextArea
                      value={editingProfile.conditions?.join(', ') || ''}
                      onChangeText={(text: string) =>
                        setEditingProfile({
                          ...editingProfile,
                          conditions: text.split(',').map((c) => c.trim()).filter(Boolean),
                        })
                      }
                      placeholder={t('health.medication.profiles.conditionsPlaceholder')}
                    />
                  </FormControl>

                  <Divider />

                  {/* Emergency Info */}
                  <Heading size="sm">
                    {t('health.medication.profiles.emergencyInfo')}
                  </Heading>

                  <FormControl>
                    <FormControl.Label>
                      {t('health.medication.profiles.primaryDoctor')}
                    </FormControl.Label>
                    <Input
                      value={editingProfile.emergencyInfo?.primaryDoctor || ''}
                      onChangeText={(text) =>
                        setEditingProfile({
                          ...editingProfile,
                          emergencyInfo: {
                            ...editingProfile.emergencyInfo,
                            primaryDoctor: text,
                          },
                        })
                      }
                    />
                  </FormControl>

                  <FormControl>
                    <FormControl.Label>
                      {t('health.medication.profiles.doctorPhone')}
                    </FormControl.Label>
                    <Input
                      value={editingProfile.emergencyInfo?.doctorPhone || ''}
                      onChangeText={(text) =>
                        setEditingProfile({
                          ...editingProfile,
                          emergencyInfo: {
                            ...editingProfile.emergencyInfo,
                            doctorPhone: text,
                          },
                        })
                      }
                      keyboardType="phone-pad"
                    />
                  </FormControl>

                  <FormControl>
                    <FormControl.Label>
                      {t('health.medication.profiles.preferredHospital')}
                    </FormControl.Label>
                    <Input
                      value={editingProfile.emergencyInfo?.preferredHospital || ''}
                      onChangeText={(text) =>
                        setEditingProfile({
                          ...editingProfile,
                          emergencyInfo: {
                            ...editingProfile.emergencyInfo,
                            preferredHospital: text,
                          },
                        })
                      }
                    />
                  </FormControl>

                  <Divider />

                  {/* Notification Preferences */}
                  <Heading size="sm">
                    {t('health.medication.profiles.notificationPreferences')}
                  </Heading>

                  <HStack justifyContent="space-between" alignItems="center">
                    <Text>{t('health.medication.profiles.vibration')}</Text>
                    <Switch
                      value={editingProfile.preferences?.reminderVibration || false}
                      onToggle={(value) =>
                        setEditingProfile({
                          ...editingProfile,
                          preferences: {
                            ...editingProfile.preferences,
                            reminderVibration: value,
                          },
                        })
                      }
                    />
                  </HStack>

                  <HStack justifyContent="space-between" alignItems="center">
                    <Text>{t('health.medication.profiles.caregiverNotifications')}</Text>
                    <Switch
                      value={editingProfile.preferences?.caregiverNotifications || false}
                      onToggle={(value) =>
                        setEditingProfile({
                          ...editingProfile,
                          preferences: {
                            ...editingProfile.preferences,
                            caregiverNotifications: value,
                          },
                        })
                      }
                    />
                  </HStack>
                </VStack>
              </ScrollView>
            </Modal.Body>
            <Modal.Footer>
              <Button.Group space={2}>
                <Button
                  variant="ghost"
                  onPress={() => {
                    setShowEditModal(false);
                    setShowAddModal(false);
                    setEditingProfile({});
                  }}
                >
                  {t('common.cancel')}
                </Button>
                <Button onPress={handleSaveProfile}>
                  {t('common.save')}
                </Button>
              </Button.Group>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      </VStack>
    </Box>
  );
};