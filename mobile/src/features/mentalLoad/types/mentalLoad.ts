/**
 * Mental Load Analysis Types
 * Core type definitions for the personal mental load tracking system
 */

export type MentalLoadCategory =
  | 'remembering'
  | 'deciding'
  | 'planning'
  | 'monitoring'
  | 'preventing'
  | 'emotional'
  | 'administrative'
  | 'maintenance';

export type CaptureMethod = 'voice' | 'quick' | 'counter' | 'manual' | 'batch';

export type StressLevel = 1 | 2 | 3 | 4 | 5;
export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface MentalLoadEntry {
  id: string;
  userId: string;
  timestamp: Date;
  category: MentalLoadCategory;
  subcategory?: string;
  description: string;
  captureMethod: CaptureMethod;
  stressLevel?: StressLevel;
  energyLevel?: EnergyLevel;
  duration?: number; // minutes spent on this mental work
  context: {
    location?: 'home' | 'work' | 'school' | 'transit' | 'other';
    trigger?: string;
    timeOfDay: 'early_morning' | 'morning' | 'afternoon' | 'evening' | 'night';
    dayType: 'weekday' | 'weekend' | 'holiday';
  };
  tags: string[];
  sentiment?: 'positive' | 'neutral' | 'negative';
  isProcessed: boolean;
  aiInsights?: {
    suggestedCategory?: MentalLoadCategory;
    confidence: number;
    patterns: string[];
  };
}

export interface QuickLogTemplate {
  id: string;
  label: string;
  icon: string;
  category: MentalLoadCategory;
  defaultDescription: string;
  stressLevel?: StressLevel;
}

export interface MentalLoadScore {
  date: Date;
  score: number; // 0-100
  components: {
    volume: number;      // How many mental tasks
    complexity: number;  // How complex/difficult
    stress: number;      // Associated stress level
    duration: number;    // Time spent on mental work
    variety: number;     // Number of different categories
  };
  breakdown: CategoryBreakdown[];
  insights: DailyInsight[];
  comparison: {
    yesterday: number;
    lastWeek: number;
    average: number;
  };
}

export interface CategoryBreakdown {
  category: MentalLoadCategory;
  count: number;
  percentage: number;
  totalMinutes: number;
  averageStress: number;
  topSubcategories: string[];
  trend: 'increasing' | 'stable' | 'decreasing';
}

export interface DailyInsight {
  id: string;
  type: 'pattern' | 'alert' | 'achievement' | 'suggestion';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionable: boolean;
  action?: {
    label: string;
    type: 'navigate' | 'external' | 'dismiss';
    target?: string;
  };
}

export interface TimePattern {
  hour: number;
  intensity: number; // 0-100
  categories: MentalLoadCategory[];
  typicalTasks: string[];
}

export interface WeeklyPattern {
  dayOfWeek: number; // 0-6
  averageScore: number;
  peakHours: number[];
  dominantCategories: MentalLoadCategory[];
  recurringTasks: string[];
}

export interface MonthlyTrend {
  month: string;
  year: number;
  averageScore: number;
  totalEntries: number;
  categoryDistribution: Record<MentalLoadCategory, number>;
  topInsights: string[];
  improvements: string[];
  challenges: string[];
}

export interface Recommendation {
  id: string;
  type: 'automate' | 'delegate' | 'eliminate' | 'optimize' | 'batch';
  category: MentalLoadCategory;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
  estimatedReduction: number; // percentage
  steps: ActionStep[];
  examples: string[];
  successStories?: string[];
  status: 'new' | 'viewed' | 'accepted' | 'completed' | 'dismissed';
  acceptedDate?: Date;
  completedDate?: Date;
}

export interface ActionStep {
  order: number;
  description: string;
  isComplete: boolean;
  resources?: {
    type: 'article' | 'app' | 'video' | 'template';
    title: string;
    url: string;
  }[];
}

export interface Reflection {
  id: string;
  date: Date;
  type: 'daily' | 'weekly' | 'monthly';
  prompts: ReflectionPrompt[];
  mood?: 'hopeful' | 'overwhelmed' | 'neutral' | 'accomplished' | 'frustrated';
  freeText?: string;
  insights: string[];
  celebrations: string[];
  challenges: string[];
  nextSteps: string[];
}

export interface ReflectionPrompt {
  question: string;
  answer: string;
  category?: MentalLoadCategory;
}

export interface ProgressMetric {
  date: Date;
  metric: string;
  value: number;
  unit: string;
  trend: 'improving' | 'stable' | 'declining';
  context: string;
}

export interface VoiceEntry {
  id: string;
  audioUrl?: string;
  transcript: string;
  duration: number; // seconds
  timestamp: Date;
  processed: boolean;
  entries?: MentalLoadEntry[]; // Extracted entries after processing
  rawSentiment?: 'positive' | 'neutral' | 'negative';
  keyPhrases?: string[];
}

export interface MentalLoadStats {
  today: {
    score: number;
    entries: number;
    decisions: number;
    preventions: number;
    topCategory: MentalLoadCategory;
    comparedToYesterday: 'higher' | 'lower' | 'same';
  };
  week: {
    averageScore: number;
    totalEntries: number;
    busiestDay: string;
    lightestDay: string;
    topCategories: MentalLoadCategory[];
    successfulInterventions: number;
  };
  month: {
    averageScore: number;
    trend: 'improving' | 'stable' | 'worsening';
    implementedRecommendations: number;
    reducedCategories: MentalLoadCategory[];
    celebrations: string[];
  };
}

export interface UserPreferences {
  captureReminders: {
    enabled: boolean;
    times: string[]; // HH:MM format
    frequency: 'hourly' | 'custom' | 'smart';
  };
  reflection: {
    dailyEnabled: boolean;
    dailyTime: string;
    weeklyEnabled: boolean;
    weeklyDay: number;
    weeklyTime: string;
  };
  insights: {
    showStressCorrelation: boolean;
    showPredictions: boolean;
    detailLevel: 'basic' | 'detailed' | 'advanced';
  };
  privacy: {
    localOnly: boolean;
    encryptBackup: boolean;
    shareAnonymousData: boolean;
  };
  quickLogs: QuickLogTemplate[];
  customCategories: {
    name: string;
    icon: string;
    color: string;
  }[];
}

export interface MentalLoadSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  entries: MentalLoadEntry[];
  totalDecisions: number;
  peakStress: StressLevel;
  dominantCategory: MentalLoadCategory;
  notes?: string;
}

export interface ComparisonData {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  trend: 'improving' | 'stable' | 'worsening';
  interpretation: string;
}

export interface CategoryInsight {
  category: MentalLoadCategory;
  insight: string;
  dataPoints: {
    label: string;
    value: number | string;
  }[];
  suggestions: string[];
  relatedRecommendations: string[]; // Recommendation IDs
}

export interface PredictiveAlert {
  id: string;
  type: 'high_load_expected' | 'pattern_detected' | 'intervention_suggested';
  title: string;
  message: string;
  predictedTime?: Date;
  confidence: number; // 0-1
  preventiveActions: string[];
  dismissed: boolean;
}