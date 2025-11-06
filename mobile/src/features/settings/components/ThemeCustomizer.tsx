import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface ThemeCustomizerProps {
  onThemeChange?: (theme: any) => void;
}

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ onThemeChange }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedAccent, setSelectedAccent] = useState('#8B5CF6');
  const [fontSize, setFontSize] = useState('medium');

  const accentColors = [
    { name: t('settings:themeCustomizer.accentColor.colors.purple', 'Purple'), color: '#8B5CF6' },
    { name: t('settings:themeCustomizer.accentColor.colors.blue', 'Blue'), color: '#3B82F6' },
    { name: t('settings:themeCustomizer.accentColor.colors.green', 'Green'), color: '#10B981' },
    { name: t('settings:themeCustomizer.accentColor.colors.orange', 'Orange'), color: '#F59E0B' },
    { name: t('settings:themeCustomizer.accentColor.colors.pink', 'Pink'), color: '#EC4899' },
    { name: t('settings:themeCustomizer.accentColor.colors.red', 'Red'), color: '#EF4444' },
  ];

  const fontSizes = [
    { name: t('settings:themeCustomizer.fontSize.sizes.small', 'Small'), value: 'small' },
    { name: t('settings:themeCustomizer.fontSize.sizes.medium', 'Medium'), value: 'medium' },
    { name: t('settings:themeCustomizer.fontSize.sizes.large', 'Large'), value: 'large' },
    { name: t('settings:themeCustomizer.fontSize.sizes.extraLarge', 'Extra Large'), value: 'xl' },
  ];

  const handleAccentChange = (color: string) => {
    setSelectedAccent(color);
    onThemeChange?.({ accent: color });
  };

  const handleDarkModeToggle = (value: boolean) => {
    setIsDarkMode(value);
    onThemeChange?.({ darkMode: value });
  };

  const handleFontSizeChange = (size: string) => {
    setFontSize(size);
    onThemeChange?.({ fontSize: size });
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t('settings:themeCustomizer.title', 'Theme Customizer')}
      </Text>

      {/* Dark Mode Toggle */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('settings:themeCustomizer.appearance.title', 'Appearance')}
        </Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {t('settings:themeCustomizer.appearance.darkMode', 'Dark Mode')}
            </Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:themeCustomizer.appearance.darkModeDescription', 'Switch between light and dark themes')}
            </Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={handleDarkModeToggle}
            trackColor={{ false: '#767577', true: selectedAccent }}
            thumbColor={isDarkMode ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Accent Color */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('settings:themeCustomizer.accentColor.title', 'Accent Color')}
        </Text>
        <Text style={[styles.sectionDescription, { color: colors.text }]}>
          {t('settings:themeCustomizer.accentColor.description', 'Choose your preferred accent color for buttons and highlights')}
        </Text>

        <View style={styles.colorGrid}>
          {accentColors.map((accent) => (
            <TouchableOpacity
              key={accent.color}
              style={[
                styles.colorOption,
                { backgroundColor: accent.color },
                selectedAccent === accent.color && styles.selectedColor
              ]}
              onPress={() => handleAccentChange(accent.color)}
            >
              {selectedAccent === accent.color && (
                <Text style={styles.checkmark}>{/* eslint-disable-line i18next/no-literal-string */}✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.selectedColorName, { color: colors.text }]}>
          {t('settings:themeCustomizer.accentColor.selected', 'Selected: {{color}}', {
            color: accentColors.find(c => c.color === selectedAccent)?.name
          })}
        </Text>
      </View>

      {/* Font Size */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('settings:themeCustomizer.fontSize.title', 'Font Size')}
        </Text>
        <Text style={[styles.sectionDescription, { color: colors.text }]}>
          {t('settings:themeCustomizer.fontSize.description', 'Adjust text size for better readability')}
        </Text>

        <View style={styles.fontSizeOptions}>
          {fontSizes.map((size) => (
            <TouchableOpacity
              key={size.value}
              style={[
                styles.fontSizeOption,
                {
                  backgroundColor: fontSize === size.value ? selectedAccent : colors.background,
                  borderColor: colors.border
                }
              ]}
              onPress={() => handleFontSizeChange(size.value)}
            >
              <Text style={[
                styles.fontSizeText,
                {
                  color: fontSize === size.value ? 'white' : colors.text,
                  fontSize: size.value === 'small' ? 12 :
                           size.value === 'medium' ? 14 :
                           size.value === 'large' ? 16 : 18
                }
              ]}>
                {size.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Preview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('settings:themeCustomizer.preview.title', 'Preview')}
        </Text>

        <View style={[
          styles.previewContainer,
          {
            backgroundColor: isDarkMode ? '#1F2937' : '#F9FAFB',
            borderColor: colors.border
          }
        ]}>
          <Text style={[
            styles.previewTitle,
            {
              color: isDarkMode ? '#F9FAFB' : '#1F2937',
              fontSize: fontSize === 'small' ? 16 :
                       fontSize === 'medium' ? 18 :
                       fontSize === 'large' ? 20 : 22
            }
          ]}>
            {t('settings:themeCustomizer.preview.sampleTitle', 'Sample Title')}
          </Text>

          <Text style={[
            styles.previewText,
            {
              color: isDarkMode ? '#D1D5DB' : '#6B7280',
              fontSize: fontSize === 'small' ? 12 :
                       fontSize === 'medium' ? 14 :
                       fontSize === 'large' ? 16 : 18
            }
          ]}>
            {t('settings:themeCustomizer.preview.sampleText', 'This is how your text will look with the current settings.')}
          </Text>

          <TouchableOpacity
            style={[styles.previewButton, { backgroundColor: selectedAccent }]}
          >
            <Text style={styles.previewButtonText}>
              {t('settings:themeCustomizer.preview.sampleButton', 'Sample Button')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Reset */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.resetButton, { borderColor: colors.border }]}
          onPress={() => {
            setIsDarkMode(false);
            setSelectedAccent('#8B5CF6');
            setFontSize('medium');
            onThemeChange?.({ darkMode: false, accent: '#8B5CF6', fontSize: 'medium' });
          }}
        >
          <Text style={[styles.resetButtonText, { color: colors.text }]}>
            {t('settings:themeCustomizer.reset', 'Reset to Default')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
    maxHeight: 500,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 12,
    lineHeight: 18,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    opacity: 0.7,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: '#374151',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  selectedColorName: {
    fontSize: 14,
    fontWeight: '500',
  },
  fontSizeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fontSizeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  fontSizeText: {
    fontWeight: '500',
  },
  previewContainer: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  previewTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  previewText: {
    marginBottom: 16,
    lineHeight: 20,
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  previewButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  resetButton: {
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ThemeCustomizer;
