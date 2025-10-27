import { HealthApi } from './healthApi';
import {
  HealthRecord,
  Medication,
  EmergencyContact,
  HealthGoal,
  WellnessActivity,
  HealthAnalytics,
  CreateHealthRecordRequest,
  CreateMedicationRequest,
  CreateEmergencyContactRequest,
  CreateHealthGoalRequest,
  UpdateHealthGoalProgressRequest,
  MedicationReminder,
} from '../types/health';

export class HealthService {
  // Health Records Management
  static async getHealthRecordsForMember(familyMemberId: string): Promise<HealthRecord[]> {
    try {
      return await HealthApi.getHealthRecords(familyMemberId);
    } catch (error) {
      console.error('Error fetching health records:', error);
      throw new Error('Failed to fetch health records');
    }
  }

  static async createHealthRecord(record: CreateHealthRecordRequest): Promise<HealthRecord> {
    try {
      return await HealthApi.createHealthRecord(record);
    } catch (error) {
      console.error('Error creating health record:', error);
      throw new Error('Failed to create health record');
    }
  }

  static async updateHealthRecord(id: string, updates: Partial<HealthRecord>): Promise<HealthRecord> {
    try {
      return await HealthApi.updateHealthRecord(id, updates);
    } catch (error) {
      console.error('Error updating health record:', error);
      throw new Error('Failed to update health record');
    }
  }

  static async deleteHealthRecord(id: string): Promise<void> {
    try {
      await HealthApi.deleteHealthRecord(id);
    } catch (error) {
      console.error('Error deleting health record:', error);
      throw new Error('Failed to delete health record');
    }
  }

  // Medication Management
  static async getMedicationsForMember(familyMemberId: string): Promise<Medication[]> {
    try {
      return await HealthApi.getMedications(familyMemberId);
    } catch (error) {
      console.error('Error fetching medications:', error);
      throw new Error('Failed to fetch medications');
    }
  }

  static async createMedication(medication: CreateMedicationRequest): Promise<Medication> {
    try {
      return await HealthApi.createMedication(medication);
    } catch (error) {
      console.error('Error creating medication:', error);
      throw new Error('Failed to create medication');
    }
  }

  static async updateMedication(id: string, updates: Partial<Medication>): Promise<Medication> {
    try {
      return await HealthApi.updateMedication(id, updates);
    } catch (error) {
      console.error('Error updating medication:', error);
      throw new Error('Failed to update medication');
    }
  }

  static async deleteMedication(id: string): Promise<void> {
    try {
      await HealthApi.deleteMedication(id);
    } catch (error) {
      console.error('Error deleting medication:', error);
      throw new Error('Failed to delete medication');
    }
  }

  static async markMedicationTaken(medicationId: string, reminderId: string): Promise<void> {
    try {
      await HealthApi.markMedicationTaken(medicationId, reminderId);
    } catch (error) {
      console.error('Error marking medication as taken:', error);
      throw new Error('Failed to mark medication as taken');
    }
  }

  static async skipMedicationReminder(medicationId: string, reminderId: string): Promise<void> {
    try {
      await HealthApi.skipMedicationReminder(medicationId, reminderId);
    } catch (error) {
      console.error('Error skipping medication reminder:', error);
      throw new Error('Failed to skip medication reminder');
    }
  }

  // Emergency Contacts Management
  static async getEmergencyContacts(familyId: string): Promise<EmergencyContact[]> {
    try {
      return await HealthApi.getEmergencyContacts(familyId);
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      throw new Error('Failed to fetch emergency contacts');
    }
  }

  static async createEmergencyContact(contact: CreateEmergencyContactRequest): Promise<EmergencyContact> {
    try {
      return await HealthApi.createEmergencyContact(contact);
    } catch (error) {
      console.error('Error creating emergency contact:', error);
      throw new Error('Failed to create emergency contact');
    }
  }

  static async updateEmergencyContact(id: string, updates: Partial<EmergencyContact>): Promise<EmergencyContact> {
    try {
      return await HealthApi.updateEmergencyContact(id, updates);
    } catch (error) {
      console.error('Error updating emergency contact:', error);
      throw new Error('Failed to update emergency contact');
    }
  }

  static async deleteEmergencyContact(id: string): Promise<void> {
    try {
      await HealthApi.deleteEmergencyContact(id);
    } catch (error) {
      console.error('Error deleting emergency contact:', error);
      throw new Error('Failed to delete emergency contact');
    }
  }

  // Health Goals Management
  static async getHealthGoalsForMember(familyMemberId: string): Promise<HealthGoal[]> {
    try {
      return await HealthApi.getHealthGoals(familyMemberId);
    } catch (error) {
      console.error('Error fetching health goals:', error);
      throw new Error('Failed to fetch health goals');
    }
  }

  static async createHealthGoal(goal: CreateHealthGoalRequest): Promise<HealthGoal> {
    try {
      return await HealthApi.createHealthGoal(goal);
    } catch (error) {
      console.error('Error creating health goal:', error);
      throw new Error('Failed to create health goal');
    }
  }

