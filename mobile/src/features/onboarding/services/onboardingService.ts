import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingFlow, OnboardingProgress, FamilySetupData, FeatureDiscovery } from '../types/onboarding';
import { onboardingFlows } from '../data/onboardingFlows';

const ONBOARDING_STORAGE_KEY = 'nestquest_onboarding_progress';
const FEATURE_DISCOVERY_KEY = 'nestquest_feature_discovery';

class OnboardingService {
  private progress: OnboardingProgress = {
    completedFlows: [],
    completedSteps: {},
    skippedSteps: {},
    lastCompletedDate: '',
    totalTimeSpent: 0,
  };

  private featureDiscovery: FeatureDiscovery[] = [];

  async initialize(): Promise<void> {
    try {
      const [progressData, discoveryData] = await Promise.all([
        AsyncStorage.getItem(ONBOARDING_STORAGE_KEY),
        AsyncStorage.getItem(FEATURE_DISCOVERY_KEY),
      ]);

      if (progressData) {
        this.progress = JSON.parse(progressData);
      }

      if (discoveryData) {
        this.featureDiscovery = JSON.parse(discoveryData);
      }
    } catch (error) {
      console.error('Error loading onboarding data:', error);
    }
  }

  async isOnboardingCompleted(): Promise<boolean> {
    const requiredFlows = ['welcome-flow'];
    return requiredFlows.every(flowId => 
      this.progress.completedFlows.includes(flowId)
    );
  }

  async shouldShowOnboarding(): Promise<boolean> {
    return !(await this.isOnboardingCompleted());
  }

  async getCurrentOnboardingFlow(): Promise<OnboardingFlow | null> {
    // Return the first incomplete required flow
    const requiredFlows = ['welcome-flow', 'feature-discovery'];
    
    for (const flowId of requiredFlows) {
      if (!this.progress.completedFlows.includes(flowId)) {
        const flow = onboardingFlows.find(f => f.id === flowId);
        if (flow) {
          return {
            ...flow,
            currentStepIndex: this.getCurrentStepIndex(flowId),
            isCompleted: false,
          };
        }
      }
    }

    return null;
  }

  async getOnboardingFlow(flowId: string): Promise<OnboardingFlow | null> {
    const flow = onboardingFlows.find(f => f.id === flowId);
    if (!flow) return null;

    return {
      ...flow,
      currentStepIndex: this.getCurrentStepIndex(flowId),
      isCompleted: this.progress.completedFlows.includes(flowId),
    };
  }

  async getAllOnboardingFlows(): Promise<OnboardingFlow[]> {
    return onboardingFlows.map(flow => ({
      ...flow,
      currentStepIndex: this.getCurrentStepIndex(flow.id),
      isCompleted: this.progress.completedFlows.includes(flow.id),
    }));
  }

  async markStepCompleted(flowId: string, stepId: string, timeSpent: number = 0): Promise<void> {
    if (!this.progress.completedSteps[flowId]) {
      this.progress.completedSteps[flowId] = [];
    }

    if (!this.progress.completedSteps[flowId].includes(stepId)) {
      this.progress.completedSteps[flowId].push(stepId);
      this.progress.totalTimeSpent += timeSpent;
      await this.saveProgress();
    }
  }

  async markStepSkipped(flowId: string, stepId: string): Promise<void> {
    if (!this.progress.skippedSteps[flowId]) {
      this.progress.skippedSteps[flowId] = [];
    }

    if (!this.progress.skippedSteps[flowId].includes(stepId)) {
      this.progress.skippedSteps[flowId].push(stepId);
      await this.saveProgress();
    }
  }

  async markFlowCompleted(flowId: string): Promise<void> {
    if (!this.progress.completedFlows.includes(flowId)) {
      this.progress.completedFlows.push(flowId);
      this.progress.lastCompletedDate = new Date().toISOString();
      await this.saveProgress();
    }
  }

