// Supported languages
export type SupportedLanguage = 'en' | 'es' | 'fr';

// Language configuration
export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

// Translation namespaces
export type TranslationNamespace =
  | 'common'
  | 'navigation'
  | 'missions'
  | 'family'
  | 'gamification'
  | 'budget'
  | 'health'
  | 'errors';

// Translation resources structure
export interface TranslationResources {
  common: CommonTranslations;
  navigation: NavigationTranslations;
  missions: MissionTranslations;
  family: FamilyTranslations;
  gamification: GamificationTranslations;
  budget: BudgetTranslations;
  health: HealthTranslations;
  errors: ErrorTranslations;
}

// Common translations interface
export interface CommonTranslations {
  buttons: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    back: string;
    next: string;
    finish: string;
    confirm: string;
    close: string;
    retry: string;
    refresh: string;
  };
  labels: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    description: string;
    title: string;
    date: string;
    time: string;
    status: string;
    priority: string;
    category: string;
    search: string;
    filter: string;
    sort: string;
  };
  status: {
    loading: string;
    success: string;
    error: string;
    pending: string;
    completed: string;
    cancelled: string;
    active: string;
    inactive: string;
  };
  time: {
    now: string;
    today: string;
    yesterday: string;
    tomorrow: string;
    thisWeek: string;
    lastWeek: string;
    nextWeek: string;
    thisMonth: string;
    lastMonth: string;
    nextMonth: string;
  };
}

// Navigation translations interface
export interface NavigationTranslations {
  tabs: {
    dashboard: string;
    tasks: string;
    quests: string;
    achievements: string;
    store: string;
    profile: string;
    settings: string;
  };
  screens: {
    home: string;
    missions: string;
    family: string;
    calendar: string;
    chat: string;
    analytics: string;
    leaderboard: string;
    budgetHub: string;
    mealPlanner: string;
    healthRecords: string;
    arcadeRoom: string;
  };
  drawer: {
    budgetManagement: string;
    mealPlanning: string;
    healthManagement: string;
    familyManagement: string;
    entertainment: string;
  };
}

// Mission translations interface
export interface MissionTranslations {
  title: string;
  create: {
    title: string;
    form: {
      title: string;
      description: string;
      difficulty: string;
      reward: string;
      dueDate: string;
      assignedMembers: string;
      recurring: string;
    };
    difficulty: {
      easy: string;
      medium: string;
      hard: string;
      expert: string;
    };
  };
  status: {
    draft: string;
    active: string;
    completed: string;
    cancelled: string;
    overdue: string;
  };
  actions: {
    complete: string;
    assign: string;
    edit: string;
    delete: string;
    duplicate: string;
  };
  rewards: {
    xp: string;
    tickets: string;
    bonus: string;
  };
}

// Family translations interface
export interface FamilyTranslations {
  title: string;
  members: {
    title: string;
    add: string;
    invite: string;
    roles: {
      parent: string;
      child: string;
      guardian: string;
    };
  };
  settings: {
    title: string;
    allowChildrenToCreateMissions: string;
    requireParentApproval: string;
    maxMissionsPerChild: string;
    xpMultiplier: string;
  };
  stats: {
    totalMembers: string;
    totalXP: string;
    completedMissions: string;
    achievements: string;
  };
}

// Gamification translations interface
export interface GamificationTranslations {
  achievements: {
    title: string;
    unlocked: string;
    locked: string;
    progress: string;
    categories: {
      mission: string;
      streak: string;
      milestone: string;
      collaboration: string;
      seasonal: string;
    };
    rarity: {
      common: string;
      rare: string;
      epic: string;
      legendary: string;
    };
  };
  rewards: {
    title: string;
    store: string;
    purchase: string;
    redeem: string;
    categories: {
      privilege: string;
      item: string;
      experience: string;
      digital: string;
    };
  };
  levels: {
    current: string;
    next: string;
    progress: string;
    xpToNext: string;
  };
}

// Budget translations interface
export interface BudgetTranslations {
  title: string;
  overview: {
    income: string;
    expenses: string;
    balance: string;
    savings: string;
  };
  transactions: {
    title: string;
    add: string;
    categories: string;
    amount: string;
    description: string;
    date: string;
  };
  goals: {
    title: string;
    create: string;
    target: string;
    current: string;
    deadline: string;
  };
}

// Health translations interface
export interface HealthTranslations {
  title: string;
  records: {
    title: string;
    add: string;
    medical: string;
    appointments: string;
    vaccinations: string;
  };
  medications: {
    title: string;
    add: string;
    name: string;
    dosage: string;
    frequency: string;
    reminders: string;
  };
  appointments: {
    title: string;
    schedule: string;
    doctor: string;
    date: string;
    time: string;
    notes: string;
  };
}

// Error translations interface
export interface ErrorTranslations {
  validation: {
    required: string;
    email: string;
    minLength: string;
    maxLength: string;
    numeric: string;
    positive: string;
  };
  network: {
    offline: string;
    timeout: string;
    serverError: string;
    notFound: string;
    unauthorized: string;
    forbidden: string;
  };
  generic: {
    somethingWentWrong: string;
    tryAgain: string;
    contactSupport: string;
  };
}

// i18n configuration interface
export interface I18nConfig {
  defaultLanguage: SupportedLanguage;
  fallbackLanguage: SupportedLanguage;
  supportedLanguages: LanguageConfig[];
  namespaces: TranslationNamespace[];
  interpolation: {
    escapeValue: boolean;
  };
  detection: {
    order: string[];
    caches: string[];
  };
}