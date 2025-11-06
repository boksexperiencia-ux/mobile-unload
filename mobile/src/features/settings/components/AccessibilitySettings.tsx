import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
// Note: @react-native-community/slider is not installed. Using Switch for now.
// import { Slider } from '@react-native-community/slider';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface AccessibilitySettingsProps {
  onSettingsChange?: (settings: any) => void;
}

export const AccessibilitySettings: React.FC<AccessibilitySettingsProps> = ({
  onSettingsChange
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  const [settings, setSettings] = useState({
    // Visual
    highContrast: false,
    largeText: false,
    boldText: false,
    fontSize: 16,
    reduceMotion: false,
    colorBlindSupport: false,
    
    // Audio
    voiceOver: false,
    audioDescriptions: false,
    soundEffects: true,
    hapticFeedback: true,
    
    // Motor
    assistiveTouch: false,
    buttonShapes: false,
    increaseTouchTargets: false,
    dwellControl: false,
    
    // Cognitive
    simplifiedInterface: false,
    reducedComplexity: false,
    focusIndicators: true,
    autoplayMedia: true,
  });

  const updateSetting = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const fontSizeLabels = {
    12: 'Very Small',
    14: 'Small',
    16: 'Normal',
    18: 'Large',
    20: 'Very Large',
    24: 'Extra Large'
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('settings:accessibilityComponent.title', 'Accessibility Settings')}</Text>

      {/* Visual Accessibility */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.title', 'Visual Accessibility')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.highContrast.label', 'High Contrast Mode')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.visual.highContrast.description', 'Increase contrast for better visibility')}
            </Text>
          </View>
          <Switch
            value={settings.highContrast}
            onValueChange={(value) => updateSetting('highContrast', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.highContrast ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.largeText.label', 'Large Text')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.visual.largeText.description', 'Use larger text throughout the app')}
            </Text>
          </View>
          <Switch
            value={settings.largeText}
            onValueChange={(value) => updateSetting('largeText', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.largeText ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.boldText.label', 'Bold Text')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.visual.boldText.description', 'Make text bolder for improved readability')}
            </Text>
          </View>
          <Switch
            value={settings.boldText}
            onValueChange={(value) => updateSetting('boldText', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.boldText ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        {/* Slider component disabled - @react-native-community/slider not installed
        <View style={styles.sliderContainer}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>
            Font Size: {fontSizeLabels[settings.fontSize as keyof typeof fontSizeLabels] || 'Custom'}
          </Text>
          <View style={styles.sliderLabels}>
            <Text style={[styles.sliderLabel, { color: colors.text }]}>Small</Text>
            <Text style={[styles.sliderLabel, { color: colors.text }]}>Large</Text>
          </View>
        </View>
        */}

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.reduceMotion.label', 'Reduce Motion')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.visual.reduceMotion.description', 'Minimize animations and transitions')}
            </Text>
          </View>
          <Switch
            value={settings.reduceMotion}
            onValueChange={(value) => updateSetting('reduceMotion', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.reduceMotion ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.visual.colorBlindSupport.label', 'Color Blind Support')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.visual.colorBlindSupport.description', 'Adjust colors for color vision differences')}
            </Text>
          </View>
          <Switch
            value={settings.colorBlindSupport}
            onValueChange={(value) => updateSetting('colorBlindSupport', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.colorBlindSupport ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Audio Accessibility */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:accessibilityComponent.audio.title', 'Audio Accessibility')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.audio.voiceOver.label', 'Voice Over')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.audio.voiceOver.description', 'Screen reader for navigation and content')}
            </Text>
          </View>
          <Switch
            value={settings.voiceOver}
            onValueChange={(value) => updateSetting('voiceOver', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.voiceOver ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.audio.audioDescriptions.label', 'Audio Descriptions')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.audio.audioDescriptions.description', 'Describe visual content in audio format')}
            </Text>
          </View>
          <Switch
            value={settings.audioDescriptions}
            onValueChange={(value) => updateSetting('audioDescriptions', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.audioDescriptions ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.audio.soundEffects.label', 'Sound Effects')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.audio.soundEffects.description', 'Audio feedback for interactions')}
            </Text>
          </View>
          <Switch
            value={settings.soundEffects}
            onValueChange={(value) => updateSetting('soundEffects', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.soundEffects ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.audio.hapticFeedback.label', 'Haptic Feedback')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.audio.hapticFeedback.description', 'Vibration feedback for touch interactions')}
            </Text>
          </View>
          <Switch
            value={settings.hapticFeedback}
            onValueChange={(value) => updateSetting('hapticFeedback', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.hapticFeedback ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Motor Accessibility */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:accessibilityComponent.motor.title', 'Motor Accessibility')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.motor.assistiveTouch.label', 'Assistive Touch')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.motor.assistiveTouch.description', 'On-screen touch assistance for navigation')}
            </Text>
          </View>
          <Switch
            value={settings.assistiveTouch}
            onValueChange={(value) => updateSetting('assistiveTouch', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.assistiveTouch ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.motor.buttonShapes.label', 'Button Shapes')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.motor.buttonShapes.description', 'Add shapes to buttons for easier identification')}
            </Text>
          </View>
          <Switch
            value={settings.buttonShapes}
            onValueChange={(value) => updateSetting('buttonShapes', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.buttonShapes ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.motor.increaseTouchTargets.label', 'Increase Touch Targets')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.motor.increaseTouchTargets.description', 'Make buttons and links larger and easier to tap')}
            </Text>
          </View>
          <Switch
            value={settings.increaseTouchTargets}
            onValueChange={(value) => updateSetting('increaseTouchTargets', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.increaseTouchTargets ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.motor.dwellControl.label', 'Dwell Control')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.motor.dwellControl.description', 'Select items by hovering over them')}
            </Text>
          </View>
          <Switch
            value={settings.dwellControl}
            onValueChange={(value) => updateSetting('dwellControl', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.dwellControl ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Cognitive Accessibility */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:accessibilityComponent.cognitive.title', 'Cognitive Accessibility')}</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.cognitive.simplifiedInterface.label', 'Simplified Interface')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.cognitive.simplifiedInterface.description', 'Use a cleaner, less cluttered interface')}
            </Text>
          </View>
          <Switch
            value={settings.simplifiedInterface}
            onValueChange={(value) => updateSetting('simplifiedInterface', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.simplifiedInterface ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.cognitive.reducedComplexity.label', 'Reduced Complexity')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.cognitive.reducedComplexity.description', 'Hide advanced features and options')}
            </Text>
          </View>
          <Switch
            value={settings.reducedComplexity}
            onValueChange={(value) => updateSetting('reducedComplexity', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.reducedComplexity ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.cognitive.focusIndicators.label', 'Focus Indicators')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.cognitive.focusIndicators.description', 'Highlight the currently focused element')}
            </Text>
          </View>
          <Switch
            value={settings.focusIndicators}
            onValueChange={(value) => updateSetting('focusIndicators', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.focusIndicators ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('settings:accessibilityComponent.cognitive.autoplayMedia.label', 'Autoplay Media')}</Text>
            <Text style={[styles.settingDescription, { color: colors.text }]}>
              {t('settings:accessibilityComponent.cognitive.autoplayMedia.description', 'Automatically play videos and animations')}
            </Text>
          </View>
          <Switch
            value={settings.autoplayMedia}
            onValueChange={(value) => updateSetting('autoplayMedia', value)}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={settings.autoplayMedia ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Preview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings:accessibilityComponent.preview.title', 'Preview')}</Text>
        
        <View style={[
          styles.previewContainer,
          { 
            backgroundColor: settings.highContrast ? '#000000' : colors.background,
            borderColor: colors.border
          }
        ]}>
          <Text style={[
            styles.previewText,
            { 
              color: settings.highContrast ? '#FFFFFF' : colors.text,
              fontSize: settings.largeText ? settings.fontSize + 4 : settings.fontSize,
              fontWeight: settings.boldText ? 'bold' : 'normal'
            }
          ]}>
            {t('settings:accessibilityComponent.preview.text', 'This is how text will appear with your current accessibility settings.')}
          </Text>

          <TouchableOpacity
            style={[
              styles.previewButton,
              {
                backgroundColor: '#8B5CF6',
                minHeight: settings.increaseTouchTargets ? 48 : 36,
                borderWidth: settings.buttonShapes ? 2 : 0,
                borderColor: settings.buttonShapes ? '#374151' : 'transparent'
              }
            ]}
          >
            <Text style={[
              styles.previewButtonText,
              { fontSize: settings.largeText ? 16 : 14 }
            ]}>
              {t('settings:accessibilityComponent.preview.button', 'Sample Button')}
            </Text>
          </TouchableOpacity>
        </View>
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
    maxHeight: 600,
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
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
    lineHeight: 16,
  },
  sliderContainer: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  slider: {
    width: '100%',
    height: 40,
    marginVertical: 8,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  previewContainer: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  previewText: {
    marginBottom: 16,
    lineHeight: 22,
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewButtonText: {
    color: 'white',
    fontWeight: '500',
  },
});

export default AccessibilitySettings;