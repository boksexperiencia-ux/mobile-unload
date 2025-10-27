import * as Notifications from 'expo-notifications';
import { NavigationContainerRef } from '@react-navigation/native';
import { deepLinkManager } from './deepLinking';
import { pushNotificationService } from './pushNotificationService';

export interface NotificationActionContext {
  notification: Notifications.Notification;
  response: Notifications.NotificationResponse;
  navigationRef?: NavigationContainerRef<any>;
}

export interface ActionHandler {
  handle(context: NotificationActionContext): Promise<void>;
}

// Base action handler class
abstract class BaseActionHandler implements ActionHandler {
  abstract handle(context: NotificationActionContext): Promise<void>;

  protected async trackAction(actionId: string, data: any): Promise<void> {
    console.log('Action tracked:', actionId, data);
    // Track action analytics here if needed
  }

  protected async showFeedback(message: string, type: 'success' | 'error' | 'info' = 'info'): Promise<void> {
    // Show user feedback (could be a toast, alert, etc.)
    console.log(`${type.toUpperCase()}: ${message}`);
  }
}

// Mission action handlers
class CompleteMissionHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification, navigationRef } = context;
    const { missionId } = notification.request.content.data || {};

    if (!missionId) {
      await this.showFeedback('Mission ID not found', 'error');
      return;
    }

    try {
      // TODO: Call mission service to complete mission
      // await missionService.completeMission(missionId);
      
      await this.trackAction('complete_mission', { missionId });
      await this.showFeedback('Mission completed successfully!', 'success');

      // Navigate to mission board to show updated status
      if (navigationRef) {
        navigationRef.navigate('MissionBoard' as never);
      }
    } catch (error) {
      console.error('Failed to complete mission:', error);
      await this.showFeedback('Failed to complete mission', 'error');
    }
  }
}

class SnoozeMissionHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { missionId } = notification.request.content.data || {};

    if (!missionId) {
      await this.showFeedback('Mission ID not found', 'error');
      return;
    }

    try {
      // Schedule reminder for 1 hour later
      const snoozeTime = new Date(Date.now() + 60 * 60 * 1000);
      
      await pushNotificationService.schedulePushNotification({
        title: 'Mission Reminder (Snoozed)',
        body: 'Don\'t forget to complete your mission!',
        categoryId: 'mission',
        priority: 'normal',
        data: { missionId, snoozed: true },
      }, {
        date: snoozeTime,
      });

      await this.trackAction('snooze_mission', { missionId, snoozeTime });
      await this.showFeedback('Mission reminder snoozed for 1 hour', 'success');
    } catch (error) {
      console.error('Failed to snooze mission:', error);
      await this.showFeedback('Failed to snooze reminder', 'error');
    }
  }
}

// Budget action handlers
class ViewBudgetHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification, navigationRef } = context;
    const { categoryName, goalId } = notification.request.content.data || {};

    await this.trackAction('view_budget', { categoryName, goalId });

    if (navigationRef) {
      if (goalId) {
        navigationRef.navigate('BudgetGoals' as never, { goalId } as never);
      } else {
        navigationRef.navigate('BudgetHub' as never);
      }
    }
  }
}

class DismissBudgetHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { notificationId } = notification.request.content.data || {};

    await this.trackAction('dismiss_budget', { notificationId });
    await this.showFeedback('Budget notification dismissed', 'info');
  }
}

// Calendar action handlers
class ViewEventHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification, navigationRef } = context;
    const { eventId } = notification.request.content.data || {};

    if (!eventId) {
      await this.showFeedback('Event ID not found', 'error');
      return;
    }

    await this.trackAction('view_event', { eventId });

    if (navigationRef) {
      navigationRef.navigate('EventDetail' as never, { eventId } as never);
    }
  }
}

class SnoozeReminderHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { eventId, reminderId } = notification.request.content.data || {};

    if (!eventId) {
      await this.showFeedback('Event ID not found', 'error');
      return;
    }

    try {
      // Schedule reminder for 15 minutes later
      const snoozeTime = new Date(Date.now() + 15 * 60 * 1000);
      
      await pushNotificationService.schedulePushNotification({
        title: 'Event Reminder (Snoozed)',
        body: 'Your event is coming up soon!',
        categoryId: 'calendar',
        priority: 'high',
        data: { eventId, reminderId, snoozed: true },
      }, {
        date: snoozeTime,
      });

      await this.trackAction('snooze_reminder', { eventId, reminderId, snoozeTime });
      await this.showFeedback('Event reminder snoozed for 15 minutes', 'success');
    } catch (error) {
      console.error('Failed to snooze reminder:', error);
      await this.showFeedback('Failed to snooze reminder', 'error');
    }
  }
}

