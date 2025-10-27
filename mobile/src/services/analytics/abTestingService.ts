import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { analyticsService } from './analyticsService';

export interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate: number;
  endDate?: number;
  targetAudience: {
    platform?: string[];
    userSegment?: string[];
    percentage: number; // 0-100
    minAppVersion?: string;
    maxAppVersion?: string;
  };
  variants: ABTestVariant[];
  metrics: ABTestMetric[];
  results?: ABTestResults;
}

export interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  weight: number; // 0-100, total should equal 100
  config: Record<string, any>;
  isControl: boolean;
}

export interface ABTestMetric {
  id: string;
  name: string;
  type: 'conversion' | 'engagement' | 'retention' | 'revenue' | 'custom';
  eventName: string;
  goal: 'increase' | 'decrease';
  targetValue?: number;
}

export interface ABTestResults {
  totalParticipants: number;
  variantResults: Record<string, ABTestVariantResult>;
  statisticalSignificance: number;
  winner?: string;
  confidence: number;
  lastUpdated: number;
}

export interface ABTestVariantResult {
  participants: number;
  conversions: number;
  conversionRate: number;
  engagementRate: number;
  retentionRate: number;
  revenue: number;
  customMetrics: Record<string, number>;
}

export interface UserAssignment {
  userId: string;
  testId: string;
  variantId: string;
  assignedAt: number;
  hasConverted: boolean;
  events: ABTestEvent[];
}

export interface ABTestEvent {
  eventName: string;
  timestamp: number;
  properties: Record<string, any>;
}

export interface ABTestingConfig {
  enabled: boolean;
  autoAssign: boolean;
  persistAssignments: boolean;
  endpoint?: string;
  apiKey?: string;
}

// Default configuration
const DEFAULT_CONFIG: ABTestingConfig = {
  enabled: true,
  autoAssign: true,
  persistAssignments: true,
};

class ABTestingManager {
  private config: ABTestingConfig = DEFAULT_CONFIG;
  private activeTests: ABTest[] = [];
  private userAssignments: UserAssignment[] = [];
  private variantCache: Map<string, string> = new Map(); // testId -> variantId
  private isInitialized = false;

  // Initialize A/B testing service
  async initialize(config?: Partial<ABTestingConfig>): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Merge configuration
      this.config = { ...DEFAULT_CONFIG, ...config };

      // Load stored data
      await this.loadStoredData();

      // Fetch active tests from server
      await this.fetchActiveTests();

      // Auto-assign user to tests
      if (this.config.autoAssign) {
        await this.autoAssignUserToTests();
      }

