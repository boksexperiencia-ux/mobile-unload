import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface CategoryPickerProps {
  categories: string[];
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
}

const categoryIcons: { [key: string]: string } = {
  'Household': '🏠',
  'Education': '📚',
  'Health': '💪',
  'Social': '👥',
  'Creative': '🎨',
  'Outdoor': '🌳',
  'Technology': '💻',
  'Finance': '💰',
  'Other': '📝',
};

export function CategoryPicker({ categories, selectedCategory, onCategorySelect }: CategoryPickerProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.foreground }]}>
        {t('missions:create.form.category')}
      </Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const icon = categoryIcons[category] || '📝';
          
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryItem,
                {
                  backgroundColor: isSelected ? colors.primary : colors.card,
                  borderColor: isSelected ? colors.primary : colors.border,
                }
              ]}
              onPress={() => onCategorySelect(category)}
            >
              <Text style={styles.categoryIcon}>{icon}</Text>
              <Text
                style={[
                  styles.categoryText,
                  { color: isSelected ? 'white' : colors.foreground }
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  categoriesContainer: {
    paddingHorizontal: 4,
    gap: 12,
  },
  categoryItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    minWidth: 80,
    gap: 8,
  },
  categoryIcon: {
    fontSize: 20,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});