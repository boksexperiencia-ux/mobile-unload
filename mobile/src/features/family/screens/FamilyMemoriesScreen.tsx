import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { DocumentsService } from '../services/documentsService';
import { FamilyMemory, MemoryFilters } from '../types/documents';

interface FamilyMemoriesScreenProps {
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface MemoryItemProps {
  memory: FamilyMemory;
  onPress: () => void;
  onReact: (type: string) => void;
  onComment: () => void;
  onDelete: () => void;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 16px margin on each side, 16px gap between cards

const MemoryItem: React.FC<MemoryItemProps> = ({
  memory,
  onPress,
  onReact,
  onComment,
  onDelete,
}) => {
  const { t } = useI18n();
  const getMemoryTypeIcon = (type: string) => {
    switch (type) {
      case 'photo':
        return 'camera';
      case 'video':
        return 'videocam';
      case 'event':
        return 'calendar';
      case 'milestone':
        return 'trophy';
      case 'trip':
        return 'airplane';
      case 'celebration':
        return 'gift';
      case 'achievement':
        return 'medal';
      case 'everyday':
        return 'heart';
      default:
        return 'bookmark';
    }
  };

  const getMemoryTypeColor = (type: string) => {
    switch (type) {
      case 'photo':
        return '#4CAF50';
      case 'video':
        return '#F44336';
      case 'event':
        return '#2196F3';
      case 'milestone':
        return '#FF9800';
      case 'trip':
        return '#9C27B0';
      case 'celebration':
        return '#E91E63';
      case 'achievement':
        return '#FFD700';
      case 'everyday':
        return '#795548';
      default:
        return '#607D8B';
    }
  };

  const getReactionSummary = () => {
    return DocumentsService.getMemoryReactionSummary(memory.reactions);
  };

  const primaryImage = memory.mediaFiles.find(file => file.type === 'image');
  const reactionSummary = getReactionSummary();
  const totalReactions = Object.values(reactionSummary).reduce((sum, count) => sum + count, 0);

  const handleDelete = () => {
    Alert.alert(
      t('family:memories.deleteMemory'),
      t('family:memories.deleteConfirm', { title: memory.title }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.memoryItem} onPress={onPress}>
      {/* Memory Image */}
      {primaryImage ? (
        <Image source={{ uri: primaryImage.url }} style={styles.memoryImage} />
      ) : (
        <View style={styles.placeholderImage}>
          <Ionicons
            name={getMemoryTypeIcon(memory.type) as any}
            size={32}
            color={getMemoryTypeColor(memory.type)}
          />
        </View>
      )}

      {/* Memory Content */}
      <View style={styles.memoryContent}>
        <View style={styles.memoryHeader}>
          <View style={styles.memoryTypeContainer}>
            <View
              style={[
                styles.typeIndicator,
                { backgroundColor: getMemoryTypeColor(memory.type) },
              ]}
            />
            <Text style={styles.memoryType}>
              {memory.type.charAt(0).toUpperCase() + memory.type.slice(1)}
            </Text>
          </View>
          
          {memory.isPrivate && (
            <Ionicons name="lock-closed" size={14} color="#666" />
          )}
        </View>

        <Text style={styles.memoryTitle} numberOfLines={2}>
          {memory.title}
        </Text>

        <Text style={styles.memoryDate}>
          {new Date(memory.date).toLocaleDateString()}
        </Text>

        {memory.description && (
          <Text style={styles.memoryDescription} numberOfLines={2}>
            {memory.description}
          </Text>
        )}

        {/* Media Count */}
        {memory.mediaFiles.length > 1 && (
          <View style={styles.mediaCount}>
            <Ionicons name="images" size={12} color="#666" />
            <Text style={styles.mediaCountText}>
              {t('family:memories.files', { count: memory.mediaFiles.length })}
            </Text>
          </View>
        )}

        {/* Location */}
        {memory.location && (
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={12} color="#666" />
            <Text style={styles.locationText} numberOfLines={1}>
              {memory.location.name || memory.location.address}
            </Text>
          </View>
        )}

        {/* Participants */}
        {memory.participants.length > 0 && (
          <View style={styles.participantsContainer}>
            <Ionicons name="people" size={12} color="#666" />
            <Text style={styles.participantsText}>
              {t('family:memories.participants', { count: memory.participants.length })}
            </Text>
          </View>
        )}

        {/* Reactions and Comments */}
        <View style={styles.interactionContainer}>
          <TouchableOpacity
            style={styles.interactionButton}
            onPress={() => onReact('like')}
          >
            <Ionicons name="heart" size={14} color="#F44336" />
            <Text style={styles.interactionText}>{totalReactions}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.interactionButton}
            onPress={onComment}
          >
            <Ionicons name="chatbubble" size={14} color="#2196F3" />
            <Text style={styles.interactionText}>{memory.comments.length}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={14} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Tags */}
        {memory.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {memory.tags.slice(0, 2).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {memory.tags.length > 2 && (
              <Text style={styles.moreTagsText}>+{memory.tags.length - 2}</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const FamilyMemoriesScreen: React.FC<FamilyMemoriesScreenProps> = ({
  familyId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const [memories, setMemories] = useState<FamilyMemory[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<MemoryFilters>({});
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');

  useEffect(() => {
    loadMemories();
  }, [familyId, filters]);

  const loadMemories = async () => {
    setLoading(true);
    try {
      const result = await DocumentsService.getFamilyMemories(familyId, filters);
      setMemories(result);
    } catch (error) {
      console.error('Error loading memories:', error);
      Alert.alert(t('common:status.error'), t('family:memories.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMemories();
    setRefreshing(false);
  };

  const handleMemoryPress = (memory: FamilyMemory) => {
    onNavigate('MemoryDetail', { memoryId: memory.id });
  };

  const handleReactToMemory = async (memory: FamilyMemory, type: string) => {
    try {
      await DocumentsService.addMemoryReaction(memory.id, type as any);
      // Refresh the specific memory or update state
      loadMemories();
    } catch (error) {
      console.error('Error reacting to memory:', error);
      Alert.alert(t('common:status.error'), t('family:memories.reactError'));
    }
  };

  const handleCommentOnMemory = (memory: FamilyMemory) => {
    onNavigate('MemoryComments', { memoryId: memory.id });
  };

  const handleDeleteMemory = async (memory: FamilyMemory) => {
    try {
      await DocumentsService.deleteMemory(memory.id);
      setMemories(prev => prev.filter(mem => mem.id !== memory.id));
    } catch (error) {
      console.error('Error deleting memory:', error);
      Alert.alert(t('common:status.error'), t('family:memories.deleteError'));
    }
  };

  const groupedMemories = viewMode === 'timeline' 
    ? DocumentsService.groupMemoriesByDate(memories)
    : null;

  const renderMemoryItem = ({ item }: { item: FamilyMemory }) => (
    <MemoryItem
      memory={item}
      onPress={() => handleMemoryPress(item)}
      onReact={(type) => handleReactToMemory(item, type)}
      onComment={() => handleCommentOnMemory(item)}
      onDelete={() => handleDeleteMemory(item)}
    />
  );

  const renderTimelineSection = (date: string, memories: FamilyMemory[]) => (
    <View key={date} style={styles.timelineSection}>
      <Text style={styles.timelineSectionTitle}>{date}</Text>
      <FlatList
        data={memories}
        renderItem={renderMemoryItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        scrollEnabled={false}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header Controls */}
      <View style={styles.headerControls}>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === 'grid' && styles.toggleButtonActive,
            ]}
            onPress={() => setViewMode('grid')}
          >
            <Ionicons
              name="grid"
              size={16}
              color={viewMode === 'grid' ? '#fff' : '#666'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === 'timeline' && styles.toggleButtonActive,
            ]}
            onPress={() => setViewMode('timeline')}
          >
            <Ionicons
              name="list"
              size={16}
              color={viewMode === 'timeline' ? '#fff' : '#666'}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => onNavigate('AddMemory')}
        >
          <Ionicons name="add" size={20} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Quick Filter Chips */}
      <View style={styles.quickFilters}>
        {['photo', 'video', 'milestone', 'trip', 'celebration'].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterChip,
              filters.type?.includes(type as any) && styles.filterChipActive,
            ]}
            onPress={() => {
              const newFilters = { ...filters };
              if (newFilters.type?.includes(type as any)) {
                newFilters.type = newFilters.type.filter(t => t !== type);
              } else {
                newFilters.type = [...(newFilters.type || []), type as any];
              }
              setFilters(newFilters);
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                filters.type?.includes(type as any) && styles.filterChipTextActive,
              ]}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Memories List */}
      {viewMode === 'grid' ? (
        <FlatList
          data={memories}
          renderItem={renderMemoryItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="images" size={64} color="#E0E0E0" />
              <Text style={styles.emptyText}>{t('family:memories.noMemories')}</Text>
              <Text style={styles.emptySubtext}>
                {t('family:memories.noMemoriesDescription')}
              </Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => onNavigate('AddMemory')}
              >
                <Text style={styles.createButtonText}>{t('family:memories.createFirst')}</Text>
              </TouchableOpacity>
            </View>
          }
        />
      ) : (
        <FlatList
          data={Object.entries(groupedMemories || {})}
          renderItem={({ item: [date, memories] }) => renderTimelineSection(date, memories)}
          keyExtractor={([date]) => date}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#2196F3',
  },
  addButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f8ff',
  },
  quickFilters: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterChip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#2196F3',
  },
  filterChipText: {
    fontSize: 12,
    color: '#666',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 8,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  memoryItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: cardWidth,
  },
  memoryImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#f0f0f0',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memoryContent: {
    padding: 12,
  },
  memoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  memoryTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  memoryType: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  memoryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  memoryDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  memoryDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    marginBottom: 6,
  },
  mediaCount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  mediaCountText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  participantsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  participantsText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  interactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interactionText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  deleteButton: {
    padding: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    color: '#1976d2',
  },
  moreTagsText: {
    fontSize: 10,
    color: '#999',
  },
  timelineSection: {
    marginBottom: 24,
  },
  timelineSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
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
  },
  createButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
export default FamilyMemoriesScreen;