  static async updateHealthGoal(id: string, updates: Partial<HealthGoal>): Promise<HealthGoal> {
    try {
      return await HealthApi.updateHealthGoal(id, updates);
    } catch (error) {
      console.error('Error updating health goal:', error);
      throw new Error('Failed to update health goal');
    }
  }

  static async deleteHealthGoal(id: string): Promise<void> {
    try {
      await HealthApi.deleteHealthGoal(id);
    } catch (error) {
      console.error('Error deleting health goal:', error);
      throw new Error('Failed to delete health goal');
    }
  }

  static async updateHealthGoalProgress(progress: UpdateHealthGoalProgressRequest): Promise<void> {
    try {
      await HealthApi.updateHealthGoalProgress(progress);
    } catch (error) {
      console.error('Error updating health goal progress:', error);
      throw new Error('Failed to update health goal progress');
    }
  }

  // Wellness Activities Management
  static async getWellnessActivities(familyMemberId: string, startDate?: Date, endDate?: Date): Promise<WellnessActivity[]> {
    try {
      return await HealthApi.getWellnessActivities(familyMemberId, startDate, endDate);
    } catch (error) {
      console.error('Error fetching wellness activities:', error);
      throw new Error('Failed to fetch wellness activities');
    }
  }

  static async createWellnessActivity(activity: Omit<WellnessActivity, 'id'>): Promise<WellnessActivity> {
    try {
      return await HealthApi.createWellnessActivity(activity);
    } catch (error) {
      console.error('Error creating wellness activity:', error);
      throw new Error('Failed to create wellness activity');
    }
  }

  static async updateWellnessActivity(id: string, updates: Partial<WellnessActivity>): Promise<WellnessActivity> {
    try {
      return await HealthApi.updateWellnessActivity(id, updates);
    } catch (error) {
      console.error('Error updating wellness activity:', error);
      throw new Error('Failed to update wellness activity');
    }
  }

  static async deleteWellnessActivity(id: string): Promise<void> {
    try {
      await HealthApi.deleteWellnessActivity(id);
    } catch (error) {
      console.error('Error deleting wellness activity:', error);
      throw new Error('Failed to delete wellness activity');
    }
  }

  // Analytics and Reporting
  static async getHealthAnalytics(memberId: string, period: 'week' | 'month' | 'year'): Promise<HealthAnalytics> {
    try {
      return await HealthApi.getHealthAnalytics(memberId, period);
    } catch (error) {
      console.error('Error fetching health analytics:', error);
      throw new Error('Failed to fetch health analytics');
    }
  }

  // Reminders and Notifications
  static async getUpcomingReminders(familyId: string): Promise<any[]> {
    try {
      return await HealthApi.getUpcomingReminders(familyId);
    } catch (error) {
      console.error('Error fetching upcoming reminders:', error);
      throw new Error('Failed to fetch upcoming reminders');
    }
  }

  static async getOverdueReminders(familyId: string): Promise<any[]> {
    try {
      return await HealthApi.getOverdueReminders(familyId);
    } catch (error) {
      console.error('Error fetching overdue reminders:', error);
      throw new Error('Failed to fetch overdue reminders');
    }
  }

  // Utility Methods
  static calculateMedicationCompliance(medications: Medication[]): number {
    if (medications.length === 0) return 100;

    let totalReminders = 0;
    let takenReminders = 0;

    medications.forEach(medication => {
      medication.reminders.forEach(reminder => {
        totalReminders++;
        if (reminder.lastTaken && !reminder.skipped) {
          takenReminders++;
        }
      });
    });

    return totalReminders > 0 ? Math.round((takenReminders / totalReminders) * 100) : 100;
  }

  static calculateGoalProgress(goal: HealthGoal): number {
    if (goal.targetValue === 0) return 0;
    return Math.min(Math.round((goal.currentValue / goal.targetValue) * 100), 100);
  }

  static calculateWellnessScore(activities: WellnessActivity[]): number {
    if (activities.length === 0) return 0;

    const moodSum = activities.reduce((sum, activity) => sum + (activity.mood || 3), 0);
    const averageMood = moodSum / activities.length;
    
    // Convert 1-5 mood scale to 0-100 wellness score
    return Math.round(((averageMood - 1) / 4) * 100);
  }

  static getNextMedicationReminder(medications: Medication[]): MedicationReminder | null {
    const now = new Date();
    let nextReminder: MedicationReminder | null = null;
    let nextTime: Date | null = null;

    medications.forEach(medication => {
      if (!medication.isActive) return;

      medication.reminders.forEach(reminder => {
        if (!reminder.isEnabled) return;

        const [hours, minutes] = reminder.time.split(':').map(Number);
        const reminderTime = new Date();
        reminderTime.setHours(hours, minutes, 0, 0);

        if (reminderTime <= now) {
          reminderTime.setDate(reminderTime.getDate() + 1);
        }

        if (!nextTime || reminderTime < nextTime) {
          nextTime = reminderTime;
          nextReminder = reminder;
        }
      });
    });

    return nextReminder;
  }
}