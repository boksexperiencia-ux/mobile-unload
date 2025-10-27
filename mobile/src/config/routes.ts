export const routes = {
  auth: {
    signIn: '/(auth)/sign-in',
    signUp: '/(auth)/sign-up',
  },
  tabs: {
    dashboard: '/(tabs)/dashboard',
    tasks: '/(tabs)/tasks',
    quests: '/(tabs)/quests',
    achievements: '/(tabs)/achievements',
    store: '/(tabs)/store',
  },
  modals: {
    help: '/(modals)/help',
  },
  // Budget Management
  budget: {
    hub: '/budget-hub',
    transactions: '/transactions',
  },
  // Meal Planning
  meals: {
    planner: '/meal-planner',
    recipeFinder: '/recipe-finder',
    groceryList: '/grocery-list',
  },
  // Health Management
  health: {
    records: '/health-records',
    medicationTracker: '/medication-tracker',
  },
  // Family Management
  family: {
    documents: '/family-documents',
    memories: '/family-memories',
    emergencyContacts: '/emergency-contacts',
  },
  // Entertainment
  entertainment: {
    arcadeRoom: '/arcade-room',
  },
  // Other Features
  analytics: '/analytics',
  leaderboard: '/leaderboard',
  calendar: '/calendar',
  chat: '/chat-dashboard',
} as const;