// Chat action handlers
class ReplyToChatHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification, response } = context;
    const { channelId, messageId } = notification.request.content.data || {};
    const userText = response.userText;

    if (!channelId || !userText) {
      await this.showFeedback('Missing channel ID or message text', 'error');
      return;
    }

    try {
      // TODO: Send message via chat service
      // await chatService.sendMessage(channelId, userText);
      
      await this.trackAction('reply_to_chat', { channelId, messageId, messageLength: userText.length });
      await this.showFeedback('Message sent successfully!', 'success');
    } catch (error) {
      console.error('Failed to send message:', error);
      await this.showFeedback('Failed to send message', 'error');
    }
  }
}

class MarkMessageReadHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { channelId, messageId } = notification.request.content.data || {};

    if (!channelId || !messageId) {
      await this.showFeedback('Missing channel or message ID', 'error');
      return;
    }

    try {
      // TODO: Mark message as read via chat service
      // await chatService.markMessageAsRead(channelId, messageId);
      
      await this.trackAction('mark_message_read', { channelId, messageId });
      await this.showFeedback('Message marked as read', 'success');
    } catch (error) {
      console.error('Failed to mark message as read:', error);
      await this.showFeedback('Failed to mark message as read', 'error');
    }
  }
}

// Health action handlers
class TakeMedicationHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { medicationId, dosage } = notification.request.content.data || {};

    if (!medicationId) {
      await this.showFeedback('Medication ID not found', 'error');
      return;
    }

    try {
      // TODO: Record medication taken via health service
      // await healthService.recordMedicationTaken(medicationId, new Date());
      
      await this.trackAction('take_medication', { medicationId, dosage, takenAt: new Date() });
      await this.showFeedback('Medication recorded as taken', 'success');
    } catch (error) {
      console.error('Failed to record medication:', error);
      await this.showFeedback('Failed to record medication', 'error');
    }
  }
}

class SnoozeMedicationHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { medicationId, medicationName, dosage } = notification.request.content.data || {};

    if (!medicationId) {
      await this.showFeedback('Medication ID not found', 'error');
      return;
    }

    try {
      // Schedule reminder for 30 minutes later
      const snoozeTime = new Date(Date.now() + 30 * 60 * 1000);
      
      await pushNotificationService.schedulePushNotification({
        title: 'Medication Reminder (Snoozed)',
        body: `Time to take ${medicationName} (${dosage})`,
        categoryId: 'health',
        priority: 'high',
        data: { medicationId, medicationName, dosage, snoozed: true },
      }, {
        date: snoozeTime,
      });

      await this.trackAction('snooze_medication', { medicationId, snoozeTime });
      await this.showFeedback('Medication reminder snoozed for 30 minutes', 'success');
    } catch (error) {
      console.error('Failed to snooze medication:', error);
      await this.showFeedback('Failed to snooze reminder', 'error');
    }
  }
}

// Event invitation handlers
class AcceptInvitationHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { eventId, inviterId } = notification.request.content.data || {};

    if (!eventId) {
      await this.showFeedback('Event ID not found', 'error');
      return;
    }

    try {
      // TODO: Accept event invitation via calendar service
      // await calendarService.acceptInvitation(eventId);
      
      await this.trackAction('accept_invitation', { eventId, inviterId });
      await this.showFeedback('Event invitation accepted!', 'success');
    } catch (error) {
      console.error('Failed to accept invitation:', error);
      await this.showFeedback('Failed to accept invitation', 'error');
    }
  }
}

class DeclineInvitationHandler extends BaseActionHandler {
  async handle(context: NotificationActionContext): Promise<void> {
    const { notification } = context;
    const { eventId, inviterId } = notification.request.content.data || {};

    if (!eventId) {
      await this.showFeedback('Event ID not found', 'error');
      return;
    }

    try {
      // TODO: Decline event invitation via calendar service
      // await calendarService.declineInvitation(eventId);
      
      await this.trackAction('decline_invitation', { eventId, inviterId });
      await this.showFeedback('Event invitation declined', 'info');
    } catch (error) {
      console.error('Failed to decline invitation:', error);
      await this.showFeedback('Failed to decline invitation', 'error');
    }
  }
}

