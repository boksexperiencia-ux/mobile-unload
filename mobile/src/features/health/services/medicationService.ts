import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Medication,
  MedicationHistory,
  FamilyMemberMedicationProfile,
  MedicationScheduleItem,
  RefillAlert,
  MedicationDashboardData,
  TakenDose,
  MissedDose,
  AdherenceTracking,
  AdherencePattern,
  RecordMedicationTakenRequest,
  RecordMissedDoseRequest,
  RefillReminder,
  SmartTimingPreferences,
} from '../types/health';
import { SmartReminderService } from './smartReminderService';
import { notificationService } from '@/services/notifications/notificationService';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { format, addDays, differenceInDays, startOfDay, endOfDay, isWithinInterval, subDays } from 'date-fns';

const STORAGE_KEYS = {
  MEDICATIONS: 'medications',
  MEDICATION_HISTORY: 'medication_history',
  TAKEN_DOSES: 'taken_doses',
  MISSED_DOSES: 'missed_doses',
  FAMILY_PROFILES: 'family_medication_profiles',
  SMART_PREFERENCES: 'smart_timing_preferences',
};

export class EnhancedMedicationService {
  private static instance: EnhancedMedicationService;

  private constructor() {}

  static getInstance(): EnhancedMedicationService {
    if (!EnhancedMedicationService.instance) {
      EnhancedMedicationService.instance = new EnhancedMedicationService();
    }
    return EnhancedMedicationService.instance;
  }

  /**
   * Create a new medication with smart reminders
   */
  async createMedication(
    medication: Medication,
    smartTimingEnabled: boolean = false
  ): Promise<Medication> {
    try {
      // Apply smart timing if enabled
      if (smartTimingEnabled && medication.frequency.smartTiming?.enabled) {
        const existingMeds = await this.getMedicationsForMember(medication.familyMemberId);
        const smartTimes = SmartReminderService.calculateOptimalTimes(
          medication,
          medication.frequency.smartTiming,
          existingMeds
        );

        // Update medication reminders with smart times
        medication.reminders = smartTimes.map((smartTime, index) => ({
          id: `reminder_${Date.now()}_${index}`,
          medicationId: medication.id,
          time: smartTime.time,
          days: [0, 1, 2, 3, 4, 5, 6], // All days by default
          isEnabled: true,
          skipped: false,
        }));
      }

      // Schedule notifications for reminders
      await this.scheduleReminders(medication);

      // Save medication
      const medications = await this.getAllMedications();
      medications.push(medication);
      await AsyncStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));

      // Initialize adherence tracking
      await this.initializeAdherenceTracking(medication.id);

      // Record in history
      await this.recordMedicationHistory({
        id: `history_${Date.now()}`,
        medicationId: medication.id,
        familyMemberId: medication.familyMemberId,
        action: 'started',
        date: new Date(),
        newValue: medication,
        recordedBy: 'system',
      });

