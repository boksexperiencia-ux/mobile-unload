import AsyncStorage from '@react-native-async-storage/async-storage';
import { GuidedTour, TourStep } from '../types/help';
import { guidedTours } from '../data/guidedTours';

const TOUR_STORAGE_KEY = 'nestquest_tour_progress';

interface TourProgress {
  completedTours: string[];
  completedSteps: { [tourId: string]: string[] };
  skippedTours: string[];
  lastTourDate: string;
}

class TourService {
  private progress: TourProgress = {
    completedTours: [],
    completedSteps: {},
    skippedTours: [],
    lastTourDate: '',
  };

  async initialize(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(TOUR_STORAGE_KEY);
      if (stored) {
        this.progress = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading tour progress:', error);
    }
  }

  async getAllTours(): Promise<GuidedTour[]> {
    return guidedTours.map(tour => ({
      ...tour,
      isCompleted: this.progress.completedTours.includes(tour.id),
    }));
  }

  async getTourById(tourId: string): Promise<GuidedTour | null> {
    const tour = guidedTours.find(t => t.id === tourId);
    if (!tour) return null;

    return {
      ...tour,
      isCompleted: this.progress.completedTours.includes(tour.id),
    };
  }

  async getAvailableTours(): Promise<GuidedTour[]> {
    return guidedTours.filter(tour => 
      !this.progress.completedTours.includes(tour.id) &&
      !this.progress.skippedTours.includes(tour.id)
    );
  }

  async getRecommendedTour(): Promise<GuidedTour | null> {
    const available = await this.getAvailableTours();
    
    // Prioritize welcome tour for new users
    const welcomeTour = available.find(tour => tour.id === 'welcome-tour');
    if (welcomeTour) {
      return welcomeTour;
    }

    // Return first available tour
    return available[0] || null;
  }

  async markStepCompleted(tourId: string, stepId: string): Promise<void> {
    if (!this.progress.completedSteps[tourId]) {
      this.progress.completedSteps[tourId] = [];
    }

    if (!this.progress.completedSteps[tourId].includes(stepId)) {
      this.progress.completedSteps[tourId].push(stepId);
      await this.saveProgress();
    }
  }

  async markTourCompleted(tourId: string): Promise<void> {
    if (!this.progress.completedTours.includes(tourId)) {
      this.progress.completedTours.push(tourId);
      this.progress.lastTourDate = new Date().toISOString();
      
      // Remove from skipped if it was there
      this.progress.skippedTours = this.progress.skippedTours.filter(id => id !== tourId);
      
      await this.saveProgress();
    }
  }

  async markTourSkipped(tourId: string): Promise<void> {
    if (!this.progress.skippedTours.includes(tourId)) {
      this.progress.skippedTours.push(tourId);
      await this.saveProgress();
    }
  }

  async resetTour(tourId: string): Promise<void> {
    this.progress.completedTours = this.progress.completedTours.filter(id => id !== tourId);
    this.progress.skippedTours = this.progress.skippedTours.filter(id => id !== tourId);
    delete this.progress.completedSteps[tourId];
    await this.saveProgress();
  }

  async resetAllTours(): Promise<void> {
    this.progress = {
      completedTours: [],
      completedSteps: {},
      skippedTours: [],
      lastTourDate: '',
    };
    await this.saveProgress();
  }

  async getTourProgress(tourId: string): Promise<{ completed: number; total: number; percentage: number }> {
    const tour = await this.getTourById(tourId);
    if (!tour) {
      return { completed: 0, total: 0, percentage: 0 };
    }

    const completedSteps = this.progress.completedSteps[tourId] || [];
    const total = tour.steps.length;
    const completed = completedSteps.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;

    return { completed, total, percentage };
  }

  async shouldShowTourPrompt(): Promise<boolean> {
    const available = await this.getAvailableTours();
    
    // Show prompt if there are available tours and user hasn't seen one recently
    if (available.length === 0) return false;

    const lastTourDate = this.progress.lastTourDate;
    if (!lastTourDate) return true;

    // Don't show prompt if user completed a tour in the last 24 hours
    const daysSinceLastTour = (Date.now() - new Date(lastTourDate).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceLastTour > 1;
  }

  async getCompletionStats(): Promise<{
    totalTours: number;
    completedTours: number;
    completionPercentage: number;
    totalSteps: number;
    completedSteps: number;
  }> {
    const totalTours = guidedTours.length;
    const completedTours = this.progress.completedTours.length;
    const completionPercentage = totalTours > 0 ? (completedTours / totalTours) * 100 : 0;

    const totalSteps = guidedTours.reduce((sum, tour) => sum + tour.steps.length, 0);
    const completedSteps = Object.values(this.progress.completedSteps)
      .reduce((sum, steps) => sum + steps.length, 0);

    return {
      totalTours,
      completedTours,
      completionPercentage,
      totalSteps,
      completedSteps,
    };
  }

  private async saveProgress(): Promise<void> {
    try {
      await AsyncStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Error saving tour progress:', error);
    }
  }
}

export const tourService = new TourService();