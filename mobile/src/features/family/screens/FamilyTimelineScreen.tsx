import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface FamilyTimelineScreenProps {
  familyId?: string;
  onNavigate?: (screen: string, params?: any) => void;
}

interface TimelineEvent {
  id: string;
  type: 'milestone' | 'memory' | 'achievement' | 'event';
  title: string;
  description: string;
  date: string;
  author: string;
  images?: string[];
  tags?: string[];
  reactions?: { emoji: string; count: number; users: string[] }[];
}

interface TimelineEventCardProps {
  event: TimelineEvent;
  onPress: () => void;
  onReact: (emoji: string) => void;
}

const TimelineEventCard: React.FC<TimelineEventCardProps> = ({
  event,
  onPress,
  onReact,
}) => {
  const { t } = useI18n();
  const getEventIcon = () => {
    switch (event.type) {
      case 'milestone': return 'star';
      case 'memory': return 'heart';
      case 'achievement': return 'trophy';
      case 'event': return 'calendar';
      default: return 'bookmark';
    }
  };

  const getEventColor = () => {
    switch (event.type) {
      case 'milestone': return '#FFD700';
      case 'memory': return '#FF69B4';
      case 'achievement': return '#32CD32';
      case 'event': return '#4169E1';
      default: return '#666';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return t('family:timeline.time.today');
    if (diffDays === 1) return t('family:timeline.time.yesterday');
    if (diffDays < 7) return t('family:timeline.time.daysAgo', { count: diffDays });
    if (diffDays < 30) return t('family:timeline.time.weeksAgo', { count: Math.floor(diffDays / 7) });
    if (diffDays < 365) return t('family:timeline.time.monthsAgo', { count: Math.floor(diffDays / 30) });
    return t('family:timeline.time.yearsAgo', { count: Math.floor(diffDays / 365) });
  };

  return (
    <TouchableOpacity style={styles.eventCard} onPress={onPress}>
      <View style={styles.eventHeader}>
        <View style={[styles.eventIcon, { backgroundColor: getEventColor() }]}>
          <Ionicons name={getEventIcon()} size={16} color="#fff" />
        </View>
        <View style={styles.eventMeta}>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventDate}>{formatDate(event.date)}</Text>
          <Text style={styles.eventTime}>{formatTime(event.date)}</Text>
        </View>
      </View>

      <Text style={styles.eventDescription} numberOfLines={3}>
        {event.description}
      </Text>

      {event.images && event.images.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.imagesContainer}
        >
          {event.images.slice(0, 3).map((image, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri: image }} style={styles.eventImage} />
              {index === 2 && event.images!.length > 3 && (
                <View style={styles.moreImagesOverlay}>
                  <Text style={styles.moreImagesText}>
                    +{event.images!.length - 3}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      {event.tags && event.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {event.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
          {event.tags.length > 3 && (
            <Text style={styles.moreTags}>{t('family:timeline.moreTags', { count: event.tags.length - 3 })}</Text>
          )}
        </View>
      )}

      <View style={styles.eventFooter}>
        <Text style={styles.eventAuthor}>{t('family:timeline.by', { author: event.author })}</Text>
        
        {event.reactions && event.reactions.length > 0 && (
          <View style={styles.reactionsContainer}>
            {event.reactions.slice(0, 3).map((reaction, index) => (
              <TouchableOpacity
                key={index}
                style={styles.reaction}
                onPress={() => onReact(reaction.emoji)}
              >
                <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                <Text style={styles.reactionCount}>{reaction.count}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.addReaction}
              onPress={() => onReact('❤️')}
            >
              <Ionicons name="add" size={12} color="#666" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export const FamilyTimelineScreen: React.FC<FamilyTimelineScreenProps> = ({
  familyId = 'default',
  onNavigate,
}) => {
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([
    {
      id: '1',
      type: 'milestone',
      title: "Sarah's First Steps",
      description: "Our little one took her first steps today! She walked from the couch to daddy's arms. Such a precious moment that we'll never forget.",
      date: '2024-10-15T14:30:00Z',
      author: 'Mom',
      images: ['https://example.com/first-steps.jpg'],
      tags: ['milestone', 'baby', 'first-steps'],
      reactions: [
        { emoji: '❤️', count: 5, users: ['Dad', 'Grandma', 'Uncle John', 'Aunt Mary', 'Cousin Lisa'] },
        { emoji: '🎉', count: 3, users: ['Dad', 'Grandma', 'Uncle John'] },
      ],
    },
    {
      id: '2',
      type: 'memory',
      title: 'Family Beach Day',
      description: "Perfect weather for our annual beach trip! Built sandcastles, played volleyball, and watched the most beautiful sunset together.",
      date: '2024-10-10T18:00:00Z',
      author: 'Dad',
      images: [
        'https://example.com/beach1.jpg',
        'https://example.com/beach2.jpg',
        'https://example.com/beach3.jpg',
        'https://example.com/beach4.jpg',
      ],
      tags: ['vacation', 'beach', 'family-time'],
      reactions: [
        { emoji: '🏖️', count: 4, users: ['Mom', 'Sarah', 'Grandma', 'Uncle John'] },
        { emoji: '☀️', count: 2, users: ['Mom', 'Sarah'] },
      ],
    },
    {
      id: '3',
      type: 'achievement',
      title: 'Honor Roll Student',
      description: "So proud of our teenager for making the honor roll this semester! All that hard work and dedication really paid off.",
      date: '2024-10-05T16:00:00Z',
      author: 'Mom',
      tags: ['school', 'achievement', 'proud-parent'],
      reactions: [
        { emoji: '🎓', count: 6, users: ['Dad', 'Grandma', 'Grandpa', 'Uncle John', 'Aunt Mary', 'Teacher'] },
        { emoji: '👏', count: 4, users: ['Dad', 'Grandma', 'Uncle John', 'Aunt Mary'] },
      ],
    },
    {
      id: '4',
      type: 'event',
      title: 'Family Game Night',
      description: "Weekly family game night was a blast! Played Monopoly for 3 hours and somehow nobody flipped the board this time.",
      date: '2024-10-01T20:00:00Z',
      author: 'Dad',
      tags: ['game-night', 'family-time', 'fun'],
      reactions: [
        { emoji: '🎲', count: 3, users: ['Mom', 'Sarah', 'Tommy'] },
        { emoji: '😂', count: 5, users: ['Mom', 'Sarah', 'Tommy', 'Grandma', 'Uncle John'] },
      ],
    },
  ]);

  const eventTypes = ['all', 'milestone', 'memory', 'achievement', 'event'];

  const filteredEvents = timelineEvents.filter(event => {
    return filterType === 'all' || event.type === filterType;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleEventPress = (event: TimelineEvent) => {
    console.log('View event details:', event);
  };

  const handleReaction = (eventId: string, emoji: string) => {
    setTimelineEvents(events =>
      events.map(event => {
        if (event.id === eventId) {
          const existingReaction = event.reactions?.find(r => r.emoji === emoji);
          if (existingReaction) {
            // Toggle reaction
            return {
              ...event,
              reactions: event.reactions?.map(r =>
                r.emoji === emoji
                  ? { ...r, count: r.count + 1, users: [...r.users, 'You'] }
                  : r
              ),
            };
          } else {
            // Add new reaction
            return {
              ...event,
              reactions: [
                ...(event.reactions || []),
                { emoji, count: 1, users: ['You'] },
              ],
            };
          }
        }
        return event;
      })
    );
  };

  const handleAddEvent = () => {
    console.log('Add new timeline event');
  };

  return (
    <View style={styles.container}>
      {/* Header with Filter */}
      <View style={styles.header}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {eventTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterButton,
                filterType === type && styles.filterButtonActive,
              ]}
              onPress={() => setFilterType(type)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterType === type && styles.filterButtonTextActive,
                ]}
              >
                {t(`family:timeline.types.${type}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Add Event Button */}
      <View style={styles.addEventContainer}>
        <TouchableOpacity style={styles.addEventButton} onPress={handleAddEvent}>
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.addEventText}>{t('family:timeline.addEvent')}</Text>
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>{t('family:timeline.noEvents')}</Text>
            <Text style={styles.emptySubtext}>
              {t('family:timeline.noEventsDescription')}
            </Text>
            <TouchableOpacity style={styles.createButton} onPress={handleAddEvent}>
              <Text style={styles.createButtonText}>{t('family:timeline.createFirst')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.timeline}>
            {filteredEvents.map((event, index) => (
              <View key={event.id} style={styles.timelineItem}>
                <View style={styles.timelineLine}>
                  <View style={styles.timelineDot} />
                  {index < filteredEvents.length - 1 && (
                    <View style={styles.timelineConnector} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <TimelineEventCard
                    event={event}
                    onPress={() => handleEventPress(event)}
                    onReact={(emoji) => handleReaction(event.id, emoji)}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  addEventContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  addEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  addEventText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  timeline: {
    flex: 1,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineLine: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2196F3',
    marginTop: 8,
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    backgroundColor: '#e0e0e0',
    marginTop: 8,
  },
  timelineContent: {
    flex: 1,
  },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventMeta: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 12,
    color: '#999',
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  imagesContainer: {
    marginBottom: 12,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 8,
  },
  eventImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  moreImagesOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreImagesText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#1976d2',
  },
  moreTags: {
    fontSize: 12,
    color: '#999',
    alignSelf: 'center',
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventAuthor: {
    fontSize: 12,
    color: '#999',
  },
  reactionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 4,
  },
  reactionEmoji: {
    fontSize: 12,
    marginRight: 2,
  },
  reactionCount: {
    fontSize: 10,
    color: '#666',
  },
  addReaction: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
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

export default FamilyTimelineScreen;