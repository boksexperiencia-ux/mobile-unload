import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Switch,
} from 'react-native';
import { useCalendarReminders } from '../hooks/useCalendarReminders';
import { useI18n } from '@/i18n/hooks';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingHorizontal: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#7c3aed',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  activeTabText: {
    color: '#7c3aed',
  },
  content: {
    flex: 1,
  },
  notificationItem: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    gap: 12,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  unreadBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#7c3aed',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emptyStateIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  upcomingCard: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#7c3aed',
    backgroundColor: '#f9f9f9',
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 6,
  },
  upcomingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  upcomingTime: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  upcomingMeta: {
    fontSize: 12,
    color: '#999',
    flexDirection: 'row',
    gap: 8,
  },
  preferencesSection: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  preferencesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  preferenceItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  preferenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  preferenceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  preferenceIcon: {
    fontSize: 20,
  },
  preferenceContent: {
    gap: 8,
  },
  quietHoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },

  primaryButton: {
    backgroundColor: '#7c3aed',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export function RemindersScreen() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<
    'notifications' | 'upcoming' | 'settings'
  >('notifications');

  const {
    notifications,
    unreadCount,
    upcomingReminders,
    preferences,
    markAsRead,
    markAllAsRead,
    updatePreference,
  } = useCalendarReminders({
    memberId: 'user_1',
    autoProcess: true,
    pollInterval: 30000,
  });

  const getEventTypeIcon = (eventType: string): string => {
    const icons: Record<string, string> = {
      medical: '⚕️',
      medication: '💊',
      activity: '⚽',
      school: '📚',
      birthday: '🎂',
      appointment: '📅',
      family: '👨‍👩‍👧‍👦',
      work: '💼',
      other: '📌',
    };
    return icons[eventType] || '📌';
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return t('calendar:reminders.screen.justNow', 'Just now');
    if (diffMins < 60) return t('calendar:reminders.screen.minutesAgo', { count: diffMins, defaultValue: `${diffMins} min ago` });
    if (diffHours < 24) return t('calendar:reminders.screen.hoursAgo', { count: diffHours, defaultValue: `${diffHours}h ago` });
    return date.toLocaleDateString();
  };

  const formatTimeUntil = (scheduledFor: string): string => {
    const scheduled = new Date(scheduledFor);
    const now = new Date();
    const diffMs = scheduled.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return t('calendar:reminders.screen.inSeconds', 'In seconds');
    if (diffMins < 60) return t('calendar:reminders.screen.inMinutes', { count: diffMins, defaultValue: `In ${diffMins} min` });
    if (diffHours < 24) return t('calendar:reminders.screen.inHours', { count: diffHours, defaultValue: `In ${diffHours}h` });
    return t('calendar:reminders.screen.inDays', { count: Math.floor(diffMs / 86400000), defaultValue: `In ${Math.floor(diffMs / 86400000)} days` });
  };

  const renderNotificationsTab = () => (
    <ScrollView style={styles.content}>
      {notifications.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🔔</Text>
          <Text style={styles.emptyStateText}>
            {t('calendar:reminders.screen.empty.notifications', "You don't have any notifications yet")}
          </Text>
        </View>
      ) : (
        <>
          {unreadCount > 0 && (
            <View style={{ paddingHorizontal: 15, paddingTop: 10 }}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={markAllAsRead}
              >
                <Text style={styles.buttonText}>{t('calendar:reminders.screen.markAllRead', 'Mark all as read')}</Text>
              </TouchableOpacity>
            </View>
          )}
          <FlatList
            scrollEnabled={false}
            data={notifications}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.notificationItem}
                onPress={() => markAsRead(item.id)}
              >
                <View style={styles.notificationIcon}>
                  <Text style={styles.emptyStateIcon}>
                    {getEventTypeIcon(item.eventType || '')}
                  </Text>
                </View>
                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                  <Text style={styles.notificationMessage}>{item.message}</Text>
                  <Text style={styles.notificationTime}>
                    {formatTime(item.createdAt)}
                  </Text>
                </View>
                {!item.read && <View style={styles.unreadBadge} />}
              </TouchableOpacity>
            )}
          />
        </>
      )}
    </ScrollView>
  );

  const renderUpcomingTab = () => (
    <ScrollView style={styles.content}>
      {upcomingReminders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>✅</Text>
          <Text style={styles.emptyStateText}>
            {t('calendar:reminders.screen.empty.upcoming', 'No upcoming reminders')}
          </Text>
        </View>
      ) : (
        <View style={{ paddingVertical: 10 }}>
          {upcomingReminders.slice(0, 10).map(reminder => (
            <View key={reminder.id} style={styles.upcomingCard}>
              <Text style={styles.upcomingTitle}>{reminder.eventTitle}</Text>
              <Text style={styles.upcomingTime}>
                {getEventTypeIcon(reminder.type || 'other')} {t('calendar:reminders.screen.reminderIn', { 
                  time: reminder.minutesBefore === 1440 ? '1 día' : `${reminder.minutesBefore} minutos`,
                  defaultValue: `Reminder in ${reminder.minutesBefore === 1440 ? '1 day' : `${reminder.minutesBefore} minutes`}`
                })}
              </Text>
              <Text style={styles.upcomingMeta}>
                ⏰ {formatTimeUntil(reminder.scheduledFor)}
              </Text>
            </View>
          ))}
          {upcomingReminders.length > 10 && (
            <View style={{ paddingHorizontal: 15, marginTop: 10 }}>
              <Text
                style={{ fontSize: 12, color: '#999', textAlign: 'center' }}
              >
                {t('calendar:reminders.screen.moreReminders', { count: upcomingReminders.length - 10, defaultValue: `+${upcomingReminders.length - 10} more reminders` })}
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );

  const renderSettingsTab = () => {
    // Convert preferences object to array for display
    const preferencesArray = Object.entries((preferences as any).categories || {}).map(([eventType, enabled]) => ({
      eventType,
      enableReminders: enabled,
    }));

    return (
    <ScrollView style={styles.content}>
      <View style={styles.preferencesSection}>
        <Text style={styles.preferencesTitle}>
          {t('calendar:reminders.screen.preferencesTitle', 'Reminder Preferences')}
        </Text>
        {preferencesArray.map((pref: any) => (
          <View key={pref.eventType} style={styles.preferenceItem}>
            <View style={styles.preferenceHeader}>
              <View style={styles.preferenceLabel}>
                <Text style={styles.preferenceIcon}>
                  {getEventTypeIcon(pref.eventType)}
                </Text>
                <Text style={{ flex: 1 }}>
                  {pref.eventType.charAt(0).toUpperCase() +
                    pref.eventType.slice(1)}
                </Text>
              </View>
              <Switch
                value={pref.enableReminders}
                onValueChange={enabled => {
                  updatePreference(pref.eventType, {
                    enableReminders: enabled,
                  });
                }}
                trackColor={{ false: '#ddd', true: '#7c3aed' }}
                thumbColor={pref.enableReminders ? '#fff' : '#f0f0f0'}
              />
            </View>

            {pref.enableReminders && (
              <View style={styles.preferenceContent}>
                <View
                  style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}
                >
                  {[5, 15, 30, 60, 1440].map(timing => (
                    <TouchableOpacity
                      key={timing}
                      onPress={() => {
                        const newTimings = pref.defaultTimings.includes(timing)
                          ? pref.defaultTimings.filter((t: any) => t !== timing)
                          : [...pref.defaultTimings, timing];
                        updatePreference(pref.eventType, {
                          defaultTimings: newTimings as any,
                        });
                      }}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 6,
                        backgroundColor: pref.defaultTimings.includes(timing)
                          ? '#ede9fe'
                          : '#f0f0f0',
                        borderWidth: 1,
                        borderColor: pref.defaultTimings.includes(timing)
                          ? '#7c3aed'
                          : '#ddd',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '600',
                          color: pref.defaultTimings.includes(timing)
                            ? '#7c3aed'
                            : '#666',
                        }}
                      >
                        {timing === 1440 ? '1 día' : `${timing} min`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {pref.quietHours && (
                  <View style={styles.quietHoursRow}>
                    <Switch
                      value={pref.quietHours.enabled}
                      onValueChange={enabled => {
                        updatePreference(pref.eventType, {
                          quietHours: { ...pref.quietHours, enabled },
                        });
                      }}
                      trackColor={{ false: '#ddd', true: '#7c3aed' }}
                      thumbColor={pref.quietHours.enabled ? '#fff' : '#f0f0f0'}
                    />
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '500',
                        color: '#333',
                        flex: 1,
                      }}
                    >
                      {t('calendar:reminders.screen.quietHours', 'Quiet Hours')}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('calendar:reminders.screen.title', 'Reminders')}</Text>
        <Text style={styles.headerSubtitle}>
          {unreadCount > 0
            ? t('calendar:reminders.screen.subtitle', { count: unreadCount, defaultValue: `${unreadCount} new notifications` })
            : t('calendar:reminders.screen.subtitleAllClear', 'All caught up')}
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {(['notifications', 'upcoming', 'settings'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab === 'notifications'
                ? (unreadCount > 0 
                    ? t('calendar:reminders.screen.tabs.notificationsWithCount', { count: unreadCount, defaultValue: `Notifications (${unreadCount})` })
                    : t('calendar:reminders.screen.tabs.notifications', 'Notifications'))
                : t(`calendar:reminders.screen.tabs.${tab}`, tab === 'upcoming' ? 'Upcoming' : 'Settings')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'notifications' && renderNotificationsTab()}
      {activeTab === 'upcoming' && renderUpcomingTab()}
      {activeTab === 'settings' && renderSettingsTab()}
    </SafeAreaView>
  );
}

export default RemindersScreen;
