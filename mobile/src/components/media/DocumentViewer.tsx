import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'txt' | 'image';
  size: string;
  url?: string;
  content?: string;
}

interface DocumentViewerProps {
  document?: Document;
  onDownload?: (document: Document) => void;
  onShare?: (document: Document) => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ 
  document = {
    id: '1',
    name: 'Family Budget Plan.pdf',
    type: 'pdf',
    size: '2.4 MB',
    content: 'This is a sample document content. In a real implementation, this would display the actual document content or integrate with a PDF viewer library.'
  },
  onDownload,
  onShare
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'pdf': return '📄';
      case 'doc': return '📝';
      case 'txt': return '📃';
      case 'image': return '🖼️';
      default: return '📄';
    }
  };

  const getDocumentColor = (type: string) => {
    switch (type) {
      case 'pdf': return '#EF4444';
      case 'doc': return '#3B82F6';
      case 'txt': return '#10B981';
      case 'image': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(document);
    } else {
      Alert.alert(t('common:buttons.download', 'Download'), t('common:media.document.downloadFunctionality', 'Document download functionality coming soon'));
    }
  };

  const handleShare = () => {
    if (onShare) {
      onShare(document);
    } else {
      Alert.alert(t('common:buttons.share', 'Share'), t('common:media.document.shareFunctionality', 'Document sharing functionality coming soon'));
    }
  };

  const handleOpenExternal = () => {
    Alert.alert(t('common:media.document.openExternal', 'Open External'), t('common:media.document.downloadFunctionality', 'External document viewer integration coming soon'));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Document Header */}
      <View style={styles.header}>
        <View style={styles.documentInfo}>
          <Text style={styles.documentIcon}>
            {getDocumentIcon(document.type)}
          </Text>
          <View style={styles.documentDetails}>
            <Text style={[styles.documentName, { color: colors.text }]} numberOfLines={2}>
              {document.name}
            </Text>
            <Text style={[styles.documentMeta, { color: colors.text }]}>
              {document.type.toUpperCase()} • {document.size}
            </Text>
          </View>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: getDocumentColor(document.type) }]}
            onPress={handleDownload}
          >
            <Text style={styles.actionButtonText}>⬇️</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#8B5CF6' }]}
            onPress={handleShare}
          >
            <Text style={styles.actionButtonText}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Document Content */}
      <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
        <View style={[styles.documentPreview, { backgroundColor: colors.background }]}>
          {document.content ? (
            <Text style={[styles.documentContent, { color: colors.text }]}>
              {document.content}
            </Text>
          ) : (
            <View style={styles.previewPlaceholder}>
              <Text style={styles.previewIcon}>
                {getDocumentIcon(document.type)}
              </Text>
              <Text style={[styles.previewText, { color: colors.text }]}>
                {t('common:media.document.previewNotAvailable', 'Document preview not available')}
              </Text>
              <TouchableOpacity 
                style={styles.openButton}
                onPress={handleOpenExternal}
              >
                <Text style={styles.openButtonText}>{t('common:media.document.openExternal', 'Open in External Viewer')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Document Actions */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.footerButton, { borderColor: colors.border }]}
          onPress={handleOpenExternal}
        >
          <Text style={[styles.footerButtonText, { color: colors.text }]}>
            {t('common:media.document.openExternal', 'Open External')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.footerButton, styles.primaryButton]}
          onPress={handleDownload}
        >
          <Text style={styles.primaryButtonText}>
            {t('common:media.document.download', 'Download')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxHeight: 400,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  documentInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  documentDetails: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  documentMeta: {
    fontSize: 12,
    opacity: 0.7,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  actionButtonText: {
    fontSize: 16,
  },
  contentContainer: {
    flex: 1,
    marginBottom: 16,
  },
  documentPreview: {
    borderRadius: 8,
    padding: 16,
    minHeight: 200,
  },
  documentContent: {
    fontSize: 14,
    lineHeight: 20,
  },
  previewPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  previewText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  openButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  openButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default DocumentViewer;