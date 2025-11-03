import { CalendarEvent } from '../types/calendar';
import { CalendarApi, EventInvitation } from './calendarApi';
import { EventNotificationService } from './notificationService';

// Re-export EventInvitation for external use
export type { EventInvitation };

export interface ShareEventOptions {
  includeDescription: boolean;
  includeLocation: boolean;
  includeAttendees: boolean;
  allowRSVP: boolean;
  message?: string;
}

export class EventSharingService {
  /**
   * Share an event with family members
   */
  static async shareEventWithFamily(
    event: CalendarEvent,
    familyMemberIds: string[],
    options: ShareEventOptions = {
      includeDescription: true,
      includeLocation: true,
      includeAttendees: true,
      allowRSVP: true,
    }
  ): Promise<EventInvitation[]> {
    try {
      const invitations: EventInvitation[] = [];

      for (const memberId of familyMemberIds) {
        // Don't invite the event creator
        if (memberId === event.createdBy) continue;

        const invitation: Omit<EventInvitation, 'id'> = {
          eventId: event.id,
          inviterId: event.createdBy,
          inviteeId: memberId,
          status: 'pending',
          sentAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          message: options.message,
        };

        // Send invitation via API
        const createdInvitation = await CalendarApi.createInvitation(invitation);
        invitations.push(createdInvitation);

        // Send push notification
        await EventNotificationService.sendEventInvitation(
          event,
          memberId,
          await this.getInviterName(event.createdBy)
        );
      }

      return invitations;
    } catch (error) {
      console.error('Failed to share event with family:', error);
      throw error;
    }
  }

  /**
   * Share an event via external methods (email, text, etc.)
   */
  static async shareEventExternally(
    event: CalendarEvent,
    method: 'email' | 'sms' | 'copy' | 'calendar',
    recipients?: string[],
    options: ShareEventOptions = {
      includeDescription: true,
      includeLocation: true,
      includeAttendees: false,
      allowRSVP: false,
    }
  ): Promise<{ success: boolean; shareUrl?: string; calendarData?: string }> {
    try {
      const shareContent = this.generateShareContent(event, options);

      switch (method) {
        case 'email':
          return await this.shareViaEmail(event, shareContent, recipients);

        case 'sms':
          return await this.shareViaSMS(event, shareContent, recipients);

        case 'copy':
          return await this.copyToClipboard(shareContent);

        case 'calendar':
          return await this.generateCalendarFile(event);

        default:
          throw new Error(`Unsupported sharing method: ${method}`);
      }
    } catch (error) {
      console.error('Failed to share event externally:', error);
      throw error;
    }
  }

  /**
   * Respond to an event invitation
   */
  static async respondToInvitation(
    invitationId: string,
    response: 'accepted' | 'declined',
    message?: string
  ): Promise<EventInvitation> {
    try {
      const updatedInvitation = await CalendarApi.updateInvitation(invitationId, {
        status: response,
        respondedAt: new Date().toISOString(),
        message,
      });

      // If accepted, add the user to the event attendees
      if (response === 'accepted') {
        const event = await CalendarApi.getEvent(updatedInvitation.eventId);
        if (event && !event.attendees.includes(updatedInvitation.inviteeId)) {
          await CalendarApi.updateEvent(event.id, {
            attendees: [...event.attendees, updatedInvitation.inviteeId],
          });
        }
      }

      return updatedInvitation;
    } catch (error) {
      console.error('Failed to respond to invitation:', error);
      throw error;
    }
  }

  /**
   * Get pending invitations for a user
   */
  static async getPendingInvitations(userId: string): Promise<EventInvitation[]> {
    try {
      return await CalendarApi.getInvitations(userId, 'pending');
    } catch (error) {
      console.error('Failed to get pending invitations:', error);
      return [];
    }
  }

  /**
   * Cancel an event invitation
   */
  static async cancelInvitation(invitationId: string): Promise<void> {
    try {
      await CalendarApi.deleteInvitation(invitationId);
    } catch (error) {
      console.error('Failed to cancel invitation:', error);
      throw error;
    }
  }

  /**
   * Generate shareable content for an event
   */
  private static generateShareContent(event: CalendarEvent, options: ShareEventOptions): string {
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    let content = `📅 ${event.title}\n\n`;

    // Date and time
    if (event.isAllDay) {
      content += `📆 ${startDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })} (All day)\n`;
    } else {
      content += `📆 ${startDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })}\n`;
      content += `🕐 ${startDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })} - ${endDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })}\n`;
    }

    // Location
    if (options.includeLocation && event.location) {
      content += `📍 ${event.location}\n`;
    }

    // Description
    if (options.includeDescription && event.description) {
      content += `\n📝 ${event.description}\n`;
    }

    // Attendees
    if (options.includeAttendees && event.attendees.length > 0) {
      content += `\n👥 Attendees: ${event.attendees.length} people\n`;
    }

    // Category
    content += `\n🏷️ Category: ${event.category}\n`;

    // Recurring info
    if (event.isRecurring && event.recurrenceRule) {
      const { frequency, interval } = event.recurrenceRule;
      const intervalText = interval === 1 ? '' : `every ${interval} `;
      content += `🔄 Repeats ${intervalText}${frequency}\n`;
    }

    return content;
  }

