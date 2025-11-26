import React, { useEffect, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  ScrollView,
  IconButton,
  Select,
  Button,
  Badge,
  Divider,
  useToast,
  Modal,
  FormControl,
  TextArea,
  Icon,
  Pressable,
} from 'native-base';
import { MaterialIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchMedicationHistory, exportMedicationHistory } from '../store/healthSlice';
import { MedicationHistory } from '../types/health';
import { format, subDays, startOfWeek, startOfMonth } from 'date-fns';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

interface Props {
  medicationId?: string;
  familyMemberId?: string;
}

export const MedicationHistoryView: React.FC<Props> = ({
  medicationId,
  familyMemberId,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const { medicationHistory, loading } = useAppSelector((state) => state.health);

  const [filter, setFilter] = useState<'all' | '7days' | '30days' | 'custom'>('7days');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportRange, setExportRange] = useState<'week' | 'month' | 'all'>('month');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchMedicationHistory({ medicationId, familyMemberId }));
  }, [dispatch, medicationId, familyMemberId]);

  const handleExport = async () => {
    if (!familyMemberId) {
      toast.show({
        description: t('health.medication.selectMember'),
      });
      return;
    }

    try {
      let startDate: Date;
      const endDate = new Date();

      switch (exportRange) {
        case 'week':
          startDate = startOfWeek(new Date());
          break;
        case 'month':
          startDate = startOfMonth(new Date());
          break;
        default:
          startDate = subDays(new Date(), 365);
      }

      const csvData = await dispatch(exportMedicationHistory({
        familyMemberId,
        startDate,
        endDate,
      })).unwrap();

      // Save to file
      const fileName = `medication_history_${format(new Date(), 'yyyy-MM-dd')}.csv`;
      // @ts-ignore - expo-file-system types may not expose documentDirectory directly
      const filePath = `${FileSystem.documentDirectory || FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(filePath, csvData);

      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath);
      }

      toast.show({
        description: t('health.medication.historySaved'),
      });

      setShowExportModal(false);
    } catch (error) {
      toast.show({
        description: t('health.medication.exportFailed'),
      });
    }
  };

  const getFilteredHistory = () => {
    let filtered = [...medicationHistory];

    // Filter by time period
    if (filter !== 'all') {
      const now = new Date();
      let cutoffDate: Date;

      switch (filter) {
        case '7days':
          cutoffDate = subDays(now, 7);
          break;
        case '30days':
          cutoffDate = subDays(now, 30);
          break;
        default:
          cutoffDate = subDays(now, 365);
      }

      filtered = filtered.filter(item =>
        new Date(item.date) >= cutoffDate
      );
    }

    // Filter by action type
    if (selectedAction !== 'all') {
      filtered = filtered.filter(item => item.action === selectedAction);
    }

    return filtered;
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'started': return 'play-circle-outline';
      case 'stopped': return 'stop-circle-outline';
      case 'paused': return 'pause-circle-outline';
      case 'resumed': return 'play-circle-filled';
      case 'refilled': return 'medical-services';
      case 'dose_changed': return 'trending-up';
      case 'schedule_changed': return 'schedule';
      default: return 'info-outline';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'started': return 'success.500';
      case 'stopped': return 'danger.500';
      case 'paused': return 'warning.500';
      case 'resumed': return 'info.500';
      case 'refilled': return 'primary.500';
      case 'dose_changed': return 'orange.500';
      case 'schedule_changed': return 'purple.500';
      default: return 'gray.500';
    }
  };

  const formatActionDescription = (item: MedicationHistory) => {
    const baseText = t(`health.medication.history.${item.action}`);

    if (item.previousValue && item.newValue) {
      if (item.action === 'dose_changed') {
        return `${baseText}: ${item.previousValue} → ${item.newValue}`;
      }
      if (item.action === 'schedule_changed') {
        return `${baseText}: ${JSON.stringify(item.previousValue)} → ${JSON.stringify(item.newValue)}`;
      }
    }

    return baseText;
  };

  const filteredHistory = getFilteredHistory();

  return (
    <Box bg="white" rounded="lg" shadow={2} p={4}>
      <VStack space={4}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <Heading size="md">
            <Icon as={FontAwesome5} name="history" size="sm" mr={2} />
            {t('health.medication.history.title')}
          </Heading>
          <IconButton
            icon={<Icon as={MaterialIcons} name="file-download" />}
            onPress={() => setShowExportModal(true)}
            size="sm"
          />
        </HStack>

        {/* Filters */}
        <HStack space={3}>
          <FormControl flex={1}>
            <Select
              selectedValue={filter}
              onValueChange={(value) => setFilter(value as typeof filter)}
              placeholder={t('health.medication.history.filterPeriod')}
            >
              <Select.Item label={t('health.medication.history.last7Days')} value="7days" />
              <Select.Item label={t('health.medication.history.last30Days')} value="30days" />
              <Select.Item label={t('health.medication.history.allTime')} value="all" />
            </Select>
          </FormControl>

          <FormControl flex={1}>
            <Select
              selectedValue={selectedAction}
              onValueChange={setSelectedAction}
              placeholder={t('health.medication.history.filterAction')}
            >
              <Select.Item label={t('health.medication.history.allActions')} value="all" />
              <Select.Item label={t('health.medication.history.started')} value="started" />
              <Select.Item label={t('health.medication.history.stopped')} value="stopped" />
              <Select.Item label={t('health.medication.history.refilled')} value="refilled" />
              <Select.Item label={t('health.medication.history.doseChanged')} value="dose_changed" />
              <Select.Item label={t('health.medication.history.scheduleChanged')} value="schedule_changed" />
            </Select>
          </FormControl>
        </HStack>

        {/* Summary Stats */}
        <HStack space={3} justifyContent="space-around" bg="gray.50" p={3} rounded="md">
          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold">
              {filteredHistory.length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('health.medication.history.totalEvents')}
            </Text>
          </VStack>

          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold" color="success.500">
              {filteredHistory.filter(h => h.action === 'refilled').length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('health.medication.history.refills')}
            </Text>
          </VStack>

          <VStack alignItems="center">
            <Text fontSize="lg" fontWeight="bold" color="warning.500">
              {filteredHistory.filter(h => h.action === 'dose_changed').length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('health.medication.history.changes')}
            </Text>
          </VStack>
        </HStack>

        <Divider />

        {/* History List */}
        <ScrollView maxHeight={400}>
          <VStack space={3}>
            {filteredHistory.length === 0 ? (
              <Text color="gray.500" textAlign="center" py={4}>
                {t('health.medication.history.noHistory')}
              </Text>
            ) : (
              filteredHistory.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setExpandedItem(
                    expandedItem === item.id ? null : item.id
                  )}
                >
                  <Box
                    bg="gray.50"
                    rounded="md"
                    p={3}
                    borderLeftWidth={3}
                    borderLeftColor={getActionColor(item.action)}
                  >
                    <HStack justifyContent="space-between" alignItems="flex-start">
                      <HStack space={3} flex={1}>
                        <Icon
                          as={MaterialIcons}
                          name={getActionIcon(item.action)}
                          size="md"
                          color={getActionColor(item.action)}
                          mt={1}
                        />
                        <VStack flex={1} space={1}>
                          <Text fontWeight="bold" fontSize="sm">
                            {formatActionDescription(item)}
                          </Text>
                          <Text fontSize="xs" color="gray.600">
                            {format(new Date(item.date), 'MMM d, yyyy h:mm a')}
                          </Text>
                          {item.recordedBy && (
                            <Text fontSize="xs" color="gray.500">
                              {t('health.medication.history.recordedBy')}: {item.recordedBy}
                            </Text>
                          )}

                          {expandedItem === item.id && (
                            <VStack space={2} mt={2} pt={2} borderTopWidth={1} borderTopColor="gray.200">
                              {item.reason && (
                                <HStack space={2}>
                                  <Text fontSize="xs" fontWeight="bold">
                                    {t('health.medication.history.reason')}:
                                  </Text>
                                  <Text fontSize="xs" flex={1}>
                                    {item.reason}
                                  </Text>
                                </HStack>
                              )}
                              {item.notes && (
                                <HStack space={2}>
                                  <Text fontSize="xs" fontWeight="bold">
                                    {t('health.medication.history.notes')}:
                                  </Text>
                                  <Text fontSize="xs" flex={1}>
                                    {item.notes}
                                  </Text>
                                </HStack>
                              )}
                              {item.previousValue && (
                                <HStack space={2}>
                                  <Text fontSize="xs" fontWeight="bold">
                                    {t('health.medication.history.previousValue')}:
                                  </Text>
                                  <Text fontSize="xs" flex={1}>
                                    {JSON.stringify(item.previousValue)}
                                  </Text>
                                </HStack>
                              )}
                              {item.newValue && (
                                <HStack space={2}>
                                  <Text fontSize="xs" fontWeight="bold">
                                    {t('health.medication.history.newValue')}:
                                  </Text>
                                  <Text fontSize="xs" flex={1}>
                                    {JSON.stringify(item.newValue)}
                                  </Text>
                                </HStack>
                              )}
                            </VStack>
                          )}
                        </VStack>
                      </HStack>

                      <Icon
                        as={MaterialIcons}
                        name={expandedItem === item.id ? 'expand-less' : 'expand-more'}
                        size="sm"
                        color="gray.400"
                      />
                    </HStack>
                  </Box>
                </Pressable>
              ))
            )}
          </VStack>
        </ScrollView>

        {/* Export Modal */}
        <Modal isOpen={showExportModal} onClose={() => setShowExportModal(false)}>
          <Modal.Content>
            <Modal.CloseButton />
            <Modal.Header>{t('health.medication.history.exportHistory')}</Modal.Header>
            <Modal.Body>
              <FormControl>
                <FormControl.Label>
                  {t('health.medication.history.selectRange')}
                </FormControl.Label>
                <Select
                  selectedValue={exportRange}
                  onValueChange={(value) => setExportRange(value as typeof exportRange)}
                >
                  <Select.Item label={t('health.medication.history.thisWeek')} value="week" />
                  <Select.Item label={t('health.medication.history.thisMonth')} value="month" />
                  <Select.Item label={t('health.medication.history.allData')} value="all" />
                </Select>
              </FormControl>
            </Modal.Body>
            <Modal.Footer>
              <Button.Group space={2}>
                <Button variant="ghost" onPress={() => setShowExportModal(false)}>
                  {t('common.cancel')}
                </Button>
                <Button onPress={handleExport}>
                  {t('health.medication.history.export')}
                </Button>
              </Button.Group>
            </Modal.Footer>
          </Modal.Content>
        </Modal>
      </VStack>
    </Box>
  );
};