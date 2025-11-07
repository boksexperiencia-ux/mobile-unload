# i18n Remediation Master Plan
**Complete Guide to Fixing 980 Hardcoded Strings**

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [10-Phase Implementation Plan](#10-phase-implementation-plan)
4. [File Breakdown by Priority](#file-breakdown-by-priority)
5. [Translation Strategy](#translation-strategy)
6. [Quality Assurance](#quality-assurance)
7. [Timeline & Resources](#timeline--resources)
8. [Quick Start Guide](#quick-start-guide)

---

## Executive Summary

### The Challenge
- **Total Violations**: 980 hardcoded strings across 127 files
- **Scope**: All strings must be translated to English, Spanish, and French
- **Current Status**: ~85% of app is internationalized (Phase 6 complete)
- **Remaining Work**: Core user-facing screens and complex components

### The Solution
This plan breaks down the remediation into **10 manageable phases**, prioritizing user-facing features and high-impact areas. Each phase includes specific files, translation keys, and QA steps.

### Estimated Effort
- **Total Hours**: 48-60 hours (implementation) + 8-10 hours (QA)
- **Timeline Options**:
  - Solo (part-time): 6-8 weeks @ ~10 hrs/week
  - Solo (full-time): 3-4 weeks @ ~40 hrs/week
  - Team of 3: 3 weeks @ ~20 hrs/week per developer

### Success Criteria
- ✅ Zero ESLint `i18next/no-literal-string` warnings
- ✅ All user-facing text translated in 3 languages
- ✅ App builds without errors
- ✅ Manual testing confirms correct translations
- ✅ Text layout works in French (longest strings)

---

## Current State Analysis

### Violations by Category
```
Components:  500 violations (51%)
Screens:     463 violations (47%)
App files:    17 violations (2%)
─────────────────────────────
TOTAL:       980 violations
```

### Violations by Feature Area

| Feature Area | Violations | Priority | Estimated Hours |
|-------------|-----------|----------|----------------|
| **Budget & Finance** | 238 | 🔴 CRITICAL | 8-10 |
| **Calendar & Events** | 168 | 🟠 HIGH | 6-7 |
| **Chat & Communication** | 110 | 🟠 HIGH | 5-6 |
| **Analytics & Debug** | 96 | 🟡 MEDIUM | 3-4 |
| **Arcade & Games** | 60 | 🟡 MEDIUM | 4-5 |
| **Support & Settings** | 65 | 🟢 LOW | 3-4 |
| **Meals & Health** | 19 | 🟢 LOW | 2-3 |
| **UI Components** | 68 | 🟢 LOW | 3-4 |
| **Other/Mixed** | 156 | 🟡 MEDIUM | 6-8 |

### Top 20 Files Requiring Translation

| Rank | Violations | File | Feature | Priority |
|------|-----------|------|---------|----------|
| 1 | 27 | `src/screens/ChoresScreen.tsx` | Tasks | 🔴 |
| 2 | 27 | `src/features/budget/components/SharedWallet/ApprovalWorkflow.tsx` | Budget | 🔴 |
| 3 | 26 | `src/components/debug/PerformanceDashboard.tsx` | Debug | 🟢 |
| 4 | 23 | `src/features/budget/components/SharedWallet/ParentalControlsManager.tsx` | Budget | 🔴 |
| 5 | 20 | `src/features/chat/screens/ParentalControlsScreen.tsx` | Chat | 🟠 |
| 6 | 20 | `src/features/budget/components/AIRecommendations/PredictiveAnalytics.tsx` | Budget | 🔴 |
| 7 | 19 | `src/screens/RenewalDetailScreen.tsx` | Budget | 🔴 |
| 8 | 19 | `src/features/chat/screens/ChatSettingsScreen.tsx` | Chat | 🟠 |
| 9 | 19 | `src/features/calendar/screens/CalendarIntegrationsScreen.tsx` | Calendar | 🟠 |
| 10 | 19 | `src/features/budget/components/SharedWallet/CreateSharedWalletForm.tsx` | Budget | 🔴 |
| 11 | 18 | `src/screens/CreateGoalScreen.tsx` | Budget | 🔴 |
| 12 | 18 | `src/features/chat/screens/MessageHistoryScreen.tsx` | Chat | 🟠 |
| 13 | 17 | `src/screens/GoalDetailScreen.tsx` | Budget | 🔴 |
| 14 | 17 | `src/features/budget/components/SharedWallet/SharedWalletAnalytics.tsx` | Budget | 🔴 |
| 15 | 17 | `src/components/common/SyncStatusModal.tsx` | System | 🟡 |
| 16 | 16 | `src/screens/RewardDetailScreen.tsx` | Gamification | 🟡 |
| 17 | 16 | `src/features/calendar/components/Events/EventSharingModal.tsx` | Calendar | 🟠 |
| 18 | 16 | `src/features/budget/components/SharedWallet/ExpenseSplitForm.tsx` | Budget | 🔴 |
| 19 | 15 | `src/screens/ProfileScreen.tsx` | User | 🟡 |
| 20 | 14 | `src/features/chat/components/Channels/CreateChannelForm.tsx` | Chat | 🟠 |

---

## 10-Phase Implementation Plan

### Phase 1: Infrastructure Setup ⚙️
**Duration**: 2-3 hours | **Priority**: 🔴 CRITICAL BLOCKER

#### Objectives
- Create missing i18n namespaces
- Update i18n configuration
- Verify all languages load correctly

#### Tasks
1. **Create new namespace files**:
   ```bash
   touch src/i18n/locales/en/help.json
   touch src/i18n/locales/en/notifications.json
   touch src/i18n/locales/en/debug.json

   touch src/i18n/locales/es/help.json
   touch src/i18n/locales/es/notifications.json
   touch src/i18n/locales/es/debug.json

   touch src/i18n/locales/fr/help.json
   touch src/i18n/locales/fr/notifications.json
   touch src/i18n/locales/fr/debug.json
   ```

2. **Initialize with empty structures**:
   ```json
   {
     "title": "",
     "description": "",
     "actions": {},
     "errors": {},
     "success": {}
   }
   ```

3. **Update `src/i18n/config.ts`**:
   ```typescript
   import helpEN from './locales/en/help.json';
   import notificationsEN from './locales/en/notifications.json';
   import debugEN from './locales/en/debug.json';

   // ... similar imports for es and fr

   const resources = {
     en: {
       // ... existing namespaces
       help: helpEN,
       notifications: notificationsEN,
       debug: debugEN,
     },
     // ... repeat for es and fr
   };
   ```

4. **Verify**:
   ```bash
   npm run type-check
   npm start
   ```

#### QA Checklist
- [ ] All 9 new files created (3 namespaces × 3 languages)
- [ ] config.ts imports all new namespaces
- [ ] TypeScript compiles without errors
- [ ] App starts without crashes
- [ ] Can switch between all 3 languages in settings

---

### Phase 2: Budget & Finance Features 💰
**Duration**: 8-10 hours | **Priority**: 🔴 CRITICAL | **Violations**: 238

#### Target Files (15 files)
1. `src/features/budget/components/SharedWallet/ApprovalWorkflow.tsx` (27)
2. `src/features/budget/components/SharedWallet/ParentalControlsManager.tsx` (23)
3. `src/features/budget/components/AIRecommendations/PredictiveAnalytics.tsx` (20)
4. `src/screens/RenewalDetailScreen.tsx` (19)
5. `src/features/budget/components/SharedWallet/CreateSharedWalletForm.tsx` (19)
6. `src/screens/CreateGoalScreen.tsx` (18)
7. `src/screens/GoalDetailScreen.tsx` (17)
8. `src/features/budget/components/SharedWallet/SharedWalletAnalytics.tsx` (17)
9. `src/features/budget/components/SharedWallet/ExpenseSplitForm.tsx` (16)
10. `src/features/budget/components/Transactions/BulkImport.tsx` (14)
11. `src/screens/RenewalBudgetScreen.tsx` (13)
12. `src/screens/RenewalAlertsScreen.tsx` (12)
13. `src/features/budget/components/SharedWallet/SharedWalletDashboard.tsx` (10)
14. `src/features/budget/components/Transactions/TransactionFilters.tsx` (8)
15. `src/features/budget/components/Categories/CategoryBreakdown.tsx` (7)

#### Translation Strategy

**Namespace**: `budget` (already exists)

**New Keys to Add**:
```json
{
  "sharedWallet": {
    "approvalWorkflow": {
      "title": "Approval Workflow",
      "pendingApprovals": "Pending Approvals",
      "approvalRequired": "Approval Required",
      "approve": "Approve",
      "reject": "Reject",
      "requestedBy": "Requested by {{name}}",
      "amount": "Amount: {{amount}}",
      "reason": "Reason: {{reason}}"
    },
    "parentalControls": {
      "title": "Parental Controls",
      "spendingLimits": "Spending Limits",
      "dailyLimit": "Daily Limit",
      "weeklyLimit": "Weekly Limit",
      "categoryRestrictions": "Category Restrictions",
      "requireApproval": "Require Approval"
    },
    "create": {
      "title": "Create Shared Wallet",
      "walletName": "Wallet Name",
      "members": "Members",
      "addMember": "Add Member",
      "initialBalance": "Initial Balance"
    },
    "analytics": {
      "title": "Wallet Analytics",
      "totalSpent": "Total Spent",
      "spendingByMember": "Spending by Member",
      "spendingByCategory": "Spending by Category",
      "trends": "Trends"
    },
    "expenseSplit": {
      "title": "Split Expense",
      "splitEvenly": "Split Evenly",
      "splitByPercentage": "Split by Percentage",
      "splitByAmount": "Split by Amount",
      "participants": "Participants"
    }
  },
  "aiRecommendations": {
    "title": "Smart Recommendations",
    "predictiveAnalytics": "Predictive Analytics",
    "savingOpportunities": "Saving Opportunities",
    "spendingPatterns": "Spending Patterns",
    "forecast": "Forecast",
    "insights": "Insights"
  },
  "renewals": {
    "detail": {
      "title": "Renewal Details",
      "nextRenewal": "Next Renewal",
      "frequency": "Frequency",
      "amount": "Amount",
      "category": "Category",
      "autoRenew": "Auto-Renew"
    },
    "alerts": {
      "title": "Renewal Alerts",
      "upcoming": "Upcoming Renewals",
      "daysUntil": "{{count}} days until renewal",
      "daysUntil_one": "1 day until renewal",
      "daysUntil_zero": "Renews today"
    }
  },
  "transactions": {
    "bulkImport": {
      "title": "Bulk Import",
      "selectFile": "Select File",
      "fileFormat": "File Format",
      "csvSupported": "CSV files supported",
      "preview": "Preview",
      "importCount": "Importing {{count}} transactions",
      "importCount_one": "Importing 1 transaction"
    },
    "filters": {
      "title": "Filter Transactions",
      "dateRange": "Date Range",
      "category": "Category",
      "amount": "Amount",
      "minAmount": "Min Amount",
      "maxAmount": "Max Amount",
      "apply": "Apply Filters",
      "reset": "Reset"
    }
  },
  "goals": {
    "create": {
      "title": "Create Goal",
      "goalName": "Goal Name",
      "targetAmount": "Target Amount",
      "deadline": "Deadline",
      "category": "Category",
      "description": "Description"
    },
    "detail": {
      "progress": "Progress",
      "remaining": "Remaining",
      "onTrack": "On Track",
      "behindSchedule": "Behind Schedule",
      "contributors": "Contributors",
      "addFunds": "Add Funds"
    }
  }
}
```

#### Spanish Translations (`es/budget.json`)
```json
{
  "sharedWallet": {
    "approvalWorkflow": {
      "title": "Flujo de Aprobación",
      "pendingApprovals": "Aprobaciones Pendientes",
      "approvalRequired": "Aprobación Requerida",
      "approve": "Aprobar",
      "reject": "Rechazar",
      "requestedBy": "Solicitado por {{name}}",
      "amount": "Monto: {{amount}}",
      "reason": "Razón: {{reason}}"
    }
    // ... continue with all translations
  }
}
```

#### French Translations (`fr/budget.json`)
```json
{
  "sharedWallet": {
    "approvalWorkflow": {
      "title": "Flux d'Approbation",
      "pendingApprovals": "Approbations en Attente",
      "approvalRequired": "Approbation Requise",
      "approve": "Approuver",
      "reject": "Rejeter",
      "requestedBy": "Demandé par {{name}}",
      "amount": "Montant: {{amount}}",
      "reason": "Raison: {{reason}}"
    }
    // ... continue with all translations
  }
}
```

#### Implementation Steps
1. Read each target file
2. Identify all hardcoded strings
3. Create translation keys following the pattern above
4. Add keys to all 3 language files simultaneously
5. Replace hardcoded strings with `t()` calls
6. Test in all 3 languages

#### QA Checklist
- [ ] All 238 strings have translation keys
- [ ] Keys added to en/es/fr budget.json files
- [ ] All files import `useI18n` hook
- [ ] No ESLint warnings in these files
- [ ] Budget screens display correctly in all languages
- [ ] Numbers and currency format correctly
- [ ] French text doesn't break layouts

---

### Phase 3: Calendar & Events Features 📅
**Duration**: 6-7 hours | **Priority**: 🟠 HIGH | **Violations**: 168

#### Target Files (12 files)
1. `src/features/calendar/screens/CalendarIntegrationsScreen.tsx` (19)
2. `src/features/calendar/components/Events/EventSharingModal.tsx` (16)
3. `src/screens/CreateEventScreen.tsx` (12)
4. `src/features/calendar/components/Events/ReminderManager.tsx` (12)
5. `src/features/calendar/components/Events/EventForm.tsx` (12)
6. `src/features/calendar/components/Events/EventDetail.tsx` (12)
7. `src/screens/ExportCalendarScreen.tsx` (10)
8. `src/features/calendar/screens/EventInvitationsScreen.tsx` (8)
9. `src/features/calendar/components/Events/RecurringEventSettings.tsx` (7)
10. `src/screens/RemindersScreen.tsx` (8)
11. `src/features/calendar/components/CalendarView/CalendarHeader.tsx` (6)
12. Other calendar components (~40 remaining)

#### Translation Strategy

**Namespace**: `calendar` (already exists)

**New Keys to Add**:
```json
{
  "integrations": {
    "title": "Calendar Integrations",
    "googleCalendar": "Google Calendar",
    "appleCalendar": "Apple Calendar",
    "outlookCalendar": "Outlook Calendar",
    "syncStatus": "Sync Status",
    "connected": "Connected",
    "notConnected": "Not Connected",
    "lastSync": "Last synced {{time}}",
    "syncNow": "Sync Now",
    "disconnect": "Disconnect"
  },
  "sharing": {
    "title": "Share Event",
    "shareWith": "Share with",
    "familyMembers": "Family Members",
    "externalGuests": "External Guests",
    "permissions": "Permissions",
    "canView": "Can View",
    "canEdit": "Can Edit",
    "sendInvitation": "Send Invitation"
  },
  "reminders": {
    "title": "Reminders",
    "addReminder": "Add Reminder",
    "reminderTime": "Reminder Time",
    "before": "Before Event",
    "minutes": "{{count}} minutes",
    "minutes_one": "1 minute",
    "hours": "{{count}} hours",
    "hours_one": "1 hour",
    "days": "{{count}} days",
    "days_one": "1 day",
    "notification": "Notification",
    "email": "Email"
  },
  "recurring": {
    "title": "Recurring Event",
    "frequency": "Frequency",
    "daily": "Daily",
    "weekly": "Weekly",
    "monthly": "Monthly",
    "yearly": "Yearly",
    "endsOn": "Ends On",
    "never": "Never",
    "after": "After {{count}} occurrences",
    "onDate": "On Date"
  },
  "export": {
    "title": "Export Calendar",
    "selectRange": "Select Date Range",
    "format": "Format",
    "ics": "iCalendar (.ics)",
    "csv": "CSV (.csv)",
    "pdf": "PDF (.pdf)",
    "includeReminders": "Include Reminders",
    "exportButton": "Export"
  },
  "invitations": {
    "title": "Event Invitations",
    "pending": "Pending",
    "accepted": "Accepted",
    "declined": "Declined",
    "respond": "Respond",
    "accept": "Accept",
    "decline": "Decline",
    "maybe": "Maybe"
  }
}
```

#### QA Checklist
- [ ] All 168 strings translated
- [ ] Date/time formats locale-aware
- [ ] Calendar integrations work in all languages
- [ ] Event creation/editing works in all languages
- [ ] Reminder notifications show correct language

---

### Phase 4: Chat & Communication Features 💬
**Duration**: 5-6 hours | **Priority**: 🟠 HIGH | **Violations**: 110

#### Target Files (10 files)
1. `src/features/chat/screens/ParentalControlsScreen.tsx` (20)
2. `src/features/chat/screens/ChatSettingsScreen.tsx` (19)
3. `src/features/chat/screens/MessageHistoryScreen.tsx` (18)
4. `src/features/chat/components/Channels/CreateChannelForm.tsx` (14)
5. `src/features/chat/components/Media/FilePicker.tsx` (10)
6. `src/features/chat/components/Media/ImagePicker.tsx` (7)
7. `src/features/chat/components/Media/MediaViewer.tsx` (7)
8. `src/screens/ChatScreen.tsx` (6)
9. Other chat components (~9 remaining)

#### Translation Strategy

**Namespace**: `chat` (already exists)

**New Keys to Add**:
```json
{
  "parentalControls": {
    "title": "Parental Controls",
    "contentFiltering": "Content Filtering",
    "allowedWords": "Allowed Words",
    "blockedWords": "Blocked Words",
    "imageSharing": "Image Sharing",
    "fileSharing": "File Sharing",
    "externalLinks": "External Links",
    "moderationRules": "Moderation Rules",
    "ageRestrictions": "Age Restrictions"
  },
  "settings": {
    "title": "Chat Settings",
    "notifications": "Notifications",
    "soundEnabled": "Sound Enabled",
    "vibrationEnabled": "Vibration Enabled",
    "messagePreview": "Message Preview",
    "readReceipts": "Read Receipts",
    "typingIndicator": "Typing Indicator",
    "privacy": "Privacy",
    "theme": "Theme"
  },
  "history": {
    "title": "Message History",
    "searchMessages": "Search Messages",
    "filterByUser": "Filter by User",
    "filterByDate": "Filter by Date",
    "exportHistory": "Export History",
    "clearHistory": "Clear History",
    "confirmClear": "Are you sure? This cannot be undone."
  },
  "channels": {
    "create": {
      "title": "Create Channel",
      "channelName": "Channel Name",
      "channelType": "Channel Type",
      "public": "Public",
      "private": "Private",
      "members": "Members",
      "description": "Description"
    }
  },
  "media": {
    "filePicker": {
      "title": "Choose File",
      "selectFromDevice": "Select from Device",
      "recentFiles": "Recent Files",
      "fileSize": "File Size",
      "fileType": "File Type",
      "maxSize": "Maximum size: {{size}}MB"
    },
    "imagePicker": {
      "title": "Choose Image",
      "camera": "Take Photo",
      "gallery": "Choose from Gallery",
      "recent": "Recent Photos"
    },
    "viewer": {
      "download": "Download",
      "share": "Share",
      "delete": "Delete",
      "info": "Info"
    }
  }
}
```

#### QA Checklist
- [ ] All 110 strings translated
- [ ] Chat messages display correctly
- [ ] File/image pickers work in all languages
- [ ] Parental controls show correct language
- [ ] Notifications appear in correct language

---

### Phase 5: Analytics & Debug Features 📊
**Duration**: 3-4 hours | **Priority**: 🟡 MEDIUM | **Violations**: 96

#### Target Files (8 files)
1. `src/components/debug/PerformanceDashboard.tsx` (26)
2. `src/components/common/SyncStatusModal.tsx` (17)
3. `src/components/debug/CompletionProgressIndicator.tsx` (11)
4. `src/screens/FeatureFlagsScreen.tsx` (9)
5. `src/screens/AnalyticsScreen.tsx` (8)
6. `src/components/debug/DevMenu.tsx` (6)
7. Other debug/analytics components (~19 remaining)

#### Translation Strategy

**Namespace**: `debug` (NEW - create in Phase 1)

**Keys for `debug.json`**:
```json
{
  "performance": {
    "title": "Performance Dashboard",
    "memoryUsage": "Memory Usage",
    "cacheStatus": "Cache Status",
    "renderTime": "Render Time",
    "navigationTime": "Navigation Time",
    "alerts": "Performance Alerts",
    "clearAll": "Clear All",
    "forceCleanup": "Force Cleanup"
  },
  "sync": {
    "title": "Sync Status",
    "connectionStatus": "Connection Status",
    "connected": "Connected",
    "disconnected": "Disconnected",
    "lastSync": "Last Sync",
    "actionQueue": "Action Queue",
    "pending": "Pending",
    "syncing": "Syncing",
    "failed": "Failed",
    "completed": "Completed"
  },
  "featureFlags": {
    "title": "Feature Flags",
    "enabled": "Enabled",
    "disabled": "Disabled",
    "description": "Description",
    "restart": "Restart Required"
  }
}
```

**Update `analytics.json`** (already exists):
```json
{
  "screen": {
    "title": "Analytics",
    "overview": "Overview",
    "insights": "Insights",
    "reports": "Reports",
    "export": "Export Data"
  }
}
```

#### QA Checklist
- [ ] All 96 strings translated
- [ ] Debug tools work in all languages
- [ ] Performance metrics display correctly
- [ ] Feature flags toggle properly

---

### Phase 6: Gaming & Rewards Features 🎮
**Duration**: 4-5 hours | **Priority**: 🟡 MEDIUM | **Violations**: 109

#### Target Files (11 files)
1. `src/features/arcade/components/Games/ClawQuest/ClawQuestGame.tsx` (14)
2. `src/features/arcade/components/Games/QuestDice/QuestDiceGame.tsx` (13)
3. `src/screens/RewardDetailScreen.tsx` (16)
4. `src/features/arcade/screens/ClawQuestGameScreen.tsx` (9)
5. `src/features/gamification/screens/AchievementsScreen.tsx` (8)
6. `src/features/gamification/screens/StoreScreen.tsx` (7)
7. `src/features/gamification/components/AchievementsList.tsx` (6)
8. `src/features/gamification/components/XPTracker.tsx` (6)
9. `src/features/gamification/components/RewardStore.tsx` (6)
10. Other arcade/gamification components (~24 remaining)

#### Translation Strategy

**Namespace**: `arcade` (create new)

**Keys for `arcade.json`**:
```json
{
  "clawQuest": {
    "title": "Claw Quest",
    "instructions": "Instructions",
    "startGame": "Start Game",
    "score": "Score",
    "lives": "Lives",
    "level": "Level {{level}}",
    "gameOver": "Game Over",
    "finalScore": "Final Score: {{score}}",
    "playAgain": "Play Again"
  },
  "questDice": {
    "title": "Quest Dice",
    "rollDice": "Roll Dice",
    "yourTurn": "Your Turn",
    "rolled": "You rolled {{number}}",
    "winner": "{{name}} wins!",
    "newGame": "New Game"
  }
}
```

**Update `achievements.json` and `store.json`** (already exist)

#### QA Checklist
- [ ] All 109 strings translated
- [ ] Games work in all languages
- [ ] Achievement notifications show correct language
- [ ] Store items display correctly

---

### Phase 7: Support & Settings Features ⚙️
**Duration**: 3-4 hours | **Priority**: 🟢 LOW | **Violations**: 65

#### Target Files (8 files)
1. `src/features/help/screens/HelpCenterScreen.tsx` (10)
2. `src/features/help/components/HelpArticleView.tsx` (9)
3. `src/features/settings/screens/ParentalControlSettingsScreen.tsx` (8)
4. `src/features/settings/screens/AccessibilitySettingsScreen.tsx` (7)
5. `src/features/settings/screens/SecuritySettingsScreen.tsx` (7)
6. `src/features/settings/screens/NotificationSettingsScreen.tsx` (6)
7. Other settings screens (~18 remaining)

#### Translation Strategy

**Namespace**: `help` (NEW), `settings` (already exists)

**Keys for `help.json`**:
```json
{
  "center": {
    "title": "Help Center",
    "searchHelp": "Search Help Articles",
    "categories": "Categories",
    "popular": "Popular Articles",
    "contactSupport": "Contact Support"
  },
  "article": {
    "helpful": "Was this helpful?",
    "yes": "Yes",
    "no": "No",
    "relatedArticles": "Related Articles"
  }
}
```

#### QA Checklist
- [ ] All 65 strings translated
- [ ] Help articles accessible in all languages
- [ ] Settings screens work in all languages

---

### Phase 8: Meals & Health Features 🍽️
**Duration**: 2-3 hours | **Priority**: 🟢 LOW | **Violations**: 19

#### Target Files (5 files)
1. `src/features/meals/screens/PantryManagementScreen.tsx` (9)
2. `src/features/meals/components/Recipes/RecipeForm.tsx` (9)
3. `src/features/health/components/HealthRecordForm.tsx` (1)

#### Translation Strategy

**Namespaces**: `meals` and `health` (already exist)

**Update `meals.json`**:
```json
{
  "pantry": {
    "title": "Pantry Management",
    "addItem": "Add Item",
    "itemName": "Item Name",
    "quantity": "Quantity",
    "expirationDate": "Expiration Date",
    "category": "Category"
  },
  "recipe": {
    "form": {
      "title": "Recipe Form",
      "recipeName": "Recipe Name",
      "ingredients": "Ingredients",
      "instructions": "Instructions",
      "prepTime": "Prep Time",
      "cookTime": "Cook Time"
    }
  }
}
```

#### QA Checklist
- [ ] All 19 strings translated
- [ ] Meal planning works in all languages
- [ ] Recipes display correctly

---

### Phase 9: UI Components 🎨
**Duration**: 3-4 hours | **Priority**: 🟢 LOW | **Violations**: 68

#### Target Files (10 files)
1. `src/components/ui/ErrorBoundary.tsx` (10)
2. `src/components/charts/ProgressChart.tsx` (1)
3. `src/components/dashboard/WellnessWidget.tsx` (8)
4. `src/components/dashboard/CompletionStatusWidget.tsx` (6)
5. `src/components/media/DocumentViewer.tsx` (6)
6. Other UI components (~37 remaining)

#### Translation Strategy

**Namespace**: `common` (already exists)

**Update `common.json`**:
```json
{
  "errors": {
    "boundary": {
      "title": "Something went wrong",
      "message": "An unexpected error occurred",
      "reload": "Reload App",
      "details": "Error Details"
    }
  },
  "charts": {
    "progress": "Progress",
    "totalProgress": "Total Progress: {{percent}}%",
    "noData": "No data available"
  },
  "widgets": {
    "wellness": {
      "title": "Wellness",
      "familyScore": "Family Score",
      "activeToday": "Active Today",
      "healthTasks": "Health Tasks",
      "reminders": "Reminders"
    }
  }
}
```

#### QA Checklist
- [ ] All 68 strings translated
- [ ] Error messages show correct language
- [ ] Charts display correctly
- [ ] Widgets work in all languages

---

### Phase 10: Remaining Files & Cleanup 🧹
**Duration**: 4-5 hours | **Priority**: 🟡 MEDIUM | **Violations**: 156

#### Target Areas
- Remaining screens (10-15 files)
- Miscellaneous components (20-30 files)
- Test files like `app/test-nativewind.tsx` (14)

#### Tasks
1. Go through remaining files systematically
2. Add translations for edge cases
3. Update test files (or exclude from linting)
4. Fix any missed strings from previous phases

#### QA Checklist
- [ ] Zero ESLint `i18next/no-literal-string` warnings
- [ ] All files reviewed
- [ ] Test files handled appropriately

---

## Translation Strategy

### Key Principles

1. **Consistency**: Use established patterns from existing translations
2. **Context**: Provide meaningful context in translation keys
3. **Pluralization**: Use i18next pluralization for countable items
4. **Variables**: Use interpolation for dynamic content
5. **Fallbacks**: Always provide fallback text

### Translation Key Naming Convention

```
namespace:section.subsection.key
```

**Examples**:
```typescript
// ✅ Good
t('budget:sharedWallet.approvalWorkflow.title')
t('calendar:reminders.minutes', { count: 5 })
t('chat:media.filePicker.maxSize', { size: 10 })

// ❌ Bad
t('title')
t('button1')
t('text')
```

### Handling Different String Types

#### 1. Simple Text
```typescript
// Before
<Text>Welcome to NestQuest</Text>

// After
<Text>{t('app:welcome')}</Text>
```

#### 2. Text with Variables
```typescript
// Before
<Text>Hello, {userName}</Text>

// After
<Text>{t('app:greeting', { name: userName })}</Text>

// Translation file
{
  "greeting": "Hello, {{name}}"
}
```

#### 3. Pluralization
```typescript
// Before
<Text>{count} task{count !== 1 ? 's' : ''} remaining</Text>

// After
<Text>{t('tasks:remaining', { count })}</Text>

// Translation file
{
  "remaining": "{{count}} tasks remaining",
  "remaining_one": "1 task remaining",
  "remaining_zero": "No tasks remaining"
}
```

#### 4. Button Labels
```typescript
// Before
<Button title="Save Changes" onPress={save} />

// After
<Button title={t('common:buttons.save')} onPress={save} />
```

#### 5. Conditional Text
```typescript
// Before
<Text>{isComplete ? 'Completed' : 'In Progress'}</Text>

// After
<Text>{t(isComplete ? 'status:completed' : 'status:inProgress')}</Text>
```

### Professional Translation Tips

#### For Spanish (es)
- Use formal "usted" for settings/formal contexts
- Use informal "tú" for casual/family contexts
- Consider regional variations (Latin America vs Spain)
- Watch for gendered nouns (e.g., "el usuario" vs "la usuaria")

#### For French (fr)
- Use "vous" for formal/respectful contexts
- Strings are typically 15-20% longer than English
- Test layouts with French text to avoid truncation
- Pay attention to accents (é, è, ê, à, ù, etc.)

---

## Quality Assurance

### Per-Phase QA Process

After completing each phase:

1. **Lint Check**
   ```bash
   npm run lint
   ```
   - Verify no `i18next/no-literal-string` warnings for completed files

2. **Type Check**
   ```bash
   npm run type-check
   ```
   - Ensure no TypeScript errors

3. **Build Check**
   ```bash
   npm start
   ```
   - Verify app builds and runs

4. **Language Testing**
   - Open app
   - Navigate to Settings → Language
   - Test feature in English
   - Switch to Spanish, test again
   - Switch to French, test again
   - Verify:
     - No missing translations
     - No broken layouts
     - Variables interpolate correctly
     - Pluralization works

5. **Visual Testing**
   - Take screenshots in all 3 languages
   - Verify text fits in UI components
   - Check for truncation (especially French)

### Final QA Checklist

Before marking the project complete:

- [ ] **Zero ESLint Warnings**
  ```bash
  npm run lint 2>&1 | grep -c "i18next/no-literal-string"
  # Output should be: 0
  ```

- [ ] **Build Success**
  ```bash
  npm run type-check
  npm run build:android
  npm run build:ios
  ```

- [ ] **All Languages Load**
  - Test language switching
  - Verify all namespaces load
  - Check for console errors

- [ ] **Manual Testing Matrix**

| Feature | EN | ES | FR | Notes |
|---------|----|----|----|----|
| Budget Screens | ✓ | ✓ | ✓ | |
| Calendar | ✓ | ✓ | ✓ | |
| Chat | ✓ | ✓ | ✓ | |
| Tasks/Missions | ✓ | ✓ | ✓ | |
| Settings | ✓ | ✓ | ✓ | |
| Profile | ✓ | ✓ | ✓ | |
| Games/Arcade | ✓ | ✓ | ✓ | |

- [ ] **Edge Cases**
  - Empty states show translated text
  - Error messages in correct language
  - Loading states translated
  - Placeholder text translated

- [ ] **Performance**
  - App loads in < 3 seconds
  - Language switching is smooth
  - No memory leaks from i18n

---

## Timeline & Resources

### Timeline Options

#### Option 1: Solo Developer (Part-Time)
- **Duration**: 6-8 weeks
- **Commitment**: ~10 hours/week
- **Schedule**:
  - Week 1: Phases 1-2 (infrastructure + budget)
  - Week 2-3: Phase 3 (calendar)
  - Week 3-4: Phase 4 (chat)
  - Week 5: Phases 5-6 (analytics + games)
  - Week 6: Phases 7-8 (support + meals)
  - Week 7: Phase 9 (UI components)
  - Week 8: Phase 10 + QA

#### Option 2: Solo Developer (Full-Time)
- **Duration**: 3-4 weeks
- **Commitment**: ~40 hours/week
- **Schedule**:
  - Week 1: Phases 1-4
  - Week 2: Phases 5-7
  - Week 3: Phases 8-10
  - Week 4: Final QA

#### Option 3: Team of 3 Developers
- **Duration**: 3 weeks
- **Commitment**: ~20 hours/week per developer
- **Division of Labor**:
  - Dev 1: Budget + Calendar (Phases 2-3)
  - Dev 2: Chat + Analytics + Games (Phases 4-6)
  - Dev 3: Support + Meals + UI + Cleanup (Phases 7-10)
  - All: Phase 1 setup together
  - All: Final QA together

### Resource Requirements

**Tools**:
- Code editor with ESLint support
- i18n Ally VSCode extension (recommended)
- Git for version control
- Testing device or simulator

**Access**:
- Native Spanish speaker for review
- Native French speaker for review
- QA tester for each language

**Documentation**:
- This plan (I18N_REMEDIATION_MASTER_PLAN.md)
- [I18N_CONTRIBUTION_GUIDE.md](I18N_CONTRIBUTION_GUIDE.md)
- [I18N_TESTING_CHECKLIST.md](I18N_TESTING_CHECKLIST.md)

---

## Quick Start Guide

### Prerequisites
```bash
cd mobile
npm install
npm run type-check  # Ensure everything builds
```

### Step 1: Verify Current State
```bash
# Count current violations
npm run lint 2>&1 | grep -c "i18next/no-literal-string"
# Should output: 980

# See breakdown by file
npm run lint 2>&1 | grep "i18next/no-literal-string" | head -20
```

### Step 2: Start Phase 1 (Infrastructure)
```bash
# Create new namespace files
touch src/i18n/locales/en/help.json
touch src/i18n/locales/en/notifications.json
touch src/i18n/locales/en/debug.json

# Repeat for es and fr
# ... see Phase 1 section for details
```

### Step 3: Track Progress
```bash
# After each file, check progress
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# Should see number decreasing
```

### Step 4: Test Frequently
```bash
# After each phase
npm run type-check
npm start
# Manually test in all 3 languages
```

### Step 5: Final Validation
```bash
# When complete
npm run lint  # Should pass with zero warnings
npm run build:android
npm run build:ios
```

---

## Appendix

### A. Complete File List with Violation Counts

<details>
<summary>Click to expand full list (127 files)</summary>

```
27  src/screens/ChoresScreen.tsx
27  src/features/budget/components/SharedWallet/ApprovalWorkflow.tsx
26  src/components/debug/PerformanceDashboard.tsx
23  src/features/budget/components/SharedWallet/ParentalControlsManager.tsx
20  src/features/chat/screens/ParentalControlsScreen.tsx
20  src/features/budget/components/AIRecommendations/PredictiveAnalytics.tsx
19  src/screens/RenewalDetailScreen.tsx
19  src/features/chat/screens/ChatSettingsScreen.tsx
19  src/features/calendar/screens/CalendarIntegrationsScreen.tsx
19  src/features/budget/components/SharedWallet/CreateSharedWalletForm.tsx
18  src/screens/CreateGoalScreen.tsx
18  src/features/chat/screens/MessageHistoryScreen.tsx
17  src/screens/GoalDetailScreen.tsx
17  src/features/budget/components/SharedWallet/SharedWalletAnalytics.tsx
17  src/components/common/SyncStatusModal.tsx
16  src/screens/RewardDetailScreen.tsx
16  src/features/calendar/components/Events/EventSharingModal.tsx
16  src/features/budget/components/SharedWallet/ExpenseSplitForm.tsx
15  src/screens/ProfileScreen.tsx
14  src/features/chat/components/Channels/CreateChannelForm.tsx
14  src/features/budget/components/Transactions/BulkImport.tsx
14  src/features/arcade/components/Games/ClawQuest/ClawQuestGame.tsx
14  app/test-nativewind.tsx
13  src/screens/UserProfileScreen.tsx
13  src/screens/RenewalBudgetScreen.tsx
13  src/features/arcade/components/Games/QuestDice/QuestDiceGame.tsx
... (102 more files)
```

</details>

### B. i18n Namespace Reference

| Namespace | Status | Files | Purpose |
|-----------|--------|-------|---------|
| common | ✅ Exists | 3 | Shared UI elements |
| navigation | ✅ Exists | 3 | Screen titles, tabs |
| dashboard | ✅ Exists | 3 | Dashboard widgets |
| auth | ✅ Exists | 3 | Authentication |
| onboarding | ✅ Exists | 3 | Onboarding flow |
| budget | ✅ Exists | 3 | Budget management |
| meals | ✅ Exists | 3 | Meal planning |
| health | ✅ Exists | 3 | Health tracking |
| chat | ✅ Exists | 3 | Messaging |
| missions | ✅ Exists | 3 | Tasks/quests |
| achievements | ✅ Exists | 3 | Achievements |
| store | ✅ Exists | 3 | Rewards store |
| calendar | ✅ Exists | 3 | Calendar/events |
| family | ✅ Exists | 3 | Family management |
| settings | ✅ Exists | 3 | App settings |
| analytics | ✅ Exists | 3 | Analytics screens |
| errors | ✅ Exists | 3 | Error messages |
| help | ⚠️ TODO | 0 | Help/support |
| notifications | ⚠️ TODO | 0 | Notifications |
| debug | ⚠️ TODO | 0 | Debug tools |
| arcade | ⚠️ TODO | 0 | Games |

### C. Useful Commands

```bash
# Check total violations
npm run lint 2>&1 | grep -c "i18next/no-literal-string"

# Check violations for specific feature
npm run lint 2>&1 | grep "i18next/no-literal-string" | grep "budget"

# Auto-fix what can be fixed
npm run lint:fix

# Type check
npm run type-check

# Start dev server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run tests
npm test

# Generate coverage report
npm run test:coverage
```

### D. Getting Help

- **Documentation**: See [I18N_INDEX.md](I18N_INDEX.md) for navigation
- **Contribution Guide**: [I18N_CONTRIBUTION_GUIDE.md](I18N_CONTRIBUTION_GUIDE.md)
- **Testing**: [I18N_TESTING_CHECKLIST.md](I18N_TESTING_CHECKLIST.md)
- **Progress Tracking**: [I18N_PROGRESS_TRACKER.md](I18N_PROGRESS_TRACKER.md)

---

## Success Criteria

This remediation is considered complete when:

✅ **Zero ESLint Warnings**
```bash
npm run lint
# Exit code: 0, no i18next/no-literal-string warnings
```

✅ **All Builds Pass**
```bash
npm run type-check  # ✓
npm run build:android  # ✓
npm run build:ios  # ✓
```

✅ **Manual Testing Complete**
- All major features tested in 3 languages
- No missing translations
- No layout issues
- Variables and pluralization work correctly

✅ **Documentation Updated**
- Translation keys documented
- Examples provided for future developers
- Progress tracker shows 100% complete

---

**Document Version**: 1.0
**Last Updated**: 2025-11-06
**Status**: Ready for Implementation
**Estimated Completion**: 3-8 weeks depending on resources
