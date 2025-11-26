import {
  Medication,
  MedicationReminder,
  SmartTimingPreferences,
  ReminderTemplate,
} from '../types/health';
import { addMinutes, parse, format, isWithinInterval, differenceInMinutes } from 'date-fns';

export interface SmartReminderTime {
  time: string; // HH:MM format
  reason: string;
  priority: number; // 1-10, higher is better
  adjustedForMeal?: boolean;
  adjustedForSleep?: boolean;
  adjustedForWork?: boolean;
}

export interface ReminderConflict {
  existingTime: string;
  proposedTime: string;
  conflictType: 'too_close' | 'sleep_time' | 'work_time' | 'meal_interference';
  resolution: string;
}

// Default reminder templates
export const DEFAULT_REMINDER_TEMPLATES: ReminderTemplate[] = [
  {
    id: 'twice_daily',
    name: 'Twice Daily',
    description: 'Morning and evening doses',
    scheduleType: 'twice_daily',
    defaultTimes: ['08:00', '20:00'],
    isSystemTemplate: true,
  },
  {
    id: 'three_times_daily',
    name: 'Three Times Daily',
    description: 'Morning, afternoon, and evening doses',
    scheduleType: 'three_times_daily',
    defaultTimes: ['08:00', '14:00', '20:00'],
    isSystemTemplate: true,
  },
  {
    id: 'four_times_daily',
    name: 'Four Times Daily',
    description: 'Every 6 hours while awake',
    scheduleType: 'four_times_daily',
    defaultTimes: ['08:00', '12:00', '16:00', '20:00'],
    isSystemTemplate: true,
  },
  {
    id: 'with_meals',
    name: 'With Meals',
    description: 'Take with breakfast, lunch, and dinner',
    scheduleType: 'with_meals',
    defaultTimes: ['07:30', '12:30', '18:30'],
    isSystemTemplate: true,
  },
  {
    id: 'bedtime',
    name: 'Bedtime',
    description: 'Take before sleep',
    scheduleType: 'bedtime',
    defaultTimes: ['22:00'],
    isSystemTemplate: true,
  },
  {
    id: 'morning_evening',
    name: 'Morning & Evening',
    description: 'Upon waking and before bed',
    scheduleType: 'morning_evening',
    defaultTimes: ['07:00', '22:00'],
    isSystemTemplate: true,
  },
  {
    id: 'every_4_hours',
    name: 'Every 4 Hours',
    description: 'Take every 4 hours while awake',
    scheduleType: 'every_4_hours',
    defaultTimes: ['08:00', '12:00', '16:00', '20:00'],
    isSystemTemplate: true,
  },
  {
    id: 'every_6_hours',
    name: 'Every 6 Hours',
    description: 'Take every 6 hours',
    scheduleType: 'every_6_hours',
    defaultTimes: ['06:00', '12:00', '18:00', '00:00'],
    isSystemTemplate: true,
  },
  {
    id: 'every_8_hours',
    name: 'Every 8 Hours',
    description: 'Take every 8 hours',
    scheduleType: 'every_8_hours',
    defaultTimes: ['06:00', '14:00', '22:00'],
    isSystemTemplate: true,
  },
];

export class SmartReminderService {
  /**
   * Calculate optimal reminder times based on user preferences and constraints
   */
  static calculateOptimalTimes(
    medication: Medication,
    preferences?: SmartTimingPreferences,
    existingMedications?: Medication[]
  ): SmartReminderTime[] {
    if (!preferences?.enabled) {
      // Return default times if smart timing is disabled
      return this.getDefaultTimes(medication);
    }

    const template = medication.frequency.template;
    const baseSchedule = template ? this.getTemplateSchedule(template) : medication.frequency.times;

    // Adjust times based on preferences
    let optimizedTimes = baseSchedule.map(time => ({
      time,
      reason: 'Base schedule',
      priority: 5,
    }));

    // Apply wake and sleep time constraints
    if (preferences.wakeUpTime && preferences.bedTime) {
      optimizedTimes = this.adjustForSleepSchedule(
        optimizedTimes,
        preferences.wakeUpTime,
        preferences.bedTime
      );
    }

    // Adjust for meal times if medication requires food
    if (medication.medicationProfile?.foodRequirements && preferences.mealTimes) {
      optimizedTimes = this.adjustForMealTimes(
        optimizedTimes,
        medication.medicationProfile.foodRequirements,
        preferences.mealTimes
      );
    }

    // Adjust for work schedule if specified
    if (preferences.considerWorkSchedule) {
      optimizedTimes = this.adjustForWorkSchedule(
        optimizedTimes,
        preferences.considerWorkSchedule
      );
    }

    // Avoid notification fatigue by spacing out reminders
    if (preferences.avoidNotificationFatigue && existingMedications) {
      optimizedTimes = this.avoidNotificationClustering(
        optimizedTimes,
        existingMedications,
        preferences.minimumIntervalMinutes || 30
      );
    }

    // Sort by time and return
    return optimizedTimes.sort((a, b) => a.time.localeCompare(b.time));
  }

