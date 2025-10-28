import { NavigatorScreenParams } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Root Navigator Types
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<DrawerParamList>;
  Modal: NavigatorScreenParams<ModalStackParamList>;
};

// Auth Stack Types
export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  Onboarding: undefined;
};

// Drawer Navigator Types
export type DrawerParamList = {
  HomeTabs: NavigatorScreenParams<HomeTabParamList>;
  BudgetHub: NavigatorScreenParams<BudgetStackParamList>;
  Calendar: NavigatorScreenParams<CalendarStackParamList>;
  Chat: NavigatorScreenParams<ChatStackParamList>;
  MealPlanning: NavigatorScreenParams<MealPlanningStackParamList>;
  Health: NavigatorScreenParams<HealthStackParamList>;
  Family: NavigatorScreenParams<FamilyStackParamList>;
  Arcade: NavigatorScreenParams<ArcadeStackParamList>;
  Analytics: NavigatorScreenParams<AnalyticsStackParamList>;
  Leaderboard: undefined;
  Notifications: NavigatorScreenParams<NotificationStackParamList>;
  Help: NavigatorScreenParams<HelpStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

// Home Tab Navigator Types
export type HomeTabParamList = {
  Dashboard: undefined;
  Tasks: undefined;
  Calendar: undefined;
  Chat: undefined;
  Profile: undefined;
};

// Feature Stack Types
export type BudgetStackParamList = {
  BudgetHub: undefined;
  Transactions: undefined;
  AddTransaction: undefined;
  BudgetGoals: undefined;
  CreateGoal: undefined;
  Reports: undefined;
  BudgetSettings: undefined;
  Renewals: undefined;
  RenewalDetail: { renewalId: string };

  RenewalAlerts: undefined;
};

export type CalendarStackParamList = {
  CalendarView: undefined;
  EventDetail: { eventId: string };
  CreateEvent: undefined;
  EditEvent: { eventId: string };
  Reminders: undefined;
  CalendarSettings: undefined;
};

export type ChatStackParamList = {
  ChatDashboard: undefined;
  ChannelList: undefined;
  ChatRoom: { channelId: string };
  CreateChannel: undefined;
  ChannelSettings: { channelId: string };
  MessageSearch: undefined;
  ChatSettings: undefined;
};

export type MealPlanningStackParamList = {
  MealPlanner: undefined;
  RecipeFinder: undefined;
  RecipeDetail: { recipeId: string };
  GroceryList: undefined;
  PantryManagement: undefined;
  RecipeFavorites: undefined;
};

export type HealthStackParamList = {
  HealthRecords: undefined;
  MedicationTracker: undefined;
  MedicineCabinet: undefined;
  MemberHealthProfile: { memberId: string };
  HealthAnalytics: undefined;
  EmergencyContacts: undefined;
};

export type FamilyStackParamList = {
  FamilyDocuments: undefined;
  FamilyMemories: undefined;
  FamilyTimeline: undefined;
  EmergencyContacts: undefined;
  LocationTracker: undefined;
  InsuranceManagement: undefined;
  TravelPlanner: undefined;
  PetCare: undefined;
};

export type ArcadeStackParamList = {
  ArcadeDashboard: undefined;
  ClawQuest: undefined;
  FamilyFortune: undefined;
  SpinAndBuild: undefined;
  QuestDice: undefined;
};

export type AnalyticsStackParamList = {
  AnalyticsDashboard: undefined;
  FamilyInsights: undefined;
  PerformanceMetrics: undefined;
};

export type NotificationStackParamList = {
  NotificationCenter: undefined;
  NotificationSettings: undefined;
};

export type HelpStackParamList = {
  HelpCenter: undefined;
  FAQ: undefined;
  ContactSupport: undefined;
};

export type SettingsStackParamList = {
  GeneralSettings: undefined;
  NotificationSettings: undefined;
  SecuritySettings: undefined;
  AccessibilitySettings: undefined;
  ParentalControls: undefined;
  ThemeSettings: undefined;
  LanguageSettings: undefined;
  DataSync: undefined;
  AccountSettings: undefined;
  FamilySettings: undefined;
  PrivacySettings: undefined;
  AboutApp: undefined;
};

export type ProfileStackParamList = {
  UserProfile: undefined;
  EditProfile: undefined;
  AvatarStore: undefined;
  Achievements: undefined;
  Statistics: undefined;
  ProfileSettings: undefined;
};

// Modal Stack Types
export type ModalStackParamList = {
  CreateMission: undefined;
  AddTransaction: undefined;
  CreateEvent: undefined;
  QuickActions: undefined;
  EmergencyContacts: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> = StackScreenProps<
  RootStackParamList,
  T
>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = StackScreenProps<
  AuthStackParamList,
  T
>;

export type DrawerScreenProps<T extends keyof DrawerParamList> = DrawerScreenProps<
  DrawerParamList,
  T
>;

export type HomeTabScreenProps<T extends keyof HomeTabParamList> = BottomTabScreenProps<
  HomeTabParamList,
  T
>;

// Navigation Props
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}