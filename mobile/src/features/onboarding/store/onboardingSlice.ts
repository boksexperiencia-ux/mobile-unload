import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MentalLoadCategory } from '../../mentalLoad/store/mentalLoadSlice';

// Quiz Types
export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  description?: string;
  type: 'single' | 'multiple' | 'scale' | 'time';
  options?: QuizOption[];
  scale?: {
    min: number;
    max: number;
    step: number;
    labels?: { [key: number]: string };
  };
  weight: number; // How much this question contributes to mental load
  dependencies?: string[]; // Question IDs that must be answered first
  condition?: QuizCondition; // Show only if condition is met
}

export interface QuizOption {
  id: string;
  text: string;
  value: string | number;
  loadImpact: number; // Impact on mental load score (0-10)
  categories?: string[]; // Which mental load categories this affects
}

export interface QuizCondition {
  questionId: string;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan';
  value: any;
}

export interface QuizAnswer {
  questionId: string;
  answer: string | string[] | number;
  timestamp: string;
  loadContribution: number;
  affectedCategories: string[];
}

export interface MentalLoadQuizResult {
  totalScore: number;
  categoryScores: { [categoryId: string]: number };
  recommendations: string[];
  suggestedDelegations: string[];
  automationOpportunities: string[];
  partnerDiscussionPoints: string[];
}

// Partner Invitation Types
export interface PartnerInvitation {
  id: string;
  email: string;
  phoneNumber?: string;
  name?: string;
  role: 'partner' | 'co-parent' | 'caregiver' | 'helper';
  invitationCode: string;
  sentAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  acceptedAt?: string;
  method: 'email' | 'sms' | 'link';
}

// Delegation Preferences Types
export interface DelegationPreference {
  categoryId: string;
  willingToDelegate: boolean;
  preferredDelegatee?: string;
  frequency: 'always' | 'sometimes' | 'rarely' | 'never';
  notes?: string;
}

// Automation Configuration Types
export interface AutomationSuggestion {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedTimeSaved: number; // minutes per week
  difficulty: 'easy' | 'medium' | 'hard';
  tools?: string[];
  cost?: 'free' | 'low' | 'medium' | 'high';
  selected: boolean;
  priority: number;
}

// Onboarding State
export interface OnboardingState {
  // Overall Progress
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  skippedSteps: string[];
  isCompleted: boolean;
  startedAt?: string;
  completedAt?: string;

  // Mental Load Assessment
  quizQuestions: QuizQuestion[];
  quizAnswers: QuizAnswer[];
  quizResult?: MentalLoadQuizResult;
  assessmentCompleted: boolean;

  // Partner Setup
  partnerInvitations: PartnerInvitation[];
  hasPartner: boolean;
  partnerOnboarded: boolean;

  // Delegation Preferences
  delegationPreferences: DelegationPreference[];
  delegationSetupCompleted: boolean;

  // Automation Configuration
  automationSuggestions: AutomationSuggestion[];
  selectedAutomations: string[];
  automationSetupCompleted: boolean;

  // User Preferences
  userPreferences: {
    notificationTime?: string;
    weeklyReviewDay?: string;
    language?: string;
    theme?: 'light' | 'dark' | 'auto';
    mentalLoadThreshold?: number;
  };

  // UI State
  isLoading: boolean;
  error: string | null;
  showSkipDialog: boolean;
  currentQuestionIndex: number;
}

