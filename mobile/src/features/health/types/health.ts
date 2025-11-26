export interface HealthRecord {
  id: string;
  familyMemberId: string;
  type: 'medical' | 'dental' | 'vision' | 'mental_health' | 'emergency';
  title: string;
  description: string;
  date: Date;
  provider: string;
  notes?: string;
  attachments?: string[];
  tags: string[];
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Medication {
  id: string;
  familyMemberId: string;
  name: string;
  dosage: string;
  frequency: MedicationFrequency;
  startDate: Date;
  endDate?: Date;
  instructions: string;
  prescribedBy: string;
  sideEffects?: string[];
  reminders: MedicationReminder[];
  isActive: boolean;
  refillReminder?: RefillReminder;
  medicationProfile?: MedicationProfile;
  adherenceTracking?: AdherenceTracking;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicationProfile {
  id: string;
  medicationType: 'prescription' | 'over-the-counter' | 'supplement' | 'vitamin';
  strength: string;
  unit: string; // mg, ml, tablets, etc.
  form: 'tablet' | 'capsule' | 'liquid' | 'injection' | 'patch' | 'inhaler' | 'drops' | 'cream' | 'other';
  color?: string;
  shape?: string;
  manufacturer?: string;
  genericName?: string;
  brandName?: string;
  barcode?: string;
  ndc?: string; // National Drug Code
  rxNumber?: string; // Prescription number
  pharmacy?: {
    name: string;
    phone: string;
    address?: string;
  };
  foodRequirements?: 'with_food' | 'without_food' | 'no_requirement';
  storageInstructions?: string;
  warnings?: string[];
  interactions?: string[];
}

export interface MedicationFrequency {
  type: 'daily' | 'weekly' | 'monthly' | 'as_needed' | 'custom' | 'recurring_template';
  times: string[]; // Array of times like ['08:00', '20:00']
  days?: number[]; // Days of week (0-6) for weekly
  interval?: number; // For custom intervals (e.g., every 4 hours)
  intervalUnit?: 'hours' | 'days' | 'weeks';
  template?: ReminderTemplate;
  smartTiming?: SmartTimingPreferences;
}

export interface ReminderTemplate {
  id: string;
  name: string;
  description: string;
  scheduleType: 'twice_daily' | 'three_times_daily' | 'four_times_daily' |
                'every_4_hours' | 'every_6_hours' | 'every_8_hours' |
                'morning_evening' | 'with_meals' | 'bedtime' | 'custom';
  defaultTimes: string[];
  isSystemTemplate: boolean;
  createdBy?: string;
}

export interface SmartTimingPreferences {
  enabled: boolean;
  wakeUpTime?: string; // HH:MM format
  bedTime?: string; // HH:MM format
  mealTimes?: {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
  };
  avoidNotificationFatigue: boolean;
  minimumIntervalMinutes?: number;
  adjustForTimeZone: boolean;
  considerWorkSchedule?: {
    workDays: number[];
    workStartTime: string;
    workEndTime: string;
  };
}

export interface MedicationReminder {
  id: string;
  medicationId: string;
  time: string;
  days: number[];
  isEnabled: boolean;
  lastTaken?: Date;
  skipped: boolean;
  snoozedUntil?: Date;
  takenAt?: Date;
  notes?: string;
  confirmedBy?: string; // Family member who confirmed
  method?: 'manual' | 'notification' | 'auto';
}

export interface RefillReminder {
  enabled: boolean;
  pillCount?: number;
  pillsRemaining?: number;
  refillDate?: Date;
  lastRefillDate?: Date;
  daysBeforeReminder: number;
  autoCalculate: boolean;
  prescriptionRefillsRemaining?: number;
  preferredPharmacy?: string;
  notes?: string;
}

export interface AdherenceTracking {
  overallAdherence: number; // Percentage 0-100
  last7DaysAdherence: number;
  last30DaysAdherence: number;
  streak: {
    current: number;
    longest: number;
    lastBroken?: Date;
  };
  missedDoses: MissedDose[];
  takenDoses: TakenDose[];
  patterns?: AdherencePattern[];
}

export interface MissedDose {
  id: string;
  medicationId: string;
  scheduledTime: Date;
  reason?: 'forgot' | 'unavailable' | 'side_effects' | 'felt_better' | 'other';
  notes?: string;
}

export interface TakenDose {
  id: string;
  medicationId: string;
  scheduledTime: Date;
  takenTime: Date;
  confirmedBy: string;
  method: 'manual' | 'notification' | 'auto';
  notes?: string;
}

export interface AdherencePattern {
  type: 'consistent_missed_time' | 'weekend_skips' | 'improving' | 'declining';
  confidence: number; // 0-1
  description: string;
  recommendation?: string;
}

export interface MedicationHistory {
  id: string;
  medicationId: string;
  familyMemberId: string;
  action: 'started' | 'stopped' | 'paused' | 'resumed' | 'refilled' | 'dose_changed' | 'schedule_changed';
  date: Date;
  previousValue?: any;
  newValue?: any;
  reason?: string;
  notes?: string;
  recordedBy: string;
}

export interface FamilyMemberMedicationProfile {
  familyMemberId: string;
  memberName: string;
  memberAge?: number;
  memberType: 'adult' | 'teen' | 'child' | 'infant' | 'senior';
  allergies?: string[];
  conditions?: string[];
  medications: Medication[];
  medicationHistory: MedicationHistory[];
  preferences?: {
    reminderSound?: string;
    reminderVibration?: boolean;
    preferredReminderTimes?: string[];
    caregiverNotifications?: boolean;
    caregiverIds?: string[];
  };
  emergencyInfo?: {
    primaryDoctor?: string;
    doctorPhone?: string;
    preferredHospital?: string;
    insuranceInfo?: string;
  };
}

export interface EmergencyContact {
  id: string;
  familyId: string;
  name: string;
  relationship: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  isPrimary: boolean;
  medicalInfo?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthGoal {
  id: string;
  familyMemberId: string;
  title: string;
  description: string;
  category: 'fitness' | 'nutrition' | 'mental_health' | 'sleep' | 'medical';
  targetValue: number;
  currentValue: number;
  unit: string;
  targetDate: Date;
  frequency: 'daily' | 'weekly' | 'monthly';
  isActive: boolean;
  progress: HealthGoalProgress[];
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthGoalProgress {
  id: string;
  goalId: string;
  value: number;
  date: Date;
  notes?: string;
}

export interface WellnessActivity {
  id: string;
  familyMemberId: string;
  type: 'exercise' | 'meditation' | 'sleep' | 'nutrition' | 'checkup';
  title: string;
  duration?: number; // in minutes
  calories?: number;
  notes?: string;
  date: Date;
  mood?: number; // 1-5 scale
  tags: string[];
}

export interface HealthAnalytics {
  memberId: string;
  period: 'week' | 'month' | 'year';
  medicationCompliance: number;
  goalProgress: { [goalId: string]: number };
  wellnessScore: number;
  activitiesCount: number;
  upcomingAppointments: number;
  overdueReminders: number;
}

export interface CreateHealthRecordRequest {
  familyMemberId: string;
  type: HealthRecord['type'];
  title: string;
  description: string;
  date: Date;
  provider: string;
  notes?: string;
  tags: string[];
  isPrivate: boolean;
}

export interface CreateMedicationRequest {
  familyMemberId: string;
  name: string;
  dosage: string;
  frequency: MedicationFrequency;
  startDate: Date;
  endDate?: Date;
  instructions: string;
  prescribedBy: string;
  sideEffects?: string[];
  reminders: Omit<MedicationReminder, 'id' | 'medicationId'>[];
  medicationProfile?: Omit<MedicationProfile, 'id'>;
  refillReminder?: RefillReminder;
  smartTimingEnabled?: boolean;
}

export interface UpdateMedicationRequest {
  id: string;
  updates: Partial<Medication>;
}

export interface RecordMedicationTakenRequest {
  medicationId: string;
  reminderId: string;
  takenTime: Date;
  confirmedBy: string;
  notes?: string;
  method: 'manual' | 'notification' | 'auto';
}

export interface RecordMissedDoseRequest {
  medicationId: string;
  scheduledTime: Date;
  reason?: 'forgot' | 'unavailable' | 'side_effects' | 'felt_better' | 'other';
  notes?: string;
}

export interface MedicationDashboardData {
  todaysMedications: {
    morning: MedicationScheduleItem[];
    afternoon: MedicationScheduleItem[];
    evening: MedicationScheduleItem[];
    night: MedicationScheduleItem[];
  };
  upcomingDoses: MedicationScheduleItem[];
  missedDoses: MedicationScheduleItem[];
  refillAlerts: RefillAlert[];
  adherenceStats: {
    todayAdherence: number;
    weekAdherence: number;
    currentStreak: number;
  };
  familyMemberStats: {
    memberId: string;
    memberName: string;
    medicationCount: number;
    todaysDoses: number;
    completedDoses: number;
  }[];
}

export interface MedicationScheduleItem {
  medicationId: string;
  medicationName: string;
  dosage: string;
  time: string;
  familyMemberId: string;
  familyMemberName: string;
  status: 'pending' | 'taken' | 'missed' | 'snoozed';
  reminderId?: string;
  takenAt?: Date;
  confirmedBy?: string;
  medicationProfile?: MedicationProfile;
  instructions?: string;
}

export interface RefillAlert {
  medicationId: string;
  medicationName: string;
  familyMemberId: string;
  familyMemberName: string;
  pillsRemaining: number;
  daysRemaining: number;
  refillDate: Date;
  pharmacy?: {
    name: string;
    phone: string;
  };
  urgency: 'low' | 'medium' | 'high';
}

export interface CreateEmergencyContactRequest {
  familyId: string;
  name: string;
  relationship: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  isPrimary: boolean;
  medicalInfo?: string;
  notes?: string;
}

export interface CreateHealthGoalRequest {
  familyMemberId: string;
  title: string;
  description: string;
  category: HealthGoal['category'];
  targetValue: number;
  unit: string;
  targetDate: Date;
  frequency: HealthGoal['frequency'];
}

export interface UpdateHealthGoalProgressRequest {
  goalId: string;
  value: number;
  date: Date;
  notes?: string;
}