import * as Linking from 'expo-linking';
import { NavigationContainerRef } from '@react-navigation/native';

export interface DeepLinkConfig {
  scheme: string;
  prefixes: string[];
  config: {
    screens: Record<string, string | { path: string; parse?: Record<string, (value: string) => any> }>;
  };
}

export interface DeepLinkAction {
  type: string;
  payload?: any;
}

class DeepLinkManager {
  private navigationRef: NavigationContainerRef<any> | null = null;
  private isReady = false;
  private pendingUrl: string | null = null;

  // Initialize deep linking
  initialize(navigationRef: NavigationContainerRef<any>): void {
    this.navigationRef = navigationRef;
    
    // Handle initial URL (app opened from notification)
    this.handleInitialUrl();
    
    // Listen for URL changes
    this.setupUrlListener();
  }

  // Set navigation ready state
  setReady(ready: boolean): void {
    this.isReady = ready;
    
    // Process pending URL if navigation is ready
    if (ready && this.pendingUrl) {
      this.handleUrl(this.pendingUrl);
      this.pendingUrl = null;
    }
  }

  // Handle initial URL when app is opened
  private async handleInitialUrl(): Promise<void> {
    try {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        console.log('Initial URL:', initialUrl);
        this.handleUrl(initialUrl);
      }
    } catch (error) {
      console.error('Error handling initial URL:', error);
    }
  }

  // Setup URL listener for when app is already running
  private setupUrlListener(): void {
    const subscription = Linking.addEventListener('url', (event) => {
      console.log('URL received:', event.url);
      this.handleUrl(event.url);
    });

    return () => subscription?.remove();
  }

  // Handle URL navigation
  private handleUrl(url: string): void {
    if (!this.isReady || !this.navigationRef) {
      // Store URL to process later
      this.pendingUrl = url;
      return;
    }

    try {
      const parsedUrl = Linking.parse(url);
      console.log('Parsed URL:', parsedUrl);
      
      this.navigateFromUrl(parsedUrl);
    } catch (error) {
      console.error('Error parsing URL:', error);
    }
  }

  // Navigate based on parsed URL
  private navigateFromUrl(parsedUrl: Linking.ParsedURL): void {
    const { hostname, path, queryParams } = parsedUrl;

    if (!this.navigationRef) return;

    switch (hostname) {
      case 'mission':
        this.handleMissionDeepLink(path, queryParams);
        break;
      case 'budget':
        this.handleBudgetDeepLink(path, queryParams);
        break;
      case 'calendar':
        this.handleCalendarDeepLink(path, queryParams);
        break;
      case 'chat':
        this.handleChatDeepLink(path, queryParams);
        break;
      case 'health':
        this.handleHealthDeepLink(path, queryParams);
        break;
      case 'family':
        this.handleFamilyDeepLink(path, queryParams);
        break;
      case 'arcade':
        this.handleArcadeDeepLink(path, queryParams);
        break;
      case 'settings':
        this.handleSettingsDeepLink(path, queryParams);
        break;
      default:
        console.warn('Unknown deep link hostname:', hostname);
        // Navigate to home as fallback
        this.navigationRef.navigate('Home' as never);
    }
  }

  // Handle mission deep links
  private handleMissionDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/detail' && params.id) {
      this.navigationRef.navigate('MissionDetail' as never, { missionId: params.id } as never);
    } else if (path === '/create') {
      this.navigationRef.navigate('CreateMission' as never);
    } else {
      this.navigationRef.navigate('MissionBoard' as never);
    }
  }

  // Handle budget deep links
  private handleBudgetDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/transactions') {
      this.navigationRef.navigate('Transactions' as never);
    } else if (path === '/goals') {
      this.navigationRef.navigate('BudgetGoals' as never);
    } else if (path === '/add-transaction') {
      this.navigationRef.navigate('AddTransaction' as never);
    } else {
      this.navigationRef.navigate('BudgetHub' as never);
    }
  }

  // Handle calendar deep links
  private handleCalendarDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/event' && params.id) {
      this.navigationRef.navigate('EventDetail' as never, { eventId: params.id } as never);
    } else if (path === '/create') {
      this.navigationRef.navigate('CreateEvent' as never);
    } else {
      this.navigationRef.navigate('Calendar' as never);
    }
  }

  // Handle chat deep links
  private handleChatDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/channel' && params.id) {
      this.navigationRef.navigate('ChatRoom' as never, { channelId: params.id } as never);
    } else {
      this.navigationRef.navigate('ChatDashboard' as never);
    }
  }

  // Handle health deep links
  private handleHealthDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/medications') {
      this.navigationRef.navigate('MedicationTracker' as never);
    } else if (path === '/records') {
      this.navigationRef.navigate('HealthRecords' as never);
    } else {
      this.navigationRef.navigate('HealthDashboard' as never);
    }
  }

  // Handle family deep links
  private handleFamilyDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/documents') {
      this.navigationRef.navigate('FamilyDocuments' as never);
    } else if (path === '/memories') {
      this.navigationRef.navigate('FamilyMemories' as never);
    } else {
      this.navigationRef.navigate('FamilyDashboard' as never);
    }
  }

  // Handle arcade deep links
  private handleArcadeDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/claw-quest') {
      this.navigationRef.navigate('ClawQuest' as never);
    } else if (path === '/family-fortune') {
      this.navigationRef.navigate('FamilyFortune' as never);
    } else {
      this.navigationRef.navigate('ArcadeRoom' as never);
    }
  }

  // Handle settings deep links
  private handleSettingsDeepLink(path: string | null, params: Record<string, string>): void {
    if (!this.navigationRef) return;

    if (path === '/notifications') {
      this.navigationRef.navigate('NotificationSettings' as never);
    } else if (path === '/security') {
      this.navigationRef.navigate('SecuritySettings' as never);
    } else {
      this.navigationRef.navigate('Settings' as never);
    }
  }

  // Generate deep link URL
  generateDeepLink(hostname: string, path?: string, params?: Record<string, string>): string {
    const baseUrl = `nestquest://${hostname}`;
    const fullPath = path || '';
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    
    return `${baseUrl}${fullPath}${queryString}`;
  }

  // Generate notification deep links
  generateNotificationDeepLinks() {
    return {
      // Mission links
      missionDetail: (missionId: string) => 
        this.generateDeepLink('mission', '/detail', { id: missionId }),
      missionBoard: () => 
        this.generateDeepLink('mission'),
      createMission: () => 
        this.generateDeepLink('mission', '/create'),

      // Budget links
      budgetHub: () => 
        this.generateDeepLink('budget'),
      transactions: () => 
        this.generateDeepLink('budget', '/transactions'),
      addTransaction: () => 
        this.generateDeepLink('budget', '/add-transaction'),
      budgetGoals: () => 
        this.generateDeepLink('budget', '/goals'),

      // Calendar links
      calendar: () => 
        this.generateDeepLink('calendar'),
      eventDetail: (eventId: string) => 
        this.generateDeepLink('calendar', '/event', { id: eventId }),
      createEvent: () => 
        this.generateDeepLink('calendar', '/create'),

      // Chat links
      chatDashboard: () => 
        this.generateDeepLink('chat'),
      chatRoom: (channelId: string) => 
        this.generateDeepLink('chat', '/channel', { id: channelId }),

      // Health links
      healthDashboard: () => 
        this.generateDeepLink('health'),
      medications: () => 
        this.generateDeepLink('health', '/medications'),
      healthRecords: () => 
        this.generateDeepLink('health', '/records'),

      // Family links
      familyDashboard: () => 
        this.generateDeepLink('family'),
      familyDocuments: () => 
        this.generateDeepLink('family', '/documents'),
      familyMemories: () => 
        this.generateDeepLink('family', '/memories'),

      // Arcade links
      arcadeRoom: () => 
        this.generateDeepLink('arcade'),
      clawQuest: () => 
        this.generateDeepLink('arcade', '/claw-quest'),

      // Settings links
      settings: () => 
        this.generateDeepLink('settings'),
      notificationSettings: () => 
        this.generateDeepLink('settings', '/notifications'),
      securitySettings: () => 
        this.generateDeepLink('settings', '/security'),
    };
  }

  // Open external URL
  async openExternalUrl(url: string): Promise<void> {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        console.warn('Cannot open URL:', url);
      }
    } catch (error) {
      console.error('Error opening external URL:', error);
    }
  }

  // Open app settings
  async openAppSettings(): Promise<void> {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error('Error opening app settings:', error);
    }
  }
}

