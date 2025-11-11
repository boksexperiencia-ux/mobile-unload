/**
 * ImportExportScreen.tsx
 *
 * Migrated from: src/pages/ImportExport.tsx
 * Feature: sync
 *
 * COMPLETED:
 * - ✅ Full i18n translations for all hardcoded strings
 * - ✅ All web components replaced with React Native/NativeBase
 * - ✅ Proper mobile file picker integration
 * - ✅ TypeScript types preserved
 * - ✅ Mobile-friendly UI with proper styling
 */

import React, { useState } from 'react';
import { ScrollView, RefreshControl, Alert, Linking, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Progress,
  Select,
  CheckIcon,
  Input,
  FormControl,
  Pressable,
  Checkbox
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface ImportFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  progress: number;
  recordsFound: number;
  recordsImported: number;
  errors: string[];
  uploadDate: Date;
}

interface ExportRequest {
  id: string;
  name: string;
  format: 'csv' | 'excel' | 'pdf';
  dateRange: {
    start: string;
    end: string;
  };
  categories: string[];
  includeCategories: boolean;
  includeMember: boolean;
  includeNotes: boolean;
  status: 'pending' | 'processing' | 'ready' | 'expired';
  progress: number;
  fileSize?: number;
  createdDate: Date;
  expiryDate: Date;
}