  /**
   * Get default times for a medication
   */
  private static getDefaultTimes(medication: Medication): SmartReminderTime[] {
    return medication.frequency.times.map(time => ({
      time,
      reason: 'Default schedule',
      priority: 5,
    }));
  }

  /**
   * Get schedule from template
   */
  private static getTemplateSchedule(template: ReminderTemplate): string[] {
    return template.defaultTimes;
  }

  /**
   * Adjust reminder times to respect sleep schedule
   */
  private static adjustForSleepSchedule(
    times: SmartReminderTime[],
    wakeUpTime: string,
    bedTime: string
  ): SmartReminderTime[] {
    const wakeUp = parse(wakeUpTime, 'HH:mm', new Date());
    const bed = parse(bedTime, 'HH:mm', new Date());

    return times.map(reminder => {
      const reminderTime = parse(reminder.time, 'HH:mm', new Date());

      // Check if time is during sleep hours
      const isDuringSleep = bedTime > wakeUpTime
        ? reminderTime >= bed || reminderTime < wakeUp
        : reminderTime >= bed && reminderTime < wakeUp;

      if (isDuringSleep) {
        // Adjust to nearest acceptable time
        const minutesToWakeUp = differenceInMinutes(wakeUp, reminderTime);
        const minutesToBed = differenceInMinutes(reminderTime, bed);

        let adjustedTime: Date;
        let adjustmentReason: string;

        if (Math.abs(minutesToWakeUp) < Math.abs(minutesToBed)) {
          adjustedTime = addMinutes(wakeUp, 15); // 15 minutes after waking
          adjustmentReason = 'Adjusted to after wake time';
        } else {
          adjustedTime = addMinutes(bed, -30); // 30 minutes before bed
          adjustmentReason = 'Adjusted to before bedtime';
        }

        return {
          ...reminder,
          time: format(adjustedTime, 'HH:mm'),
          reason: adjustmentReason,
          adjustedForSleep: true,
          priority: reminder.priority - 1, // Slightly lower priority for adjusted times
        };
      }

      return reminder;
    });
  }

  /**
   * Adjust reminder times based on meal requirements
   */
  private static adjustForMealTimes(
    times: SmartReminderTime[],
    foodRequirement: 'with_food' | 'without_food' | 'no_requirement',
    mealTimes: { breakfast?: string; lunch?: string; dinner?: string }
  ): SmartReminderTime[] {
    if (foodRequirement === 'no_requirement') {
      return times;
    }

    const meals: Array<{ time: string; name: string }> = [
      { time: mealTimes.breakfast, name: 'breakfast' },
      { time: mealTimes.lunch, name: 'lunch' },
      { time: mealTimes.dinner, name: 'dinner' },
    ].filter((meal): meal is { time: string; name: string } => Boolean(meal.time));

    return times.map(reminder => {
      const reminderTime = parse(reminder.time, 'HH:mm', new Date());

      // Find nearest meal
      let nearestMeal: { time: string; name: string } | null = null;
      let minDifference = Infinity;

      meals.forEach(meal => {
        if (!meal.time) return;
        const mealTime = parse(meal.time, 'HH:mm', new Date());
        const difference = Math.abs(differenceInMinutes(reminderTime, mealTime));

        if (difference < minDifference) {
          minDifference = difference;
          nearestMeal = meal;
        }
      });

      if (nearestMeal && minDifference <= 60) {
        const foundMeal = nearestMeal as { time: string; name: string };
        const mealTime = parse(foundMeal.time, 'HH:mm', new Date());
        let adjustedTime: Date;
        let adjustmentReason: string;

        if (foodRequirement === 'with_food') {
          // Adjust to during or right after meal
          adjustedTime = addMinutes(mealTime, 15);
          adjustmentReason = `Adjusted to after ${foundMeal.name}`;
        } else {
          // Adjust to 1 hour before meal
          adjustedTime = addMinutes(mealTime, -60);
          adjustmentReason = `Adjusted to before ${foundMeal.name}`;
        }

        return {
          ...reminder,
          time: format(adjustedTime, 'HH:mm'),
          reason: adjustmentReason,
          adjustedForMeal: true,
          priority: reminder.priority + 1, // Higher priority for meal-aligned times
        };
      }

      return reminder;
    });
  }

