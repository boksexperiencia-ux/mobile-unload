import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  TextInput,
  Alert,
  Modal,
  ActivityIndicator
} from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../../../store/hooks';
import { CalendarEvent } from '../../types/calendar';
import { EventSharingService, ShareEventOptions } from '../../services/eventSharingService';
import { useI18n } from '@/i18n/hooks';

interface EventSharingModalProps {
  visible: boolean;
  event: CalendarEvent;
  onClose: () => void;
}

export const EventSharingModal: React.FC<EventSharingModalProps> = ({
  visible,
  event,
  onClose,
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { members } = useAppSelector(state => state.family);
  const { user } = useAppSelector(state => state.auth);

  const [shareOptions, setShareOptions] = useState<ShareEventOptions>({
    includeDescription: true,
    includeLocation: true,
    includeAttendees: true,
    allowRSVP: true,
  });

  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customMessage, setCustomMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const availableMembers = members.filter(member => 
    member.id !== user?.id && !event.attendees.includes(member.id)
  );

  const toggleMember = (memberId: string) => {
    setSelectedMembers(prev =>
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const shareWithFamily = async () => {
    if (selectedMembers.length === 0) {
      Alert.alert(
        t('calendar:sharing.noRecipients', 'No recipients'),
        t('calendar:sharing.selectAtLeastOne', 'Please select at least one family member to share with.')
      );
      return;
    }

    setIsSharing(true);
    try {
      const options = { ...shareOptions, message: customMessage };
      await EventSharingService.shareEventWithFamily(event, selectedMembers, options);
      
      Alert.alert(
        t('calendar:sharing.eventShared', 'Event Shared!'),
        t('calendar:sharing.eventSharedMessage', {
          count: selectedMembers.length,
          defaultValue: `Event has been shared with ${selectedMembers.length} family member${selectedMembers.length > 1 ? 's' : ''}.`
        }),
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (error) {
      Alert.alert(
        t('calendar:sharing.sharingFailed', 'Sharing Failed'),
        t('calendar:sharing.sharingFailedMessage', 'Failed to share the event. Please try again.')
      );
    } finally {
      setIsSharing(false);
    }
  };

  const shareExternally = async (method: 'email' | 'sms' | 'copy' | 'calendar') => {
    setIsSharing(true);
    try {
      const result = await EventSharingService.shareEventExternally(event, method, undefined, shareOptions);
      
      if (result.success) {
        let message = '';
        switch (method) {
          case 'email':
            message = t('calendar:sharing.emailOpened', 'Email app opened with event details.');
            break;
          case 'sms':
            message = t('calendar:sharing.smsOpened', 'Messages app opened with event details.');
            break;
          case 'copy':
            message = t('calendar:sharing.copiedToClipboard', 'Event details copied to clipboard.');
            break;
          case 'calendar':
            message = t('calendar:sharing.calendarFileGenerated', 'Calendar file generated successfully.');
            break;
        }
        Alert.alert(t('calendar:sharing.success', 'Success'), message);
      } else {
        Alert.alert(
          t('calendar:sharing.failed', 'Failed'),
          t('calendar:sharing.failedMessage', 'Failed to share event. Please try again.')
        );
      }
    } catch (error) {
      Alert.alert(
        t('calendar:sharing.sharingFailed', 'Sharing Failed'),
        t('calendar:sharing.sharingFailedMessage', 'Failed to share the event. Please try again.')
      );
    } finally {
      setIsSharing(false);
    }
  };

  const createShareLink = async () => {
    setIsSharing(true);
    try {
      const shareUrl = await EventSharingService.createShareableLink(event.id, shareOptions);
      // In a real app, you'd copy this to clipboard or share it
      Alert.alert(
        t('calendar:sharing.shareLinkCreated', 'Share Link Created'),
        t('calendar:sharing.shareLinkCreatedMessage', 'A shareable link has been created for this event.'),
        [
          { text: t('calendar:sharing.copyLink', 'Copy Link'), onPress: () => {/* Copy to clipboard */} },
          { text: t('calendar:sharing.shareLink', 'Share Link'), onPress: () => {/* Open share sheet */} },
          { text: t('calendar:sharing.close', 'Close'), style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert(
        t('calendar:sharing.failed', 'Failed'),
        t('calendar:sharing.failedToCreateLink', 'Failed to create share link. Please try again.')
      );
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancelButton, { color: colors.mutedForeground }]}>
              {t('calendar:sharing.cancel', 'Cancel')}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t('calendar:sharing.title', 'Share Event')}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Event Preview */}
          <View style={[styles.eventPreview, { backgroundColor: colors.muted }]}>
            <Text style={[styles.eventTitle, { color: colors.foreground }]}>{event.title}</Text>
            <Text style={[styles.eventDate, { color: colors.mutedForeground }]}>
              {new Date(event.startDate).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
            {event.location && (
              <Text style={[styles.eventLocation, { color: colors.mutedForeground }]}>
                📍 {event.location}
              </Text>
            )}
          </View>

          {/* Share Options */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('calendar:sharing.whatToInclude', 'What to Include')}
            </Text>
            
            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                {t('calendar:sharing.description', 'Description')}
              </Text>
              <Switch
                value={shareOptions.includeDescription}
                onValueChange={(value) => setShareOptions(prev => ({ ...prev, includeDescription: value }))}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                {t('calendar:sharing.location', 'Location')}
              </Text>
              <Switch
                value={shareOptions.includeLocation}
                onValueChange={(value) => setShareOptions(prev => ({ ...prev, includeLocation: value }))}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                {t('calendar:sharing.attendeeList', 'Attendee List')}
              </Text>
              <Switch
                value={shareOptions.includeAttendees}
                onValueChange={(value) => setShareOptions(prev => ({ ...prev, includeAttendees: value }))}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>

            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: colors.foreground }]}>
                {t('calendar:sharing.allowRSVP', 'Allow RSVP')}
              </Text>
              <Switch
                value={shareOptions.allowRSVP}
                onValueChange={(value) => setShareOptions(prev => ({ ...prev, allowRSVP: value }))}
                trackColor={{ false: colors.muted, true: colors.primary }}
                thumbColor={colors.background}
              />
            </View>
          </View>

          {/* Family Members */}
          {availableMembers.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('calendar:sharing.shareWithFamily', 'Share with Family')}
              </Text>
              <View style={styles.membersGrid}>
                {availableMembers.map(member => (
                  <TouchableOpacity
                    key={member.id}
                    style={[
                      styles.memberChip,
                      {
                        backgroundColor: selectedMembers.includes(member.id)
                          ? colors.primary
                          : colors.muted,
                      },
                    ]}
                    onPress={() => toggleMember(member.id)}
                  >
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberInitial}>
                        {member.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.memberName,
                        {
                          color: selectedMembers.includes(member.id)
                            ? colors.primaryForeground
                            : colors.foreground,
                        },
                      ]}
                    >
                      {member.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Custom Message */}
              <View style={styles.messageSection}>
                <Text style={[styles.messageLabel, { color: colors.foreground }]}>
                  {t('calendar:sharing.addMessage', 'Add a message (optional)')}
                </Text>
                <TextInput
                  style={[styles.messageInput, { color: colors.foreground, borderColor: colors.border }]}
                  value={customMessage}
                  onChangeText={setCustomMessage}
                  placeholder={t('calendar:sharing.messagePlaceholder', "Hey everyone, don't forget about...")}
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <TouchableOpacity
                style={[styles.shareButton, { backgroundColor: colors.primary }]}
                onPress={shareWithFamily}
                disabled={isSharing || selectedMembers.length === 0}
              >
                {isSharing ? (
                  <ActivityIndicator color={colors.primaryForeground} />
                ) : (
                  <Text style={[styles.shareButtonText, { color: colors.primaryForeground }]}>
                    {t('calendar:sharing.shareWithSelected', {
                      count: selectedMembers.length,
                      defaultValue: `Share with Selected (${selectedMembers.length})`
                    })}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* External Sharing */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              {t('calendar:sharing.shareExternally', 'Share Externally')}
            </Text>
            <View style={styles.externalOptions}>
              <TouchableOpacity
                style={[styles.externalButton, { borderColor: colors.border }]}
                onPress={() => shareExternally('email')}
                disabled={isSharing}
              >
                <Text style={styles.externalIcon}>📧</Text>
                <Text style={[styles.externalText, { color: colors.foreground }]}>
                  {t('calendar:sharing.email', 'Email')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.externalButton, { borderColor: colors.border }]}
                onPress={() => shareExternally('sms')}
                disabled={isSharing}
              >
                <Text style={styles.externalIcon}>💬</Text>
                <Text style={[styles.externalText, { color: colors.foreground }]}>
                  {t('calendar:sharing.message', 'Message')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.externalButton, { borderColor: colors.border }]}
                onPress={() => shareExternally('copy')}
                disabled={isSharing}
              >
                <Text style={styles.externalIcon}>📋</Text>
                <Text style={[styles.externalText, { color: colors.foreground }]}>
                  {t('calendar:sharing.copy', 'Copy')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.externalButton, { borderColor: colors.border }]}
                onPress={() => shareExternally('calendar')}
                disabled={isSharing}
              >
                <Text style={styles.externalIcon}>📅</Text>
                <Text style={[styles.externalText, { color: colors.foreground }]}>
                  {t('calendar:sharing.calendar', 'Calendar')}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.linkButton, { borderColor: colors.border }]}
              onPress={createShareLink}
              disabled={isSharing}
            >
              <Text style={styles.linkIcon}>🔗</Text>
              <Text style={[styles.linkText, { color: colors.foreground }]}>
                {t('calendar:sharing.createShareableLink', 'Create Shareable Link')}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    fontSize: 16,
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  eventPreview: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 16,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 14,
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  optionLabel: {
    fontSize: 16,
  },
  membersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  memberAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  memberInitial: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
  },
  messageSection: {
    marginBottom: 16,
  },
  messageLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  shareButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  externalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  externalButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  externalIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  externalText: {
    fontSize: 16,
    fontWeight: '500',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  linkIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '500',
  },
});