  async saveFamilySetup(data: FamilySetupData): Promise<void> {
    try {
      await AsyncStorage.setItem('nestquest_family_setup', JSON.stringify(data));
      console.log('Family setup saved:', data);
    } catch (error) {
      console.error('Error saving family setup:', error);
    }
  }

  async getFamilySetup(): Promise<FamilySetupData | null> {
    try {
      const data = await AsyncStorage.getItem('nestquest_family_setup');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading family setup:', error);
      return null;
    }
  }

  async getOnboardingProgress(): Promise<OnboardingProgress> {
    return this.progress;
  }

  async getFlowProgress(flowId: string): Promise<{
    completed: number;
    total: number;
    percentage: number;
    currentStep: number;
  }> {
    const flow = onboardingFlows.find(f => f.id === flowId);
    if (!flow) {
      return { completed: 0, total: 0, percentage: 0, currentStep: 0 };
    }

    const completedSteps = this.progress.completedSteps[flowId] || [];
    const skippedSteps = this.progress.skippedSteps[flowId] || [];
    const total = flow.steps.length;
    const completed = completedSteps.length + skippedSteps.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    const currentStep = this.getCurrentStepIndex(flowId);

    return { completed, total, percentage, currentStep };
  }

  async resetOnboarding(): Promise<void> {
    this.progress = {
      completedFlows: [],
      completedSteps: {},
      skippedSteps: {},
      lastCompletedDate: '',
      totalTimeSpent: 0,
    };
    await this.saveProgress();
  }

  async resetFlow(flowId: string): Promise<void> {
    this.progress.completedFlows = this.progress.completedFlows.filter(id => id !== flowId);
    delete this.progress.completedSteps[flowId];
    delete this.progress.skippedSteps[flowId];
    await this.saveProgress();
  }

  // Feature Discovery
  async markFeatureDiscovered(featureId: string): Promise<void> {
    const existingFeature = this.featureDiscovery.find(f => f.featureId === featureId);
    
    if (existingFeature) {
      existingFeature.isDiscovered = true;
      existingFeature.discoveryDate = new Date().toISOString();
      existingFeature.usageCount += 1;
      existingFeature.lastUsed = new Date().toISOString();
    } else {
      this.featureDiscovery.push({
        featureId,
        name: this.getFeatureName(featureId),
        description: this.getFeatureDescription(featureId),
        icon: this.getFeatureIcon(featureId),
        category: this.getFeatureCategory(featureId),
        isDiscovered: true,
        discoveryDate: new Date().toISOString(),
        usageCount: 1,
        lastUsed: new Date().toISOString(),
      });
    }

    await this.saveFeatureDiscovery();
  }

  async getFeatureDiscoveryProgress(): Promise<{
    totalFeatures: number;
    discoveredFeatures: number;
    discoveryPercentage: number;
    recentlyDiscovered: FeatureDiscovery[];
  }> {
    const totalFeatures = this.getAllFeatures().length;
    const discoveredFeatures = this.featureDiscovery.filter(f => f.isDiscovered).length;
    const discoveryPercentage = totalFeatures > 0 ? (discoveredFeatures / totalFeatures) * 100 : 0;
    
    const recentlyDiscovered = this.featureDiscovery
      .filter(f => f.isDiscovered && f.discoveryDate)
      .sort((a, b) => new Date(b.discoveryDate!).getTime() - new Date(a.discoveryDate!).getTime())
      .slice(0, 5);

    return {
      totalFeatures,
      discoveredFeatures,
      discoveryPercentage,
      recentlyDiscovered,
    };
  }

