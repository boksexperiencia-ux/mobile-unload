/**
 * Metrics Export Button Component
 *
 * Provides export functionality for mental load metrics in various formats.
 */

import React, { useState } from 'react';
import {
  Box,
  Text,
  Button,
  Icon,
  Menu,
  Pressable,
  useToast,
  Modal,
  VStack,
  HStack,
  useColorModeValue,
  Select,
  FormControl,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';
import MetricsCollectionService, { ExportFormat } from '../../services/metricsCollectionService';

// Type assertion for documentDirectory which may not be properly typed
const documentDirectory = (FileSystem as any).documentDirectory as string | null;

interface MetricsExportButtonProps {
  startDate?: Date;
  endDate?: Date;
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const MetricsExportButton: React.FC<MetricsExportButtonProps> = ({
  startDate,
  endDate,
  variant = 'outline',
  size = 'sm',
  showLabel = true,
}) => {
  const { t } = useTranslation();
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>(ExportFormat.JSON);
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'custom'>('week');

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'gray.100');

  const getDateRange = (): { start: Date; end: Date } => {
    const now = new Date();
    let start: Date;
    const end: Date = endDate || now;

    switch (dateRange) {
      case 'week':
        start = new Date();
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start = new Date();
        start.setMonth(start.getMonth() - 1);
        break;
      case 'custom':
        start = startDate || new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    return { start, end };
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const { start, end } = getDateRange();

      // Get metrics data
      const exportData = await MetricsCollectionService.exportMetrics(start, end, selectedFormat);

      // Generate filename
      const dateStr = new Date().toISOString().split('T')[0];
      const extension = selectedFormat === ExportFormat.CSV ? 'csv' : 'json';
      const filename = `mental-load-metrics-${dateStr}.${extension}`;

      // Create file path
      const fileUri = `${documentDirectory}${filename}`;

      // Write file
      await FileSystem.writeAsStringAsync(fileUri, exportData, {
        encoding: (FileSystem as any).EncodingType?.UTF8 || 'utf8',
      });

      // Share or save file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: selectedFormat === ExportFormat.CSV ? 'text/csv' : 'application/json',
          dialogTitle: t('mentalLoad.metrics.export.shareTitle'),
        });

        toast.show({
          description: t('mentalLoad.metrics.export.success'),
          placement: 'top',
          duration: 3000,
        });
      } else {
        // Fallback for platforms where sharing is not available
        toast.show({
          description: t('mentalLoad.metrics.export.savedLocally', { filename }),
          placement: 'top',
          duration: 4000,
        });
      }

      setShowExportModal(false);
    } catch (error) {
      console.error('Export failed:', error);
      toast.show({
        description: t('mentalLoad.metrics.export.error'),
        placement: 'top',
        duration: 3000,
        bgColor: 'error.500',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatOptions = [
    {
      value: ExportFormat.JSON,
      label: 'JSON',
      description: t('mentalLoad.metrics.export.formats.json'),
      icon: 'code',
    },
    {
      value: ExportFormat.CSV,
      label: 'CSV',
      description: t('mentalLoad.metrics.export.formats.csv'),
      icon: 'table-chart',
    },
    {
      value: ExportFormat.ANALYTICS,
      label: 'Analytics',
      description: t('mentalLoad.metrics.export.formats.analytics'),
      icon: 'analytics',
    },
  ];

  return (
    <>
      {/* Export button with dropdown menu */}
      <Menu
        trigger={(triggerProps) => (
          <Button
            {...triggerProps}
            variant={variant}
            size={size}
            leftIcon={<Icon as={MaterialIcons} name="file-download" size={size} />}
            isLoading={isExporting}
            isLoadingText={t('mentalLoad.metrics.export.exporting')}
          >
            {showLabel && t('mentalLoad.metrics.export.button')}
          </Button>
        )}
      >
        <Menu.Item onPress={() => {
          setSelectedFormat(ExportFormat.JSON);
          setShowExportModal(true);
        }}>
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="code" size="sm" />
            <Text>JSON</Text>
          </HStack>
        </Menu.Item>

        <Menu.Item onPress={() => {
          setSelectedFormat(ExportFormat.CSV);
          setShowExportModal(true);
        }}>
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="table-chart" size="sm" />
            <Text>CSV</Text>
          </HStack>
        </Menu.Item>

        <Menu.Item onPress={() => {
          setSelectedFormat(ExportFormat.ANALYTICS);
          setShowExportModal(true);
        }}>
          <HStack space={2} alignItems="center">
            <Icon as={MaterialIcons} name="analytics" size="sm" />
            <Text>{t('mentalLoad.metrics.export.analytics')}</Text>
          </HStack>
        </Menu.Item>
      </Menu>

      {/* Export configuration modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        size="lg"
      >
        <Modal.Content maxWidth="400px">
          <Modal.CloseButton />
          <Modal.Header>
            <Text fontSize="lg" fontWeight="bold">
              {t('mentalLoad.metrics.export.configureExport')}
            </Text>
          </Modal.Header>

          <Modal.Body>
            <VStack space={4}>
              {/* Format selection */}
              <FormControl>
                <FormControl.Label>
                  {t('mentalLoad.metrics.export.format')}
                </FormControl.Label>
                <Select
                  selectedValue={selectedFormat}
                  onValueChange={(value) => setSelectedFormat(value as ExportFormat)}
                  accessibilityLabel={t('mentalLoad.metrics.export.selectFormat')}
                >
                  {formatOptions.map((option) => (
                    <Select.Item
                      key={option.value}
                      label={option.label}
                      value={option.value}
                      leftIcon={<Icon as={MaterialIcons} name={option.icon} size="sm" />}
                    />
                  ))}
                </Select>
                <FormControl.HelperText>
                  {formatOptions.find(f => f.value === selectedFormat)?.description}
                </FormControl.HelperText>
              </FormControl>

              {/* Date range selection */}
              <FormControl>
                <FormControl.Label>
                  {t('mentalLoad.metrics.export.dateRange')}
                </FormControl.Label>
                <Select
                  selectedValue={dateRange}
                  onValueChange={(value) => setDateRange(value as 'week' | 'month' | 'custom')}
                  accessibilityLabel={t('mentalLoad.metrics.export.selectDateRange')}
                >
                  <Select.Item
                    label={t('mentalLoad.metrics.export.lastWeek')}
                    value="week"
                  />
                  <Select.Item
                    label={t('mentalLoad.metrics.export.lastMonth')}
                    value="month"
                  />
                  <Select.Item
                    label={t('mentalLoad.metrics.export.custom')}
                    value="custom"
                  />
                </Select>
              </FormControl>

              {/* Export preview */}
              <Box p={3} bg="gray.50" _dark={{ bg: 'gray.900' }} rounded="md">
                <VStack space={2}>
                  <Text fontSize="xs" fontWeight="bold" color={textColor}>
                    {t('mentalLoad.metrics.export.preview')}:
                  </Text>
                  <HStack justifyContent="space-between">
                    <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                      {t('mentalLoad.metrics.export.formatLabel')}:
                    </Text>
                    <Text fontSize="xs" fontWeight="bold">
                      {formatOptions.find(f => f.value === selectedFormat)?.label}
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                      {t('mentalLoad.metrics.export.periodLabel')}:
                    </Text>
                    <Text fontSize="xs" fontWeight="bold">
                      {dateRange === 'week'
                        ? t('mentalLoad.metrics.export.lastWeek')
                        : dateRange === 'month'
                        ? t('mentalLoad.metrics.export.lastMonth')
                        : t('mentalLoad.metrics.export.custom')}
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
                      {t('mentalLoad.metrics.export.includesLabel')}:
                    </Text>
                    <Text fontSize="xs" fontWeight="bold">
                      {t('mentalLoad.metrics.export.allMetrics')}
                    </Text>
                  </HStack>
                </VStack>
              </Box>

              {/* Info message */}
              <HStack space={2} alignItems="flex-start">
                <Icon as={MaterialIcons} name="info" size="xs" color="info.500" mt={0.5} />
                <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }} flex={1}>
                  {t('mentalLoad.metrics.export.info')}
                </Text>
              </HStack>
            </VStack>
          </Modal.Body>

          <Modal.Footer>
            <HStack space={2}>
              <Button
                variant="ghost"
                onPress={() => setShowExportModal(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button
                onPress={handleExport}
                isLoading={isExporting}
                isLoadingText={t('mentalLoad.metrics.export.exporting')}
                leftIcon={<Icon as={MaterialIcons} name="file-download" size="sm" />}
              >
                {t('mentalLoad.metrics.export.button')}
              </Button>
            </HStack>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </>
  );
};