// Initial quiz questions
const defaultQuizQuestions: QuizQuestion[] = [
  // Household Management
  {
    id: 'q1',
    category: 'household',
    question: 'How often do you think about household tasks (cleaning, organizing, repairs)?',
    type: 'single',
    weight: 2,
    options: [
      { id: 'q1_1', text: 'Constantly throughout the day', value: 'constant', loadImpact: 10, categories: ['household'] },
      { id: 'q1_2', text: 'Several times a day', value: 'several', loadImpact: 7, categories: ['household'] },
      { id: 'q1_3', text: 'Once or twice a day', value: 'occasional', loadImpact: 4, categories: ['household'] },
      { id: 'q1_4', text: 'Rarely', value: 'rare', loadImpact: 1, categories: ['household'] },
    ],
  },
  {
    id: 'q2',
    category: 'household',
    question: 'Who typically manages the household schedule and appointments?',
    type: 'single',
    weight: 3,
    options: [
      { id: 'q2_1', text: 'Mostly me', value: 'me', loadImpact: 9, categories: ['household', 'planning'] },
      { id: 'q2_2', text: 'Shared equally', value: 'shared', loadImpact: 5, categories: ['household', 'planning'] },
      { id: 'q2_3', text: 'Mostly my partner', value: 'partner', loadImpact: 2, categories: ['household', 'planning'] },
      { id: 'q2_4', text: 'Not applicable', value: 'na', loadImpact: 0, categories: [] },
    ],
  },

  // Childcare
  {
    id: 'q3',
    category: 'childcare',
    question: 'Do you have children living at home?',
    type: 'single',
    weight: 1,
    options: [
      { id: 'q3_1', text: 'Yes', value: 'yes', loadImpact: 0, categories: [] },
      { id: 'q3_2', text: 'No', value: 'no', loadImpact: 0, categories: [] },
    ],
  },
  {
    id: 'q4',
    category: 'childcare',
    question: 'How many hours per day do you spend on direct childcare activities?',
    type: 'scale',
    weight: 2,
    condition: { questionId: 'q3', operator: 'equals', value: 'yes' },
    scale: {
      min: 0,
      max: 12,
      step: 1,
      labels: { 0: 'None', 3: 'A few', 6: 'Half day', 12: 'All day' },
    },
  },

  // Meal Planning
  {
    id: 'q5',
    category: 'meals',
    question: 'Who does most of the meal planning and grocery shopping?',
    type: 'single',
    weight: 3,
    options: [
      { id: 'q5_1', text: 'I do everything', value: 'all_me', loadImpact: 10, categories: ['meals'] },
      { id: 'q5_2', text: 'I do most of it', value: 'mostly_me', loadImpact: 8, categories: ['meals'] },
      { id: 'q5_3', text: 'It\'s shared equally', value: 'shared', loadImpact: 5, categories: ['meals'] },
      { id: 'q5_4', text: 'My partner does most', value: 'partner', loadImpact: 2, categories: ['meals'] },
    ],
  },

  // Financial Management
  {
    id: 'q6',
    category: 'finances',
    question: 'How stressful is managing household finances for you?',
    type: 'scale',
    weight: 3,
    scale: {
      min: 1,
      max: 10,
      step: 1,
      labels: { 1: 'Not at all', 5: 'Moderate', 10: 'Extremely' },
    },
  },

  // Emotional Labor
  {
    id: 'q7',
    category: 'emotional',
    question: 'Which family emotional responsibilities do you handle?',
    type: 'multiple',
    weight: 2,
    options: [
      { id: 'q7_1', text: 'Remembering birthdays and special events', value: 'events', loadImpact: 3, categories: ['emotional', 'social'] },
      { id: 'q7_2', text: 'Maintaining family relationships', value: 'relationships', loadImpact: 4, categories: ['emotional', 'social'] },
      { id: 'q7_3', text: 'Managing conflicts', value: 'conflicts', loadImpact: 5, categories: ['emotional'] },
      { id: 'q7_4', text: 'Supporting family members emotionally', value: 'support', loadImpact: 4, categories: ['emotional'] },
      { id: 'q7_5', text: 'Coordinating family gatherings', value: 'gatherings', loadImpact: 3, categories: ['emotional', 'social', 'planning'] },
    ],
  },

  // Planning & Coordination
  {
    id: 'q8',
    category: 'planning',
    question: 'How often do you feel overwhelmed by coordinating family schedules?',
    type: 'single',
    weight: 2,
    options: [
      { id: 'q8_1', text: 'Daily', value: 'daily', loadImpact: 10, categories: ['planning'] },
      { id: 'q8_2', text: 'Weekly', value: 'weekly', loadImpact: 7, categories: ['planning'] },
      { id: 'q8_3', text: 'Monthly', value: 'monthly', loadImpact: 4, categories: ['planning'] },
      { id: 'q8_4', text: 'Rarely or never', value: 'rarely', loadImpact: 1, categories: ['planning'] },
    ],
  },

  // Health & Wellness
  {
    id: 'q9',
    category: 'health',
    question: 'Who manages family health appointments and medications?',
    type: 'single',
    weight: 2,
    options: [
      { id: 'q9_1', text: 'I handle everything', value: 'all_me', loadImpact: 9, categories: ['health'] },
      { id: 'q9_2', text: 'Mostly me', value: 'mostly_me', loadImpact: 7, categories: ['health'] },
      { id: 'q9_3', text: 'Shared responsibility', value: 'shared', loadImpact: 4, categories: ['health'] },
      { id: 'q9_4', text: 'Someone else handles it', value: 'other', loadImpact: 1, categories: ['health'] },
    ],
  },

  // Overall Assessment
  {
    id: 'q10',
    category: 'overall',
    question: 'On average, how many hours of sleep do you get per night?',
    type: 'scale',
    weight: 2,
    scale: {
      min: 3,
      max: 10,
      step: 0.5,
      labels: { 3: '3 hrs', 6: '6 hrs', 8: '8 hrs', 10: '10+ hrs' },
    },
  },
];