  /**
   * Share via email
   */
  private static async shareViaEmail(
    event: CalendarEvent,
    content: string,
    recipients?: string[]
  ): Promise<{ success: boolean; shareUrl?: string }> {
    try {
      // This would integrate with the device's email client
      // For now, we'll create a mailto URL
      const subject = encodeURIComponent(`Event: ${event.title}`);
      const body = encodeURIComponent(content);
      const to = recipients ? recipients.join(',') : '';

      const mailtoUrl = `mailto:${to}?subject=${subject}&body=${body}`;

      // In a real implementation, you'd use Expo's MailComposer or similar
      // For now, we'll return the URL
      return {
        success: true,
        shareUrl: mailtoUrl,
      };
    } catch (error) {
      console.error('Failed to share via email:', error);
      return { success: false };
    }
  }

  /**
   * Share via SMS
   */
  private static async shareViaSMS(
    event: CalendarEvent,
    content: string,
    recipients?: string[]
  ): Promise<{ success: boolean; shareUrl?: string }> {
    try {
      // This would integrate with the device's SMS client
      const body = encodeURIComponent(content);
      const to = recipients ? recipients.join(',') : '';

      const smsUrl = `sms:${to}?body=${body}`;

      return {
        success: true,
        shareUrl: smsUrl,
      };
    } catch (error) {
      console.error('Failed to share via SMS:', error);
      return { success: false };
    }
  }

  /**
   * Copy to clipboard
   */
  private static async copyToClipboard(content: string): Promise<{ success: boolean }> {
    try {
      // This would use Expo's Clipboard API
      // For now, we'll simulate success
      return { success: true };
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return { success: false };
    }
  }

  /**
   * Generate calendar file (ICS format)
   */
  private static async generateCalendarFile(
    event: CalendarEvent
  ): Promise<{ success: boolean; calendarData?: string }> {
    try {
      const startDate = new Date(event.startDate);
      const endDate = new Date(event.endDate);

      // Format dates for ICS format (YYYYMMDDTHHMMSSZ)
      const formatICSDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      };

      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//NestQuest//Calendar//EN',
        'BEGIN:VEVENT',
        `UID:${event.id}@nestquest.app`,
        `DTSTART:${formatICSDate(startDate)}`,
        `DTEND:${formatICSDate(endDate)}`,
        `SUMMARY:${event.title}`,
        event.description ? `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}` : '',
        event.location ? `LOCATION:${event.location}` : '',
        `CATEGORIES:${event.category}`,
        `CREATED:${formatICSDate(new Date())}`,
        'END:VEVENT',
        'END:VCALENDAR',
      ].filter(Boolean).join('\r\n');

      return {
        success: true,
        calendarData: icsContent,
      };
    } catch (error) {
      console.error('Failed to generate calendar file:', error);
      return { success: false };
    }
  }

  /**
   * Get inviter name (this would typically fetch from user store)
   */
  private static async getInviterName(inviterId: string): Promise<string> {
    // This would fetch from your user/family store
    // For now, return a placeholder
    return 'Family Member';
  }

  /**
   * Create a shareable event link
   */
  static async createShareableLink(
    eventId: string,
    options: ShareEventOptions
  ): Promise<string> {
    try {
      // Generate a shareable link that can be opened in the app or web
      const baseUrl = 'https://nestquest.app/events';
      const params = new URLSearchParams({
        id: eventId,
        share: 'true',
        includeDescription: options.includeDescription.toString(),
        includeLocation: options.includeLocation.toString(),
        includeAttendees: options.includeAttendees.toString(),
        allowRSVP: options.allowRSVP.toString(),
        ...(options.message && { message: options.message }),
      });

      return `${baseUrl}?${params.toString()}`;
    } catch (error) {
      console.error('Failed to create shareable link:', error);
      throw error;
    }
  }

  /**
   * Import event from shareable link
   */
  static async importEventFromLink(shareUrl: string): Promise<CalendarEvent | null> {
    try {
      const url = new URL(shareUrl);
      const eventId = url.searchParams.get('id');

      if (!eventId) {
        throw new Error('Invalid share URL: missing event ID');
      }

      // Fetch the shared event
      const event = await CalendarApi.getSharedEvent(eventId);
      return event;
    } catch (error) {
      console.error('Failed to import event from link:', error);
      return null;
    }
  }
}