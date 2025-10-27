import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { analyticsService } from './analyticsService';

export interface FeedbackSubmission {
  id: string;
  type: 'bug_report' | 'feature_request' | 'rating' | 'general' | 'usability';
  rating?: number; // 1-5 stars
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  userEmail?: string;
  deviceInfo: {
    platform: string;
    osVersion: string;
    appVersion: string;
    deviceModel: string;
  };
  context: {
    screen?: string;
    feature?: string;
    sessionId?: string;
    timestamp: number;
  };
  attachments?: FeedbackAttachment[];
  status: 'pending' | 'sent' | 'failed';
  metadata: Record<string, any>;
}

export interface FeedbackAttachment {
  id: string;
  type: 'screenshot' | 'log' | 'video' | 'file';
  uri: string;
  size: number;
  mimeType: string;
}

export interface FeedbackPrompt {
  id: string;
  type: 'rating' | 'survey' | 'nps' | 'quick_feedback';
  title: string;
  message: string;
  trigger: {
    event?: string;
    screen?: string;
    sessionCount?: number;
    daysSinceInstall?: number;
    featureUsage?: string;
  };
  questions: FeedbackQuestion[];
  isActive: boolean;
  frequency: 'once' | 'daily' | 'weekly' | 'monthly';
  lastShown?: number;
  responseCount: number;
}

export interface FeedbackQuestion {
  id: string;
  type: 'rating' | 'text' | 'multiple_choice' | 'yes_no' | 'scale';
  question: string;
  required: boolean;
  options?: string[];
  minValue?: number;
  maxValue?: number;
}

export interface FeedbackResponse {
  promptId: string;
  questionId: string;
  answer: string | number | boolean;
  timestamp: number;
}

export interface UserFeedbackConfig {
  enabled: boolean;
  autoPrompts: boolean;
  maxPendingSubmissions: number;
  endpoint?: string;
  apiKey?: string;
}

// Default configuration
const DEFAULT_CONFIG: UserFeedbackConfig = {
  enabled: true,
  autoPrompts: true,
  maxPendingSubmissions: 50,
};

class UserFeedbackManager {
  private config: UserFeedbackConfig = DEFAULT_CONFIG;
  private feedbackSubmissions: FeedbackSubmission[] = [];
  private feedbackPrompts: FeedbackPrompt[] = [];
  private promptResponses: FeedbackResponse[] = [];
  private isInitialized = false;

  // Initialize user feedback service
  async initialize(config?: Partial<UserFeedbackConfig>): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Merge configuration
      this.config = { ...DEFAULT_CONFIG, ...config };

      // Load stored data
      await this.loadStoredData();

      // Setup default prompts
      await this.setupDefaultPrompts();