// Main notification action handler service
class NotificationActionHandlerService {
  private handlers: Map<string, ActionHandler> = new Map();
  private navigationRef: NavigationContainerRef<any> | null = null;

  constructor() {
    this.registerHandlers();
  }

  private registerHandlers(): void {
    // Mission handlers
    this.handlers.set('complete', new CompleteMissionHandler());
    this.handlers.set('snooze', new SnoozeMissionHandler());

    // Budget handlers
    this.handlers.set('view', new ViewBudgetHandler());
    this.handlers.set('dismiss', new DismissBudgetHandler());

    // Calendar handlers
    this.handlers.set('view_event', new ViewEventHandler());
    this.handlers.set('snooze_reminder', new SnoozeReminderHandler());

    // Chat handlers
    this.handlers.set('reply', new ReplyToChatHandler());
    this.handlers.set('mark_read', new MarkMessageReadHandler());

    // Health handlers
    this.handlers.set('take_medication', new TakeMedicationHandler());
    this.handlers.set('snooze_medication', new SnoozeMedicationHandler());

    // Event invitation handlers
    this.handlers.set('accept', new AcceptInvitationHandler());
    this.handlers.set('decline', new DeclineInvitationHandler());
    this.handlers.set('view_details', new ViewEventHandler());
  }

  setNavigationRef(navigationRef: NavigationContainerRef<any>): void {
    this.navigationRef = navigationRef;
  }

  async handleNotificationAction(response: Notifications.NotificationResponse): Promise<void> {
    const { actionIdentifier, notification } = response;
    
    // Handle default action (tap notification)
    if (actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      await this.handleDefaultAction(notification);
      return;
    }

    // Handle specific action
    const handler = this.handlers.get(actionIdentifier);
    if (!handler) {
      console.warn('No handler found for action:', actionIdentifier);
      return;
    }

    const context: NotificationActionContext = {
      notification,
      response,
      navigationRef: this.navigationRef,
    };

    try {
      await handler.handle(context);
    } catch (error) {
      console.error('Error handling notification action:', error);
    }
  }

  private async handleDefaultAction(notification: Notifications.Notification): Promise<void> {
    const { data } = notification.request.content;
    
    if (data?.deepLink && this.navigationRef) {
      // Use deep link to navigate
      try {
        const url = data.deepLink as string;
        // Parse and navigate using deep link manager
        // This would typically be handled by the deep link manager
        console.log('Navigating via deep link:', url);
      } catch (error) {
        console.error('Failed to navigate via deep link:', error);
      }
    } else if (data?.type && this.navigationRef) {
      // Navigate based on notification type
      await this.navigateByType(data.type, data);
    }
  }

  private async navigateByType(type: string, data: any): Promise<void> {
    if (!this.navigationRef) return;

    switch (type) {
      case 'mission':
        if (data.missionId) {
          this.navigationRef.navigate('MissionDetail' as never, { missionId: data.missionId } as never);
        } else {
          this.navigationRef.navigate('MissionBoard' as never);
        }
        break;

      case 'budget':
        this.navigationRef.navigate('BudgetHub' as never);
        break;

      case 'calendar':
        if (data.eventId) {
          this.navigationRef.navigate('EventDetail' as never, { eventId: data.eventId } as never);
        } else {
          this.navigationRef.navigate('Calendar' as never);
        }
        break;

      case 'chat_message':
        if (data.channelId) {
          this.navigationRef.navigate('ChatRoom' as never, { channelId: data.channelId } as never);
        } else {
          this.navigationRef.navigate('ChatDashboard' as never);
        }
        break;

      case 'health':
        this.navigationRef.navigate('HealthDashboard' as never);
        break;

      case 'family':
        this.navigationRef.navigate('FamilyDashboard' as never);
        break;

      default:
        this.navigationRef.navigate('Home' as never);
    }
  }

  // Register custom action handler
  registerHandler(actionId: string, handler: ActionHandler): void {
    this.handlers.set(actionId, handler);
  }

  // Unregister action handler
  unregisterHandler(actionId: string): void {
    this.handlers.delete(actionId);
  }

  // Get all registered handlers
  getRegisteredHandlers(): string[] {
    return Array.from(this.handlers.keys());
  }
}

// Export singleton instance
export const notificationActionHandler = new NotificationActionHandlerService();