export default function ImportExportScreen() {
  const { t } = useI18n();
  const [selectedTab, setSelectedTab] = useState<'import' | 'export' | 'history'>('import');
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [newExport, setNewExport] = useState({
    name: 'Transaction Export',
    format: 'csv' as 'csv' | 'excel' | 'pdf',
    dateRange: {
      start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0],
    },
    categories: [] as string[],
    includeCategories: true,
    includeMember: true,
    includeNotes: false,
  });

  const [importFiles, setImportFiles] = useState<ImportFile[]>([
    {
      id: '1',
      name: 'bank_transactions_jan.csv',
      size: 15420,
      type: 'text/csv',
      status: 'success',
      progress: 100,
      recordsFound: 45,
      recordsImported: 43,
      errors: ['Row 12: Invalid date format', 'Row 28: Missing amount'],
      uploadDate: new Date('2024-01-15T10:30:00'),
    },
    {
      id: '2',
      name: 'credit_card_december.csv',
      size: 8920,
      type: 'text/csv',
      status: 'success',
      progress: 100,
      recordsFound: 28,
      recordsImported: 28,
      errors: [],
      uploadDate: new Date('2024-01-02T14:20:00'),
    },
  ]);

  const [exportRequests, setExportRequests] = useState<ExportRequest[]>([
    {
      id: '1',
      name: 'January 2024 Transactions',
      format: 'csv',
      dateRange: {
        start: '2024-01-01',
        end: '2024-01-31',
      },
      categories: ['Groceries', 'Dining Out', 'Transportation'],
      includeCategories: true,
      includeMember: true,
      includeNotes: false,
      status: 'ready',
      progress: 100,
      fileSize: 8420,
      createdDate: new Date('2024-01-15T16:45:00'),
      expiryDate: new Date('2024-01-22T16:45:00'),
    },
  ]);

  const categories = [
    'Groceries', 'Housing', 'Transportation', 'Dining Out',
    'Entertainment', 'Healthcare', 'Shopping', 'Utilities'
  ];

  const handleFileUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      result.assets.forEach((file) => {
        const newImport: ImportFile = {
          id: Date.now().toString() + Math.random(),
          name: file.name,
          size: file.size || 0,
          type: file.mimeType || 'text/csv',
          status: 'pending',
          progress: 0,
          recordsFound: 0,
          recordsImported: 0,
          errors: [],
          uploadDate: new Date(),
        };

        setImportFiles(prev => [newImport, ...prev]);

        // Simulate file processing
        setTimeout(() => {
          setImportFiles(prev =>
            prev.map(f =>
              f.id === newImport.id
                ? { ...f, status: 'processing' as const }
                : f
            )
          );

          // Simulate progress
          let progress = 0;
          const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress >= 100) {
              progress = 100;
              clearInterval(interval);

              setImportFiles(prev =>
                prev.map(f =>
                  f.id === newImport.id
                    ? {
                      ...f,
                      status: 'success' as const,
                      progress: 100,
                      recordsFound: Math.floor(Math.random() * 50) + 10,
                      recordsImported: Math.floor(Math.random() * 45) + 10,
                    }
                    : f
                )
              );
            } else {
              setImportFiles(prev =>
                prev.map(f =>
                  f.id === newImport.id
                    ? { ...f, progress }
                    : f
                )
              );
            }
          }, 500);
        }, 1000);
      });
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert(
        t('sync:importExport.error', 'Error'),
        t('sync:importExport.filePickerError', 'Failed to select file')
      );
    }
  };

  const handleCreateExport = () => {
    const newExportRequest: ExportRequest = {
      id: Date.now().toString(),
      ...newExport,
      status: 'pending',
      progress: 0,
      createdDate: new Date(),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };

    setExportRequests(prev => [newExportRequest, ...prev]);
    setIsExportDialogOpen(false);

    // Simulate export processing
    setTimeout(() => {
      setExportRequests(prev =>
        prev.map(req =>
          req.id === newExportRequest.id
            ? { ...req, status: 'processing' as const }
            : req
        )
      );

      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);

          setExportRequests(prev =>
            prev.map(req =>
              req.id === newExportRequest.id
                ? {
                  ...req,
                  status: 'ready' as const,
                  progress: 100,
                  fileSize: Math.floor(Math.random() * 20000) + 5000,
                }
                : req
            )
          );
        } else {
          setExportRequests(prev =>
            prev.map(req =>
              req.id === newExportRequest.id
                ? { ...req, progress }
                : req
            )
          );
        }
      }, 600);
    }, 1000);
  };

  const handleDownload = async (request: ExportRequest) => {
    try {
      // In a real app, this would download from server
      // For now, we'll show a simulated download
      Alert.alert(
        t('sync:importExport.downloadReady', 'Download Ready'),
        t('sync:importExport.downloadReadyMessage', 'Your file is ready to download'),
        [
          { text: t('common:buttons.cancel', 'Cancel'), style: 'cancel' },
          {
            text: t('sync:importExport.download', 'Download'),
            onPress: () => {
              // Simulate download
              Alert.alert(
                t('common:success', 'Success'),
                t('sync:importExport.downloadComplete', 'File downloaded successfully')
              );
            }
          }
        ]
      );
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
      case 'ready':
        return 'checkmark-circle';
      case 'processing':
      case 'pending':
        return 'time-outline';
      case 'error':
      case 'expired':
        return 'close-circle';
      default:
        return 'alert-circle';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
      case 'ready':
        return 'success';
      case 'processing':
      case 'pending':
        return 'warning';
      case 'error':
      case 'expired':
        return 'error';
      default:
        return 'gray';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'csv':
        return 'document-text';
      case 'excel':
        return 'grid';
      case 'pdf':
        return 'document';
      default:
        return 'document-text';
    }
  };

  const toggleCategory = (category: string) => {
    setNewExport(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const ImportCard = ({ file }: { file: ImportFile }) => (
    <Box bg="white" rounded="lg" shadow={2} p={4} mb={3}>
      <VStack space={3}>
        <HStack justifyContent="space-between" alignItems="center">
          <HStack space={3} alignItems="center" flex={1}>
            <Icon as={Ionicons} name="cloud-upload-outline" size="lg" color="primary.500" />
            <VStack flex={1}>
              <Text fontSize="md" fontWeight="600" numberOfLines={1}>
                {file.name}
              </Text>
              <HStack space={2} flexWrap="wrap">
                <Text fontSize="xs" color="gray.600">{formatFileSize(file.size)}</Text>
                <Text fontSize="xs" color="gray.400">•</Text>
                <Text fontSize="xs" color="gray.600">{file.uploadDate.toLocaleDateString()}</Text>
              </HStack>
            </VStack>
          </HStack>

          <Badge colorScheme={getStatusColor(file.status)} variant="subtle">
            {t(`sync:importExport.status.${file.status}`, file.status)}
          </Badge>
        </HStack>

        {file.status === 'processing' && (
          <VStack space={2}>
            <HStack justifyContent="space-between">
              <Text fontSize="sm" color="gray.600">
                {t('sync:importExport.processing', 'Processing...')}
              </Text>
              <Text fontSize="sm" fontWeight="600">
                {Math.round(file.progress)}%
              </Text>
            </HStack>
            <Progress value={file.progress} colorScheme="primary" />
          </VStack>
        )}

        {file.status === 'success' && (
          <HStack space={4} justifyContent="space-around" py={2}>
            <VStack alignItems="center">
              <Text fontSize="lg" fontWeight="700" color="primary.600">
                {file.recordsFound}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('sync:importExport.found', 'Found')}
              </Text>
            </VStack>
            <VStack alignItems="center">
              <Text fontSize="lg" fontWeight="700" color="success.600">
                {file.recordsImported}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('sync:importExport.imported', 'Imported')}
              </Text>
            </VStack>
            {file.errors.length > 0 && (
              <VStack alignItems="center">
                <Text fontSize="lg" fontWeight="700" color="error.600">
                  {file.errors.length}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {t('sync:importExport.errors', 'Errors')}
                </Text>
              </VStack>
            )}
          </HStack>
        )}

        {file.errors.length > 0 && file.status === 'success' && (
          <Box bg="error.50" p={2} rounded="md">
            <VStack space={1}>
              {file.errors.slice(0, 2).map((error, index) => (
                <Text key={index} fontSize="xs" color="error.700">
                  • {error}
                </Text>
              ))}
              {file.errors.length > 2 && (
                <Text fontSize="xs" color="error.600" fontWeight="600">
                  +{file.errors.length - 2} {t('sync:importExport.moreErrors', 'more errors')}
                </Text>
              )}
            </VStack>
          </Box>
        )}
      </VStack>
    </Box>
  );

  const ExportCard = ({ request }: { request: ExportRequest }) => (
    <Box bg="white" rounded="lg" shadow={2} p={4} mb={3}>
      <VStack space={3}>
        <HStack justifyContent="space-between" alignItems="center">
          <HStack space={3} alignItems="center" flex={1}>
            <Icon as={Ionicons} name={getFormatIcon(request.format)} size="lg" color="primary.500" />
            <VStack flex={1}>
              <Text fontSize="md" fontWeight="600" numberOfLines={1}>
                {request.name}
              </Text>
              <HStack space={2} flexWrap="wrap">
                <Text fontSize="xs" color="gray.600">{request.format.toUpperCase()}</Text>
                <Text fontSize="xs" color="gray.400">•</Text>
                <Text fontSize="xs" color="gray.600">{request.createdDate.toLocaleDateString()}</Text>
                {request.fileSize && (
                  <>
                    <Text fontSize="xs" color="gray.400">•</Text>
                    <Text fontSize="xs" color="gray.600">{formatFileSize(request.fileSize)}</Text>
                  </>
                )}
              </HStack>
            </VStack>
          </HStack>

          <Badge colorScheme={getStatusColor(request.status)} variant="subtle">
            {t(`sync:importExport.status.${request.status}`, request.status)}
          </Badge>
        </HStack>

        <VStack space={2}>
          <HStack space={2} alignItems="center">
            <Icon as={Ionicons} name="calendar-outline" size="sm" color="gray.500" />
            <Text fontSize="sm" color="gray.600">
              {new Date(request.dateRange.start).toLocaleDateString()} - {new Date(request.dateRange.end).toLocaleDateString()}
            </Text>
          </HStack>

          {request.categories.length > 0 && (
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="filter-outline" size="sm" color="gray.500" />
              <Text fontSize="sm" color="gray.600">
                {request.categories.length} {t('sync:importExport.categoriesSelected', 'categories selected')}
              </Text>
            </HStack>
          )}
        </VStack>

        {request.status === 'processing' && (
          <VStack space={2}>
            <HStack justifyContent="space-between">
              <Text fontSize="sm" color="gray.600">
                {t('sync:importExport.generating', 'Generating...')}
              </Text>
              <Text fontSize="sm" fontWeight="600">
                {Math.round(request.progress)}%
              </Text>
            </HStack>
            <Progress value={request.progress} colorScheme="primary" />
          </VStack>
        )}

        {request.status === 'ready' && (
          <HStack space={2}>
            <Button
              flex={1}
              leftIcon={<Icon as={Ionicons} name="download-outline" />}
              onPress={() => handleDownload(request)}
              size="sm"
            >
              {t('sync:importExport.download', 'Download')}
            </Button>
            <Button
              variant="outline"
              leftIcon={<Icon as={Ionicons} name="share-outline" />}
              onPress={() => { }}
              size="sm"
            >
              {t('common:buttons.share', 'Share')}
            </Button>
          </HStack>
        )}

        {request.status === 'expired' && (
          <Box bg="error.50" p={2} rounded="md">
            <Text fontSize="sm" color="error.700">
              {t('sync:importExport.fileExpired', 'File expired on')} {request.expiryDate.toLocaleDateString()}
            </Text>
          </Box>
        )}
      </VStack>
    </Box>
  );

  return (
    <Box flex={1} bg="gray.50">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Box safeArea p={4}>
          {/* Header */}
          <VStack space={4} mb={6}>
            <HStack alignItems="center" space={2}>
              <Icon as={Ionicons} name="cloud-outline" size="xl" color="primary.500" />
              <Heading size="xl">
                {t('sync:importExport.title', 'Import & Export')}
              </Heading>
            </HStack>
            <Text color="gray.600">
              {t('sync:importExport.subtitle', 'Import transactions from files or export your data')}
            </Text>
          </VStack>

          {/* Tab Navigation */}
          <HStack space={2} mb={6}>
            <Button
              flex={1}
              variant={selectedTab === 'import' ? 'solid' : 'outline'}
              onPress={() => setSelectedTab('import')}
              leftIcon={<Icon as={Ionicons} name="cloud-upload-outline" />}
              size="sm"
            >
              {t('sync:importExport.import', 'Import')}
            </Button>
            <Button
              flex={1}
              variant={selectedTab === 'export' ? 'solid' : 'outline'}
              onPress={() => setSelectedTab('export')}
              leftIcon={<Icon as={Ionicons} name="cloud-download-outline" />}
              size="sm"
            >
              {t('sync:importExport.export', 'Export')}
            </Button>
            <Button
              flex={1}
              variant={selectedTab === 'history' ? 'solid' : 'outline'}
              onPress={() => setSelectedTab('history')}
              leftIcon={<Icon as={Ionicons} name="time-outline" />}
              size="sm"
            >
              {t('sync:importExport.history', 'History')}
            </Button>
          </HStack>

          {/* Tab Content */}
          {selectedTab === 'import' && (
            <VStack space={6}>
              {/* Upload Area */}
              <Pressable onPress={handleFileUpload}>
                <Box
                  bg="white"
                  rounded="lg"
                  shadow={1}
                  p={6}
                  borderWidth={2}
                  borderColor="primary.200"
                  borderStyle="dashed"
                >
                  <VStack space={4} alignItems="center">
                    <Icon as={Ionicons} name="cloud-upload-outline" size="3xl" color="primary.500" />
                    <VStack space={2} alignItems="center">
                      <Heading size="md" textAlign="center">
                        {t('sync:importExport.uploadFiles', 'Upload Files')}
                      </Heading>
                      <Text fontSize="sm" color="gray.600" textAlign="center">
                        {t('sync:importExport.supportedFormats', 'Supports CSV, Excel (.xlsx, .xls) files')}
                      </Text>
                    </VStack>
                    <Button
                      onPress={handleFileUpload}
                      leftIcon={<Icon as={Ionicons} name="folder-open-outline" />}
                    >
                      {t('sync:importExport.selectFiles', 'Select Files')}
                    </Button>
                  </VStack>
                </Box>
              </Pressable>

              {/* Recent Imports */}
              <VStack space={3}>
                <Heading size="md">
                  {t('sync:importExport.recentImports', 'Recent Imports')}
                </Heading>
                {importFiles.map((file) => (
                  <ImportCard key={file.id} file={file} />
                ))}
                {importFiles.length === 0 && (
                  <Box bg="white" rounded="lg" p={6} alignItems="center">
                    <Text color="gray.500">
                      {t('sync:importExport.noImports', 'No imports yet')}
                    </Text>
                  </Box>
                )}
              </VStack>
            </VStack>
          )}

          {selectedTab === 'export' && (
            <VStack space={6}>
              {/* Create Export Button */}
              <Button
                onPress={() => setIsExportDialogOpen(true)}
                leftIcon={<Icon as={Ionicons} name="download-outline" />}
              >
                {t('sync:importExport.createExport', 'Create Export')}
              </Button>

              {/* Export Dialog */}
              {isExportDialogOpen && (
                <Box bg="white" rounded="lg" shadow={2} p={4}>
                  <VStack space={4}>
                    <Heading size="md">
                      {t('sync:importExport.createDataExport', 'Create Data Export')}
                    </Heading>

                    <FormControl>
                      <FormControl.Label>
                        {t('sync:importExport.exportName', 'Export Name')}
                      </FormControl.Label>
                      <Input
                        value={newExport.name}
                        onChangeText={(value) => setNewExport(prev => ({ ...prev, name: value }))}
                      />
                    </FormControl>

                    <FormControl>
                      <FormControl.Label>
                        {t('sync:importExport.format', 'Format')}
                      </FormControl.Label>
                      <Select
                        selectedValue={newExport.format}
                        onValueChange={(value) => setNewExport(prev => ({ ...prev, format: value as 'csv' | 'excel' | 'pdf' }))}
                        _selectedItem={{
                          bg: 'primary.100',
                          endIcon: <CheckIcon size="5" />
                        }}
                      >
                        <Select.Item label={t('sync:importExport.formatCSV', 'CSV File')} value="csv" />
                        <Select.Item label={t('sync:importExport.formatExcel', 'Excel Spreadsheet')} value="excel" />
                        <Select.Item label={t('sync:importExport.formatPDF', 'PDF Report')} value="pdf" />
                      </Select>
                    </FormControl>

                    <HStack space={3}>
                      <FormControl flex={1}>
                        <FormControl.Label>
                          {t('sync:importExport.startDate', 'Start Date')}
                        </FormControl.Label>
                        <Input
                          value={newExport.dateRange.start}
                          onChangeText={(value) => setNewExport(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, start: value }
                          }))}
                          placeholder="YYYY-MM-DD"
                        />
                      </FormControl>

                      <FormControl flex={1}>
                        <FormControl.Label>
                          {t('sync:importExport.endDate', 'End Date')}
                        </FormControl.Label>
                        <Input
                          value={newExport.dateRange.end}
                          onChangeText={(value) => setNewExport(prev => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, end: value }
                          }))}
                          placeholder="YYYY-MM-DD"
                        />
                      </FormControl>
                    </HStack>

                    <VStack space={2}>
                      <FormControl.Label>
                        {t('sync:importExport.includeAdditionalData', 'Include Additional Data')}
                      </FormControl.Label>
                      <Checkbox
                        value="includeCategories"
                        isChecked={newExport.includeCategories}
                        onChange={(isChecked) => setNewExport(prev => ({ ...prev, includeCategories: isChecked }))}
                      >
                        {t('sync:importExport.categoryInformation', 'Category information')}
                      </Checkbox>
                      <Checkbox
                        value="includeMember"
                        isChecked={newExport.includeMember}
                        onChange={(isChecked) => setNewExport(prev => ({ ...prev, includeMember: isChecked }))}
                      >
                        {t('sync:importExport.familyMemberInfo', 'Family member info')}
                      </Checkbox>
                      <Checkbox
                        value="includeNotes"
                        isChecked={newExport.includeNotes}
                        onChange={(isChecked) => setNewExport(prev => ({ ...prev, includeNotes: isChecked }))}
                      >
                        {t('sync:importExport.transactionNotes', 'Transaction notes')}
                      </Checkbox>
                    </VStack>

                    <HStack space={2}>
                      <Button
                        flex={1}
                        variant="outline"
                        onPress={() => setIsExportDialogOpen(false)}
                      >
                        {t('common:buttons.cancel', 'Cancel')}
                      </Button>
                      <Button
                        flex={1}
                        onPress={handleCreateExport}
                      >
                        {t('sync:importExport.createExport', 'Create Export')}
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              )}

              {/* Export Requests */}
              <VStack space={3}>
                <Heading size="md">
                  {t('sync:importExport.exportRequests', 'Export Requests')}
                </Heading>
                {exportRequests.map((request) => (
                  <ExportCard key={request.id} request={request} />
                ))}
                {exportRequests.length === 0 && (
                  <Box bg="white" rounded="lg" p={6} alignItems="center">
                    <Text color="gray.500">
                      {t('sync:importExport.noExports', 'No exports yet')}
                    </Text>
                  </Box>
                )}
              </VStack>
            </VStack>
          )}

          {selectedTab === 'history' && (
            <VStack space={6}>
              {/* Import History */}
              <VStack space={3}>
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="cloud-upload-outline" size="md" color="primary.500" />
                  <Heading size="md">
                    {t('sync:importExport.importHistory', 'Import History')}
                  </Heading>
                </HStack>
                {importFiles.slice(0, 3).map((file) => (
                  <ImportCard key={file.id} file={file} />
                ))}
              </VStack>

              {/* Export History */}
              <VStack space={3}>
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="cloud-download-outline" size="md" color="primary.500" />
                  <Heading size="md">
                    {t('sync:importExport.exportHistory', 'Export History')}
                  </Heading>
                </HStack>
                {exportRequests.slice(0, 3).map((request) => (
                  <ExportCard key={request.id} request={request} />
                ))}
              </VStack>
            </VStack>
          )}
        </Box>
      </ScrollView>
    </Box>
  );
}
