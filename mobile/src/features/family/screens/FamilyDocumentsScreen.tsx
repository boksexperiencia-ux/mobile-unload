import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@/i18n/hooks';
import { RootState, AppDispatch } from '../../../store';
import { DocumentsService } from '../services/documentsService';
import { FamilyDocument, DocumentFilters } from '../types/documents';

interface FamilyDocumentsScreenProps {
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface DocumentItemProps {
  document: FamilyDocument;
  onPress: () => void;
  onShare: () => void;
  onDelete: () => void;
  onDownload: () => void;
}

const DocumentItem: React.FC<DocumentItemProps> = ({
  document,
  onPress,
  onShare,
  onDelete,
  onDownload,
}) => {
  const { t } = useI18n();
  const getFileIcon = () => {
    return DocumentsService.getFileTypeIcon(document.mimeType);
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case 'private':
        return '#F44336';
      case 'restricted':
        return '#FF9800';
      case 'family':
        return '#4CAF50';
      case 'public':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const handleDelete = () => {
    Alert.alert(
      t('family:documents.deleteDocument'),
      t('family:documents.deleteConfirm', { title: document.title }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.documentItem} onPress={onPress}>
      <View style={styles.documentHeader}>
        <View style={styles.documentInfo}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={getFileIcon() as any}
              size={24}
              color="#2196F3"
            />
            {document.isSecure && (
              <View style={styles.secureIndicator}>
                <Ionicons name="lock-closed" size={12} color="#F44336" />
              </View>
            )}
          </View>
          
          <View style={styles.documentDetails}>
            <Text style={styles.documentTitle} numberOfLines={1}>
              {document.title}
            </Text>
            <Text style={styles.documentCategory}>
              {document.category.name}
            </Text>
            <Text style={styles.documentSize}>
              {DocumentsService.formatFileSize(document.fileSize)}
            </Text>
          </View>
        </View>
        
        <View style={styles.documentActions}>
          <View
            style={[
              styles.accessBadge,
              { backgroundColor: getAccessLevelColor(document.accessLevel) },
            ]}
          >
            <Text style={styles.accessBadgeText}>
              {document.accessLevel.charAt(0).toUpperCase() + document.accessLevel.slice(1)}
            </Text>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={onShare}>
              <Ionicons name="share" size={16} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={onDownload}>
              <Ionicons name="download" size={16} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={16} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {document.description && (
        <Text style={styles.documentDescription} numberOfLines={2}>
          {document.description}
        </Text>
      )}

      <View style={styles.documentFooter}>
        <Text style={styles.uploadInfo}>
          {t('family:documents.uploaded', { date: new Date(document.uploadedAt).toLocaleDateString() })}
        </Text>

        {document.expirationDate && (
          <Text style={styles.expirationInfo}>
            {t('family:documents.expires', { date: new Date(document.expirationDate).toLocaleDateString() })}
          </Text>
        )}
      </View>

      {document.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {document.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
          {document.tags.length > 3 && (
            <Text style={styles.moreTagsText}>+{document.tags.length - 3}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

export const FamilyDocumentsScreen: React.FC<FamilyDocumentsScreenProps> = ({
  familyId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const [documents, setDocuments] = useState<FamilyDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<DocumentFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, [familyId, filters]);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const result = await DocumentsService.getFamilyDocuments(familyId, filters);
      setDocuments(result);
    } catch (error) {
      console.error('Error loading documents:', error);
      Alert.alert(t('common:status.error'), t('family:documents.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      try {
        const results = await DocumentsService.searchDocuments(familyId, searchQuery, filters);
        setDocuments(results.map(result => result.document));
      } catch (error) {
        console.error('Error searching documents:', error);
        Alert.alert(t('common:status.error'), t('family:documents.searchError'));
      }
    } else {
      loadDocuments();
    }
  };

  const handleDocumentPress = (document: FamilyDocument) => {
    onNavigate('DocumentDetail', { documentId: document.id });
  };

  const handleShareDocument = async (document: FamilyDocument) => {
    onNavigate('ShareDocument', { documentId: document.id });
  };

  const handleDeleteDocument = async (document: FamilyDocument) => {
    try {
      await DocumentsService.deleteDocument(document.id);
      setDocuments(prev => prev.filter(doc => doc.id !== document.id));
    } catch (error) {
      console.error('Error deleting document:', error);
      Alert.alert(t('common:status.error'), t('family:documents.deleteError'));
    }
  };

  const handleDownloadDocument = async (document: FamilyDocument) => {
    try {
      const blob = await DocumentsService.downloadDocument(document.id);
      // Handle download - this would typically save to device storage
      Alert.alert(t('common:status.success'), t('family:documents.downloadSuccess'));
    } catch (error) {
      console.error('Error downloading document:', error);
      Alert.alert(t('common:status.error'), t('family:documents.downloadError'));
    }
  };

  const filteredDocuments = documents.filter(doc => {
    if (searchQuery) {
      return doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
             doc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
             doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return true;
  });

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('family:documents.searchPlaceholder')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="options" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => onNavigate('AddDocument')}
        >
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('family:documents.addDocument')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => onNavigate('DocumentCategories')}
        >
          <Ionicons name="folder" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>{t('family:documents.categories')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => onNavigate('DocumentStats')}
        >
          <Ionicons name="stats-chart" size={20} color="#4CAF50" />
          <Text style={styles.quickActionText}>{t('family:documents.statistics')}</Text>
        </TouchableOpacity>
      </View>

      {/* Documents List */}
      <FlatList
        data={filteredDocuments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DocumentItem
            document={item}
            onPress={() => handleDocumentPress(item)}
            onShare={() => handleShareDocument(item)}
            onDelete={() => handleDeleteDocument(item)}
            onDownload={() => handleDownloadDocument(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="folder-open" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>{t('family:documents.noDocuments')}</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery
                ? t('family:documents.noDocumentsSearch')
                : t('family:documents.noDocumentsDescription')
              }
            </Text>
            {!searchQuery && (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => onNavigate('AddDocument')}
              >
                <Text style={styles.addButtonText}>{t('family:documents.addFirst')}</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    marginLeft: 4,
  },
  listContainer: {
    padding: 16,
  },
  documentItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  iconContainer: {
    position: 'relative',
    marginRight: 12,
  },
  secureIndicator: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 2,
  },
  documentDetails: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  documentCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 12,
    color: '#999',
  },
  documentActions: {
    alignItems: 'flex-end',
  },
  accessBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginBottom: 8,
  },
  accessBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  documentDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  documentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  uploadInfo: {
    fontSize: 12,
    color: '#999',
  },
  expirationInfo: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  moreTagsText: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
export default FamilyDocumentsScreen;