  /**
   * Adjust reminder times to respect work schedule
   */
  private static adjustForWorkSchedule(
    times: SmartReminderTime[],
    workSchedule: {
      workDays: number[];
      workStartTime: string;
      workEndTime: string;
    }
  ): SmartReminderTime[] {
    const today = new Date().getDay();

    // Only adjust if today is a work day
    if (!workSchedule.workDays.includes(today)) {
      return times;
    }

    const workStart = parse(workSchedule.workStartTime, 'HH:mm', new Date());
    const workEnd = parse(workSchedule.workEndTime, 'HH:mm', new Date());

    return times.map(reminder => {
      const reminderTime = parse(reminder.time, 'HH:mm', new Date());

      // Check if during work hours
      const isDuringWork = isWithinInterval(reminderTime, {
        start: workStart,
        end: workEnd,
      });

      if (isDuringWork) {
        // Try to find a break time (lunch, etc.)
        const lunchTime = parse('12:30', 'HH:mm', new Date());
        const minutesToLunch = Math.abs(differenceInMinutes(reminderTime, lunchTime));

        if (minutesToLunch <= 60) {
          return {
            ...reminder,
            time: '12:30',
            reason: 'Adjusted to lunch break',
            adjustedForWork: true,
            priority: reminder.priority,
          };
        }

        // Otherwise, adjust to before or after work
        const minutesToWorkStart = differenceInMinutes(reminderTime, workStart);
        const minutesToWorkEnd = differenceInMinutes(workEnd, reminderTime);

        let adjustedTime: Date;
        let adjustmentReason: string;

        if (minutesToWorkStart < minutesToWorkEnd) {
          adjustedTime = addMinutes(workStart, -30);
          adjustmentReason = 'Adjusted to before work';
        } else {
          adjustedTime = addMinutes(workEnd, 15);
          adjustmentReason = 'Adjusted to after work';
        }

        return {
          ...reminder,
          time: format(adjustedTime, 'HH:mm'),
          reason: adjustmentReason,
          adjustedForWork: true,
          priority: reminder.priority - 1,
        };
      }

      return reminder;
    });
  }

  /**
   * Avoid clustering notifications too close together
   */
  private static avoidNotificationClustering(
    times: SmartReminderTime[],
    existingMedications: Medication[],
    minimumIntervalMinutes: number
  ): SmartReminderTime[] {
    // Collect all existing reminder times
    const existingTimes: string[] = [];
    existingMedications.forEach(med => {
      med.reminders.forEach(reminder => {
        if (reminder.isEnabled) {
          existingTimes.push(reminder.time);
        }
      });
    });

    return times.map(reminder => {
      const reminderTime = parse(reminder.time, 'HH:mm', new Date());
      let hasConflict = false;
      let adjustmentMinutes = 0;

      // Check for conflicts with existing times
      for (const existingTime of existingTimes) {
        const existing = parse(existingTime, 'HH:mm', new Date());
        const difference = Math.abs(differenceInMinutes(reminderTime, existing));

        if (difference < minimumIntervalMinutes && difference > 0) {
          hasConflict = true;
          // Calculate adjustment to maintain minimum interval
          adjustmentMinutes = minimumIntervalMinutes - difference;
          if (reminderTime < existing) {
            adjustmentMinutes = -adjustmentMinutes;
          }
          break;
        }
      }

      if (hasConflict) {
        const adjustedTime = addMinutes(reminderTime, adjustmentMinutes);
        return {
          ...reminder,
          time: format(adjustedTime, 'HH:mm'),
          reason: `Adjusted to avoid notification clustering (${adjustmentMinutes} min)`,
          priority: reminder.priority - 1,
        };
      }

      return reminder;
    });
  }

