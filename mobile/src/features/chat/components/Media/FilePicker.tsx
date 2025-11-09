import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { MessageAttachment } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface FilePickerProps {
  onFileSelected: (attachment: MessageAttachment) => void;
  onCancel: () => void;
}

export const FilePickerComponent: React.FC<FilePickerProps> = ({
  onFileSelected,
  onCancel,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        // Check file size (limit to 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (asset.size && asset.size > maxSize) {
          Alert.alert(
            t('chat:media.fileTooLarge', 'File Too Large'),
            t('chat:media.fileSizeLimit', 'Please select a file smaller than 10MB.'),
            [{ text: t('common:buttons.ok', 'OK') }]
          );
          return;
        }

        const attachment: MessageAttachment = {
          id: `file_${Date.now()}`,
          name: asset.name,
          url: asset.uri,
          type: asset.mimeType || 'application/octet-stream',
          size: asset.size || 0,
        };

        onFileSelected(attachment);
      }
    } catch (error) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:media.failedToPickDocument', 'Failed to pick document'));
      console.error('Document picker error:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileTypeInfo = (type: string) => {
    const typeMap: { [key: string]: { icon: string; name: string; description: string } } = {
      'application/pdf': {
        icon: '📄',
        name: t('chat:media.fileTypes.pdf', 'PDF Document'),
        description: t('chat:media.fileTypes.pdfDesc', 'Portable Document Format files'),
      },
      'application/msword': {
        icon: '📝',
        name: t('chat:media.fileTypes.word', 'Word Document'),
        description: t('chat:media.fileTypes.wordDesc', 'Microsoft Word documents'),
      },
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
        icon: '📝',
        name: t('chat:media.fileTypes.word', 'Word Document'),
        description: t('chat:media.fileTypes.wordDesc', 'Microsoft Word documents'),
      },
      'application/vnd.ms-excel': {
        icon: '📊',
        name: t('chat:media.fileTypes.excel', 'Excel Spreadsheet'),
        description: t('chat:media.fileTypes.excelDesc', 'Microsoft Excel files'),
      },
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        icon: '📊',
        name: t('chat:media.fileTypes.excel', 'Excel Spreadsheet'),
        description: t('chat:media.fileTypes.excelDesc', 'Microsoft Excel files'),
      },
      'application/vnd.ms-powerpoint': {
        icon: '📈',
        name: t('chat:media.fileTypes.powerpoint', 'PowerPoint Presentation'),
        description: t('chat:media.fileTypes.powerpointDesc', 'Microsoft PowerPoint files'),
      },
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
        icon: '📈',
        name: t('chat:media.fileTypes.powerpoint', 'PowerPoint Presentation'),
        description: t('chat:media.fileTypes.powerpointDesc', 'Microsoft PowerPoint files'),
      },
      'text/plain': {
        icon: '📄',
        name: t('chat:media.fileTypes.text', 'Text File'),
        description: t('chat:media.fileTypes.textDesc', 'Plain text documents'),
      },
      'application/zip': {
        icon: '🗜️',
        name: t('chat:media.fileTypes.zip', 'ZIP Archive'),
        description: t('chat:media.fileTypes.zipDesc', 'Compressed archive files'),
      },
    };

    return typeMap[type] || {
      icon: '📎',
      name: t('chat:media.fileTypes.document', 'Document'),
      description: t('chat:media.fileTypes.documentDesc', 'Various file types'),
    };
  };

  const commonFileTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'application/zip',
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t('chat:media.selectFile', 'Select File')}
        </Text>
        <TouchableOpacity onPress={onCancel}>
          <Text style={[styles.cancelButton, { color: colors.mutedForeground }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.browseButton, { backgroundColor: colors.primary }]}
          onPress={pickDocument}
        >
          <Text style={[styles.browseButtonText, { color: colors.primaryForeground }]}>
            {t('chat:media.browseFiles', 'Browse Files')}
          </Text>
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={[styles.infoTitle, { color: colors.foreground }]}>
            {t('chat:media.supportedFileTypes', 'Supported File Types')}
          </Text>
          <Text style={[styles.infoDescription, { color: colors.mutedForeground }]}>
            {t('chat:media.uploadDescription', 'You can upload any file type up to 10MB in size.')}
          </Text>
        </View>

        <View style={styles.fileTypes}>
          {commonFileTypes.map(type => {
            const info = getFileTypeInfo(type);
            return (
              <View
                key={type}
                style={[styles.fileType, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={styles.fileTypeIcon}>{info.icon}</Text>
                <View style={styles.fileTypeInfo}>
                  <Text style={[styles.fileTypeName, { color: colors.foreground }]}>
                    {info.name}
                  </Text>
                  <Text style={[styles.fileTypeDescription, { color: colors.mutedForeground }]}>
                    {info.description}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.limitations}>
          <Text style={[styles.limitationsTitle, { color: colors.foreground }]}>
            {t('chat:media.fileLimitations', 'File Limitations')}
          </Text>
          <Text style={[styles.limitationsText, { color: colors.mutedForeground }]}>
            {t('chat:media.limitationsList', '• Maximum file size: 10MB\n• All file types are supported\n• Files are stored securely\n• Family members can download shared files')}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  cancelButton: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  browseButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  browseButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  info: {
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  fileTypes: {
    gap: 12,
    marginBottom: 24,
  },
  fileType: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  fileTypeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  fileTypeInfo: {
    flex: 1,
  },
  fileTypeName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  fileTypeDescription: {
    fontSize: 12,
  },
  limitations: {
    marginTop: 'auto',
  },
  limitationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  limitationsText: {
    fontSize: 14,
    lineHeight: 20,
  },
});