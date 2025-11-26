/**
 * Transfer Wizard Types
 *
 * Type definitions for the Mental Load Transfer Wizard
 * Following clean code principles with clear, self-documenting interfaces
 */

import type { DelegatedTask } from './index';

/**
 * Wizard step configuration
 */
export interface WizardStep {
  id: string;
  title: string;
  description: string;
  helpText?: string;
  component: string;
  validation: {
    required: string[];
    minSelections?: number;
    customValidation?: (state: TransferWizardState) => boolean;
    errorMessage?: string;
  };
  skippable?: boolean;
}

/**
 * Task item with selection state and mental load score
 */
export interface TaskTransferItem {
  id: string;
  task: DelegatedTask;
  selected: boolean;
  mentalLoadScore: number;
  estimatedTime: number; // in minutes
  category: TaskCategory;
  priority: 'low' | 'medium' | 'high' | 'critical' | 'urgent';
  transferNotes?: string;
  complexity?: 'simple' | 'moderate' | 'complex';
  frequency?: string;
  dependencies?: string[];
}

/**
 * Task categories for grouping
 */
export type TaskCategory =
  | 'Household'
  | 'Childcare'
  | 'Financial'
  | 'Finance'
  | 'Health'
  | 'Appointments'
  | 'Shopping'
  | 'Maintenance'
  | 'Meals'
  | 'Other';

/**
 * Partner capability and availability profile
 */
export interface PartnerProfile {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  currentLoad: number; // 0-100 percentage
  maxCapacity?: number; // Maximum number of tasks that can be handled
  capabilities: PartnerCapability[];
  availability: AvailabilitySchedule;
  experienceLevels: Record<TaskCategory, ExperienceLevel>;
  preferences: PartnerPreferences;
  skills?: Array<{ name?: string; skill?: string; level: ExperienceLevel; lastAssessed?: string; confidence?: number; completedTasks?: number; successRate?: number }>;
  performanceHistory?: {
    tasksCompleted: number;
    averageCompletionTime?: number;
    successRate?: number;
    onTimeRate?: number;
    reliabilityScore?: number;
    qualityScore?: number;
    strongAreas?: string[];
    improvementAreas?: string[];
    recentTasks?: Array<{ taskId: string; completedAt: string; rating?: number }>;
  };
  trainingNeeds?: string[];
}

/**
 * Partner capability assessment
 */
export interface PartnerCapability {
  category: TaskCategory;
  proficiencyLevel: ExperienceLevel;
  preferredTasks: string[];
  dislikedTasks: string[];
  maxCapacity: number; // tasks per week
}

/**
 * Experience level indicators
 */
export type ExperienceLevel =
  | 'beginner'
  | 'intermediate'
  | 'experienced'
  | 'expert'
  | 'advanced';

/**
 * Partner availability schedule
 */
export interface AvailabilitySchedule {
  weeklyHours: number;
  preferredDays?: string[];
  preferredTimes?: TimeSlot[] | Record<string, never>;
  blackoutDates?: Date[];
  timeSlots?: TimeSlot[] | Record<string, never>;
}

/**
 * Time slot for availability
 */
export interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
}

/**
 * Partner preferences for task delegation
 */
export interface PartnerPreferences {
  reminderFrequency?: 'minimal' | 'moderate' | 'frequent' | 'daily' | 'weekly';
  communicationStyle?: 'detailed' | 'brief' | 'visual';
  learningStyle?: 'written' | 'video' | 'hands-on';
  autonomyLevel?: 'guided' | 'semi-autonomous' | 'autonomous';
  maxTasksPerDay?: number;
  preferredCategories?: (TaskCategory | string)[];
  avoidedCategories?: (TaskCategory | string)[];
  avoidCategories?: (TaskCategory | string)[]; // Alias for avoidedCategories
  preferredTimeOfDay?: 'morning' | 'afternoon' | 'evening' | string;
}

/**
 * Task instructions (alias for TransferInstruction)
 */
export type TaskInstructions = TransferInstruction;

/**
 * Generated instructions for handoff
 */
export interface TransferInstruction {
  id: string;
  taskId: string;
  title: string;
  taskTitle?: string;
  steps: InstructionStep[];
  resources: ResourceLink[];
  tips: string[];
  commonMistakes?: string[];
  estimatedDuration: number;
  isTemplate: boolean;
  lastUpdated: string;
  difficultyLevel?: 'easy' | 'moderate' | 'challenging' | 'medium' | 'hard';
  overview?: string;
  customNotes?: string;
}

/**
 * Individual instruction step
 */
export interface InstructionStep {
  order: number;
  title?: string;
  description: string;
  isOptional?: boolean;
  optional?: boolean; // Alias for isOptional
  mediaUrl?: string;
  warningNote?: string;
  completed?: boolean;
}

/**
 * Resource link for instructions
 */
export interface ResourceLink {
  title: string;
  url: string;
  type: 'video' | 'article' | 'document' | 'tool';
  isRequired: boolean;
}

/**
 * Checklist items with completion state
 */
export interface HandoffChecklistItem {
  id?: string;
  taskId?: string;
  title?: string;
  item?: string;
  description: string;
  isCritical?: boolean;
  isCompleted?: boolean;
  completed?: boolean; // Alias for isCompleted
  required?: boolean; // Alias for isCritical
  completedBy?: string;
  completedAt?: string;
  notes?: string;
  order?: number;
  category: 'preparation' | 'communication' | 'resources' | 'follow-up' | 'knowledge' | 'supervision';
}

