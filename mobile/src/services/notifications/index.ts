// Notification services exports
export * from './notificationService';
export * from './pushNotificationService';
export * from './deepLinking';
export * from './notificationTemplates';
export * from './notificationActionHandler';

// Initialize notification services
export const initializeNotificationServices = async (): Promise<void> => {
  try {
    console.log('Initializing notification services...');
    
    // Initialize core notification service
    const { notificationService } = await import('./notificationService');
    await notificationService.initialize();
    
    // Initialize push notification service
    const { pushNotificationService } = await import('./pushNotificationService');
    await pushNotificationService.initialize();
    
    console.log('Notification services initialized');
  } catch (error) {
    console.error('Failed to initialize notification services:', error);
  }
};