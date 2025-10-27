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
  refillReminder?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicationFrequency {
  type: 'daily' | 'weekly' | 'monthly' | 'as_needed' | 'custom';
  times: string[]; // Array of times like ['08:00', '20:00']
  days?: number[]; // Days of week (0-6) for weekly
  interval?: number; // For custom intervals
}

export interface MedicationReminder {
  id: string;
  medicationId: string;
  time: string;
  days: number[];
  isEnabled: boolean;
  lastTaken?: Date;
  skipped: boolean;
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