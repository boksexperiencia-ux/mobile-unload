import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';

export const ParentalControlSettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [parentalControlsEnabled, setParentalControlsEnabled] = useState(false);
  const [contentFiltering, setContentFiltering] = useState(false);
  const [timeRestrictions, setTimeRestrictions] = useState(false);
  const [approvalRequired, setApprovalRequired] = useState(false);

  const handleSetTimeRestrictions = () => {
    Alert.alert('Time Restrictions', 'Time restriction settings coming soon');
  };

  const handleContentFilters = () => {
    Alert.alert('Content Filters', 'Content filter settings coming soon');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Parental Control Settings</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          Manage safety and restrictions for family members
        </Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Enable Parental Controls</Text>
          <Switch
            value={parentalControlsEnabled}
            onValueChange={setParentalControlsEnabled}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={parentalControlsEnabled ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        {parentalControlsEnabled && (
          <>
            <View style={styles.settingItem}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Content Filtering</Text>
              <Switch
                value={contentFiltering}
                onValueChange={setContentFiltering}
                trackColor={{ false: '#767577', true: '#8B5CF6' }}
                thumbColor={contentFiltering ? '#f4f3f4' : '#f4f3f4'}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Time Restrictions</Text>
              <Switch
                value={timeRestrictions}
                onValueChange={setTimeRestrictions}
                trackColor={{ false: '#767577', true: '#8B5CF6' }}
                thumbColor={timeRestrictions ? '#f4f3f4' : '#f4f3f4'}
              />
            </View>

            <View style={styles.settingItem}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Approval Required for New Content</Text>
              <Switch
                value={approvalRequired}
                onValueChange={setApprovalRequired}
                trackColor={{ false: '#767577', true: '#8B5CF6' }}
                thumbColor={approvalRequired ? '#f4f3f4' : '#f4f3f4'}
              />
            </View>

            <TouchableOpacity style={styles.actionButton} onPress={handleSetTimeRestrictions}>
              <Text style={[styles.actionButtonText, { color: colors.text }]}>Set Time Restrictions</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleContentFilters}>
              <Text style={[styles.actionButtonText, { color: colors.text }]}>Configure Content Filters</Text>
            </TouchableOpacity>
          </>
        )}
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
  actionButton: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#8B5CF6',
  },
});

export default ParentalControlSettingsScreen;