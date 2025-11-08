import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../../store/hooks';
import { GoogleCalendarService, MobileCalendarService } from '../services';
import { CalendarIntegrationService, CalendarSource, BackupInfo } from '../services/calendarIntegrationService';
import { CalendarSharingService } from '../services/calendarSharingService';
import { useI18n } from '../../../i18n/hooks';

export const CalendarIntegrationsScreen: React.FC = () => {
  const { t } = useI18n();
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
        Alert.alert(
          t('calendar:integrations.alerts.disconnected', 'Disconnected'),
          t('calendar:integrations.alerts.disconnectedMessage', '{{source}} has been disconnected.', { source: sourceId })
        );
      } else {
        const result = await CalendarIntegrationService.connectSource(sourceId);
        if (result.success) {
          Alert.alert(
            t('calendar:integrations.alerts.connected', 'Connected'),
            t('calendar:integrations.alerts.connectedMessage', '{{source}} has been connected successfully!', { source: sourceId })
          );
        } else {
          Alert.alert(
            t('calendar:integrations.alerts.connectionFailed', 'Connection Failed'),
            result.error || t('calendar:integrations.alerts.connectionFailedMessage', 'Failed to connect to {{source}}', { source: sourceId })
          );
        }
      }
      await loadAvailableSources();
    } catch (error) {
      Alert.alert(
        t('calendar:integrations.alerts.error', 'Error'),
        error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImportFromSource = async (sourceId: string) => {
    if (!currentFamily || !user) {
      Alert.alert(
        t('calendar:integrations.alerts.error', 'Error'),
        t('calendar:integrations.alerts.loginRequired', 'Please ensure you are logged in and have a family selected')
      );
      return;
    }

    Alert.alert(
      t('calendar:integrations.alerts.importTitle', 'Import Events'),
      t('calendar:integrations.alerts.importMessage', 'Import events from {{source}}? This may take a few moments.', { source: sourceId }),
      [
        { text: t('calendar:integrations.alerts.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:integrations.alerts.import', 'Import'),
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.importFromSource(
                sourceId,
                currentFamily.id,
                user.id,
                { skipDuplicates: true }
              );
              
              let message = t('calendar:integrations.alerts.importCompleteMessage', 'Successfully imported {{count}} events.', { count: result.eventsImported });
              if (result.duplicatesSkipped > 0) {
                message += ' ' + t('calendar:integrations.alerts.duplicatesSkipped', 'Skipped {{count}} duplicates.', { count: result.duplicatesSkipped });
              }
              if (result.eventsFailed > 0) {
                message += ' ' + t('calendar:integrations.alerts.eventsFailed', '{{count}} events failed to import.', { count: result.eventsFailed });
              }
              
              Alert.alert(
                t('calendar:integrations.alerts.importComplete', 'Import Complete'),
                message
              );
            } catch (error) {
              Alert.alert(
                t('calendar:integrations.alerts.importFailed', 'Import Failed'),
                error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
              );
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
      t('calendar:integrations.alerts.exportTitle', 'Export Events'),
      t('calendar:integrations.alerts.exportMessage', 'Export all family events to {{source}}? This will create copies of your events.', { source: sourceId }),
      [
        { text: t('calendar:integrations.alerts.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:integrations.alerts.export', 'Export'),
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.exportToSource(sourceId, events);
              
              let message = t('calendar:integrations.alerts.exportCompleteMessage', 'Successfully exported {{count}} events.', { count: result.eventsExported });
              if (result.eventsFailed > 0) {
                message += ' ' + t('calendar:integrations.alerts.exportEventsFailed', '{{count}} events failed to export.', { count: result.eventsFailed });
              }
              
              Alert.alert(
                t('calendar:integrations.alerts.exportComplete', 'Export Complete'),
                message
              );
            } catch (error) {
              Alert.alert(
                t('calendar:integrations.alerts.exportFailed', 'Export Failed'),
                error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
              );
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
      Alert.alert(
        t('calendar:integrations.alerts.error', 'Error'),
        t('calendar:integrations.alerts.selectCalendarFirst', 'Please select a mobile calendar first')
      );
      return;
    }

    Alert.alert(
      t('calendar:integrations.alerts.exportTitle', 'Export Events'),
      t('calendar:integrations.alerts.mobileExportMessage', 'This will export all your family events to your mobile calendar. Continue?'),
      [
        { text: t('calendar:integrations.alerts.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:integrations.alerts.export', 'Export'),
          onPress: async () => {
            setLoading(true);
            try {
              const result = await MobileCalendarService.exportEvents(events, selectedMobileCalendar);
              
              let message = t('calendar:integrations.alerts.mobileExportComplete', 'Successfully exported {{count}} events to your mobile calendar.', { count: result.success });
              if (result.failed > 0) {
                message += ' ' + t('calendar:integrations.alerts.mobileExportFailed', '{{count}} events failed to export.', { count: result.failed });
              }
              
              Alert.alert(
                t('calendar:integrations.alerts.exportComplete', 'Export Complete'),
                message
              );
            } catch (error) {
              Alert.alert(
                t('calendar:integrations.alerts.exportFailed', 'Export Failed'),
                error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
              );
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
      Alert.alert(
        t('calendar:integrations.alerts.error', 'Error'),
        t('calendar:integrations.alerts.noFamilySelected', 'No family selected')
      );
      return;
    }

    setLoading(true);
    try {
      const result = await CalendarIntegrationService.createBackup(currentFamily.id);
      
      if (result.success) {
        Alert.alert(
          t('calendar:integrations.alerts.backupCreated', 'Backup Created'),
          t('calendar:integrations.alerts.backupCreatedMessage', 'Your calendar has been backed up successfully.')
        );
        await loadBackups();
      } else {
        Alert.alert(
          t('calendar:integrations.alerts.backupFailed', 'Backup Failed'),
          result.error || t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
        );
      }
    } catch (error) {
      Alert.alert(
        t('calendar:integrations.alerts.backupFailed', 'Backup Failed'),
        error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    Alert.alert(
      t('calendar:integrations.alerts.restoreTitle', 'Restore Backup'),
      t('calendar:integrations.alerts.restoreMessage', 'This will restore events from the backup. Existing events will not be affected unless they conflict.'),
      [
        { text: t('calendar:integrations.alerts.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:integrations.alerts.restore', 'Restore'),
          onPress: async () => {
            setLoading(true);
            try {
              const result = await CalendarIntegrationService.restoreFromBackup(backupId);
              
              if (result.success) {
                Alert.alert(
                  t('calendar:integrations.alerts.restoreComplete', 'Restore Complete'),
                  t('calendar:integrations.alerts.restoreCompleteMessage', 'Successfully restored {{count}} events from backup.', { count: result.eventsRestored || 0 })
                );
              } else {
                Alert.alert(
                  t('calendar:integrations.alerts.restoreFailed', 'Restore Failed'),
                  result.error || t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
                );
              }
            } catch (error) {
              Alert.alert(
                t('calendar:integrations.alerts.restoreFailed', 'Restore Failed'),
                error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
              );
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
      Alert.alert(
        t('calendar:integrations.alerts.error', 'Error'),
        t('calendar:integrations.alerts.noFamilySelected', 'No family selected')
      );
      return;
    }

    Alert.prompt(
      t('calendar:integrations.alerts.shareTitle', 'Share Calendar'),
      t('calendar:integrations.alerts.sharePrompt', 'Enter email address to share calendar with:'),
      [
        { text: t('calendar:integrations.alerts.cancel', 'Cancel'), style: 'cancel' },
        {
          text: t('calendar:integrations.alerts.share', 'Share'),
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
                  t('calendar:integrations.alerts.calendarShared', 'Calendar Shared'),
                  t('calendar:integrations.alerts.calendarSharedMessage', 'Calendar subscription link has been created for {{email}}.', { email })
                );
              } else {
                Alert.alert(
                  t('calendar:integrations.alerts.sharingFailed', 'Sharing Failed'),
                  result.error || t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
                );
              }
            } catch (error) {
              Alert.alert(
                t('calendar:integrations.alerts.sharingFailed', 'Sharing Failed'),
                error instanceof Error ? error.message : t('calendar:integrations.alerts.errorMessage', 'Unknown error occurred')
              );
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
        {t('calendar:integrations.sources.title', 'Calendar Sources')}
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        {t('calendar:integrations.sources.description', 'Connect and sync with external calendar services')}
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
                {source.isConnected 
                  ? t('calendar:integrations.sources.connected', 'Connected')
                  : t('calendar:integrations.sources.notConnected', 'Not connected')
                }
                {source.lastSync && ` • ${t('calendar:integrations.sources.lastSync', 'Last sync: {{date}}', { date: source.lastSync.toLocaleDateString() })}`}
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
                  {t('calendar:integrations.sources.import', 'Import')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.secondary, flex: 1, marginLeft: 8 }]}
                onPress={() => handleExportToSource(source.id)}
                disabled={loading}
              >
                <Text style={[styles.actionButtonText, { color: colors.secondaryForeground }]}>
                  {t('calendar:integrations.sources.export', 'Export')}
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
        {t('calendar:integrations.mobileExport.title', 'Mobile Calendar Export')}
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        {t('calendar:integrations.mobileExport.description', 'Export your family events to your device\'s calendar app')}
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.integrationTitle, { color: colors.foreground }]}>
          {t('calendar:integrations.mobileExport.selectCalendar', 'Select Calendar')}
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
                  {t('calendar:integrations.mobileExport.primary', 'Primary')}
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
            {t('calendar:integrations.mobileExport.exportButton', 'Export to Mobile Calendar')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderBackupTab = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {t('calendar:integrations.backup.title', 'Backup & Restore')}
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        {t('calendar:integrations.backup.description', 'Create and manage backups of your family calendar data')}
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleCreateBackup}
          disabled={loading}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            {t('calendar:integrations.backup.createButton', 'Create New Backup')}
          </Text>
        </TouchableOpacity>
      </View>

      {backups.length > 0 && (
        <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.integrationTitle, { color: colors.foreground }]}>
            {t('calendar:integrations.backup.availableBackups', 'Available Backups')}
          </Text>
          
          {backups.map(backup => (
            <View key={backup.id} style={styles.backupItem}>
              <View style={styles.backupInfo}>
                <Text style={[styles.backupName, { color: colors.foreground }]}>
                  {backup.name}
                </Text>
                <Text style={[styles.backupDetails, { color: colors.mutedForeground }]}>
                  {backup.createdAt.toLocaleDateString()} • {t('calendar:integrations.backup.events', '{{count}} events', { count: backup.eventCount })}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.restoreButton, { backgroundColor: colors.secondary }]}
                onPress={() => handleRestoreBackup(backup.id)}
                disabled={loading}
              >
                <Text style={[styles.restoreButtonText, { color: colors.secondaryForeground }]}>
                  {t('calendar:integrations.backup.restore', 'Restore')}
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
        {t('calendar:integrations.sharing.title', 'Calendar Sharing')}
      </Text>
      <Text style={[styles.sectionDescription, { color: colors.mutedForeground }]}>
        {t('calendar:integrations.sharing.description', 'Share your family calendar with external members')}
      </Text>
      
      <View style={[styles.integrationCard, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={handleShareCalendar}
          disabled={loading}
        >
          <Text style={[styles.actionButtonText, { color: colors.primaryForeground }]}>
            {t('calendar:integrations.sharing.shareButton', 'Share Calendar')}
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.sharingNote, { color: colors.mutedForeground }]}>
          {t('calendar:integrations.sharing.note', 'Create a subscription link that external family members can use to view your calendar in their preferred calendar app.')}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollView}>
          {renderTabButton('sources', t('calendar:integrations.tabs.sources', 'Sources'))}
          {renderTabButton('export', t('calendar:integrations.tabs.export', 'Export'))}
          {renderTabButton('backup', t('calendar:integrations.tabs.backup', 'Backup'))}
          {renderTabButton('sharing', t('calendar:integrations.tabs.sharing', 'Sharing'))}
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