/**
 * Follow-up reminder for the wizard
 */
export interface WizardFollowUpReminder {
  id: string;
  taskId: string;
  scheduledDate: string;
  type: 'gentle' | 'standard' | 'urgent' | 'check_in' | 'review' | 'handoff_complete';
  message: string;
  description?: string;
  duration?: number;
  isRecurring: boolean;
  recurrencePattern?: RecurrencePattern;
  isCompleted: boolean;
  reminderSettings?: {
    enabled: boolean;
    frequency: string;
    advanceNotice?: number;
  };
}

/**
 * Recurrence pattern for reminders
 */
export interface RecurrencePattern {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number;
  endDate?: string;
  daysOfWeek?: number[];
}

/**
 * Follow-up schedule
 */
export interface FollowUpSchedule {
  id?: string;
  taskId?: string;
  reminders?: WizardFollowUpReminder[];
  escalationRules?: EscalationRule[];
  preferredChannel?: 'push' | 'email' | 'sms' | 'in-app';
  type?: 'gentle' | 'standard' | 'urgent' | 'check_in' | 'review' | 'handoff_complete';
  reminderType?: 'gentle' | 'standard' | 'urgent' | 'check_in' | 'review' | 'handoff_complete';
  scheduledDate?: string;
  duration?: number;
  description?: string;
  message?: string;
  status?: string;
  isRecurring?: boolean;
  isCompleted?: boolean;
  participants?: string[];
  reminderSettings?: {
    enabled: boolean;
    frequency?: string;
    advanceNotice?: number;
    reminderType?: string;
  };
}

/**
 * Escalation rules for follow-ups
 */
export interface EscalationRule {
  triggerAfterDays: number;
  action: 'notify-partner' | 'notify-delegator' | 'auto-reassign' | 'create-urgent';
  message?: string;
}

/**
 * Transfer progress tracking
 */
export interface TransferProgress {
  startedAt: string;
  lastUpdatedAt: string;
  completedSteps: number[];
  blockers: string[];
  notes: string[];
  estimatedCompletion?: string;
}

/**
 * Main state interface for the transfer wizard
 */
export interface TransferWizardState {
  currentStep: number;
  totalSteps: number;
  selectedTasks: TaskTransferItem[];
  selectedPartner: PartnerProfile | null;
  instructions: TransferInstruction[];
  checklist: HandoffChecklistItem[];
  followUps: WizardFollowUpReminder[];
  templates: TransferInstruction[];
  estimatedMentalLoadReduction: number;
  estimatedTimeReclaimed: number;
  transferProgress: TransferProgress;
}

/**
 * Wizard steps configuration
 */
export const WIZARD_STEPS: WizardStep[] = [
  {
    id: 'task-selection',
    title: 'Select Tasks to Transfer',
    description: 'Choose which tasks you want to delegate to your partner',
    helpText: 'Select tasks that are taking up your mental space. We\'ll calculate how much mental load this will reduce.',
    component: 'TaskSelection',
    validation: {
      required: ['selectedTasks'],
      minSelections: 1,
      customValidation: (state) => state.selectedTasks.some(t => t.selected),
      errorMessage: 'Please select at least one task to transfer'
    },
    skippable: false
  },
  {
    id: 'partner-assessment',
    title: 'Choose Your Partner',
    description: 'Select who will take over these tasks',
    helpText: 'We\'ll assess their current workload and match tasks to their skills.',
    component: 'PartnerAssessment',
    validation: {
      required: ['selectedPartner'],
      customValidation: (state) => state.selectedPartner !== null,
      errorMessage: 'Please select a partner for the task transfer'
    },
    skippable: false
  },
  {
    id: 'instruction-generator',
    title: 'Create Instructions',
    description: 'Generate clear handoff instructions',
    helpText: 'We\'ll auto-generate instructions based on your tasks. You can edit them as needed.',
    component: 'InstructionGenerator',
    validation: {
      required: ['instructions'],
      customValidation: (state) => state.instructions.length > 0,
      errorMessage: 'Please create instructions for at least one task'
    },
    skippable: false
  },
  {
    id: 'handoff-checklist',
    title: 'Handoff Checklist',
    description: 'Ensure a smooth transition',
    helpText: 'Complete critical items to ensure your partner has everything they need.',
    component: 'HandoffChecklist',
    validation: {
      required: ['checklist'],
      customValidation: (state) => {
        const criticalItems = state.checklist.filter(item => item.isCritical);
        return criticalItems.every(item => item.isCompleted);
      },
      errorMessage: 'Please complete all critical checklist items'
    },
    skippable: false
  },
  {
    id: 'follow-up-scheduler',
    title: 'Schedule Follow-ups',
    description: 'Set reminder preferences',
    helpText: 'Optional: Schedule reminders to check on task progress.',
    component: 'FollowUpScheduler',
    validation: {
      required: [],
      customValidation: () => true
    },
    skippable: true
  },
  {
    id: 'review-confirm',
    title: 'Review & Confirm',
    description: 'Final review before transfer',
    helpText: 'Review your selections and confirm the transfer.',
    component: 'ReviewConfirm',
    validation: {
      required: [],
      customValidation: () => true
    },
    skippable: false
  }
];