// Default automation suggestions
const defaultAutomationSuggestions: AutomationSuggestion[] = [
  {
    id: 'auto_1',
    title: 'Automated Bill Payments',
    description: 'Set up automatic payments for recurring bills',
    category: 'finances',
    estimatedTimeSaved: 60,
    difficulty: 'easy',
    tools: ['Bank auto-pay', 'Bill pay services'],
    cost: 'free',
    selected: false,
    priority: 1,
  },
  {
    id: 'auto_2',
    title: 'Meal Planning Service',
    description: 'Use a meal planning app or service for weekly menus',
    category: 'meals',
    estimatedTimeSaved: 120,
    difficulty: 'easy',
    tools: ['Mealime', 'PlateJoy', 'Plan to Eat'],
    cost: 'low',
    selected: false,
    priority: 2,
  },
  {
    id: 'auto_3',
    title: 'Grocery Delivery',
    description: 'Set up recurring grocery deliveries for staples',
    category: 'meals',
    estimatedTimeSaved: 90,
    difficulty: 'easy',
    tools: ['Instacart', 'Amazon Fresh', 'Walmart+'],
    cost: 'medium',
    selected: false,
    priority: 3,
  },
  {
    id: 'auto_4',
    title: 'Calendar Sync',
    description: 'Sync all family calendars in one place',
    category: 'planning',
    estimatedTimeSaved: 45,
    difficulty: 'medium',
    tools: ['Google Calendar', 'Cozi', 'FamCal'],
    cost: 'free',
    selected: false,
    priority: 1,
  },
  {
    id: 'auto_5',
    title: 'Chore Rotation System',
    description: 'Implement an automated chore assignment system',
    category: 'household',
    estimatedTimeSaved: 30,
    difficulty: 'easy',
    tools: ['NestQuest', 'OurHome', 'Homey'],
    cost: 'free',
    selected: false,
    priority: 2,
  },
  {
    id: 'auto_6',
    title: 'Medication Reminders',
    description: 'Set up automated medication and health reminders',
    category: 'health',
    estimatedTimeSaved: 20,
    difficulty: 'easy',
    tools: ['Medisafe', 'MyTherapy', 'Phone reminders'],
    cost: 'free',
    selected: false,
    priority: 1,
  },
];

