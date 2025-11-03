import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { QueryParams, getStringParam } from '@/utils/queryParams';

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
  private isReady = false;
  private pendingUrl: string | null = null;

  // Initialize deep linking
  initialize(): void {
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

    // Store subscription for cleanup later
    this.urlSubscription = subscription;
  }

  private urlSubscription: any;

  // Handle URL navigation
  private handleUrl(url: string): void {
    if (!this.isReady) {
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

    // Ensure queryParams is always an object (never null)
    const safeQueryParams: QueryParams = queryParams || {};

    switch (hostname) {
      case 'mission':
        this.handleMissionDeepLink(path, safeQueryParams);
        break;
      case 'budget':
        this.handleBudgetDeepLink(path, safeQueryParams);
        break;
      case 'calendar':
        this.handleCalendarDeepLink(path, safeQueryParams);
        break;
      case 'chat':
        this.handleChatDeepLink(path, safeQueryParams);
        break;
      case 'health':
        this.handleHealthDeepLink(path, safeQueryParams);
        break;
      case 'family':
        this.handleFamilyDeepLink(path, safeQueryParams);
        break;
      case 'arcade':
        this.handleArcadeDeepLink(path, safeQueryParams);
        break;
      case 'settings':
        this.handleSettingsDeepLink(path, safeQueryParams);
        break;
      default:
        console.warn('Unknown deep link hostname:', hostname);
        // Navigate to home as fallback
        router.push('/');
    }
  }

  // Handle mission deep links
  private handleMissionDeepLink(path: string | null, params: QueryParams): void {
    const id = getStringParam(params, 'id');
    if (path === '/detail' && id) {
      router.push({ pathname: '/missions/[id]', params: { id } });
    } else if (path === '/create') {
      router.push('/missions/create');
    } else {
      router.push('/missions');
    }
  }

  // Handle budget deep links
  private handleBudgetDeepLink(path: string | null, params: QueryParams): void {
    if (path === '/transactions') {
      router.push('/budget/transactions');
    } else if (path === '/goals') {
      router.push('/budget/goals');
    } else if (path === '/add-transaction') {
      router.push('/budget/add-transaction');
    } else {
      router.push('/budget');
    }
  }

  // Handle calendar deep links
  private handleCalendarDeepLink(path: string | null, params: QueryParams): void {
    const id = getStringParam(params, 'id');
    if (path === '/event' && id) {
      router.push({ pathname: '/calendar/event', params: { id } });
    } else if (path === '/create') {
      router.push('/calendar/create');
    } else {
      router.push('/calendar');
    }
  }

  // Handle chat deep links
  private handleChatDeepLink(path: string | null, params: QueryParams): void {
    const id = getStringParam(params, 'id');
    if (path === '/channel' && id) {
      router.push({ pathname: '/chat/[id]', params: { id } });
    } else {
      router.push('/chat');
    }
  }

  // Handle health deep links
  private handleHealthDeepLink(path: string | null, params: QueryParams): void {
    if (path === '/medications') {
      router.push('/health/medications');
    } else if (path === '/records') {
      router.push('/health/records');
    } else {
      router.push('/health');
    }
  }

  // Handle family deep links
  private handleFamilyDeepLink(path: string | null, params: QueryParams): void {
    if (path === '/documents') {
      router.push('/family/documents');
    } else if (path === '/memories') {
      router.push('/family/memories');
    } else {
      router.push('/family');
    }
  }

  // Handle arcade deep links
  private handleArcadeDeepLink(path: string | null, params: QueryParams): void {
    if (path === '/claw-quest') {
      router.push('/arcade/claw-quest');
    } else if (path === '/family-fortune') {
      router.push('/arcade/family-fortune');
    } else {
      router.push('/arcade');
    }
  }

  // Handle settings deep links
  private handleSettingsDeepLink(path: string | null, params: QueryParams): void {
    if (path === '/notifications') {
      router.push('/settings/notifications');
    } else if (path === '/security') {
      router.push('/settings/security');
    } else {
      router.push('/settings');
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