  /**
   * Detect and resolve conflicts between reminder times
   */
  static detectConflicts(
    proposedTimes: string[],
    existingMedications: Medication[],
    preferences?: SmartTimingPreferences
  ): ReminderConflict[] {
    const conflicts: ReminderConflict[] = [];
    const minimumInterval = preferences?.minimumIntervalMinutes || 30;

    // Check conflicts with existing medications
    existingMedications.forEach(med => {
      med.reminders.forEach(reminder => {
        if (!reminder.isEnabled) return;

        proposedTimes.forEach(proposedTime => {
          const existing = parse(reminder.time, 'HH:mm', new Date());
          const proposed = parse(proposedTime, 'HH:mm', new Date());
          const difference = Math.abs(differenceInMinutes(existing, proposed));

          if (difference < minimumInterval && difference > 0) {
            conflicts.push({
              existingTime: reminder.time,
              proposedTime,
              conflictType: 'too_close',
              resolution: `Reminders are only ${difference} minutes apart (minimum: ${minimumInterval})`,
            });
          }
        });
      });
    });

    // Check sleep time conflicts
    if (preferences?.bedTime && preferences?.wakeUpTime) {
      proposedTimes.forEach(proposedTime => {
        const time = parse(proposedTime, 'HH:mm', new Date());
        const wakeUp = parse(preferences.wakeUpTime!, 'HH:mm', new Date());
        const bed = parse(preferences.bedTime!, 'HH:mm', new Date());

        const isDuringSleep = preferences.bedTime! > preferences.wakeUpTime!
          ? time >= bed || time < wakeUp
          : time >= bed && time < wakeUp;

        if (isDuringSleep) {
          conflicts.push({
            existingTime: '',
            proposedTime,
            conflictType: 'sleep_time',
            resolution: 'Reminder is scheduled during sleep hours',
          });
        }
      });
    }

    return conflicts;
  }

  /**
   * Generate smart recommendations for medication schedules
   */
  static generateScheduleRecommendations(
    medicationType: string,
    foodRequirement?: 'with_food' | 'without_food' | 'no_requirement',
    preferences?: SmartTimingPreferences
  ): string[] {
    const recommendations: string[] = [];

    // Base recommendations on medication type
    if (medicationType === 'prescription') {
      recommendations.push('Follow your doctor\'s prescribed schedule exactly');
      recommendations.push('Set reminders 5 minutes before the scheduled time');
    }

    // Food-based recommendations
    if (foodRequirement === 'with_food') {
      recommendations.push('Schedule doses during or immediately after meals');
      recommendations.push('Consider setting meal reminders as well');
    } else if (foodRequirement === 'without_food') {
      recommendations.push('Schedule doses at least 1 hour before or 2 hours after meals');
      recommendations.push('Morning doses work well before breakfast');
    }

    // Sleep-based recommendations
    if (preferences?.bedTime && preferences?.wakeUpTime) {
      recommendations.push('Avoid scheduling doses during sleep hours unless necessary');
      recommendations.push('Consider bedtime doses 30 minutes before sleep for better compliance');
    }

    // General recommendations
    recommendations.push('Space doses evenly throughout waking hours when possible');
    recommendations.push('Use consistent times each day to build a routine');
    recommendations.push('Enable snooze options for flexibility');

    return recommendations;
  }

  /**
   * Calculate the next dose time for a medication
   */
  static calculateNextDoseTime(
    medication: Medication,
    currentTime: Date = new Date()
  ): { time: Date; reminderId?: string } | null {
    const enabledReminders = medication.reminders.filter(r => r.isEnabled);

    if (enabledReminders.length === 0) {
      return null;
    }

    // Sort reminders by time
    const sortedReminders = enabledReminders.sort((a, b) =>
      a.time.localeCompare(b.time)
    );

    // Find the next reminder after current time
    const currentTimeStr = format(currentTime, 'HH:mm');

    for (const reminder of sortedReminders) {
      if (reminder.time > currentTimeStr) {
        const nextTime = parse(reminder.time, 'HH:mm', new Date());
        return {
          time: nextTime,
          reminderId: reminder.id,
        };
      }
    }

    // If no reminder found today, return first reminder tomorrow
    const firstReminder = sortedReminders[0];
    const tomorrowTime = parse(firstReminder.time, 'HH:mm', new Date());
    tomorrowTime.setDate(tomorrowTime.getDate() + 1);

    return {
      time: tomorrowTime,
      reminderId: firstReminder.id,
    };
  }
}