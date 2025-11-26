import React, { useEffect, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Progress,
  Badge,
  IconButton,
  Pressable,
  ScrollView,
  Avatar,
  Divider,
  useToast,
  Menu,
  Alert,
  Button,
  Icon,
} from 'native-base';
import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  fetchMedicationDashboard,
  recordMedicationTaken,
  recordMissedDose,
} from '../../store/healthSlice';
import { MedicationScheduleItem, RefillAlert } from '../../types/health';
import { format } from 'date-fns';
import { router } from '@/utils/navigation';

interface Props {
  familyId: string;
  onViewAll?: () => void;
  compact?: boolean;
}

export const EnhancedMedicationWidget: React.FC<Props> = ({
  familyId,
  onViewAll,
  compact = false,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const {
    medicationDashboard,
    loading,
  } = useAppSelector((state) => state.health);

  const [selectedTimeOfDay, setSelectedTimeOfDay] = useState<
    'morning' | 'afternoon' | 'evening' | 'night'
  >('morning');

  useEffect(() => {
    dispatch(fetchMedicationDashboard(familyId));

    // Refresh every 30 minutes
    const interval = setInterval(() => {
      dispatch(fetchMedicationDashboard(familyId));
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [dispatch, familyId]);

  const handleTakeMedication = async (item: MedicationScheduleItem) => {
    try {
      await dispatch(recordMedicationTaken({
        medicationId: item.medicationId,
        reminderId: item.reminderId || '',
        takenTime: new Date(),
        confirmedBy: 'current_user', // Would get from auth state
        method: 'manual',
      })).unwrap();

      toast.show({
        description: `${t('health.medication.taken')}: ${item.medicationName} marked as taken`,
      });

      // Refresh dashboard
      dispatch(fetchMedicationDashboard(familyId));
    } catch (error) {
      toast.show({
        description: `${t('health.medication.error')}: ${t('health.medication.takeFailed')}`,
      });
    }
  };

  const handleSkipMedication = async (
    item: MedicationScheduleItem,
    reason?: string
  ) => {
    try {
      await dispatch(recordMissedDose({
        medicationId: item.medicationId,
        scheduledTime: new Date(),
        reason: reason as any,
      })).unwrap();

      toast.show({
        description: `${item.medicationName} marked as skipped`,
      });

      // Refresh dashboard
      dispatch(fetchMedicationDashboard(familyId));
    } catch (error) {
      toast.show({
        description: t('health.medication.skipFailed'),
      });
    }
  };

  const getTimeIcon = (time: string) => {
    const hour = parseInt(time.split(':')[0]);
    if (hour >= 5 && hour < 12) return 'weather-sunny';
    if (hour >= 12 && hour < 17) return 'brightness-high';
    if (hour >= 17 && hour < 21) return 'weather-night';
    return 'moon';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'taken': return 'success';
      case 'missed': return 'danger';
      case 'snoozed': return 'warning';
      default: return 'info';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'red.500';
      case 'medium': return 'orange.500';
      default: return 'yellow.500';
    }
  };

  if (loading.dashboard) {
    return (
      <Box bg="white" rounded="lg" shadow={2} p={4}>
        <VStack space={2}>
          <Heading size="sm">{t('health.medication.loading')}</Heading>
          {/* @ts-ignore - NativeBase Progress typing */}
          <Progress size="sm" value={50} />
        </VStack>
      </Box>
    );
  }

  if (!medicationDashboard) {
    return (
      <Box bg="white" rounded="lg" shadow={2} p={4}>
        <Text>{t('health.medication.noData')}</Text>
      </Box>
    );
  }

  const currentMedications =
    medicationDashboard.todaysMedications[selectedTimeOfDay] || [];

  return (
    <Box bg="white" rounded="lg" shadow={2} p={4}>
      <VStack space={4}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <Heading size="md">
            <Icon as={FontAwesome5} name="pills" size="sm" mr={2} />
            {t('health.medication.dashboard')}
          </Heading>
          {onViewAll && (
            <IconButton
              icon={<Icon as={MaterialIcons} name="arrow-forward" />}
              onPress={onViewAll}
              size="sm"
            />
          )}
        </HStack>

        {/* Adherence Stats */}
        <HStack space={4} justifyContent="space-around">
          <VStack alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="success.500">
              {medicationDashboard.adherenceStats.todayAdherence}%
            </Text>
            <Text fontSize="xs" color="gray.500">
              {t('health.medication.todayAdherence')}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="info.500">
              {medicationDashboard.adherenceStats.weekAdherence}%
            </Text>
            <Text fontSize="xs" color="gray.500">
              {t('health.medication.weekAdherence')}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <HStack alignItems="center">
              <Icon
                as={MaterialIcons}
                name="local-fire-department"
                size="sm"
                color="orange.500"
              />
              <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                {medicationDashboard.adherenceStats.currentStreak}
              </Text>
            </HStack>
            <Text fontSize="xs" color="gray.500">
              {t('health.medication.streak')}
            </Text>
          </VStack>
        </HStack>

        <Divider />

        {/* Time of Day Selector */}
        <HStack space={2} justifyContent="space-between">
          {(['morning', 'afternoon', 'evening', 'night'] as const).map((time) => (
            <Pressable
              key={time}
              onPress={() => setSelectedTimeOfDay(time)}
              flex={1}
            >
              <Box
                bg={selectedTimeOfDay === time ? 'primary.100' : 'gray.100'}
                p={2}
                rounded="md"
                alignItems="center"
              >
                <Icon
                  as={MaterialIcons}
                  name={
                    time === 'morning' ? 'wb-sunny' :
                    time === 'afternoon' ? 'brightness-5' :
                    time === 'evening' ? 'brightness-4' :
                    'nights-stay'
                  }
                  size="sm"
                  color={selectedTimeOfDay === time ? 'primary.500' : 'gray.500'}
                />
                <Text
                  fontSize="xs"
                  color={selectedTimeOfDay === time ? 'primary.500' : 'gray.500'}
                >
                  {t(`health.medication.${time}`)}
                </Text>
              </Box>
            </Pressable>
          ))}
        </HStack>

        {/* Current Medications */}
        <VStack space={3}>
          <Heading size="sm">
            {t(`health.medication.${selectedTimeOfDay}Medications`)}
          </Heading>

          {currentMedications.length === 0 ? (
            <Text color="gray.500" fontSize="sm">
              {t('health.medication.noMedicationsScheduled')}
            </Text>
          ) : (
            <ScrollView maxHeight={compact ? 200 : 300}>
              <VStack space={3}>
                {currentMedications.map((item, index) => (
                  <Box
                    key={`${item.medicationId}-${index}`}
                    bg="gray.50"
                    rounded="md"
                    p={3}
                  >
                    <HStack justifyContent="space-between" alignItems="flex-start">
                      <VStack flex={1} space={1}>
                        <HStack alignItems="center" space={2}>
                          <Avatar
                            size="xs"
                            bg="primary.500"
                          >
                            {item.familyMemberName.charAt(0)}
                          </Avatar>
                          <Text fontSize="xs" color="gray.600">
                            {item.familyMemberName}
                          </Text>
                          <Badge colorScheme={getStatusColor(item.status)}>
                            {item.status}
                          </Badge>
                        </HStack>

                        <Text fontWeight="bold">{item.medicationName}</Text>
                        <Text fontSize="sm" color="gray.600">
                          {item.dosage} at {item.time}
                        </Text>

                        {item.instructions && (
                          <Text fontSize="xs" color="gray.500" italic>
                            {item.instructions}
                          </Text>
                        )}

                        {item.medicationProfile?.foodRequirements && (
                          <HStack space={1} alignItems="center">
                            <Icon
                              as={MaterialIcons}
                              name="restaurant"
                              size="xs"
                              color="orange.500"
                            />
                            <Text fontSize="xs" color="orange.500">
                              {item.medicationProfile.foodRequirements.replace('_', ' ')}
                            </Text>
                          </HStack>
                        )}
                      </VStack>

                      {item.status === 'pending' && (
                        <HStack space={1}>
                          <IconButton
                            icon={<Icon as={MaterialIcons} name="check" />}
                            size="sm"
                            colorScheme="success"
                            onPress={() => handleTakeMedication(item)}
                          />
                          <Menu
                            trigger={(triggerProps) => (
                              <IconButton
                                {...triggerProps}
                                icon={<Icon as={MaterialIcons} name="more-vert" />}
                                size="sm"
                              />
                            )}
                          >
                            <Menu.Item
                              onPress={() => handleSkipMedication(item, 'forgot')}
                            >
                              Skip - Forgot
                            </Menu.Item>
                            <Menu.Item
                              onPress={() => handleSkipMedication(item, 'unavailable')}
                            >
                              Skip - Not Available
                            </Menu.Item>
                            <Menu.Item
                              onPress={() => handleSkipMedication(item, 'side_effects')}
                            >
                              Skip - Side Effects
                            </Menu.Item>
                            <Menu.Item
                              onPress={() => router.push(`/medication/${item.medicationId}`)}
                            >
                              View Details
                            </Menu.Item>
                          </Menu>
                        </HStack>
                      )}
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </ScrollView>
          )}
        </VStack>

        {/* Refill Alerts */}
        {medicationDashboard.refillAlerts.length > 0 && !compact && (
          <>
            <Divider />
            <VStack space={2}>
              <Heading size="sm">
                <Icon as={MaterialIcons} name="notification-important" size="sm" mr={2} />
                {t('health.medication.refillAlerts')}
              </Heading>

              {medicationDashboard.refillAlerts.slice(0, 3).map((alert) => (
                <Alert
                  key={alert.medicationId}
                  status="warning"
                  colorScheme="warning"
                >
                  <HStack space={2} alignItems="center" flex={1}>
                    <Alert.Icon />
                    <VStack flex={1}>
                      <Text fontWeight="bold" fontSize="sm">
                        {alert.medicationName}
                      </Text>
                      <Text fontSize="xs">
                        {alert.pillsRemaining} pills left ({alert.daysRemaining} days)
                      </Text>
                      {alert.pharmacy && (
                        <Text fontSize="xs" color="gray.600">
                          {alert.pharmacy.name}: {alert.pharmacy.phone}
                        </Text>
                      )}
                    </VStack>
                    <Button
                      size="xs"
                      variant="ghost"
                      onPress={() => router.push(`/medication/refill/${alert.medicationId}`)}
                    >
                      Refill
                    </Button>
                  </HStack>
                </Alert>
              ))}
            </VStack>
          </>
        )}

        {/* Family Member Summary */}
        {!compact && medicationDashboard.familyMemberStats.length > 0 && (
          <>
            <Divider />
            <VStack space={2}>
              <Heading size="sm">{t('health.medication.familySummary')}</Heading>
              <HStack space={3} flexWrap="wrap">
                {medicationDashboard.familyMemberStats.map((member) => (
                  <Box
                    key={member.memberId}
                    bg="gray.50"
                    rounded="md"
                    p={2}
                    minWidth="45%"
                  >
                    <HStack space={2} alignItems="center">
                      <Avatar size="xs" bg="primary.500">
                        {member.memberName.charAt(0)}
                      </Avatar>
                      <VStack flex={1}>
                        <Text fontSize="sm" fontWeight="bold">
                          {member.memberName}
                        </Text>
                        <Text fontSize="xs" color="gray.600">
                          {member.completedDoses}/{member.todaysDoses} doses
                        </Text>
                        <Progress
                          value={(member.completedDoses / member.todaysDoses) * 100}
                          size="xs"
                          colorScheme="success"
                          mt={1}
                        />
                      </VStack>
                    </HStack>
                  </Box>
                ))}
              </HStack>
            </VStack>
          </>
        )}

        {/* View All Button */}
        {onViewAll && !compact && (
          <Button
            variant="outline"
            onPress={onViewAll}
            endIcon={<Icon as={MaterialIcons} name="arrow-forward" />}
          >
            {t('health.medication.viewAll')}
          </Button>
        )}
      </VStack>
    </Box>
  );
};