import { NotificationConfig, NotificationCategories } from './notificationService';
import { deepLinkManager } from './deepLinking';

// Notification template factory
export class NotificationTemplates {
  private deepLinks = deepLinkManager.generateNotificationDeepLinks();

  // Mission notifications
  mission = {
    // Mission reminder
    reminder: (missionTitle: string, missionId: string): NotificationConfig => ({
      title: 'Mission Reminder',
      body: `Don't forget to complete "${missionTitle}"`,
      data: { 
        missionId,
        deepLink: this.deepLinks.missionDetail(missionId),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // Mission due soon
    dueSoon: (missionTitle: string, missionId: string, hoursLeft: number): NotificationConfig => ({
      title: 'Mission Due Soon',
      body: `"${missionTitle}" is due in ${hoursLeft} hours`,
      data: { 
        missionId,
        hoursLeft,
        deepLink: this.deepLinks.missionDetail(missionId),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'high',
    }),

    // Mission overdue
    overdue: (missionTitle: string, missionId: string): NotificationConfig => ({
      title: 'Mission Overdue',
      body: `"${missionTitle}" is now overdue`,
      data: { 
        missionId,
        deepLink: this.deepLinks.missionDetail(missionId),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'high',
    }),

    // Mission completed
    completed: (missionTitle: string, xpEarned: number, ticketsEarned: number): NotificationConfig => ({
      title: 'Mission Completed! 🎉',
      body: `You earned ${xpEarned} XP and ${ticketsEarned} tickets for completing "${missionTitle}"`,
      data: { 
        xpEarned,
        ticketsEarned,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // New mission available
    newMission: (missionTitle: string, missionId: string): NotificationConfig => ({
      title: 'New Mission Available',
      body: `"${missionTitle}" is ready for you to tackle!`,
      data: { 
        missionId,
        deepLink: this.deepLinks.missionDetail(missionId),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // Collaborative mission update
    collaborativeUpdate: (missionTitle: string, memberName: string, missionId: string): NotificationConfig => ({
      title: 'Mission Progress Update',
      body: `${memberName} made progress on "${missionTitle}"`,
      data: { 
        missionId,
        memberName,
        deepLink: this.deepLinks.missionDetail(missionId),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),
  };

  // Budget notifications
  budget = {
    // Budget limit warning
    limitWarning: (categoryName: string, percentage: number): NotificationConfig => ({
      title: 'Budget Alert',
      body: `You've used ${percentage}% of your ${categoryName} budget`,
      data: { 
        categoryName,
        percentage,
        deepLink: this.deepLinks.budgetHub(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'normal',
    }),

    // Budget exceeded
    exceeded: (categoryName: string, amount: number): NotificationConfig => ({
      title: 'Budget Exceeded',
      body: `You've exceeded your ${categoryName} budget by $${amount.toFixed(2)}`,
      data: { 
        categoryName,
        amount,
        deepLink: this.deepLinks.budgetHub(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'high',
    }),

    // Goal achieved
    goalAchieved: (goalName: string, amount: number): NotificationConfig => ({
      title: 'Goal Achieved! 🎯',
      body: `Congratulations! You've reached your "${goalName}" goal of $${amount.toFixed(2)}`,
      data: { 
        goalName,
        amount,
        deepLink: this.deepLinks.budgetGoals(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'normal',
    }),

    // Unusual spending detected
    unusualSpending: (amount: number, categoryName: string): NotificationConfig => ({
      title: 'Unusual Spending Detected',
      body: `Large ${categoryName} expense of $${amount.toFixed(2)} detected`,
      data: { 
        amount,
        categoryName,
        deepLink: this.deepLinks.transactions(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'normal',
    }),

    // Monthly budget summary
    monthlySummary: (totalSpent: number, budgetLeft: number): NotificationConfig => ({
      title: 'Monthly Budget Summary',
      body: `You've spent $${totalSpent.toFixed(2)} this month. $${budgetLeft.toFixed(2)} remaining.`,
      data: { 
        totalSpent,
        budgetLeft,
        deepLink: this.deepLinks.budgetHub(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'low',
    }),

    // AI recommendation
    aiRecommendation: (recommendation: string): NotificationConfig => ({
      title: 'Budget Recommendation',
      body: recommendation,
      data: { 
        recommendation,
        deepLink: this.deepLinks.budgetHub(),
      },
      categoryId: NotificationCategories.BUDGET,
      priority: 'low',
    }),
  };

  // Calendar notifications
  calendar = {
    // Event reminder
    eventReminder: (eventTitle: string, eventId: string, minutesUntil: number): NotificationConfig => ({
      title: 'Event Reminder',
      body: `"${eventTitle}" starts in ${minutesUntil} minutes`,
      data: { 
        eventId,
        minutesUntil,
        deepLink: this.deepLinks.eventDetail(eventId),
      },
      categoryId: NotificationCategories.CALENDAR,
      priority: 'high',
    }),

    // Event starting now
    eventStarting: (eventTitle: string, eventId: string): NotificationConfig => ({
      title: 'Event Starting Now',
      body: `"${eventTitle}" is starting now`,
      data: { 
        eventId,
        deepLink: this.deepLinks.eventDetail(eventId),
      },
      categoryId: NotificationCategories.CALENDAR,
      priority: 'max',
    }),

    // Daily agenda
    dailyAgenda: (eventCount: number): NotificationConfig => ({
      title: 'Daily Agenda',
      body: `You have ${eventCount} event${eventCount !== 1 ? 's' : ''} scheduled for today`,
      data: { 
        eventCount,
        deepLink: this.deepLinks.calendar(),
      },
      categoryId: NotificationCategories.CALENDAR,
      priority: 'low',
    }),

    // Event invitation
    invitation: (eventTitle: string, inviterName: string, eventId: string): NotificationConfig => ({
      title: 'Event Invitation',
      body: `${inviterName} invited you to "${eventTitle}"`,
      data: { 
        eventId,
        inviterName,
        deepLink: this.deepLinks.eventDetail(eventId),
      },
      categoryId: NotificationCategories.CALENDAR,
      priority: 'normal',
    }),

    // Recurring event reminder
    recurringReminder: (eventTitle: string, eventId: string): NotificationConfig => ({
      title: 'Recurring Event',
      body: `Your recurring event "${eventTitle}" is coming up`,
      data: { 
        eventId,
        deepLink: this.deepLinks.eventDetail(eventId),
      },
      categoryId: NotificationCategories.CALENDAR,
      priority: 'normal',
    }),
  };

  // Chat notifications
  chat = {
    // New message
    newMessage: (senderName: string, message: string, channelId: string, channelName: string): NotificationConfig => ({
      title: `${senderName} in ${channelName}`,
      body: message,
      data: { 
        channelId,
        channelName,
        senderName,
        deepLink: this.deepLinks.chatRoom(channelId),
      },
      categoryId: NotificationCategories.CHAT,
      priority: 'normal',
    }),

    // Mention notification
    mention: (senderName: string, message: string, channelId: string, channelName: string): NotificationConfig => ({
      title: `${senderName} mentioned you`,
      body: `In ${channelName}: ${message}`,
      data: { 
        channelId,
        channelName,
        senderName,
        deepLink: this.deepLinks.chatRoom(channelId),
      },
      categoryId: NotificationCategories.CHAT,
      priority: 'high',
    }),

    // New channel invitation
    channelInvitation: (channelName: string, inviterName: string, channelId: string): NotificationConfig => ({
      title: 'Channel Invitation',
      body: `${inviterName} invited you to join "${channelName}"`,
      data: { 
        channelId,
        channelName,
        inviterName,
        deepLink: this.deepLinks.chatRoom(channelId),
      },
      categoryId: NotificationCategories.CHAT,
      priority: 'normal',
    }),

    // Mission coordination
    missionCoordination: (missionTitle: string, senderName: string, channelId: string): NotificationConfig => ({
      title: 'Mission Coordination',
      body: `${senderName} posted an update about "${missionTitle}"`,
      data: { 
        channelId,
        missionTitle,
        senderName,
        deepLink: this.deepLinks.chatRoom(channelId),
      },
      categoryId: NotificationCategories.CHAT,
      priority: 'normal',
    }),
  };

  // Health notifications
  health = {
    // Medication reminder
    medicationReminder: (medicationName: string, medicationId: string, dosage: string): NotificationConfig => ({
      title: 'Medication Reminder',
      body: `Time to take ${medicationName} (${dosage})`,
      data: { 
        medicationId,
        medicationName,
        dosage,
        deepLink: this.deepLinks.medications(),
      },
      categoryId: NotificationCategories.HEALTH,
      priority: 'high',
    }),

    // Missed medication
    missedMedication: (medicationName: string, medicationId: string): NotificationConfig => ({
      title: 'Missed Medication',
      body: `You missed your ${medicationName} dose`,
      data: { 
        medicationId,
        medicationName,
        deepLink: this.deepLinks.medications(),
      },
      categoryId: NotificationCategories.HEALTH,
      priority: 'high',
    }),

    // Health goal reminder
    healthGoalReminder: (goalName: string): NotificationConfig => ({
      title: 'Health Goal Reminder',
      body: `Don't forget about your "${goalName}" goal today`,
      data: { 
        goalName,
        deepLink: this.deepLinks.healthDashboard(),
      },
      categoryId: NotificationCategories.HEALTH,
      priority: 'normal',
    }),

    // Wellness check-in
    wellnessCheckIn: (): NotificationConfig => ({
      title: 'Wellness Check-in',
      body: 'How are you feeling today? Update your wellness score',
      data: { 
        deepLink: this.deepLinks.healthDashboard(),
      },
      categoryId: NotificationCategories.HEALTH,
      priority: 'low',
    }),

    // Emergency contact reminder
    emergencyContactReminder: (): NotificationConfig => ({
      title: 'Emergency Contacts',
      body: 'Remember to keep your emergency contacts up to date',
      data: { 
        deepLink: this.deepLinks.healthRecords(),
      },
      categoryId: NotificationCategories.HEALTH,
      priority: 'low',
    }),
  };

  // Family notifications
  family = {
    // Family member achievement
    memberAchievement: (memberName: string, achievement: string): NotificationConfig => ({
      title: 'Family Achievement! 🏆',
      body: `${memberName} earned the "${achievement}" achievement`,
      data: { 
        memberName,
        achievement,
        deepLink: this.deepLinks.familyDashboard(),
      },
      categoryId: NotificationCategories.FAMILY,
      priority: 'normal',
    }),

    // Family milestone
    milestone: (milestone: string): NotificationConfig => ({
      title: 'Family Milestone! 🎉',
      body: `Your family reached: ${milestone}`,
      data: { 
        milestone,
        deepLink: this.deepLinks.familyDashboard(),
      },
      categoryId: NotificationCategories.FAMILY,
      priority: 'normal',
    }),

    // Document shared
    documentShared: (documentName: string, sharedBy: string): NotificationConfig => ({
      title: 'Document Shared',
      body: `${sharedBy} shared "${documentName}" with the family`,
      data: { 
        documentName,
        sharedBy,
        deepLink: this.deepLinks.familyDocuments(),
      },
      categoryId: NotificationCategories.FAMILY,
      priority: 'normal',
    }),

    // Memory added
    memoryAdded: (memberName: string): NotificationConfig => ({
      title: 'New Family Memory',
      body: `${memberName} added a new memory to the family timeline`,
      data: { 
        memberName,
        deepLink: this.deepLinks.familyMemories(),
      },
      categoryId: NotificationCategories.FAMILY,
      priority: 'low',
    }),

    // Weekly family summary
    weeklySummary: (completedMissions: number, totalXP: number): NotificationConfig => ({
      title: 'Weekly Family Summary',
      body: `This week: ${completedMissions} missions completed, ${totalXP} XP earned`,
      data: { 
        completedMissions,
        totalXP,
        deepLink: this.deepLinks.familyDashboard(),
      },
      categoryId: NotificationCategories.FAMILY,
      priority: 'low',
    }),
  };

  // System notifications
  system = {
    // App update available
    updateAvailable: (version: string): NotificationConfig => ({
      title: 'App Update Available',
      body: `NestQuest ${version} is now available with new features`,
      data: { 
        version,
        deepLink: this.deepLinks.settings(),
      },
      categoryId: NotificationCategories.SYSTEM,
      priority: 'low',
    }),

    // Sync completed
    syncCompleted: (itemsSynced: number): NotificationConfig => ({
      title: 'Sync Completed',
      body: `${itemsSynced} items synced successfully`,
      data: { 
        itemsSynced,
        deepLink: this.deepLinks.settings(),
      },
      categoryId: NotificationCategories.SYSTEM,
      priority: 'low',
    }),

    // Backup reminder
    backupReminder: (): NotificationConfig => ({
      title: 'Backup Reminder',
      body: 'Don\'t forget to backup your family data',
      data: { 
        deepLink: this.deepLinks.settings(),
      },
      categoryId: NotificationCategories.SYSTEM,
      priority: 'low',
    }),

    // Storage cleanup
    storageCleanup: (spaceSaved: string): NotificationConfig => ({
      title: 'Storage Cleaned',
      body: `${spaceSaved} of storage space freed up`,
      data: { 
        spaceSaved,
        deepLink: this.deepLinks.settings(),
      },
      categoryId: NotificationCategories.SYSTEM,
      priority: 'low',
    }),
  };

  // Gamification notifications
  gamification = {
    // Level up
    levelUp: (newLevel: number, xpEarned: number): NotificationConfig => ({
      title: 'Level Up! 🚀',
      body: `Congratulations! You reached level ${newLevel} (+${xpEarned} XP)`,
      data: { 
        newLevel,
        xpEarned,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // Achievement unlocked
    achievementUnlocked: (achievementName: string, description: string): NotificationConfig => ({
      title: 'Achievement Unlocked! 🏆',
      body: `${achievementName}: ${description}`,
      data: { 
        achievementName,
        description,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // Streak milestone
    streakMilestone: (streakDays: number, bonusTickets: number): NotificationConfig => ({
      title: 'Streak Milestone! 🔥',
      body: `${streakDays} day streak! Bonus: ${bonusTickets} tickets`,
      data: { 
        streakDays,
        bonusTickets,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'normal',
    }),

    // Leaderboard position
    leaderboardPosition: (position: number, previousPosition: number): NotificationConfig => ({
      title: 'Leaderboard Update',
      body: position < previousPosition 
        ? `You moved up to #${position}! 📈`
        : `You're now at #${position}`,
      data: { 
        position,
        previousPosition,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'low',
    }),

    // Reward store item
    newRewardItem: (itemName: string, cost: number): NotificationConfig => ({
      title: 'New Reward Available',
      body: `"${itemName}" is now available for ${cost} tickets`,
      data: { 
        itemName,
        cost,
        deepLink: this.deepLinks.missionBoard(),
      },
      categoryId: NotificationCategories.MISSION,
      priority: 'low',
    }),
  };
}