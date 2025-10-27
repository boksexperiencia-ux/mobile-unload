export interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image?: string;
  icon?: string;
  component?: string;
  action?: OnboardingAction;
  isRequired: boolean;
  canSkip: boolean;
  estimatedTime?: number; // in minutes
}

export interface OnboardingAction {
  type: 'navigation' | 'form' | 'permission' | 'setup' | 'tutorial';
  target?: string;
  data?: any;
}

export interface OnboardingFlow {
  id: string;
  name: string;
  description: string;
  steps: OnboardingStep[];
  isCompleted: boolean;
  currentStepIndex: number;
  totalEstimatedTime: number;
}

export interface FamilySetupData {
  familyName: string;
  members: FamilyMemberSetup[];
  preferences: FamilyPreferences;
}

export interface FamilyMemberSetup {
  id?: string;
  name: string;
  email: string;
  role: 'parent' | 'guardian' | 'child';
  age?: number;
  avatar?: string;
  invitationSent?: boolean;
}

export interface FamilyPreferences {
  timezone: string;
  currency: string;
  language: string;
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    missions: boolean;
    budget: boolean;
    calendar: boolean;
    chat: boolean;
  };
  privacy: {
    shareLocation: boolean;
    shareActivity: boolean;
    allowInvitations: boolean;
  };
}

export interface OnboardingProgress {
  completedFlows: string[];
  completedSteps: { [flowId: string]: string[] };
  skippedSteps: { [flowId: string]: string[] };
  currentFlow?: string;
  currentStep?: string;
  lastCompletedDate: string;
  totalTimeSpent: number; // in minutes
}

export interface FeatureDiscovery {
  featureId: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  isDiscovered: boolean;
  discoveryDate?: string;
  usageCount: number;
  lastUsed?: string;
}