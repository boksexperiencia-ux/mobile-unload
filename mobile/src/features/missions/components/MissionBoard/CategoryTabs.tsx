import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface CategoryTabsProps {
  categories: string[];
  selectedCategory: string | null;
  onCategorySelect: (category: string | null) => void;
}

export function CategoryTabs({ categories, selectedCategory, onCategorySelect }: CategoryTabsProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const allCategories = useMemo(() => [t('missions:components.categoryTabs.all'), ...categories], [t, categories]);

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {allCategories.map((category) => {
        const isSelected = category === t('missions:components.categoryTabs.all') ? selectedCategory === null : selectedCategory === category;
        
        return (
          <TouchableOpacity
            key={category}
            style={[
              styles.tab,
              {
                backgroundColor: isSelected ? colors.primary : 'transparent',
                borderColor: isSelected ? colors.primary : colors.border,
              }
            ]}
            onPress={() => onCategorySelect(category === t('missions:components.categoryTabs.all') ? null : category)}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: isSelected ? 'white' : colors.foreground,
                }
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    minWidth: 60,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
});