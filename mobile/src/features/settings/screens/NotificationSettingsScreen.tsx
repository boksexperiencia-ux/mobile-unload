import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';

export const NotificationSettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [taskReminders, setTaskReminders] = useState(true);
  const [eventReminders, setEventReminders] = useState(true);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Notification Settings</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          Manage how you receive notifications
        </Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Push Notifications</Text>
          <Switch
            value={pushNotifications}
            onValueChange={setPushNotifications}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={pushNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Email Notifications</Text>
          <Switch
            value={emailNotifications}
            onValueChange={setEmailNotifications}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={emailNotifications ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Task Reminders</Text>
          <Switch
            value={taskReminders}
            onValueChange={setTaskReminders}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={taskReminders ? '#f4f3f4' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Event Reminders</Text>
          <Switch
            value={eventReminders}
            onValueChange={setEventReminders}
            trackColor={{ false: '#767577', true: '#8B5CF6' }}
            thumbColor={eventReminders ? '#f4f3f4' : '#f4f3f4'}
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
});

export default NotificationSettingsScreen;