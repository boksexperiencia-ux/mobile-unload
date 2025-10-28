import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Slider } from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';

export const AccessibilitySettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [voiceOver, setVoiceOver] = useState(false);
  const [fontSize, setFontSize] = useState(16);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Accessibility Settings</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          Customize the app for better accessibility
        </Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>High Contrast Mode</Text>
          <Switch
            value={highContrast}
            onValueChange={setHighContrast}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={highContrast ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Large Text</Text>
          <Switch
            value={largeText}
            onValueChange={setLargeText}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={largeText ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Voice Over</Text>
          <Switch
            value={voiceOver}
            onValueChange={setVoiceOver}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={voiceOver ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.sliderContainer}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Font Size: {fontSize}px</Text>
          <Slider
            style={styles.slider}
            minimumValue={12}
            maximumValue={24}
            value={fontSize}
            onValueChange={setFontSize}
            step={1}
            minimumTrackTintColor="#8B5CF6"
            maximumTrackTintColor="#d3d3d3"
            thumbTintColor="#8B5CF6"
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  content: {
    padding: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  settingLabel: {
    fontSize: 16,
    flex: 1,
  },
  sliderContainer: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  slider: {
    width: '100%',
    height: 40,
    marginTop: 10,
  },
});

export default AccessibilitySettingsScreen;