  async getRecommendedFeatures(): Promise<FeatureDiscovery[]> {
    const allFeatures = this.getAllFeatures();
    const undiscovered = allFeatures.filter(featureId => 
      !this.featureDiscovery.some(f => f.featureId === featureId && f.isDiscovered)
    );

    // Return top 3 recommended features
    return undiscovered.slice(0, 3).map(featureId => ({
      featureId,
      name: this.getFeatureName(featureId),
      description: this.getFeatureDescription(featureId),
      icon: this.getFeatureIcon(featureId),
      category: this.getFeatureCategory(featureId),
      isDiscovered: false,
      usageCount: 0,
    }));
  }

  // Private methods
  private getCurrentStepIndex(flowId: string): number {
    const completedSteps = this.progress.completedSteps[flowId] || [];
    const skippedSteps = this.progress.skippedSteps[flowId] || [];
    return completedSteps.length + skippedSteps.length;
  }

  private async saveProgress(): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Error saving onboarding progress:', error);
    }
  }

  private async saveFeatureDiscovery(): Promise<void> {
    try {
      await AsyncStorage.setItem(FEATURE_DISCOVERY_KEY, JSON.stringify(this.featureDiscovery));
    } catch (error) {
      console.error('Error saving feature discovery:', error);
    }
  }

  private getAllFeatures(): string[] {
    return [
      'missions', 'budget', 'calendar', 'chat', 'health', 'meals',
      'documents', 'arcade', 'analytics', 'leaderboard', 'settings',
      'profile', 'notifications', 'help'
    ];
  }

  private getFeatureName(featureId: string): string {
    const names: { [key: string]: string } = {
      missions: 'Family Missions',
      budget: 'Budget Management',
      calendar: 'Family Calendar',
      chat: 'Family Chat',
      health: 'Health & Wellness',
      meals: 'Meal Planning',
      documents: 'Family Documents',
      arcade: 'Arcade Room',
      analytics: 'Analytics',
      leaderboard: 'Leaderboard',
      settings: 'Settings',
      profile: 'Profile',
      notifications: 'Notifications',
      help: 'Help Center',
    };
    return names[featureId] || featureId;
  }

  private getFeatureDescription(featureId: string): string {
    const descriptions: { [key: string]: string } = {
      missions: 'Create and complete family tasks with rewards',
      budget: 'Track expenses and manage family finances',
      calendar: 'Organize family schedules and events',
      chat: 'Communicate with family members',
      health: 'Track health records and medications',
      meals: 'Plan meals and create grocery lists',
      documents: 'Store and organize family documents',
      arcade: 'Play games and have fun together',
      analytics: 'View family activity insights',
      leaderboard: 'See family rankings and achievements',
      settings: 'Customize your app experience',
      profile: 'Manage your profile and achievements',
      notifications: 'Stay updated with important alerts',
      help: 'Get help and learn about features',
    };
    return descriptions[featureId] || 'Discover this feature';
  }

  private getFeatureIcon(featureId: string): string {
    const icons: { [key: string]: string } = {
      missions: 'checkmark-circle-outline',
      budget: 'wallet-outline',
      calendar: 'calendar-outline',
      chat: 'chatbubbles-outline',
      health: 'heart-outline',
      meals: 'restaurant-outline',
      documents: 'document-outline',
      arcade: 'game-controller-outline',
      analytics: 'analytics-outline',
      leaderboard: 'trophy-outline',
      settings: 'settings-outline',
      profile: 'person-outline',
      notifications: 'notifications-outline',
      help: 'help-circle-outline',
    };
    return icons[featureId] || 'star-outline';
  }

  private getFeatureCategory(featureId: string): string {
    const categories: { [key: string]: string } = {
      missions: 'productivity',
      budget: 'finance',
      calendar: 'organization',
      chat: 'communication',
      health: 'wellness',
      meals: 'lifestyle',
      documents: 'organization',
      arcade: 'entertainment',
      analytics: 'insights',
      leaderboard: 'gamification',
      settings: 'customization',
      profile: 'personal',
      notifications: 'communication',
      help: 'support',
    };
    return categories[featureId] || 'general';
  }
}

export const onboardingService = new OnboardingService();