const initialState: OnboardingState = {
  // Overall Progress
  currentStep: 0,
  totalSteps: 5, // Welcome, Assessment, Partner, Delegation, Automation
  completedSteps: [],
  skippedSteps: [],
  isCompleted: false,
  startedAt: undefined,
  completedAt: undefined,

  // Mental Load Assessment
  quizQuestions: defaultQuizQuestions,
  quizAnswers: [],
  quizResult: undefined,
  assessmentCompleted: false,

  // Partner Setup
  partnerInvitations: [],
  hasPartner: false,
  partnerOnboarded: false,

  // Delegation Preferences
  delegationPreferences: [],
  delegationSetupCompleted: false,

  // Automation Configuration
  automationSuggestions: defaultAutomationSuggestions,
  selectedAutomations: [],
  automationSetupCompleted: false,

  // User Preferences
  userPreferences: {},

  // UI State
  isLoading: false,
  error: null,
  showSkipDialog: false,
  currentQuestionIndex: 0,
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    // Progress Management
    startOnboarding: (state) => {
      state.startedAt = new Date().toISOString();
      state.currentStep = 0;
      state.isCompleted = false;
    },

    nextStep: (state) => {
      if (state.currentStep < state.totalSteps - 1) {
        state.currentStep++;
      }
    },

    previousStep: (state) => {
      if (state.currentStep > 0) {
        state.currentStep--;
      }
    },

    completeStep: (state, action: PayloadAction<string>) => {
      if (!state.completedSteps.includes(action.payload)) {
        state.completedSteps.push(action.payload);
      }
      // Remove from skipped if it was there
      state.skippedSteps = state.skippedSteps.filter(step => step !== action.payload);
    },

    skipStep: (state, action: PayloadAction<string>) => {
      if (!state.skippedSteps.includes(action.payload)) {
        state.skippedSteps.push(action.payload);
      }
      state.showSkipDialog = false;
    },

    completeOnboarding: (state) => {
      state.isCompleted = true;
      state.completedAt = new Date().toISOString();
    },

    // Quiz Management
    answerQuestion: (state, action: PayloadAction<QuizAnswer>) => {
      const existingIndex = state.quizAnswers.findIndex(
        a => a.questionId === action.payload.questionId
      );

      if (existingIndex >= 0) {
        state.quizAnswers[existingIndex] = action.payload;
      } else {
        state.quizAnswers.push(action.payload);
      }

      // Move to next question if not the last one
      const answeredIds = state.quizAnswers.map(a => a.questionId);
      const availableQuestions = state.quizQuestions.filter(q => {
        // Check if dependencies are met
        if (q.dependencies && q.dependencies.length > 0) {
          return q.dependencies.every(dep => answeredIds.includes(dep));
        }
        // Check if condition is met
        if (q.condition) {
          const condAnswer = state.quizAnswers.find(a => a.questionId === q.condition!.questionId);
          if (!condAnswer) return false;

          switch (q.condition.operator) {
            case 'equals':
              return condAnswer.answer === q.condition.value;
            case 'contains':
              return Array.isArray(condAnswer.answer)
                ? condAnswer.answer.includes(q.condition.value)
                : condAnswer.answer.toString().includes(q.condition.value);
            case 'greaterThan':
              return Number(condAnswer.answer) > q.condition.value;
            case 'lessThan':
              return Number(condAnswer.answer) < q.condition.value;
            default:
              return true;
          }
        }
        return true;
      });

      const nextUnanswered = availableQuestions.find(q => !answeredIds.includes(q.id));
      if (nextUnanswered) {
        state.currentQuestionIndex = state.quizQuestions.findIndex(q => q.id === nextUnanswered.id);
      }
    },

    setQuizResult: (state, action: PayloadAction<MentalLoadQuizResult>) => {
      state.quizResult = action.payload;
      state.assessmentCompleted = true;
    },

    calculateQuizResult: (state) => {
      const categoryScores: { [key: string]: number } = {};
      let totalScore = 0;
      let totalWeight = 0;

      // Calculate scores based on answers
      state.quizAnswers.forEach(answer => {
        const question = state.quizQuestions.find(q => q.id === answer.questionId);
        if (!question) return;

        totalWeight += question.weight;
        totalScore += answer.loadContribution * question.weight;

        // Update category scores
        answer.affectedCategories.forEach(categoryId => {
          if (!categoryScores[categoryId]) {
            categoryScores[categoryId] = 0;
          }
          categoryScores[categoryId] += answer.loadContribution * question.weight;
        });
      });

      // Normalize scores to 0-100 scale
      const normalizedTotal = totalWeight > 0 ? (totalScore / (totalWeight * 10)) * 100 : 0;

      // Generate recommendations based on scores
      const recommendations: string[] = [];
      const suggestedDelegations: string[] = [];
      const automationOpportunities: string[] = [];
      const partnerDiscussionPoints: string[] = [];

      if (normalizedTotal > 70) {
        recommendations.push('Your mental load is very high. Consider immediate delegation and automation strategies.');
        recommendations.push('Schedule regular check-ins with your partner to redistribute responsibilities.');
      } else if (normalizedTotal > 50) {
        recommendations.push('Your mental load is moderate to high. Look for opportunities to share or automate tasks.');
      }

      // Category-specific recommendations
      Object.entries(categoryScores).forEach(([categoryId, score]) => {
        const normalizedCategoryScore = totalWeight > 0 ? (score / (totalWeight * 10)) * 100 : 0;

        if (normalizedCategoryScore > 60) {
          switch (categoryId) {
            case 'household':
              suggestedDelegations.push('Cleaning and organizing tasks');
              automationOpportunities.push('Robotic vacuum, cleaning service');
              break;
            case 'meals':
              suggestedDelegations.push('Meal planning and grocery shopping');
              automationOpportunities.push('Meal delivery service, grocery delivery');
              break;
            case 'childcare':
              suggestedDelegations.push('School drop-offs and pick-ups');
              partnerDiscussionPoints.push('Childcare schedule and responsibilities');
              break;
            case 'finances':
              automationOpportunities.push('Automatic bill payments, budgeting apps');
              partnerDiscussionPoints.push('Financial planning and budget management');
              break;
            case 'emotional':
              partnerDiscussionPoints.push('Emotional support responsibilities');
              recommendations.push('Consider family counseling or support groups');
              break;
            case 'planning':
              suggestedDelegations.push('Calendar management and appointment scheduling');
              automationOpportunities.push('Shared family calendar apps');
              break;
          }
        }
      });

      state.quizResult = {
        totalScore: normalizedTotal,
        categoryScores,
        recommendations,
        suggestedDelegations,
        automationOpportunities,
        partnerDiscussionPoints,
      };
      state.assessmentCompleted = true;
    },

    // Partner Invitation
    sendPartnerInvitation: (state, action: PayloadAction<Omit<PartnerInvitation, 'id' | 'invitationCode' | 'sentAt' | 'status'>>) => {
      const invitation: PartnerInvitation = {
        ...action.payload,
        id: `inv_${Date.now()}`,
        invitationCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        sentAt: new Date().toISOString(),
        status: 'pending',
      };
      state.partnerInvitations.push(invitation);
    },

    updateInvitationStatus: (state, action: PayloadAction<{ id: string; status: PartnerInvitation['status'] }>) => {
      const invitation = state.partnerInvitations.find(inv => inv.id === action.payload.id);
      if (invitation) {
        invitation.status = action.payload.status;
        if (action.payload.status === 'accepted') {
          invitation.acceptedAt = new Date().toISOString();
          state.hasPartner = true;
        }
      }
    },

    // Delegation Preferences
    setDelegationPreference: (state, action: PayloadAction<DelegationPreference>) => {
      const existingIndex = state.delegationPreferences.findIndex(
        pref => pref.categoryId === action.payload.categoryId
      );

      if (existingIndex >= 0) {
        state.delegationPreferences[existingIndex] = action.payload;
      } else {
        state.delegationPreferences.push(action.payload);
      }
    },

    completeDelegationSetup: (state) => {
      state.delegationSetupCompleted = true;
    },

    // Automation Configuration
    toggleAutomation: (state, action: PayloadAction<string>) => {
      const automation = state.automationSuggestions.find(a => a.id === action.payload);
      if (automation) {
        automation.selected = !automation.selected;

        if (automation.selected) {
          if (!state.selectedAutomations.includes(action.payload)) {
            state.selectedAutomations.push(action.payload);
          }
        } else {
          state.selectedAutomations = state.selectedAutomations.filter(id => id !== action.payload);
        }
      }
    },

    completeAutomationSetup: (state) => {
      state.automationSetupCompleted = true;
    },

    // User Preferences
    setUserPreference: (state, action: PayloadAction<Partial<OnboardingState['userPreferences']>>) => {
      state.userPreferences = {
        ...state.userPreferences,
        ...action.payload,
      };
    },

    // UI State
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    showSkipDialog: (state, action: PayloadAction<boolean>) => {
      state.showSkipDialog = action.payload;
    },

    setCurrentQuestionIndex: (state, action: PayloadAction<number>) => {
      state.currentQuestionIndex = action.payload;
    },

    // Reset
    resetOnboarding: () => initialState,
  },
});