      this.isInitialized = true;
      console.log('User feedback service initialized');
    } catch (error) {
      console.error('Failed to initialize user feedback service:', error);
      throw error;
    }
  }

  // Submit feedback
  async submitFeedback(feedback: Omit<FeedbackSubmission, 'id' | 'deviceInfo' | 'context' | 'status'>): Promise<string> {
    if (!this.config.enabled) return '';

    try {
      const submission: FeedbackSubmission = {
        ...feedback,
        id: `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        deviceInfo: await this.getDeviceInfo(),
        context: {
          timestamp: Date.now(),
          sessionId: analyticsService.getAnalyticsSummary().currentSession?.sessionId,
        },
        status: 'pending',
      };

      // Add to submissions
      this.feedbackSubmissions.push(submission);

      // Limit pending submissions
      if (this.feedbackSubmissions.length > this.config.maxPendingSubmissions) {
        this.feedbackSubmissions = this.feedbackSubmissions.slice(-this.config.maxPendingSubmissions);
      }

      // Save to storage
      await this.saveFeedbackSubmissions();

      // Track in analytics
      await analyticsService.trackEvent('feedback_submitted', {
        feedback_type: feedback.type,
        category: feedback.category,
        priority: feedback.priority,
        has_rating: feedback.rating !== undefined,
        has_attachments: feedback.attachments && feedback.attachments.length > 0,
      });

      // Auto-send if endpoint configured
      if (this.config.endpoint) {
        await this.sendFeedback(submission);
      }

      console.log('Feedback submitted:', submission.id);
      return submission.id;
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      throw error;
    }
  }

  // Submit rating
  async submitRating(rating: number, category: string, comment?: string): Promise<string> {
    return this.submitFeedback({
      type: 'rating',
      rating,
      title: `${rating}-star rating`,
      description: comment || '',
      category,
      priority: 'low',
      metadata: { quick_rating: true },
    });
  }

  // Submit bug report
  async submitBugReport(
    title: string,
    description: string,
    steps: string[],
    expectedBehavior: string,
    actualBehavior: string,
    attachments?: FeedbackAttachment[]
  ): Promise<string> {
    return this.submitFeedback({
      type: 'bug_report',
      title,
      description,
      category: 'bug',
      priority: 'medium',
      attachments,
      metadata: {
        steps_to_reproduce: steps,
        expected_behavior: expectedBehavior,
        actual_behavior: actualBehavior,
      },
    });
  }

  // Submit feature request
  async submitFeatureRequest(
    title: string,
    description: string,
    useCase: string,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<string> {
    return this.submitFeedback({
      type: 'feature_request',
      title,
      description,
      category: 'enhancement',
      priority,
      metadata: {
        use_case: useCase,
      },
    });
  }

  // Show feedback prompt
  async showFeedbackPrompt(promptId: string): Promise<boolean> {
    const prompt = this.feedbackPrompts.find(p => p.id === promptId);
    if (!prompt || !prompt.isActive) return false;

    // Check if should show based on frequency
    if (!this.shouldShowPrompt(prompt)) return false;

    // Update last shown time
    prompt.lastShown = Date.now();
    await this.saveFeedbackPrompts();

    // Track prompt shown
    await analyticsService.trackEvent('feedback_prompt_shown', {
      prompt_id: promptId,
      prompt_type: prompt.type,
    });

    return true;
  }

  // Record prompt response
  async recordPromptResponse(promptId: string, responses: FeedbackResponse[]): Promise<void> {
    // Add responses
    this.promptResponses.push(...responses);

    // Update prompt response count
    const prompt = this.feedbackPrompts.find(p => p.id === promptId);
    if (prompt) {
      prompt.responseCount++;
    }

    // Save data
    await this.savePromptResponses();
    await this.saveFeedbackPrompts();

    // Track responses
    await analyticsService.trackEvent('feedback_prompt_responded', {
      prompt_id: promptId,
      response_count: responses.length,
    });

    // Convert to feedback submission if applicable
    await this.convertPromptToFeedback(promptId, responses);
  }

  // Create custom prompt
  async createPrompt(prompt: Omit<FeedbackPrompt, 'id' | 'responseCount' | 'lastShown'>): Promise<string> {
    const newPrompt: FeedbackPrompt = {
      ...prompt,
      id: `prompt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      responseCount: 0,
    };

    this.feedbackPrompts.push(newPrompt);
    await this.saveFeedbackPrompts();

    return newPrompt.id;
  }

  // Get feedback analytics
  getFeedbackAnalytics(): {
    totalSubmissions: number;
    submissionsByType: Record<string, number>;
    averageRating: number;
    responseRate: number;
    topCategories: Array<{ category: string; count: number }>;
    recentFeedback: FeedbackSubmission[];
  } {
    const submissionsByType = this.feedbackSubmissions.reduce((acc, submission) => {
      acc[submission.type] = (acc[submission.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const ratingsSubmissions = this.feedbackSubmissions.filter(s => s.rating !== undefined);
    const averageRating = ratingsSubmissions.length > 0
      ? ratingsSubmissions.reduce((sum, s) => sum + (s.rating || 0), 0) / ratingsSubmissions.length
      : 0;

    const totalPrompts = this.feedbackPrompts.reduce((sum, p) => sum + (p.lastShown ? 1 : 0), 0);
    const totalResponses = this.feedbackPrompts.reduce((sum, p) => sum + p.responseCount, 0);
    const responseRate = totalPrompts > 0 ? (totalResponses / totalPrompts) * 100 : 0;

    const categoryCount = this.feedbackSubmissions.reduce((acc, submission) => {
      acc[submission.category] = (acc[submission.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recentFeedback = this.feedbackSubmissions
      .sort((a, b) => b.context.timestamp - a.context.timestamp)
      .slice(0, 10);

    return {
      totalSubmissions: this.feedbackSubmissions.length,
      submissionsByType,
      averageRating: Math.round(averageRating * 10) / 10,
      responseRate: Math.round(responseRate * 10) / 10,
      topCategories,
      recentFeedback,
    };
  }

  // Get pending feedback
  getPendingFeedback(): FeedbackSubmission[] {
    return this.feedbackSubmissions.filter(s => s.status === 'pending');
  }

  // Send feedback to server
  async sendFeedback(submission: FeedbackSubmission): Promise<void> {
    if (!this.config.endpoint || !this.config.apiKey) {
      console.log('Feedback submission (no endpoint configured):', submission);
      return;
    }

    try {
      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(submission),
      });

      if (!response.ok) {
        throw new Error(`Feedback API error: ${response.status} ${response.statusText}`);
      }

      // Update status
      submission.status = 'sent';
      await this.saveFeedbackSubmissions();

      console.log('Feedback sent:', submission.id);
    } catch (error) {
      console.error('Failed to send feedback:', error);
      submission.status = 'failed';
      await this.saveFeedbackSubmissions();
      throw error;
    }
  }

  // Send all pending feedback
  async sendAllPendingFeedback(): Promise<void> {
    const pendingFeedback = this.getPendingFeedback();
    
    for (const feedback of pendingFeedback) {
      try {
        await this.sendFeedback(feedback);
      } catch (error) {
        console.error('Failed to send feedback:', feedback.id, error);
      }
    }
  }

  // Setup default prompts
  private async setupDefaultPrompts(): Promise<void> {
    const defaultPrompts: Omit<FeedbackPrompt, 'id' | 'responseCount' | 'lastShown'>[] = [
      {
        type: 'rating',
        title: 'Rate Your Experience',
        message: 'How would you rate your experience with NestQuest?',
        trigger: {
          sessionCount: 5,
        },
        questions: [
          {
            id: 'overall_rating',
            type: 'rating',
            question: 'Overall rating',
            required: true,
            minValue: 1,
            maxValue: 5,
          },
          {
            id: 'feedback_comment',
            type: 'text',
            question: 'Any additional feedback?',
            required: false,
          },
        ],
        isActive: true,
        frequency: 'weekly',
      },
      {
        type: 'nps',
        title: 'Net Promoter Score',
        message: 'How likely are you to recommend NestQuest to a friend?',
        trigger: {
          daysSinceInstall: 7,
        },
        questions: [
          {
            id: 'nps_score',
            type: 'scale',
            question: 'Likelihood to recommend (0-10)',
            required: true,
            minValue: 0,
            maxValue: 10,
          },
          {
            id: 'nps_reason',
            type: 'text',
            question: 'What is the primary reason for your score?',
            required: false,
          },
        ],
        isActive: true,
        frequency: 'monthly',
      },
      {
        type: 'quick_feedback',
        title: 'Quick Feedback',
        message: 'Was this feature helpful?',
        trigger: {
          event: 'feature_completed',
        },
        questions: [
          {
            id: 'feature_helpful',
            type: 'yes_no',
            question: 'Was this feature helpful?',
            required: true,
          },
          {
            id: 'improvement_suggestion',
            type: 'text',
            question: 'How could we improve this feature?',
            required: false,
          },
        ],
        isActive: true,
        frequency: 'once',
      },
    ];

    // Add default prompts if they don't exist
    for (const promptData of defaultPrompts) {
      const exists = this.feedbackPrompts.some(p => p.type === promptData.type && p.title === promptData.title);
      if (!exists) {
        await this.createPrompt(promptData);
      }
    }
  }

  // Check if should show prompt
  private shouldShowPrompt(prompt: FeedbackPrompt): boolean {
    if (!prompt.isActive) return false;

    // Check frequency
    if (prompt.lastShown) {
      const timeSinceLastShown = Date.now() - prompt.lastShown;
      const frequencyMs = this.getFrequencyMs(prompt.frequency);
      
      if (timeSinceLastShown < frequencyMs) return false;
    }

    // Check trigger conditions
    if (prompt.trigger.sessionCount) {
      const sessionCount = analyticsService.getAnalyticsSummary().currentSession ? 1 : 0; // Simplified
      if (sessionCount < prompt.trigger.sessionCount) return false;
    }

    if (prompt.trigger.daysSinceInstall) {
      const userProps = analyticsService.getAnalyticsSummary().userProperties;
      if (userProps) {
        const daysSinceInstall = (Date.now() - userProps.firstLaunch) / (1000 * 60 * 60 * 24);
        if (daysSinceInstall < prompt.trigger.daysSinceInstall) return false;
      }
    }

    return true;
  }

  // Get frequency in milliseconds
  private getFrequencyMs(frequency: string): number {
    switch (frequency) {
      case 'daily': return 24 * 60 * 60 * 1000;
      case 'weekly': return 7 * 24 * 60 * 60 * 1000;
      case 'monthly': return 30 * 24 * 60 * 60 * 1000;
      default: return Infinity; // 'once'
    }
  }

  // Convert prompt responses to feedback submission
  private async convertPromptToFeedback(promptId: string, responses: FeedbackResponse[]): Promise<void> {
    const prompt = this.feedbackPrompts.find(p => p.id === promptId);
    if (!prompt) return;

    // Create feedback submission from responses
    const ratingResponse = responses.find(r => r.questionId.includes('rating') || r.questionId.includes('nps'));
    const textResponse = responses.find(r => typeof r.answer === 'string' && r.answer.length > 0);

    if (ratingResponse || textResponse) {
      await this.submitFeedback({
        type: 'general',
        title: `Prompt Response: ${prompt.title}`,
        description: textResponse ? String(textResponse.answer) : 'No comment provided',
        category: 'user_feedback',
        priority: 'low',
        rating: ratingResponse ? Number(ratingResponse.answer) : undefined,
        metadata: {
          prompt_id: promptId,
          prompt_type: prompt.type,
          responses: responses,
        },
      });
    }
  }

  // Get device info
  private async getDeviceInfo(): Promise<FeedbackSubmission['deviceInfo']> {
    const Device = require('expo-device');
    const Application = require('expo-application');

    return {
      platform: Platform.OS,
      osVersion: Device.osVersion || 'Unknown',
      appVersion: Application.nativeApplicationVersion || '1.0.0',
      deviceModel: Device.modelName || 'Unknown',
    };
  }

  // Load stored data
  private async loadStoredData(): Promise<void> {
    try {
      // Load feedback submissions
      const storedSubmissions = await AsyncStorage.getItem('feedback_submissions');
      if (storedSubmissions) {
        this.feedbackSubmissions = JSON.parse(storedSubmissions);
      }

      // Load feedback prompts
      const storedPrompts = await AsyncStorage.getItem('feedback_prompts');
      if (storedPrompts) {
        this.feedbackPrompts = JSON.parse(storedPrompts);
      }

      // Load prompt responses
      const storedResponses = await AsyncStorage.getItem('prompt_responses');
      if (storedResponses) {
        this.promptResponses = JSON.parse(storedResponses);
      }
    } catch (error) {
      console.error('Failed to load feedback data:', error);
    }
  }

  // Save feedback submissions
  private async saveFeedbackSubmissions(): Promise<void> {
    try {
      await AsyncStorage.setItem('feedback_submissions', JSON.stringify(this.feedbackSubmissions));
    } catch (error) {
      console.error('Failed to save feedback submissions:', error);
    }
  }

  // Save feedback prompts
  private async saveFeedbackPrompts(): Promise<void> {
    try {
      await AsyncStorage.setItem('feedback_prompts', JSON.stringify(this.feedbackPrompts));
    } catch (error) {
      console.error('Failed to save feedback prompts:', error);
    }
  }

  // Save prompt responses
  private async savePromptResponses(): Promise<void> {
    try {
      await AsyncStorage.setItem('prompt_responses', JSON.stringify(this.promptResponses));
    } catch (error) {
      console.error('Failed to save prompt responses:', error);
    }
  }

  // Clear all feedback data
  async clearData(): Promise<void> {
    this.feedbackSubmissions = [];
    this.feedbackPrompts = [];
    this.promptResponses = [];

    await AsyncStorage.multiRemove([
      'feedback_submissions',
      'feedback_prompts',
      'prompt_responses',
    ]);

    console.log('Feedback data cleared');
  }

  // Update configuration
  updateConfig(config: Partial<UserFeedbackConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Enable/disable feedback
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }
}

// Export singleton instance
export const userFeedbackService = new UserFeedbackManager();