import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../../store/hooks';
import { GoogleCalendarService, MobileCalendarService } from '../services';
import { CalendarIntegrationService, CalendarSource, BackupInfo } from '../services/calendarIntegrationService';
import { CalendarSharingService } from '../services/calendarSharingService';

export const CalendarIntegrationsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { currentFamily } = useAppSelector(state => state.family);
  const { user } = useAppSelector(state => state.auth);
  const { events } = useAppSelector(state => state.calendar);
  
  const [availableSources, setAvailableSources] = useState<CalendarSource[]>([]);
  const [mobileCalendars, setMobileCalendars] = useState<any[]>([]);
  const [selectedMobileCalendar, setSelectedMobileCalendar] = useState<string | null>(null);
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'sources' | 'export' | 'backup' | 'sharing'>('sources');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      loadAvailableSources(),
      loadMobileCalendars(),
      loadBackups(),
    ]);
  };

  const loadAvailableSources = async () => {
    try {
      const sources = await CalendarIntegrationService.getAvailableSources();
      setAvailableSources(sources);
    } catch (error) {
      console.error('Failed to load available sources:', error);
    }
  };

  const loadMobileCalendars = async () => {
    try {
      const calendars = await MobileCalendarService.getCalendars();
      setMobileCalendars(calendars);
      
      // Set default calendar as selected
      const defaultCalendar = calendars.find(cal => cal.isPrimary) || calendars[0];
      if (defaultCalendar) {
        setSelectedMobileCalendar(defaultCalendar.id);
      }
    } catch (error) {
      console.error('Failed to load mobile calendars:', error);
    }
  };

  const loadBackups = async () => {
    if (!currentFamily) return;
    
    try {
      const familyBackups = await CalendarIntegrationService.getBackups(currentFamily.id);
      setBackups(familyBackups);
    } catch (error) {
      console.error('Failed to load backups:', error);
    }
  };

  const handleSourceToggle = async (sourceId: string, isConnected: boolean) => {
    setLoading(true);
    try {
      if (isConnected) {
        await CalendarIntegrationService.disconnectSource(sourceId);
        Alert.alert('Disconnected', `${sourceId} has been disconnected.`);
      } else {
        const result = await CalendarIntegrationService.connectSource(sourceId);
        if (result.success) {
          Alert.alert('Connected', `${sourceId} has been connected successfully!`);
        } else {
          Alert.alert('Connection Failed', result.error || `Failed to connect to ${sourceId}`);
        }
      }
      await loadAvailableSources();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleImportFromSource = async (sourceId: string) => {
    if (!currentFamily || !user) {
      Alert.alert('Error', 'Please ensure you are logged in and have a family selected');
      return;
    }

    Alert.alert(
      'Import Events',
      `Import events from ${sourceId}? This may take a few moments.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.importFromSource(
                sourceId,
                currentFamily.id,
                user.id,
                { skipDuplicates: true }
              );
              
              Alert.alert(
                'Import Complete',
                `Successfully imported ${result.eventsImported} events.${
                  result.duplicatesSkipped > 0 ? ` Skipped ${result.duplicatesSkipped} duplicates.` : ''
                }${
                  result.eventsFailed > 0 ? ` ${result.eventsFailed} events failed to import.` : ''
                }`
              );
            } catch (error) {
              Alert.alert('Import Failed', error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleExportToSource = async (sourceId: string) => {
    Alert.alert(
      'Export Events',
      `Export all family events to ${sourceId}? This will create copies of your events.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.exportToSource(sourceId, events);
              
              Alert.alert(
                'Export Complete',
                `Successfully exported ${result.eventsExported} events.${
                  result.eventsFailed > 0 ? ` ${result.eventsFailed} events failed to export.` : ''
                }`
              );
            } catch (error) {
              Alert.alert('Export Failed', error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleMobileExport = async () => {
    if (!selectedMobileCalendar) {
      Alert.alert('Error', 'Please select a mobile calendar first');
      return;
    }

    Alert.alert(
      'Export Events',
      'This will export all your family events to your mobile calendar. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await MobileCalendarService.exportEvents(events, selectedMobileCalendar);
              
              Alert.alert(
                'Export Complete',
                `Successfully exported ${result.success} events to your mobile calendar.${
                  result.failed > 0 ? ` ${result.failed} events failed to export.` : ''
                }`
              );
            } catch (error) {
              Alert.alert('Export Failed', error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCreateBackup = async () => {
    if (!currentFamily) {
      Alert.alert('Error', 'No family selected');
      return;
    }

    setLoading(true);
    try {
      const result = await CalendarIntegrationService.createBackup(currentFamily.id);
      
      if (result.success) {
        Alert.alert('Backup Created', 'Your calendar has been backed up successfully.');
        await loadBackups();
      } else {
        Alert.alert('Backup Failed', result.error || 'Unknown error occurred');
      }
    } catch (error) {
      Alert.alert('Backup Failed', error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    Alert.alert(
      'Restore Backup',
      'This will restore events from the backup. Existing events will not be affected unless they conflict.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.restoreFromBackup(backupId);
              
              if (result.success) {
                Alert.alert(
                  'Restore Complete',
                  `Successfully restored ${result.eventsRestored || 0} events from backup.`
                );
              } else {
                Alert.alert('Restore Failed', result.error || 'Unknown error occurred');
              }
            } catch (error) {
              Alert.alert('Restore Failed', error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleShareCalendar = async () => {
    if (!currentFamily) {
      Alert.alert('Error', 'No family selected');
      return;
    }

    Alert.prompt(
      'Share Calendar',
      'Enter email address to share calendar with:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Share',
          onPress: async (email?: string) => {
            if (!email) return;
            
            setLoading(true);
            try {
              const result = await CalendarSharingService.createCalendarSubscription(
                currentFamily.id,
                email,
                [{ type: 'view', granted: true }]
              );
              
              if (result.success) {
                Alert.alert(
                  'Calendar Shared',
                  `Calendar subscription link has been created for ${email}.`
                );
              } else {
                Alert.alert('Sharing Failed', result.error || 'Unknown error occurred');
              }
            } catch (error) {
              Alert.alert('Sharing Failed', error instanceof Error ? error.message : 'Unknown error occurred');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const renderTabButton = (tab: typeof activeTab, title: string) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        {
          backgroundColor: activeTab === tab ? colors.primary : colors.muted,
        },
      ]}
      onPress={() => setActiveTab(tab)}
    >
      <Text
        style={[
          styles.tabButtonText,
          {
            color: activeTab === tab ? colors.primaryForeground : colors.foreground,
          },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  const renderSourcesTab = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Calendar Sources
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        Connect and sync with external calendar services
      </Text>
      
      {availableSources.map(source => (
        <View key={source.id} style={[styles.integrationCard, { backgroundColor: colors.card }]}>
          <View style={styles.integrationHeader}>
            <View style={styles.integrationInfo}>
              <Text style={[styles.integrationTitle, { color: colors.foreground }]}>
                {source.name}
              </Text>
              <Text style={[styles.integrationStatus, { 
                color: source.isConnected ? colors.primary : colors.mutedForeground 
              }]}>
                {source.isConnected ? 'Connected' : 'Not connected'}
                {source.lastSync && ` • Last sync: ${source.lastSync.toLocaleDateString()}`}
              </Text>
            </View>
            <Switch
              value={source.isConnected}
              onValueChange={(value) => handleSourceToggle(source.id, source.isConnected)}
              disabled={loading}
              trackColor={{ false: colors.muted, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
          
          {source.isConnected && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary, flex: 1, marginRight: 8 }]}
                onPress={() => handleImportFromSource(source.id)}
                disabled={loading}
              >
                <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
                  Import
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.secondary, flex: 1, marginLeft: 8 }]}
                onPress={() => handleExportToSource(source.id)}
                disabled={loading}
              >
                <Text style={[styles.actionButtonText, { color: colors.secondaryForeground }]}>
                  Export
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const renderExportTab = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Mobile Calendar Export
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        Export your family events to your device's calendar app
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.integrationTitle, { color: colors.foreground }]}>
          Select Calendar
        </Text>
        
        {mobileCalendars.map(calendar => (
          <TouchableOpacity
            key={calendar.id}
            style={[
              styles.calendarOption,
              {
                backgroundColor: selectedMobileCalendar === calendar.id 
                  ? colors.primary 
                  : colors.muted,
              },
            ]}
            onPress={() => setSelectedMobileCalendar(calendar.id)}
          >
            <View
              style={[styles.calendarColor, { backgroundColor: calendar.color }]}
            />
            <View style={styles.calendarInfo}>
              <Text
                style={[
                  styles.calendarTitle,
                  {
                    color: selectedMobileCalendar === calendar.id
                      ? colors.primaryForeground
                      : colors.foreground,
                  },
                ]}
              >
                {calendar.title}
              </Text>
              <Text
                style={[
                  styles.calendarSource,
                  {
                    color: selectedMobileCalendar === calendar.id
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {calendar.source.name}
              </Text>
            </View>
            {calendar.isPrimary && (
              <View style={[styles.primaryBadge, { backgroundColor: colors.accent }]}>
                <Text style={[styles.primaryBadgeText, { color: colors.accentForeground }]}>
                  Primary
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleMobileExport}
          disabled={loading || !selectedMobileCalendar}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            Export to Mobile Calendar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBackupTab = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Backup & Restore
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        Create and manage backups of your family calendar data
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleCreateBackup}
          disabled={loading}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            Create New Backup
          </Text>
        </TouchableOpacity>
      </View>

      {backups.length > 0 && (
        <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.integrationTitle, { color: colors.foreground }]}>
            Available Backups
          </Text>
          
          {backups.map(backup => (
            <View key={backup.id} style={styles.backupItem}>
              <View style={styles.backupInfo}>
                <Text style={[styles.backupName, { color: colors.foreground }]}>
                  {backup.name}
                </Text>
                <Text style={[styles.backupDetails, { color: colors.mutedForeground }]}>
                  {backup.createdAt.toLocaleDateString()} • {backup.eventCount} events
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.restoreButton, { backgroundColor: colors.secondary }]}
                onPress={() => handleRestoreBackup(backup.id)}
                disabled={loading}
              >
                <Text style={[styles.restoreButtonText, { color: colors.secondaryForeground }]}>
                  Restore
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderSharingTab = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Calendar Sharing
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        Share your family calendar with external members
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleShareCalendar}
          disabled={loading}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            Share Calendar
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.sharingNote, { color: colors.mutedForeground }]}>
          Create a subscription link that external family members can use to view your calendar in their preferred calendar app.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollView}>
          {renderTabButton('sources', 'Sources')}
          {renderTabButton('export', 'Export')}
          {renderTabButton('backup', 'Backup')}
          {renderTabButton('sharing', 'Sharing')}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
        
        <View style={styles.section}>
          {activeTab === 'sources' && renderSourcesTab()}
          {activeTab === 'export' && renderExportTab()}
          {activeTab === 'backup' && renderBackupTab()}
          {activeTab === 'sharing' && renderSharingTab()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  tabScrollView: {
    flexGrow: 0,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    zIndex: 1000,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  integrationCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  integrationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  integrationInfo: {
    flex: 1,
  },
  integrationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  integrationStatus: {
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  calendarOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  calendarColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  calendarInfo: {
    flex: 1,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  calendarSource: {
    fontSize: 12,
  },
  primaryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  backupItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backupInfo: {
    flex: 1,
  },
  backupName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  backupDetails: {
    fontSize: 12,
  },
  restoreButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  restoreButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sharingNote: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
export default CalendarIntegrationsScreen;