// Selectors
export const selectOnboardingState = (state: { onboarding: OnboardingState }) => state.onboarding;
export const selectCurrentStep = (state: { onboarding: OnboardingState }) => state.onboarding.currentStep;
export const selectIsOnboardingComplete = (state: { onboarding: OnboardingState }) => state.onboarding.isCompleted;
export const selectQuizResult = (state: { onboarding: OnboardingState }) => state.onboarding.quizResult;
export const selectCurrentQuestion = (state: { onboarding: OnboardingState }) => {
  const { quizQuestions, currentQuestionIndex, quizAnswers } = state.onboarding;

  // Get available questions based on conditions and dependencies
  const answeredIds = quizAnswers.map(a => a.questionId);
  const availableQuestions = quizQuestions.filter(q => {
    // Check dependencies
    if (q.dependencies && q.dependencies.length > 0) {
      if (!q.dependencies.every(dep => answeredIds.includes(dep))) {
        return false;
      }
    }

    // Check conditions
    if (q.condition) {
      const condAnswer = quizAnswers.find(a => a.questionId === q.condition!.questionId);
      if (!condAnswer) return false;

      switch (q.condition.operator) {
        case 'equals':
          return condAnswer.answer === q.condition.value;
        case 'contains':
          return Array.isArray(condAnswer.answer)
            ? condAnswer.answer.includes(q.condition.value)
            : condAnswer.answer.toString().includes(q.condition.value);
        case 'greaterThan':
          return Number(condAnswer.answer) > q.condition.value;
        case 'lessThan':
          return Number(condAnswer.answer) < q.condition.value;
        default:
          return true;
      }
    }

    return true;
  });

  // Find the first unanswered available question
  const currentQuestion = availableQuestions.find(q => !answeredIds.includes(q.id));
  return currentQuestion || availableQuestions[currentQuestionIndex];
};

