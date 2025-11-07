import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { 
  TransactionBulkImport, 
  TransactionFieldMapping, 
  TransactionImportResult 
} from '../../types/transaction';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';
import { Input } from '../../../../components/ui/Input';

export interface BulkImportProps {
  onImport: (importData: TransactionBulkImport) => void;
  importResult?: TransactionImportResult | null;
  isImporting?: boolean;
  onClose: () => void;
}

export function BulkImport({
  onImport,
  importResult,
  isImporting = false,
  onClose,
}: BulkImportProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [fileFormat, setFileFormat] = useState<'csv' | 'xlsx' | 'qif' | 'ofx'>('csv');
  const [fieldMapping, setFieldMapping] = useState<TransactionFieldMapping>({
    date: 'date',
    amount: 'amount',
    description: 'description',
    category: 'category',
    type: 'type',
  });

  const handleFilePicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/csv',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/x-qif',
          'application/x-ofx',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile(asset);
        
        // Auto-detect format based on file extension
        const extension = asset.name.split('.').pop()?.toLowerCase();
        switch (extension) {
          case 'csv':
            setFileFormat('csv');
            break;
          case 'xlsx':
          case 'xls':
            setFileFormat('xlsx');
            break;
          case 'qif':
            setFileFormat('qif');
            break;
          case 'ofx':
            setFileFormat('ofx');
            break;
          default:
            setFileFormat('csv');
        }
      }
    } catch (error) {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:bulkImport.filePickError'));
    }
  };

  const handleImport = () => {
    if (!selectedFile) {
      Alert.alert(t('budget:createGoal.errorTitle'), t('budget:bulkImport.selectFileError'));
      return;
    }

    const importData: TransactionBulkImport = {
      file: selectedFile as File,
      format: fileFormat,
      mapping: fieldMapping,
    };

    onImport(importData);
  };

  const renderFileSelector = () => (
    <Card style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {t('budget:bulkImport.selectFile')}
      </Text>
      
      {selectedFile ? (
        <View style={styles.selectedFile}>
          <View style={styles.fileInfo}>
            <Ionicons name="document" size={24} color={colors.primary} />
            <View style={styles.fileDetails}>
              <Text style={[styles.fileName, { color: colors.foreground }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileSize, { color: colors.mutedForeground }]}>
                {(selectedFile.size / 1024).toFixed(1)} KB
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => setSelectedFile(null)}
            style={styles.removeFile}
          >
            <Ionicons name="close-circle" size={20} color={colors.destructive} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={handleFilePicker}
          style={[
            styles.filePicker,
            { 
              borderColor: colors.border,
              backgroundColor: colors.muted + '50',
            }
          ]}
        >
          <Ionicons name="cloud-upload-outline" size={32} color={colors.mutedForeground} />
          <Text style={[styles.filePickerText, { color: colors.mutedForeground }]}>
            {t('budget:bulkImport.chooseFile')}
          </Text>
          <Text style={[styles.filePickerSubtext, { color: colors.mutedForeground }]}>
            {t('budget:bulkImport.supportedFormats')}
          </Text>
        </TouchableOpacity>
      )}
    </Card>
  );

  const renderFormatSelector = () => (
    <Card style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {t('budget:bulkImport.fileFormat')}
      </Text>
      <View style={styles.formatButtons}>
        {[
          { value: 'csv', label: t('budget:bulkImport.csv'), description: t('budget:bulkImport.csvDescription') },
          { value: 'xlsx', label: t('budget:bulkImport.excel'), description: t('budget:bulkImport.excelDescription') },
          { value: 'qif', label: t('budget:bulkImport.qif'), description: t('budget:bulkImport.qifDescription') },
          { value: 'ofx', label: t('budget:bulkImport.ofx'), description: t('budget:bulkImport.ofxDescription') },
        ].map((format) => (
          <TouchableOpacity
            key={format.value}
            onPress={() => setFileFormat(format.value as any)}
            style={[
              styles.formatButton,
              { borderColor: colors.border },
              fileFormat === format.value && {
                backgroundColor: colors.primary,
                borderColor: colors.primary,
              }
            ]}
          >
            <Text style={[
              styles.formatLabel,
              { color: colors.foreground },
              fileFormat === format.value && { color: colors.primaryForeground }
            ]}>
              {format.label}
            </Text>
            <Text style={[
              styles.formatDescription,
              { color: colors.mutedForeground },
              fileFormat === format.value && { color: colors.primaryForeground + '80' }
            ]}>
              {format.description}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );

  const renderFieldMapping = () => (
    <Card style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {t('budget:bulkImport.fieldMapping')}
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        {t('budget:bulkImport.fieldMappingDescription')}
      </Text>

      <View style={styles.mappingFields}>
        <Input
          label={t('budget:bulkImport.dateColumn')}
          value={fieldMapping.date}
          onChangeText={(value) =>
            setFieldMapping(prev => ({ ...prev, date: value }))
          }
          placeholder="date"
        />
        <Input
          label={t('budget:bulkImport.amountColumn')}
          value={fieldMapping.amount}
          onChangeText={(value) =>
            setFieldMapping(prev => ({ ...prev, amount: value }))
          }
          placeholder="amount"
          containerStyle={styles.mappingField}
        />
        <Input
          label={t('budget:bulkImport.descriptionColumn')}
          value={fieldMapping.description}
          onChangeText={(value) =>
            setFieldMapping(prev => ({ ...prev, description: value }))
          }
          placeholder="description"
          containerStyle={styles.mappingField}
        />
        <Input
          label={t('budget:bulkImport.categoryColumn')}
          value={fieldMapping.category || ''}
          onChangeText={(value) =>
            setFieldMapping(prev => ({ ...prev, category: value || undefined }))
          }
          placeholder="category"
          containerStyle={styles.mappingField}
        />
        <Input
          label={t('budget:bulkImport.typeColumn')}
          value={fieldMapping.type || ''}
          onChangeText={(value) =>
            setFieldMapping(prev => ({ ...prev, type: value || undefined }))
          }
          placeholder="type"
          containerStyle={styles.mappingField}
        />
      </View>
    </Card>
  );

  const renderImportResult = () => {
    if (!importResult) return null;

    return (
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          {t('budget:bulkImport.importResults')}
        </Text>

        <View style={styles.resultStats}>
          <View style={styles.resultStat}>
            <Text style={[styles.resultNumber, { color: '#10b981' }]}>
              {importResult.imported}
            </Text>
            <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>
              {t('budget:bulkImport.imported')}
            </Text>
          </View>

          {importResult.duplicates > 0 && (
            <View style={styles.resultStat}>
              <Text style={[styles.resultNumber, { color: '#f59e0b' }]}>
                {importResult.duplicates}
              </Text>
              <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>
                {t('budget:bulkImport.duplicates')}
              </Text>
            </View>
          )}

          {importResult.errors.length > 0 && (
            <View style={styles.resultStat}>
              <Text style={[styles.resultNumber, { color: colors.destructive }]}>
                {importResult.errors.length}
              </Text>
              <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>
                {t('budget:bulkImport.errors')}
              </Text>
            </View>
          )}
        </View>

        {importResult.errors.length > 0 && (
          <View style={styles.errorsList}>
            <Text style={[styles.errorsTitle, { color: colors.destructive }]}>
              {t('budget:bulkImport.errorsTitle')}
            </Text>
            {importResult.errors.slice(0, 5).map((error, index) => (
              <Text key={index} style={[styles.errorText, { color: colors.mutedForeground }]}>
                • {error}
              </Text>
            ))}
            {importResult.errors.length > 5 && (
              <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
                {t('budget:bulkImport.andMore', { count: importResult.errors.length - 5 })}
              </Text>
            )}
          </View>
        )}
      </Card>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>
        {t('budget:bulkImport.title')}
      </Text>

      {renderFileSelector()}
      {renderFormatSelector()}
      {renderFieldMapping()}
      {renderImportResult()}

      <View style={styles.actions}>
        <Button
          title={t('budget:bulkImport.cancel')}
          variant="outline"
          onPress={onClose}
          style={styles.actionButton}
        />
        <Button
          title={t('budget:bulkImport.import')}
          onPress={handleImport}
          loading={isImporting}
          disabled={!selectedFile}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  filePicker: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filePickerText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  filePickerSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
  selectedFile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileDetails: {
    marginLeft: 12,
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: 12,
    marginTop: 2,
  },
  removeFile: {
    padding: 4,
  },
  formatButtons: {
    gap: 8,
  },
  formatButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  formatLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  formatDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  mappingFields: {
    gap: 12,
  },
  mappingField: {
    marginTop: 12,
  },
  resultStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  resultStat: {
    alignItems: 'center',
  },
  resultNumber: {
    fontSize: 24,
    fontWeight: '700',
  },
  resultLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  errorsList: {
    marginTop: 12,
  },
  errorsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
  },
});