// Export singleton instance
export const deepLinkManager = new DeepLinkManager();

// Deep link configuration for React Navigation
export const deepLinkConfig: DeepLinkConfig = {
  scheme: 'nestquest',
  prefixes: ['nestquest://'],
  config: {
    screens: {
      // Main tabs
      Home: 'home',
      Profile: 'profile',
      
      // Mission screens
      MissionBoard: 'mission',
      MissionDetail: 'mission/detail/:missionId',
      CreateMission: 'mission/create',
      
      // Budget screens
      BudgetHub: 'budget',
      Transactions: 'budget/transactions',
      AddTransaction: 'budget/add-transaction',
      BudgetGoals: 'budget/goals',
      
      // Calendar screens
      Calendar: 'calendar',
      EventDetail: 'calendar/event/:eventId',
      CreateEvent: 'calendar/create',
      
      // Chat screens
      ChatDashboard: 'chat',
      ChatRoom: 'chat/channel/:channelId',
      
      // Health screens
      HealthDashboard: 'health',
      MedicationTracker: 'health/medications',
      HealthRecords: 'health/records',
      
      // Family screens
      FamilyDashboard: 'family',
      FamilyDocuments: 'family/documents',
      FamilyMemories: 'family/memories',
      
      // Arcade screens
      ArcadeRoom: 'arcade',
      ClawQuest: 'arcade/claw-quest',
      
      // Settings screens
      Settings: 'settings',
      NotificationSettings: 'settings/notifications',
      SecuritySettings: 'settings/security',
    },
  },
};