      this.isInitialized = true;
      console.log('A/B testing service initialized');
    } catch (error) {
      console.error('Failed to initialize A/B testing service:', error);
      throw error;
    }
  }

  // Get variant for test
  getVariant(testId: string): string | null {
    if (!this.config.enabled) return null;

    // Check cache first
    if (this.variantCache.has(testId)) {
      return this.variantCache.get(testId)!;
    }

    // Find user assignment
    const assignment = this.userAssignments.find(a => a.testId === testId);
    if (assignment) {
      this.variantCache.set(testId, assignment.variantId);
      return assignment.variantId;
    }

    return null;
  }

  // Get variant config
  getVariantConfig(testId: string): Record<string, any> | null {
    const variantId = this.getVariant(testId);
    if (!variantId) return null;

    const test = this.activeTests.find(t => t.id === testId);
    if (!test) return null;

    const variant = test.variants.find(v => v.id === variantId);
    return variant ? variant.config : null;
  }

  // Check if user is in test
  isInTest(testId: string): boolean {
    return this.getVariant(testId) !== null;
  }

  // Check if user is in control group
  isInControl(testId: string): boolean {
    const variantId = this.getVariant(testId);
    if (!variantId) return false;

    const test = this.activeTests.find(t => t.id === testId);
    if (!test) return false;

    const variant = test.variants.find(v => v.id === variantId);
    return variant ? variant.isControl : false;
  }

  // Track conversion event
  async trackConversion(testId: string, eventName: string, properties?: Record<string, any>): Promise<void> {
    if (!this.config.enabled || !this.isInTest(testId)) return;

    try {
      const assignment = this.userAssignments.find(a => a.testId === testId);
      if (!assignment) return;

      // Add event to assignment
      assignment.events.push({
        eventName,
        timestamp: Date.now(),
        properties: properties || {},
      });

      // Mark as converted if this is a conversion event
      const test = this.activeTests.find(t => t.id === testId);
      if (test) {
        const isConversionEvent = test.metrics.some(m => m.eventName === eventName && m.type === 'conversion');
        if (isConversionEvent) {
          assignment.hasConverted = true;
        }
      }

      // Save assignments
      await this.saveUserAssignments();

      // Track in analytics
      await analyticsService.trackEvent('ab_test_event', {
        test_id: testId,
        variant_id: assignment.variantId,
        event_name: eventName,
        is_conversion: assignment.hasConverted,
        ...properties,
      });

      console.log(`A/B test event tracked: ${testId} - ${eventName}`);
    } catch (error) {
      console.error('Failed to track A/B test conversion:', error);
    }
  }

  // Track engagement event
  async trackEngagement(testId: string, eventName: string, value?: number, properties?: Record<string, any>): Promise<void> {
    await this.trackConversion(testId, eventName, { engagement_value: value, ...properties });
  }

  // Create test (for development/testing)
  async createTest(test: Omit<ABTest, 'id' | 'results'>): Promise<string> {
    const newTest: ABTest = {
      ...test,
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    this.activeTests.push(newTest);
    await this.saveActiveTests();

    console.log('A/B test created:', newTest.id);
    return newTest.id;
  }

  // Assign user to test
  async assignUserToTest(testId: string, userId?: string): Promise<string | null> {
    if (!this.config.enabled) return null;

    const test = this.activeTests.find(t => t.id === testId);
    if (!test || test.status !== 'active') return null;

    // Check if user is eligible
    if (!this.isUserEligible(test)) return null;

    // Check if already assigned
    const existingAssignment = this.userAssignments.find(a => a.testId === testId);
    if (existingAssignment) return existingAssignment.variantId;

    // Assign to variant based on weights
    const variantId = this.selectVariant(test);
    if (!variantId) return null;

    // Create assignment
    const assignment: UserAssignment = {
      userId: userId || this.getCurrentUserId(),
      testId,
      variantId,
      assignedAt: Date.now(),
      hasConverted: false,
      events: [],
    };

    this.userAssignments.push(assignment);
    this.variantCache.set(testId, variantId);

    // Save assignments
    if (this.config.persistAssignments) {
      await this.saveUserAssignments();
    }

    // Track assignment
    await analyticsService.trackEvent('ab_test_assigned', {
      test_id: testId,
      variant_id: variantId,
      test_name: test.name,
    });

    console.log(`User assigned to A/B test: ${testId} -> ${variantId}`);
    return variantId;
  }

  // Auto-assign user to all eligible tests
  async autoAssignUserToTests(): Promise<void> {
    if (!this.config.autoAssign) return;

    for (const test of this.activeTests) {
      if (test.status === 'active' && !this.isInTest(test.id)) {
        await this.assignUserToTest(test.id);
      }
    }
  }

  // Get test results
  getTestResults(testId: string): ABTestResults | null {
    const test = this.activeTests.find(t => t.id === testId);
    return test?.results || null;
  }

  // Calculate test results
  async calculateTestResults(testId: string): Promise<ABTestResults | null> {
    const test = this.activeTests.find(t => t.id === testId);
    if (!test) return null;

    const testAssignments = this.userAssignments.filter(a => a.testId === testId);
    if (testAssignments.length === 0) return null;

    const variantResults: Record<string, ABTestVariantResult> = {};
    let totalParticipants = 0;

    // Calculate results for each variant
    for (const variant of test.variants) {
      const variantAssignments = testAssignments.filter(a => a.variantId === variant.id);
      const participants = variantAssignments.length;
      const conversions = variantAssignments.filter(a => a.hasConverted).length;
      const conversionRate = participants > 0 ? (conversions / participants) * 100 : 0;

      // Calculate engagement rate (simplified)
      const engagementEvents = variantAssignments.reduce((sum, a) => sum + a.events.length, 0);
      const engagementRate = participants > 0 ? (engagementEvents / participants) : 0;

      // Calculate retention rate (users with events in last 7 days)
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      const recentlyActive = variantAssignments.filter(a => 
        a.events.some(e => e.timestamp > sevenDaysAgo)
      ).length;
      const retentionRate = participants > 0 ? (recentlyActive / participants) * 100 : 0;

      variantResults[variant.id] = {
        participants,
        conversions,
        conversionRate,
        engagementRate,
        retentionRate,
        revenue: 0, // Would need revenue tracking
        customMetrics: {},
      };

      totalParticipants += participants;
    }

    // Calculate statistical significance (simplified)
    const controlVariant = test.variants.find(v => v.isControl);
    let statisticalSignificance = 0;
    let winner: string | undefined;
    let confidence = 0;

    if (controlVariant && variantResults[controlVariant.id]) {
      const controlRate = variantResults[controlVariant.id].conversionRate;
      let bestRate = controlRate;
      let bestVariant = controlVariant.id;

      for (const variant of test.variants) {
        if (variant.id !== controlVariant.id) {
          const variantRate = variantResults[variant.id].conversionRate;
          if (variantRate > bestRate) {
            bestRate = variantRate;
            bestVariant = variant.id;
          }
        }
      }

      if (bestVariant !== controlVariant.id) {
        winner = bestVariant;
        const improvement = ((bestRate - controlRate) / controlRate) * 100;
        statisticalSignificance = Math.min(improvement, 100);
        confidence = Math.min(totalParticipants / 100, 95); // Simplified confidence calculation
      }
    }

    const results: ABTestResults = {
      totalParticipants,
      variantResults,
      statisticalSignificance,
      winner,
      confidence,
      lastUpdated: Date.now(),
    };

    // Update test with results
    test.results = results;
    await this.saveActiveTests();

    return results;
  }

  // Get user's test assignments
  getUserAssignments(): UserAssignment[] {
    return [...this.userAssignments];
  }

  // Get active tests
  getActiveTests(): ABTest[] {
    return this.activeTests.filter(t => t.status === 'active');
  }

  // Check if user is eligible for test
  private isUserEligible(test: ABTest): boolean {
    // Check platform
    if (test.targetAudience.platform && !test.targetAudience.platform.includes(Platform.OS)) {
      return false;
    }

    // Check percentage (simplified random assignment)
    const random = Math.random() * 100;
    if (random > test.targetAudience.percentage) {
      return false;
    }

    // Check app version (would need actual version comparison)
    // For now, assume eligible

    return true;
  }

  // Select variant based on weights
  private selectVariant(test: ABTest): string | null {
    const random = Math.random() * 100;
    let cumulativeWeight = 0;

    for (const variant of test.variants) {
      cumulativeWeight += variant.weight;
      if (random <= cumulativeWeight) {
        return variant.id;
      }
    }

    // Fallback to first variant
    return test.variants[0]?.id || null;
  }

  // Get current user ID
  private getCurrentUserId(): string {
    const userProps = analyticsService.getAnalyticsSummary().userProperties;
    return userProps?.userId || `user_${Date.now()}`;
  }

  // Fetch active tests from server
  private async fetchActiveTests(): Promise<void> {
    if (!this.config.endpoint || !this.config.apiKey) {
      // Use default test for development
      await this.setupDefaultTests();
      return;
    }

    try {
      const response = await fetch(`${this.config.endpoint}/tests/active`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
      });

      if (response.ok) {
        const tests = await response.json();
        this.activeTests = tests;
        await this.saveActiveTests();
      }
    } catch (error) {
      console.error('Failed to fetch A/B tests:', error);
      await this.setupDefaultTests();
    }
  }

  // Setup default tests for development
  private async setupDefaultTests(): Promise<void> {
    const defaultTests: Omit<ABTest, 'id' | 'results'>[] = [
      {
        name: 'Home Dashboard Layout',
        description: 'Test different layouts for the home dashboard',
        status: 'active',
        startDate: Date.now(),
        targetAudience: {
          percentage: 50,
        },
        variants: [
          {
            id: 'control',
            name: 'Current Layout',
            description: 'Existing dashboard layout',
            weight: 50,
            config: { layout: 'grid' },
            isControl: true,
          },
          {
            id: 'list_layout',
            name: 'List Layout',
            description: 'Dashboard with list-based layout',
            weight: 50,
            config: { layout: 'list' },
            isControl: false,
          },
        ],
        metrics: [
          {
            id: 'engagement',
            name: 'Dashboard Engagement',
            type: 'engagement',
            eventName: 'dashboard_interaction',
            goal: 'increase',
          },
          {
            id: 'task_completion',
            name: 'Task Completion',
            type: 'conversion',
            eventName: 'task_completed',
            goal: 'increase',
          },
        ],
      },
      {
        name: 'Onboarding Flow',
        description: 'Test different onboarding experiences',
        status: 'active',
        startDate: Date.now(),
        targetAudience: {
          percentage: 30,
        },
        variants: [
          {
            id: 'control',
            name: 'Standard Onboarding',
            description: 'Current onboarding flow',
            weight: 50,
            config: { flow: 'standard' },
            isControl: true,
          },
          {
            id: 'guided_tour',
            name: 'Guided Tour',
            description: 'Interactive guided tour',
            weight: 50,
            config: { flow: 'guided_tour' },
            isControl: false,
          },
        ],
        metrics: [
          {
            id: 'completion_rate',
            name: 'Onboarding Completion',
            type: 'conversion',
            eventName: 'onboarding_completed',
            goal: 'increase',
          },
          {
            id: 'retention',
            name: '7-Day Retention',
            type: 'retention',
            eventName: 'app_opened',
            goal: 'increase',
          },
        ],
      },
    ];

    // Add default tests if they don't exist
    for (const testData of defaultTests) {
      const exists = this.activeTests.some(t => t.name === testData.name);
      if (!exists) {
        await this.createTest(testData);
      }
    }
  }

  // Load stored data
  private async loadStoredData(): Promise<void> {
    try {
      // Load active tests
      const storedTests = await AsyncStorage.getItem('ab_tests');
      if (storedTests) {
        this.activeTests = JSON.parse(storedTests);
      }

      // Load user assignments
      const storedAssignments = await AsyncStorage.getItem('ab_test_assignments');
      if (storedAssignments) {
        this.userAssignments = JSON.parse(storedAssignments);
        
        // Rebuild cache
        this.userAssignments.forEach(assignment => {
          this.variantCache.set(assignment.testId, assignment.variantId);
        });
      }
    } catch (error) {
      console.error('Failed to load A/B testing data:', error);
    }
  }

  // Save active tests
  private async saveActiveTests(): Promise<void> {
    try {
      await AsyncStorage.setItem('ab_tests', JSON.stringify(this.activeTests));
    } catch (error) {
      console.error('Failed to save A/B tests:', error);
    }
  }

  // Save user assignments
  private async saveUserAssignments(): Promise<void> {
    try {
      await AsyncStorage.setItem('ab_test_assignments', JSON.stringify(this.userAssignments));
    } catch (error) {
      console.error('Failed to save A/B test assignments:', error);
    }
  }

  // Get A/B testing summary
  getABTestingSummary(): {
    activeTests: number;
    userAssignments: number;
    totalParticipants: number;
    testsWithResults: number;
  } {
    const testsWithResults = this.activeTests.filter(t => t.results).length;
    const totalParticipants = this.activeTests.reduce((sum, test) => 
      sum + (test.results?.totalParticipants || 0), 0
    );

    return {
      activeTests: this.activeTests.filter(t => t.status === 'active').length,
      userAssignments: this.userAssignments.length,
      totalParticipants,
      testsWithResults,
    };
  }

  // Clear all A/B testing data
  async clearData(): Promise<void> {
    this.activeTests = [];
    this.userAssignments = [];
    this.variantCache.clear();

    await AsyncStorage.multiRemove(['ab_tests', 'ab_test_assignments']);
    console.log('A/B testing data cleared');
  }

  // Update configuration
  updateConfig(config: Partial<ABTestingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  // Enable/disable A/B testing
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }
}

// Export singleton instance
export const abTestingService = new ABTestingManager();