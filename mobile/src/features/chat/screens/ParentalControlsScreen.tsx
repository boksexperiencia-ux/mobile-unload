import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ParentalControlSettings {
  enabled: boolean;
  contentFiltering: boolean;
  timeRestrictions: {
    enabled: boolean;
    allowedHours: {
      start: string;
      end: string;
    };
    allowedDays: string[];
  };
  approvalRequired: {
    newChannels: boolean;
    fileSharing: boolean;
    externalLinks: boolean;
  };
  blockedWords: string[];
  maxMessageLength: number;
  allowDirectMessages: boolean;
  allowGroupChats: boolean;
}

interface ParentalControlsScreenProps {
  navigation: any;
}

export const ParentalControlsScreen: React.FC<ParentalControlsScreenProps> = ({ navigation }) => {
  const [settings, setSettings] = useState<ParentalControlSettings>({
    enabled: false,
    contentFiltering: true,
    timeRestrictions: {
      enabled: false,
      allowedHours: {
        start: '08:00',
        end: '20:00',
      },
      allowedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    },
    approvalRequired: {
      newChannels: false,
      fileSharing: true,
      externalLinks: true,
    },
    blockedWords: [],
    maxMessageLength: 500,
    allowDirectMessages: true,
    allowGroupChats: true,
  });

  const [newBlockedWord, setNewBlockedWord] = useState('');

  useEffect(() => {
    navigation.setOptions({
      title: 'Parental Controls',
    });
  }, [navigation]);

  const updateSetting = (path: string, value: any) => {
    setSettings(prev => {
      const keys = path.split('.');
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

  const addBlockedWord = () => {
    if (newBlockedWord.trim()) {
      const word = newBlockedWord.trim().toLowerCase();
      if (!settings.blockedWords.includes(word)) {
        updateSetting('blockedWords', [...settings.blockedWords, word]);
        setNewBlockedWord('');
      }
    }
  };

  const removeBlockedWord = (word: string) => {
    updateSetting('blockedWords', settings.blockedWords.filter(w => w !== word));
  };

  const toggleDay = (day: string) => {
    const currentDays = settings.timeRestrictions.allowedDays;
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];
    updateSetting('timeRestrictions.allowedDays', newDays);
  };

  const showTimePickerAlert = (type: 'start' | 'end') => {
    Alert.prompt(
      `Set ${type === 'start' ? 'Start' : 'End'} Time`,
      'Enter time in HH:MM format (24-hour)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Set',
          onPress: (time?: string) => {
            if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              updateSetting(`timeRestrictions.allowedHours.${type}`, time);
            } else {
              Alert.alert('Invalid Time', 'Please enter time in HH:MM format');
            }
          },
        },
      ],
      'plain-text',
      settings.timeRestrictions.allowedHours[type]
    );
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all parental control settings to defaults. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              enabled: false,
              contentFiltering: true,
              timeRestrictions: {
                enabled: false,
                allowedHours: {
                  start: '08:00',
                  end: '20:00',
                },
                allowedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
              },
              approvalRequired: {
                newChannels: false,
                fileSharing: true,
                externalLinks: true,
              },
              blockedWords: [],
              maxMessageLength: 500,
              allowDirectMessages: true,
              allowGroupChats: true,
            });
          },
        },
      ]
    );
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Main Toggle */}
        <View style={styles.section}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable Parental Controls</Text>
            <Switch
              value={settings.enabled}
              onValueChange={(value) => updateSetting('enabled', value)}
            />
          </View>
          {settings.enabled && (
            <Text style={styles.sectionDescription}>
              Parental controls help keep your family safe by filtering content and managing chat permissions.
            </Text>
          )}
        </View>

        {settings.enabled && (
          <>
            {/* Content Filtering */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Content Filtering</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Enable Content Filtering</Text>
                <Switch
                  value={settings.contentFiltering}
                  onValueChange={(value) => updateSetting('contentFiltering', value)}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Max Message Length</Text>
                <TextInput
                  style={styles.numberInput}
                  value={settings.maxMessageLength.toString()}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 0;
                    updateSetting('maxMessageLength', Math.max(0, Math.min(1000, num)));
                  }}
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>

              {/* Blocked Words */}
              <View style={styles.blockedWordsSection}>
                <Text style={styles.subsectionTitle}>Blocked Words</Text>
                <View style={styles.addWordContainer}>
                  <TextInput
                    style={styles.wordInput}
                    placeholder="Add blocked word"
                    value={newBlockedWord}
                    onChangeText={setNewBlockedWord}
                    onSubmitEditing={addBlockedWord}
                  />
                  <TouchableOpacity style={styles.addButton} onPress={addBlockedWord}>
                    <Text style={styles.addButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.wordsContainer}>
                  {settings.blockedWords.map((word, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.wordChip}
                      onPress={() => removeBlockedWord(word)}
                    >
                      <Text style={styles.wordText}>{word}</Text>
                      <Text style={styles.removeX}>×</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Time Restrictions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Time Restrictions</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Enable Time Restrictions</Text>
                <Switch
                  value={settings.timeRestrictions.enabled}
                  onValueChange={(value) => updateSetting('timeRestrictions.enabled', value)}
                />
              </View>

              {settings.timeRestrictions.enabled && (
                <>
                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => showTimePickerAlert('start')}
                  >
                    <Text style={styles.settingLabel}>Start Time</Text>
                    <Text style={styles.timeValue}>{settings.timeRestrictions.allowedHours.start}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.timeButton}
                    onPress={() => showTimePickerAlert('end')}
                  >
                    <Text style={styles.settingLabel}>End Time</Text>
                    <Text style={styles.timeValue}>{settings.timeRestrictions.allowedHours.end}</Text>
                  </TouchableOpacity>

                  <View style={styles.daysSection}>
                    <Text style={styles.subsectionTitle}>Allowed Days</Text>
                    <View style={styles.daysContainer}>
                      {daysOfWeek.map(day => (
                        <TouchableOpacity
                          key={day}
                          style={[
                            styles.dayButton,
                            settings.timeRestrictions.allowedDays.includes(day) && styles.dayButtonActive
                          ]}
                          onPress={() => toggleDay(day)}
                        >
                          <Text style={[
                            styles.dayButtonText,
                            settings.timeRestrictions.allowedDays.includes(day) && styles.dayButtonTextActive
                          ]}>
                            {day.substring(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </>
              )}
            </View>

            {/* Approval Requirements */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Approval Required</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>New Channels</Text>
                <Switch
                  value={settings.approvalRequired.newChannels}
                  onValueChange={(value) => updateSetting('approvalRequired.newChannels', value)}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>File Sharing</Text>
                <Switch
                  value={settings.approvalRequired.fileSharing}
                  onValueChange={(value) => updateSetting('approvalRequired.fileSharing', value)}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>External Links</Text>
                <Switch
                  value={settings.approvalRequired.externalLinks}
                  onValueChange={(value) => updateSetting('approvalRequired.externalLinks', value)}
                />
              </View>
            </View>

            {/* Chat Permissions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Chat Permissions</Text>
              
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Allow Direct Messages</Text>
                <Switch
                  value={settings.allowDirectMessages}
                  onValueChange={(value) => updateSetting('allowDirectMessages', value)}
                />
              </View>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Allow Group Chats</Text>
                <Switch
                  value={settings.allowGroupChats}
                  onValueChange={(value) => updateSetting('allowGroupChats', value)}
                />
              </View>
            </View>

            {/* Actions */}
            <View style={styles.section}>
              <TouchableOpacity
                style={[styles.actionButton, styles.destructiveButton]}
                onPress={resetToDefaults}
              >
                <Text style={[styles.actionButtonText, styles.destructiveText]}>
                  Reset to Defaults
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    marginVertical: 8,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginTop: 8,
    lineHeight: 20,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  numberInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    minWidth: 80,
    textAlign: 'center',
  },
  timeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  timeValue: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  blockedWordsSection: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  addWordContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  wordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  wordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wordChip: {
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordText: {
    fontSize: 14,
    color: '#333',
    marginRight: 4,
  },
  removeX: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  daysSection: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    margin: 2,
    minWidth: 45,
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dayButtonText: {
    fontSize: 14,
    color: '#333',
  },
  dayButtonTextActive: {
    color: 'white',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#333',
  },
  destructiveButton: {
    borderBottomWidth: 0,
  },
  destructiveText: {
    color: '#FF3B30',
  },
});
export default ParentalControlsScreen;
