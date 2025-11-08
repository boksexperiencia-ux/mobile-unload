import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { EventFilters as EventFiltersType } from '../types/calendar';
import { useAppSelector } from '../../../store/hooks';
import { useI18n } from '@/i18n/hooks';

interface EventFiltersProps {
  filters: EventFiltersType;
  onFiltersChange: (filters: EventFiltersType) => void;
  onClose: () => void;
}

export const EventFilters: React.FC<EventFiltersProps> = ({
  filters,
  onFiltersChange,
  onClose,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { categories } = useAppSelector(state => state.calendar);
  const { members } = useAppSelector(state => state.family);

  const [localFilters, setLocalFilters] = useState<EventFiltersType>(filters);

  const toggleCategory = (category: string) => {
    const newCategories = localFilters.categories.includes(category)
      ? localFilters.categories.filter(c => c !== category)
      : [...localFilters.categories, category];
    
    setLocalFilters({
      ...localFilters,
      categories: newCategories,
    });
  };

  const toggleFamilyMember = (memberId: string) => {
    const newMembers = localFilters.familyMembers.includes(memberId)
      ? localFilters.familyMembers.filter(m => m !== memberId)
      : [...localFilters.familyMembers, memberId];
    
    setLocalFilters({
      ...localFilters,
      familyMembers: newMembers,
    });
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
    onClose();
  };

  const clearFilters = () => {
    const clearedFilters: EventFiltersType = {
      categories: [],
      familyMembers: [],
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    onClose();
  };

  const getCategoryColor = (category: string) => {
    const colorMap: { [key: string]: string } = {
      'Work': '#3B82F6',
      'Personal': '#10B981',
      'Family': '#F59E0B',
      'Health': '#EF4444',
      'Education': '#8B5CF6',
      'Social': '#EC4899',
      'Travel': '#06B6D4',
      'Other': '#6B7280',
    };
    return colorMap[category] || colors.primary;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t('calendar:views.filterEvents', 'Filter Events')}
        </Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={[styles.closeButton, { color: colors.primary }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Categories Filter */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t('calendar:views.categories', 'Categories')}
          </Text>
          <View style={styles.filterGrid}>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: localFilters.categories.includes(category)
                      ? getCategoryColor(category)
                      : colors.muted,
                    borderColor: getCategoryColor(category),
                  },
                ]}
                onPress={() => toggleCategory(category)}
              >
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: getCategoryColor(category) },
                  ]}
                />
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: localFilters.categories.includes(category)
                        ? 'white'
                        : colors.foreground,
                    },
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Family Members Filter */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t('calendar:views.familyMembers', 'Family Members')}
          </Text>
          <View style={styles.filterGrid}>
            {members.map(member => (
              <TouchableOpacity
                key={member.id}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: localFilters.familyMembers.includes(member.id)
                      ? colors.primary
                      : colors.muted,
                  },
                ]}
                onPress={() => toggleFamilyMember(member.id)}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberInitial}>
                    {member.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: localFilters.familyMembers.includes(member.id)
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {member.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.muted }]}
          onPress={clearFilters}
        >
          <Text style={[styles.actionButtonText, { color: colors.foreground }]}>
            {t('calendar:views.clearAll', 'Clear All')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={applyFilters}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            {t('calendar:views.applyFilters', 'Apply Filters')}
          </Text>
        </TouchableOpacity>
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
  closeButton: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  memberAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  memberInitial: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});