import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  RefreshControl,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../../store/hooks';
import { EventSharingService, EventInvitation } from '../services/eventSharingService';
import { CalendarApi } from '../services/calendarApi';
import { CalendarEvent } from '../types/calendar';
import { useI18n } from '@/i18n/hooks';

export const EventInvitationsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { user } = useAppSelector(state => state.auth);
  const { members } = useAppSelector(state => state.family);

  const [invitations, setInvitations] = useState<EventInvitation[]>([]);
  const [events, setEvents] = useState<{ [key: string]: CalendarEvent }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  useEffect(() => {
    loadInvitations();
  }, []);

  const loadInvitations = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const pendingInvitations = await EventSharingService.getPendingInvitations(user.id);
      setInvitations(pendingInvitations);

      // Load event details for each invitation
      const eventDetails: { [key: string]: CalendarEvent } = {};
      for (const invitation of pendingInvitations) {
        try {
          const event = await CalendarApi.getEvent(invitation.eventId);
          if (event) {
            eventDetails[invitation.eventId] = event;
          }
        } catch (error) {
          console.error('Failed to load event details:', error);
        }
      }
      setEvents(eventDetails);
    } catch (error) {
      console.error('Failed to load invitations:', error);
      Alert.alert(t('common:error', 'Error'), t('calendar:invitations.screen.errorLoad', 'Failed to load invitations. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadInvitations();
    setIsRefreshing(false);
  };

  const respondToInvitation = async (
    invitationId: string,
    response: 'accepted' | 'declined',
    message?: string
  ) => {
    try {
      setRespondingTo(invitationId);
      await EventSharingService.respondToInvitation(invitationId, response, message);
      
      // Remove the invitation from the list
      setInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      
      const responseText = response === 'accepted' 
        ? t('calendar:invitations.screen.responseAccepted', 'You have accepted the invitation.')
        : t('calendar:invitations.screen.responseDeclined', 'You have declined the invitation.');
      Alert.alert(t('calendar:invitations.screen.responseSent', 'Response Sent'), responseText);
    } catch (error) {
      console.error('Failed to respond to invitation:', error);
      Alert.alert(t('common:error', 'Error'), t('calendar:invitations.screen.errorRespond', 'Failed to respond to invitation. Please try again.'));
    } finally {
      setRespondingTo(null);
    }
  };

  const getInviterName = (inviterId: string) => {
    const member = members.find(m => m.id === inviterId);
    return member?.name || t('common:unknown', 'Unknown');
  };

  const formatEventDateTime = (event: CalendarEvent) => {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    if (event.isAllDay) {
      return t('calendar:invitations.screen.allDay', {
        date: startDate.toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        defaultValue: `All day on ${startDate.toLocaleDateString()}`
      });
    }

    if (startDate.toDateString() === endDate.toDateString()) {
      return t('calendar:invitations.screen.sameDay', {
        date: startDate.toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        startTime: startDate.toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }),
        endTime: endDate.toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }),
        defaultValue: `${startDate.toLocaleDateString()} from ${startDate.toLocaleTimeString()} to ${endDate.toLocaleTimeString()}`
      });
    }

    return t('calendar:invitations.screen.multiDay', {
      startDate: startDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      startTime: startDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
      endDate: endDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      endTime: endDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
      defaultValue: `From ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`
    });
  };

  const renderInvitation = (invitation: EventInvitation) => {
    const event = events[invitation.eventId];
    const isResponding = respondingTo === invitation.id;

    if (!event) {
      return (
        <View key={invitation.id} style={[styles.invitationCard, { borderColor: colors.border }]}>
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            {t('calendar:invitations.screen.loadingEventDetails', 'Loading event details...')}
          </Text>
        </View>
      );
    }

    return (
      <View key={invitation.id} style={[styles.invitationCard, { borderColor: colors.border }]}>
        {/* Header */}
        <View style={styles.invitationHeader}>
          <Text style={[styles.inviterText, { color: colors.mutedForeground }]}>
            {t('calendar:invitations.screen.invitedBy', { name: getInviterName(invitation.inviterId), defaultValue: `${getInviterName(invitation.inviterId)} invited you to:` })}
          </Text>
          <Text style={[styles.sentDate, { color: colors.mutedForeground }]}>
            {new Date(invitation.sentAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Event Details */}
        <View style={styles.eventDetails}>
          <Text style={[styles.eventTitle, { color: colors.foreground }]}>{event.title}</Text>
          <Text style={[styles.eventDateTime, { color: colors.mutedForeground }]}>
            📅 {formatEventDateTime(event)}
          </Text>
          {event.location && (
            <Text style={[styles.eventLocation, { color: colors.mutedForeground }]}>
              📍 {event.location}
            </Text>
          )}
          {event.description && (
            <Text style={[styles.eventDescription, { color: colors.mutedForeground }]}>
              {event.description}
            </Text>
          )}
        </View>

        {/* Custom Message */}
        {invitation.message && (
          <View style={[styles.messageContainer, { backgroundColor: colors.muted }]}>
            <Text style={[styles.messageLabel, { color: colors.foreground }]}>{t('calendar:invitations.screen.message', 'Message:')}</Text>
            <Text style={[styles.messageText, { color: colors.mutedForeground }]}>
              "{invitation.message}"
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.declineButton, { borderColor: colors.destructive }]}
            onPress={() => respondToInvitation(invitation.id, 'declined')}
            disabled={isResponding}
          >
            {isResponding ? (
              <ActivityIndicator size="small" color={colors.destructive} />
            ) : (
              <Text style={[styles.declineButtonText, { color: colors.destructive }]}>
                {t('calendar:invitations.screen.decline', 'Decline')}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.acceptButton, { backgroundColor: colors.primary }]}
            onPress={() => respondToInvitation(invitation.id, 'accepted')}
            disabled={isResponding}
          >
            {isResponding ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.acceptButtonText, { color: colors.primaryForeground }]}>
                {t('calendar:invitations.screen.accept', 'Accept')}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            {t('calendar:invitations.screen.loadingInvitations', 'Loading invitations...')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t('calendar:invitations.screen.title', 'Event Invitations')}</Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          {t('calendar:invitations.screen.subtitle', { count: invitations.length, defaultValue: `${invitations.length} pending invitation` })}
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {invitations.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {t('calendar:invitations.screen.empty.title', 'No Pending Invitations')}
            </Text>
            <Text style={[styles.emptyDescription, { color: colors.mutedForeground }]}>
              {t('calendar:invitations.screen.empty.description', "You don't have any pending event invitations at the moment.")}
            </Text>
          </View>
        ) : (
          <View style={styles.invitationsList}>
            {invitations.map(renderInvitation)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  invitationsList: {
    padding: 16,
  },
  invitationCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  invitationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  inviterText: {
    fontSize: 14,
    flex: 1,
  },
  sentDate: {
    fontSize: 12,
  },
  eventDetails: {
    marginBottom: 16,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  eventDateTime: {
    fontSize: 14,
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 14,
    marginBottom: 4,
  },
  eventDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  messageContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  messageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  declineButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  declineButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
export default EventInvitationsScreen;