export const selectQuizProgress = (state: { onboarding: OnboardingState }) => {
  const answeredCount = state.onboarding.quizAnswers.length;
  const totalQuestions = state.onboarding.quizQuestions.filter(q => !q.condition ||
    // Count questions with met conditions
    (q.condition && state.onboarding.quizAnswers.some(a => a.questionId === q.condition!.questionId))
  ).length;

  return {
    current: answeredCount,
    total: totalQuestions,
    percentage: totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0,
  };
};

export const selectPartnerInvitations = (state: { onboarding: OnboardingState }) => state.onboarding.partnerInvitations;
export const selectAutomationSuggestions = (state: { onboarding: OnboardingState }) => state.onboarding.automationSuggestions;
export const selectSelectedAutomations = (state: { onboarding: OnboardingState }) =>
  state.onboarding.automationSuggestions.filter(a => a.selected);

export const selectEstimatedTimeSaved = (state: { onboarding: OnboardingState }) => {
  const selectedAutomations = state.onboarding.automationSuggestions.filter(a => a.selected);
  return selectedAutomations.reduce((total, automation) => total + automation.estimatedTimeSaved, 0);
};

export const {
  startOnboarding,
  nextStep,
  previousStep,
  completeStep,
  skipStep,
  completeOnboarding,
  answerQuestion,
  setQuizResult,
  calculateQuizResult,
  sendPartnerInvitation,
  updateInvitationStatus,
  setDelegationPreference,
  completeDelegationSetup,
  toggleAutomation,
  completeAutomationSetup,
  setUserPreference,
  setLoading,
  setError,
  showSkipDialog,
  setCurrentQuestionIndex,
  resetOnboarding,
} = onboardingSlice.actions;

export default onboardingSlice.reducer;