      return medication;
    } catch (error) {
      console.error('Failed to create medication:', error);
      throw error;
    }
  }

  /**
   * Schedule notifications for medication reminders
   */
  private async scheduleReminders(medication: Medication): Promise<void> {
    for (const reminder of medication.reminders) {
      if (!reminder.isEnabled) continue;

      const [hours, minutes] = reminder.time.split(':').map(Number);

      // Schedule daily notification
      const trigger: Notifications.NotificationTriggerInput = {
        type: SchedulableTriggerInputTypes.DAILY,
        hour: hours,
        minute: minutes,
      };

      await notificationService.scheduleNotification(
        {
          title: `Medication Reminder: ${medication.name}`,
          body: `Time to take ${medication.dosage} of ${medication.name}`,
          data: {
            medicationId: medication.id,
            reminderId: reminder.id,
            familyMemberId: medication.familyMemberId,
            type: 'medication_reminder',
          },
          categoryId: 'health',
          priority: 'high',
          sound: true,
          vibrate: true,
        },
        trigger
      );
    }

    // Schedule refill reminder if enabled
    if (medication.refillReminder?.enabled) {
      await this.scheduleRefillReminder(medication);
    }
  }

  /**
   * Schedule refill reminder
   */
  private async scheduleRefillReminder(medication: Medication): Promise<void> {
    const refill = medication.refillReminder;
    if (!refill || !refill.enabled) return;

    let refillDate: Date;

    if (refill.autoCalculate && refill.pillCount && refill.pillsRemaining) {
      // Calculate based on remaining pills
      const pillsPerDay = medication.reminders.filter(r => r.isEnabled).length;
      const daysRemaining = Math.floor(refill.pillsRemaining / pillsPerDay);
      refillDate = addDays(new Date(), daysRemaining - refill.daysBeforeReminder);
    } else if (refill.refillDate) {
      refillDate = subDays(new Date(refill.refillDate), refill.daysBeforeReminder);
    } else {
      return; // Cannot schedule without date
    }

    const trigger: Notifications.NotificationTriggerInput = {
      type: SchedulableTriggerInputTypes.DATE,
      date: refillDate,
    };

    await notificationService.scheduleNotification(
      {
        title: `Refill Reminder: ${medication.name}`,
        body: `Time to refill your ${medication.name} prescription`,
        data: {
          medicationId: medication.id,
          type: 'refill_reminder',
        },
        categoryId: 'health',
        priority: 'high',
      },
      trigger
    );
  }

  /**
   * Record medication taken
   */
  async recordMedicationTaken(request: RecordMedicationTakenRequest): Promise<void> {
    try {
      const takenDose: TakenDose = {
        id: `taken_${Date.now()}`,
        medicationId: request.medicationId,
        scheduledTime: new Date(request.takenTime),
        takenTime: new Date(request.takenTime),
        confirmedBy: request.confirmedBy,
        method: request.method,
        notes: request.notes,
      };

      // Save taken dose
      const takenDoses = await this.getTakenDoses();
      takenDoses.push(takenDose);
      await AsyncStorage.setItem(STORAGE_KEYS.TAKEN_DOSES, JSON.stringify(takenDoses));

      // Update adherence tracking
      await this.updateAdherenceTracking(request.medicationId);

      // Update reminder status
      await this.updateReminderStatus(request.medicationId, request.reminderId, 'taken');

      // Update pill count if tracking refills
      await this.updatePillCount(request.medicationId, -1);
    } catch (error) {
      console.error('Failed to record medication taken:', error);
      throw error;
    }
  }

  /**
   * Record missed dose
   */
  async recordMissedDose(request: RecordMissedDoseRequest): Promise<void> {
    try {
      const missedDose: MissedDose = {
        id: `missed_${Date.now()}`,
        medicationId: request.medicationId,
        scheduledTime: new Date(request.scheduledTime),
        reason: request.reason,
        notes: request.notes,
      };

      // Save missed dose
      const missedDoses = await this.getMissedDoses();
      missedDoses.push(missedDose);
      await AsyncStorage.setItem(STORAGE_KEYS.MISSED_DOSES, JSON.stringify(missedDoses));

      // Update adherence tracking
      await this.updateAdherenceTracking(request.medicationId);

      // Check for adherence patterns
      await this.analyzeAdherencePatterns(request.medicationId);
    } catch (error) {
      console.error('Failed to record missed dose:', error);
      throw error;
    }
  }

  /**
   * Update adherence tracking for a medication
   */
  private async updateAdherenceTracking(medicationId: string): Promise<void> {
    const medication = await this.getMedicationById(medicationId);
    if (!medication) return;

    const takenDoses = await this.getTakenDosesForMedication(medicationId);
    const missedDoses = await this.getMissedDosesForMedication(medicationId);

    const now = new Date();
    const last7Days = subDays(now, 7);
    const last30Days = subDays(now, 30);

    // Calculate adherence percentages
    const calculateAdherence = (startDate: Date): number => {
      const takenInPeriod = takenDoses.filter(dose =>
        isWithinInterval(dose.takenTime, { start: startDate, end: now })
      ).length;

      const missedInPeriod = missedDoses.filter(dose =>
        isWithinInterval(dose.scheduledTime, { start: startDate, end: now })
      ).length;

      const total = takenInPeriod + missedInPeriod;
      return total > 0 ? Math.round((takenInPeriod / total) * 100) : 100;
    };

    const adherence: AdherenceTracking = {
      overallAdherence: calculateAdherence(new Date(medication.startDate)),
      last7DaysAdherence: calculateAdherence(last7Days),
      last30DaysAdherence: calculateAdherence(last30Days),
      streak: await this.calculateStreak(medicationId),
      missedDoses,
      takenDoses,
      patterns: await this.analyzeAdherencePatterns(medicationId),
    };

    medication.adherenceTracking = adherence;
    await this.updateMedication(medication);
  }

  /**
   * Calculate adherence streak
   */
  private async calculateStreak(medicationId: string): Promise<{
    current: number;
    longest: number;
    lastBroken?: Date;
  }> {
    const takenDoses = await this.getTakenDosesForMedication(medicationId);
    const missedDoses = await this.getMissedDosesForMedication(medicationId);

    // Sort doses by date
    const allDoses = [
      ...takenDoses.map(d => ({ date: d.takenTime, taken: true })),
      ...missedDoses.map(d => ({ date: d.scheduledTime, taken: false })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let lastBroken: Date | undefined;

    for (const dose of allDoses) {
      if (dose.taken) {
        tempStreak++;
        currentStreak = tempStreak;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        if (tempStreak > 0) {
          lastBroken = dose.date;
        }
        tempStreak = 0;
        currentStreak = 0;
      }
    }

    return {
      current: currentStreak,
      longest: longestStreak,
      lastBroken,
    };
  }

  /**
   * Analyze adherence patterns
   */
  private async analyzeAdherencePatterns(medicationId: string): Promise<AdherencePattern[]> {
    const patterns: AdherencePattern[] = [];
    const missedDoses = await this.getMissedDosesForMedication(medicationId);

    if (missedDoses.length === 0) {
      patterns.push({
        type: 'improving',
        confidence: 1.0,
        description: 'Perfect adherence - no missed doses',
        recommendation: 'Keep up the excellent medication compliance!',
      });
      return patterns;
    }

    // Check for consistent missed times
    const missedHours = missedDoses.map(dose =>
      new Date(dose.scheduledTime).getHours()
    );
    const hourCounts = missedHours.reduce((acc, hour) => {
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const mostMissedHour = Object.entries(hourCounts).sort((a, b) =>
      Number(b[1]) - Number(a[1])
    )[0];

    if (mostMissedHour && Number(mostMissedHour[1]) >= 3) {
      patterns.push({
        type: 'consistent_missed_time',
        confidence: Number(mostMissedHour[1]) / missedDoses.length,
        description: `Frequently missing doses at ${mostMissedHour[0]}:00`,
        recommendation: 'Consider adjusting this reminder time or setting additional alerts',
      });
    }

    // Check for weekend skips
    const weekendMissed = missedDoses.filter(dose => {
      const day = new Date(dose.scheduledTime).getDay();
      return day === 0 || day === 6;
    });

    if (weekendMissed.length / missedDoses.length > 0.4) {
      patterns.push({
        type: 'weekend_skips',
        confidence: weekendMissed.length / missedDoses.length,
        description: 'More likely to miss doses on weekends',
        recommendation: 'Set stronger reminders for weekend doses',
      });
    }

    // Check trend (improving or declining)
    const recentMissed = missedDoses.filter(dose =>
      isWithinInterval(dose.scheduledTime, {
        start: subDays(new Date(), 7),
        end: new Date(),
      })
    ).length;

    const previousMissed = missedDoses.filter(dose =>
      isWithinInterval(dose.scheduledTime, {
        start: subDays(new Date(), 14),
        end: subDays(new Date(), 7),
      })
    ).length;

    if (recentMissed < previousMissed) {
      patterns.push({
        type: 'improving',
        confidence: 0.7,
        description: 'Adherence is improving over time',
        recommendation: 'Great progress! Keep building this positive habit',
      });
    } else if (recentMissed > previousMissed) {
      patterns.push({
        type: 'declining',
        confidence: 0.7,
        description: 'Adherence has declined recently',
        recommendation: 'Consider reviewing your medication schedule with your healthcare provider',
      });
    }

    return patterns;
  }

  /**
   * Get medication dashboard data
   */
  async getMedicationDashboard(familyId: string): Promise<MedicationDashboardData> {
    try {
      const allMedications = await this.getAllMedications();
      const familyProfiles = await this.getFamilyMedicationProfiles(familyId);
      const today = new Date();

      // Organize today's medications by time of day
      const todaysMedications = {
        morning: [] as MedicationScheduleItem[],
        afternoon: [] as MedicationScheduleItem[],
        evening: [] as MedicationScheduleItem[],
        night: [] as MedicationScheduleItem[],
      };

      const upcomingDoses: MedicationScheduleItem[] = [];
      const missedDoses: MedicationScheduleItem[] = [];
      const refillAlerts: RefillAlert[] = [];

      // Process each medication
      for (const medication of allMedications) {
        if (!medication.isActive) continue;

        const memberProfile = familyProfiles.find(p =>
          p.familyMemberId === medication.familyMemberId
        );

        // Process reminders
        for (const reminder of medication.reminders) {
          if (!reminder.isEnabled) continue;

          const [hours] = reminder.time.split(':').map(Number);
          const scheduleItem: MedicationScheduleItem = {
            medicationId: medication.id,
            medicationName: medication.name,
            dosage: medication.dosage,
            time: reminder.time,
            familyMemberId: medication.familyMemberId,
            familyMemberName: memberProfile?.memberName || 'Unknown',
            status: await this.getReminderStatus(medication.id, reminder.id),
            reminderId: reminder.id,
            medicationProfile: medication.medicationProfile,
            instructions: medication.instructions,
          };

          // Categorize by time of day
          if (hours >= 5 && hours < 12) {
            todaysMedications.morning.push(scheduleItem);
          } else if (hours >= 12 && hours < 17) {
            todaysMedications.afternoon.push(scheduleItem);
          } else if (hours >= 17 && hours < 21) {
            todaysMedications.evening.push(scheduleItem);
          } else {
            todaysMedications.night.push(scheduleItem);
          }

          // Check if upcoming
          const reminderTime = new Date();
          reminderTime.setHours(hours);
          reminderTime.setMinutes(parseInt(reminder.time.split(':')[1]));

          if (reminderTime > today && scheduleItem.status === 'pending') {
            upcomingDoses.push(scheduleItem);
          }

          // Check if missed
          if (reminderTime < today && scheduleItem.status === 'missed') {
            missedDoses.push(scheduleItem);
          }
        }

        // Check refill status
        if (medication.refillReminder?.enabled) {
          const alert = await this.checkRefillStatus(medication, memberProfile);
          if (alert) {
            refillAlerts.push(alert);
          }
        }
      }

      // Calculate adherence stats
      const adherenceStats = await this.calculateFamilyAdherenceStats(familyId);

      // Get family member stats
      const familyMemberStats = await this.getFamilyMemberStats(familyProfiles);

      return {
        todaysMedications,
        upcomingDoses: upcomingDoses.slice(0, 5), // Next 5 doses
        missedDoses: missedDoses.slice(0, 5), // Last 5 missed
        refillAlerts: refillAlerts.sort((a, b) =>
          a.daysRemaining - b.daysRemaining
        ),
        adherenceStats,
        familyMemberStats,
      };
    } catch (error) {
      console.error('Failed to get medication dashboard:', error);
      throw error;
    }
  }

  /**
   * Check refill status for a medication
   */
  private async checkRefillStatus(
    medication: Medication,
    memberProfile?: FamilyMemberMedicationProfile
  ): Promise<RefillAlert | null> {
    const refill = medication.refillReminder;
    if (!refill || !refill.enabled) return null;

    let daysRemaining = 0;
    const pillsRemaining = refill.pillsRemaining || 0;

    if (refill.autoCalculate && refill.pillCount) {
      const pillsPerDay = medication.reminders.filter(r => r.isEnabled).length;
      daysRemaining = Math.floor(pillsRemaining / pillsPerDay);
    } else if (refill.refillDate) {
      daysRemaining = differenceInDays(new Date(refill.refillDate), new Date());
    }

    if (daysRemaining > refill.daysBeforeReminder) {
      return null; // No alert needed yet
    }

    const urgency = daysRemaining <= 3 ? 'high' :
                   daysRemaining <= 7 ? 'medium' : 'low';

    return {
      medicationId: medication.id,
      medicationName: medication.name,
      familyMemberId: medication.familyMemberId,
      familyMemberName: memberProfile?.memberName || 'Unknown',
      pillsRemaining,
      daysRemaining,
      refillDate: refill.refillDate || addDays(new Date(), daysRemaining),
      pharmacy: medication.medicationProfile?.pharmacy,
      urgency,
    };
  }

  /**
   * Get family medication profiles
   */
  async getFamilyMedicationProfiles(familyId: string): Promise<FamilyMemberMedicationProfile[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.FAMILY_PROFILES);
      if (!stored) return [];

      const profiles = JSON.parse(stored) as FamilyMemberMedicationProfile[];
      // In a real app, filter by familyId
      return profiles;
    } catch (error) {
      console.error('Failed to get family medication profiles:', error);
      return [];
    }
  }

  /**
   * Create or update family member medication profile
   */
  async saveFamilyMemberProfile(profile: FamilyMemberMedicationProfile): Promise<void> {
    try {
      const profiles = await this.getFamilyMedicationProfiles(''); // Get all profiles
      const existingIndex = profiles.findIndex(p =>
        p.familyMemberId === profile.familyMemberId
      );

      if (existingIndex >= 0) {
        profiles[existingIndex] = profile;
      } else {
        profiles.push(profile);
      }

      await AsyncStorage.setItem(STORAGE_KEYS.FAMILY_PROFILES, JSON.stringify(profiles));
    } catch (error) {
      console.error('Failed to save family member profile:', error);
      throw error;
    }
  }

  /**
   * Get medication history
   */
  async getMedicationHistory(
    medicationId?: string,
    familyMemberId?: string
  ): Promise<MedicationHistory[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.MEDICATION_HISTORY);
      if (!stored) return [];

      let history = JSON.parse(stored) as MedicationHistory[];

      if (medicationId) {
        history = history.filter(h => h.medicationId === medicationId);
      }

      if (familyMemberId) {
        history = history.filter(h => h.familyMemberId === familyMemberId);
      }

      return history.sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } catch (error) {
      console.error('Failed to get medication history:', error);
      return [];
    }
  }

  /**
   * Export medication history
   */
  async exportMedicationHistory(
    familyMemberId: string,
    startDate: Date,
    endDate: Date
  ): Promise<string> {
    const history = await this.getMedicationHistory(undefined, familyMemberId);
    const filteredHistory = history.filter(h =>
      isWithinInterval(new Date(h.date), { start: startDate, end: endDate })
    );

    // Create CSV format
    let csv = 'Date,Medication,Action,Notes\n';

    for (const entry of filteredHistory) {
      const medication = await this.getMedicationById(entry.medicationId);
      csv += `${format(new Date(entry.date), 'yyyy-MM-dd HH:mm')},`;
      csv += `${medication?.name || 'Unknown'},`;
      csv += `${entry.action},`;
      csv += `"${entry.notes || ''}"\n`;
    }

    return csv;
  }

  // Helper methods

  private async getAllMedications(): Promise<Medication[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.MEDICATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get medications:', error);
      return [];
    }
  }

  private async getMedicationById(id: string): Promise<Medication | null> {
    const medications = await this.getAllMedications();
    return medications.find(m => m.id === id) || null;
  }

  private async getMedicationsForMember(memberId: string): Promise<Medication[]> {
    const medications = await this.getAllMedications();
    return medications.filter(m => m.familyMemberId === memberId);
  }

  private async updateMedication(medication: Medication): Promise<void> {
    const medications = await this.getAllMedications();
    const index = medications.findIndex(m => m.id === medication.id);
    if (index >= 0) {
      medications[index] = medication;
      await AsyncStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
    }
  }

  private async getTakenDoses(): Promise<TakenDose[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.TAKEN_DOSES);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  private async getTakenDosesForMedication(medicationId: string): Promise<TakenDose[]> {
    const doses = await this.getTakenDoses();
    return doses.filter(d => d.medicationId === medicationId);
  }

  private async getMissedDoses(): Promise<MissedDose[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.MISSED_DOSES);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  private async getMissedDosesForMedication(medicationId: string): Promise<MissedDose[]> {
    const doses = await this.getMissedDoses();
    return doses.filter(d => d.medicationId === medicationId);
  }

  private async initializeAdherenceTracking(medicationId: string): Promise<void> {
    const medication = await this.getMedicationById(medicationId);
    if (medication) {
      medication.adherenceTracking = {
        overallAdherence: 100,
        last7DaysAdherence: 100,
        last30DaysAdherence: 100,
        streak: { current: 0, longest: 0 },
        missedDoses: [],
        takenDoses: [],
        patterns: [],
      };
      await this.updateMedication(medication);
    }
  }

  private async getReminderStatus(
    medicationId: string,
    reminderId: string
  ): Promise<'pending' | 'taken' | 'missed' | 'snoozed'> {
    const medication = await this.getMedicationById(medicationId);
    const reminder = medication?.reminders.find(r => r.id === reminderId);

    if (!reminder) return 'pending';

    if (reminder.snoozedUntil && new Date(reminder.snoozedUntil) > new Date()) {
      return 'snoozed';
    }

    if (reminder.takenAt) {
      const takenDate = new Date(reminder.takenAt);
      const today = new Date();
      if (takenDate.toDateString() === today.toDateString()) {
        return 'taken';
      }
    }

    const [hours, minutes] = reminder.time.split(':').map(Number);
    const reminderTime = new Date();
    reminderTime.setHours(hours, minutes);

    if (reminderTime < new Date()) {
      return 'missed';
    }

    return 'pending';
  }

  private async updateReminderStatus(
    medicationId: string,
    reminderId: string,
    status: 'taken' | 'snoozed'
  ): Promise<void> {
    const medication = await this.getMedicationById(medicationId);
    if (!medication) return;

    const reminder = medication.reminders.find(r => r.id === reminderId);
    if (!reminder) return;

    if (status === 'taken') {
      reminder.takenAt = new Date();
      reminder.lastTaken = new Date();
    } else if (status === 'snoozed') {
      reminder.snoozedUntil = addDays(new Date(), 0.021); // 30 minutes
    }

    await this.updateMedication(medication);
  }

  private async updatePillCount(medicationId: string, change: number): Promise<void> {
    const medication = await this.getMedicationById(medicationId);
    if (!medication || !medication.refillReminder) return;

    if (medication.refillReminder.pillsRemaining !== undefined) {
      medication.refillReminder.pillsRemaining += change;

      // Check if refill needed
      if (medication.refillReminder.pillsRemaining <= medication.refillReminder.daysBeforeReminder) {
        // Trigger refill notification
        await notificationService.sendLocalNotification({
          title: 'Low Medication Alert',
          body: `${medication.name} is running low. Only ${medication.refillReminder.pillsRemaining} pills remaining.`,
          categoryId: 'health',
          priority: 'high',
        });
      }

      await this.updateMedication(medication);
    }
  }

  private async recordMedicationHistory(history: MedicationHistory): Promise<void> {
    try {
      const histories = await this.getMedicationHistory();
      histories.push(history);
      await AsyncStorage.setItem(STORAGE_KEYS.MEDICATION_HISTORY, JSON.stringify(histories));
    } catch (error) {
      console.error('Failed to record medication history:', error);
    }
  }

  private async calculateFamilyAdherenceStats(familyId: string): Promise<{
    todayAdherence: number;
    weekAdherence: number;
    currentStreak: number;
  }> {
    // This would aggregate adherence across all family members
    // For now, return sample data
    return {
      todayAdherence: 85,
      weekAdherence: 78,
      currentStreak: 3,
    };
  }

  private async getFamilyMemberStats(
    profiles: FamilyMemberMedicationProfile[]
  ): Promise<Array<{
    memberId: string;
    memberName: string;
    medicationCount: number;
    todaysDoses: number;
    completedDoses: number;
  }>> {
    const stats = [];

    for (const profile of profiles) {
      const medications = await this.getMedicationsForMember(profile.familyMemberId);
      const activeMeds = medications.filter(m => m.isActive);

      let todaysDoses = 0;
      let completedDoses = 0;

      for (const med of activeMeds) {
        todaysDoses += med.reminders.filter(r => r.isEnabled).length;

        // Check completed doses for today
        const takenDoses = await this.getTakenDosesForMedication(med.id);
        const today = new Date();
        completedDoses += takenDoses.filter(dose => {
          const doseDate = new Date(dose.takenTime);
          return doseDate.toDateString() === today.toDateString();
        }).length;
      }

      stats.push({
        memberId: profile.familyMemberId,
        memberName: profile.memberName,
        medicationCount: activeMeds.length,
        todaysDoses,
        completedDoses,
      });
    }

    return stats;
  }
}

// Export singleton instance
export const enhancedMedicationService = EnhancedMedicationService.getInstance();