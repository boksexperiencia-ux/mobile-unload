import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';

interface MissionFiltersProps {
  selectedDifficulty: string[];
  selectedCategory: string[];
  selectedStatus: string[];
  onDifficultyChange: (difficulty: string[]) => void;
  onCategoryChange: (category: string[]) => void;
  onStatusChange: (status: string[]) => void;
  categories: string[];
}

const difficulties = ['easy', 'medium', 'hard'];
const statuses = ['available', 'in_progress', 'completed'];

export function MissionFilters({
  selectedDifficulty,
  selectedCategory,
  selectedStatus,
  onDifficultyChange,
  onCategoryChange,
  onStatusChange,
  categories,
}: MissionFiltersProps) {
  const { colors } = useTheme();

  const toggleFilter = (value: string, selected: string[], onChange: (values: string[]) => void) => {
    if (selected.includes(value)) {
      onChange(selected.filter(item => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const FilterChip = ({ 
    label, 
    isSelected, 
    onPress, 
    color 
  }: { 
    label: string; 
    isSelected: boolean; 
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: isSelected ? (color || colors.primary) : colors.muted,
          borderColor: isSelected ? (color || colors.primary) : colors.border,
        }
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.chipText,
          {
            color: isSelected ? 'white' : colors.foreground,
          }
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return colors.primary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'available': return '#8B5CF6';
      default: return colors.primary;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Difficulty</Text>
        <View style={styles.chipContainer}>
          {difficulties.map((difficulty) => (
            <FilterChip
              key={difficulty}
              label={difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              isSelected={selectedDifficulty.includes(difficulty)}
              onPress={() => toggleFilter(difficulty, selectedDifficulty, onDifficultyChange)}
              color={getDifficultyColor(difficulty)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Status</Text>
        <View style={styles.chipContainer}>
          {statuses.map((status) => (
            <FilterChip
              key={status}
              label={status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              isSelected={selectedStatus.includes(status)}
              onPress={() => toggleFilter(status, selectedStatus, onStatusChange)}
              color={getStatusColor(status)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Category</Text>
        <View style={styles.chipContainer}>
          {categories.map((category) => (
            <FilterChip
              key={category}
              label={category}
              isSelected={selectedCategory.includes(category)}
              onPress={() => toggleFilter(category, selectedCategory, onCategoryChange)}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: 200,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
  },
});