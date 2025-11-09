import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface ColorPickerProps {
  selectedColor?: string;
  onColorChange?: (color: string) => void;
  colors?: string[];
  title?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor = '#8B5CF6',
  onColorChange,
  colors = [
    '#EF4444', '#F97316', '#F59E0B', '#EAB308',
    '#84CC16', '#22C55E', '#10B981', '#14B8A6',
    '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
    '#8B5CF6', '#A855F7', '#C026D3', '#DB2777',
    '#E11D48', '#DC2626', '#000000', '#6B7280',
    '#9CA3AF', '#D1D5DB', '#E5E7EB', '#F3F4F6'
  ],
  title
}) => {
  const { t } = useI18n();
  const { colors: themeColors } = useTheme();
  const [currentColor, setCurrentColor] = useState(selectedColor);
  
  const defaultTitle = t('common:pickers.color.title', 'Choose Color');

  const handleColorSelect = (color: string) => {
    setCurrentColor(color);
    onColorChange?.(color);
  };

  const getColorName = (hex: string) => {
    const colorNames: { [key: string]: string } = {
      '#EF4444': 'Red',
      '#F97316': 'Orange',
      '#F59E0B': 'Amber',
      '#EAB308': 'Yellow',
      '#84CC16': 'Lime',
      '#22C55E': 'Green',
      '#10B981': 'Emerald',
      '#14B8A6': 'Teal',
      '#06B6D4': 'Cyan',
      '#0EA5E9': 'Sky',
      '#3B82F6': 'Blue',
      '#6366F1': 'Indigo',
      '#8B5CF6': 'Purple',
      '#A855F7': 'Violet',
      '#C026D3': 'Fuchsia',
      '#DB2777': 'Pink',
      '#E11D48': 'Rose',
      '#DC2626': 'Dark Red',
      '#000000': 'Black',
      '#6B7280': 'Gray',
      '#9CA3AF': 'Cool Gray',
      '#D1D5DB': 'Light Gray',
      '#E5E7EB': 'Very Light Gray',
      '#F3F4F6': 'White Gray'
    };
    return colorNames[hex] || hex;
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.card }]}>
      <Text style={[styles.title, { color: themeColors.text }]}>
        {title || defaultTitle}
      </Text>
      
      {/* Selected Color Display */}
      <View style={styles.selectedColorContainer}>
        <View style={[styles.selectedColorSwatch, { backgroundColor: currentColor }]} />
        <View style={styles.selectedColorInfo}>
          <Text style={[styles.selectedColorName, { color: themeColors.text }]}>
            {getColorName(currentColor)}
          </Text>
          <Text style={[styles.selectedColorHex, { color: themeColors.text }]}>
            {currentColor}
          </Text>
        </View>
      </View>

      {/* Color Grid */}
      <View style={styles.colorGrid}>
        {colors.map((color, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.colorSwatch,
              { backgroundColor: color },
              currentColor === color && styles.selectedSwatch
            ]}
            onPress={() => handleColorSelect(color)}
            activeOpacity={0.8}
          >
            {currentColor === color && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Color Info */}
      <View style={styles.colorInfo}>
        <Text style={[styles.infoText, { color: themeColors.text }]}>
          {t('common:pickers.color.tapToSelect', 'Tap any color to select it')}
        </Text>
        <Text style={[styles.infoSubtext, { color: themeColors.text }]}>
          {t('common:pickers.color.customizationInfo', 'Perfect for themes, accents, and customization')}
        </Text>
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
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  selectedColorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 8,
  },
  selectedColorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedColorInfo: {
    flex: 1,
  },
  selectedColorName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  selectedColorHex: {
    fontSize: 14,
    opacity: 0.7,
    fontFamily: 'monospace',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedSwatch: {
    borderColor: '#374151',
    borderWidth: 3,
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  colorInfo: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default ColorPicker;