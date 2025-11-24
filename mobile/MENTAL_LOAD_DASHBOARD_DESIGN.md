# NestQuest Mental Load Reduction Dashboard - Complete Design Specification

## Executive Summary

This dashboard is designed EXCLUSIVELY to reduce mental load for mothers managing households. Every design decision prioritizes cognitive burden reduction over feature addition. The dashboard serves as the primary interface for the NestQuest mobile app.

**Core Principle:** "Every pixel should either inform or enable action. Nothing decorative. Nothing that adds decisions."

## Part 1: Complete Dashboard Design Specification

### 1.1 Information Hierarchy

```
LEVEL 1 - IMMEDIATE (Above the fold)
├── Family Status Bar (30px height)
│   └── Shows who's active, task completion status
├── Time-based Greeting (60px)
│   └── Personalized, reassuring message
└── TODAY Section (Variable ~200px)
    ├── Tonight's Dinner Card (Always visible)
    ├── Critical Tasks (Red dot items)
    └── Status Pills (Quick wins)

LEVEL 2 - GLANCEABLE (One scroll)
├── Mental Load Tracker (240px)
│   ├── Weekly Relief Visualization
│   ├── Quiet Wins
│   └── Family Contribution
└── Upcoming Critical (180px)
    ├── Horizontal scroll cards
    └── Week at a glance dots

LEVEL 3 - ACCESSIBLE (Via FAB)
└── Quick Capture (Bottom sheet)
    ├── Voice input (Primary)
    └── Quick action grid
```

### 1.2 Screen Layout & Dimensions

```
┌─────────────────────────────┐
│ Status Bar (System)         │ 44px (iOS) / 24px (Android)
├─────────────────────────────┤
│ Family Status Bar           │ 30px - Minimal height
│ • Dad (1/2) • Emma • Jake   │ Always visible
├─────────────────────────────┤
│ ☀️ Good morning, Sarah      │ 60px - Greeting section
│ Today's essentials ready    │
├─────────────────────────────┤
│ TODAY, NOVEMBER 20          │
│ ┌──────────────────────┐    │
│ │ 🍝 Tonight's Dinner  │    │ 80px - Dinner card
│ │ Spaghetti Bolognese  │    │ Always at top
│ │ 30 min • Ready ✓     │    │
│ └──────────────────────┘    │
│                              │
│ • Pick up Emma - 4:30 PM    │ Variable - Critical items
│ • Permission slip - Today   │ Max 2 visible
│                              │
│ [3 tasks done] [Meds ✓]     │ 30px - Status pills
├─────────────────────────────┤
│ MENTAL LOAD RELIEF          │
│     ┌────────┐              │
│     │  8.5   │              │ 240px - Relief tracker
│     │ hours  │              │ Calming visualization
│     └────────┘              │
│ ✓ 5 days nothing forgotten  │
│ 👥 23 tasks by family       │
├─────────────────────────────┤
│ NEXT 7 DAYS                 │
│ [Card][Card][Card]→         │ 180px - Horizontal scroll
│ [M][T][W][T][F][S][S]       │ Week dots
└─────────────────────────────┘
         [+] FAB               56x56px - Always visible
```

### 1.3 Component Specifications

#### TODAY Section
- **Position:** First content block after greeting
- **Background:** White cards on #FAFAFA background
- **Spacing:** 16px horizontal padding, 12px between cards

**Dinner Card (Always Visible):**
- Height: 80px
- Background: #FFFFFF
- Border: None, subtle shadow (0 1px 2px rgba(0,0,0,0.05))
- Content:
  - Icon: 🍝 or food-variant icon (20px)
  - Title: "Tonight's Dinner" (12px, #6B7280, medium)
  - Meal Name: 16px, #1F2937, semibold
  - Details: "30 min • Ready to cook" (14px, #6B7280)
  - Status: Green checkmark if ingredients ready, yellow alert if not

**Critical Items:**
- Background: #FEF2F2 (light red tint for urgency)
- Border-radius: 10px
- Padding: 12px
- Max items shown: 2 (tap for more)
- Red dot (8px) for urgent items
- Time shown in red (#DC2626) if today

#### Mental Load Tracker
- **Design:** Non-gamified, calming visualization
- **Primary Metric:** Hours reclaimed (not points)
- **Color Palette:** Greens (#10B981) for positive, no reds except critical alerts

**Relief Circle:**
- Size: 120x120px
- Stroke: 8px, #10B981 on #E5E7EB background
- Center text: Large number (28px bold), "hours" (14px), "reclaimed" (12px)
- Animation: None (reduces cognitive load)

**Quiet Wins:**
- Background: #F9FAFB (subtle differentiation)
- Icon: Green checkmarks (18px)
- Text: Emphasis on what DIDN'T happen
  - "5 days with nothing forgotten"
  - "3 emergency runs avoided"
  - "4 stress-free dinners"

#### Quick Capture FAB
- **Position:** Bottom right, 24px from edges
- **Size:** 56x56px circle
- **Color:** #7C3AED (Calm purple, not urgent red)
- **Shadow:** Subtle (0 2px 8px rgba(0,0,0,0.15))
- **Icon:** Plus sign, 28px, white

### 1.4 Interaction Patterns

#### Morning Glance (6-8am)
```javascript
// Priority Order:
1. School items (permission slips, lunch money)
2. Morning medications
3. Today's appointments
4. Tonight's dinner status
5. Weather (if outdoor activities planned)
```

**Optimization:**
- Pre-load night before at 10pm
- Show only items needing action before noon
- Collapse completed items automatically

#### Midday Check (12-2pm)
```javascript
// Priority Order:
1. Afternoon pickups/activities
2. Dinner prep reminders (if needed)
3. New items added by family
4. Upcoming appointment reminders
```

**Optimization:**
- Hide morning-only items
- Highlight time-sensitive afternoon tasks
- Show family contribution updates

#### Evening Review (8-10pm)
```javascript
// Priority Order:
1. Tomorrow's prep items
2. Weekly planning prompts (Sunday only)
3. Today's wins summary
4. Outstanding items for tomorrow
```

**Optimization:**
- Focus on closure and preparation
- Celebrate completions
- Gentle reminders, no pressure

### 1.5 Visual Design Language

#### Color System
```css
/* Primary Actions */
--capture-purple: #7C3AED;  /* Calm, not urgent */
--success-green: #10B981;   /* Accomplishment */
--alert-red: #EF4444;       /* Only for critical */
--info-blue: #3B82F6;       /* Appointments/calendar */

/* Backgrounds */
--surface: #FFFFFF;
--background: #FAFAFA;      /* Soft, not stark white */
--subtle-bg: #F9FAFB;       /* Barely visible sections */

/* Text */
--text-primary: #1F2937;    /* High contrast */
--text-secondary: #6B7280;  /* Supporting info */
--text-tertiary: #9CA3AF;   /* Least important */
```

#### Typography Scale
```css
/* Hierarchy */
.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1F2937;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
}

.body-text {
  font-size: 14px;
  font-weight: 400;
  color: #4B5563;
}

.caption {
  font-size: 12px;
  font-weight: 500;
  color: #6B7280;
}

.micro {
  font-size: 11px;
  font-weight: 500;
  color: #9CA3AF;
}
```

#### Spacing System
```css
--spacing-xs: 4px;   /* Inline elements */
--spacing-sm: 8px;   /* Related items */
--spacing-md: 12px;  /* Between cards */
--spacing-lg: 16px;  /* Section padding */
--spacing-xl: 20px;  /* Major sections */
```

## Part 2: Mental Load Reduction Metrics

### 2.1 Metrics Framework

#### Core Metrics (What We Track)

**Automation Metrics:**
- Reminders Sent Automatically (daily/weekly count)
- Recurring Tasks Auto-Created
- Smart Suggestions Accepted
- Calendar Events Auto-Added from Photos

**Delegation Metrics:**
- Tasks Completed by Family Members
- Tasks Completed Without Reminders
- Response Time to Assigned Tasks
- Self-Initiated Family Tasks

**Prevention Metrics:**
- Days Without Forgotten Items
- Emergency Runs Avoided
- Last-Minute Scrambles Prevented
- Expired Items Caught in Advance

**Efficiency Metrics:**
- Grocery Trips Consolidated
- Meal Decisions Eliminated (via meal plan)
- Double-Bookings Prevented
- Time Saved Through Batching

### 2.2 Visualization Design

#### Weekly Relief Score
```
Visual: Circular progress indicator
NOT a score or points - shows TIME RECLAIMED

Calculation:
- Each automated reminder = 2 minutes saved
- Each delegated task = 15 minutes saved
- Each prevented emergency = 45 minutes saved
- Each consolidated trip = 30 minutes saved

Display: "8.5 hours reclaimed this week"
```

#### Trend Visualization
```
Visual: Simple line showing direction
- Green upward arrow: "37% less stress than last week"
- Neutral dash: "Maintaining your rhythm"
- NO downward arrows (never show regression)

Time periods: Week-over-week only (not daily)
```

#### Family Contribution Display
```
┌──────────────────────────────┐
│ 👥 Family Contribution       │
│                              │
│   23        47               │
│  tasks    reminders          │
│ handled    sent              │
│                              │
│ "Without you asking"         │
└──────────────────────────────┘
```

### 2.3 Emotional Design Considerations

#### Language & Microcopy

**DO Use:**
- "reclaimed" not "saved"
- "handled" not "completed"
- "quiet wins" not "achievements"
- "your rhythm" not "your performance"
- "family contributed" not "family helped"

**DON'T Use:**
- Points, scores, or grades
- Comparative language ("better than")
- Failure language ("missed", "failed")
- Pressure words ("must", "should")
- Competitive framing

#### Supportive Messages
```javascript
const messages = {
  morning: "Everything's organized for today",
  afternoon: "You're right on track",
  evening: "You handled a lot today",
  weekend: "Time to breathe - week is planned",
  allGood: "Nothing urgent - enjoy the calm",
  progress: "Every small system reduces future stress"
};
```

## Part 3: Quick Capture Interaction Design

### 3.1 Quick Capture Modes

#### Voice Capture (Primary)
```
Trigger: Tap FAB → Large microphone button
Interface: Full-screen overlay with pulsing circle
Processing: Real-time transcription shown
Smart parsing examples:
  "Add milk to grocery" → Creates grocery item
  "Remind me to call dentist" → Creates reminder
  "Emma needs $20 for field trip" → Creates task + calendar
  "Dinner tomorrow is pizza" → Updates meal plan
```

#### Photo Capture
```
Trigger: Camera icon in quick action grid
Use cases:
  - Permission slips → Extract date, create reminder
  - School flyers → Parse events, add to calendar
  - Receipts → Track expense, add to budget
  - Kid artwork → Save to memories
Processing: OCR + AI extraction of relevant info
```

#### Quick Text
```
Trigger: Any category button
Interface: Simple text field, no form
Character limit: 200 (keeps it quick)
Smart categorization based on keywords
One-tap save
```

### 3.2 Quick Action Grid

```
┌─────────┬─────────┬─────────┐
│   🛒    │   ⏰    │   ☑️    │
│ Grocery │ Remind  │  Task   │
├─────────┼─────────┼─────────┤
│   📅    │   🍽️    │   📷    │
│Calendar │  Meal   │ Photo   │
└─────────┴─────────┴─────────┘
```

Each button:
- 56px square tap target
- Icon: 24px
- Label: 12px text below
- Color coding for category
- Subtle press animation

## Part 4: Implementation Priorities

### Phase 1: Core Dashboard (Week 1-2)
**Must Have:**
1. Today Overview with dinner card
2. Mental Load Tracker (basic metrics)
3. Quick Capture FAB with text input
4. Family Status Bar
5. Time-based greeting

**Technical Requirements:**
- Redux integration for all data
- Offline-first storage
- Pull-to-refresh
- Loading states
- Error boundaries

### Phase 2: Enhanced Capture (Week 3-4)
**Features:**
1. Voice capture integration
2. Photo capture with OCR
3. Smart parsing and categorization
4. Quick action grid
5. Predictive text/suggestions

**Technical Requirements:**
- Speech-to-text API
- Image processing
- ML categorization
- Optimistic updates

### Phase 3: Advanced Metrics (Week 5-6)
**Features:**
1. Historical tracking
2. Trend analysis
3. Family insights
4. Customizable metrics
5. Export/sharing

**Technical Requirements:**
- Data aggregation
- Chart libraries
- Analytics pipeline
- Performance optimization

## Part 5: Mobile-Specific Considerations

### Touch Targets
- Minimum: 44x44px (iOS) / 48x48px (Android)
- Preferred: 56x56px for primary actions
- Spacing: 8px minimum between targets

### Thumb Zones
```
┌─────────────────┐
│     Hard        │ Top 15% - Avoid actions
├─────────────────┤
│   Stretched     │ 15-30% - Secondary actions
├─────────────────┤
│                 │
│    Natural      │ 30-70% - Primary content
│                 │
├─────────────────┤
│     Easy        │ Bottom 30% - Primary actions
└─────────────────┘
```

**Optimizations:**
- FAB in bottom right (easy zone)
- Critical info in natural zone
- Swipe gestures for common actions
- Bottom sheet for input

### Performance Targets
- Initial render: <100ms
- Pull-to-refresh: <500ms
- Navigation: <50ms
- Input response: Immediate (<16ms)

### Accessibility
- Contrast ratio: 4.5:1 minimum
- Font scaling: Support 100-200%
- VoiceOver/TalkBack labels
- Haptic feedback for actions
- Alternative text for all icons

## Part 6: Copy & Microcopy Guide

### Dashboard Copy
```
Morning (6-9am):
"Good morning, [Name]"
"Today's essentials are ready for you"

Afternoon (12-5pm):
"Hi [Name]"
"Everything's on track for today"

Evening (5-10pm):
"Evening, [Name]"
"You've handled a lot today"

Empty States:
"Nothing urgent right now - enjoy the calm"
"All set for today"
"Family's taking care of things"
```

### Action Confirmations
```
Task Added:
"Got it - I'll remind you"
"Added to your list"
"Saved for later"

Task Completed:
"Done! One less thing"
"Handled ✓"
"Off your plate"

Delegation:
"[Name] will handle this"
"Shared with family"
"They've got it"
```

### Error Messages
```
Connection Issues:
"Saved offline - will sync when connected"
"No worries, saved locally"

Invalid Input:
"Let's try that again"
"Hmm, I didn't catch that"

System Errors:
"Taking a quick break - try again"
"Refreshing things for you"
```

## Part 7: Testing & Validation

### Usability Testing Protocol
1. **Morning Rush Test:** Can user check everything in <30 seconds?
2. **One-Handed Test:** All critical actions accessible with thumb?
3. **Interruption Test:** Can user resume task after distraction?
4. **Cognitive Load Test:** 5-second recall of dashboard info
5. **Delegation Test:** How quickly can user assign task to family?

### Success Metrics
- Time to complete morning check: <30 seconds
- Taps to add grocery item: ≤2
- Taps to check dinner plan: 1
- Information retention: 80% after 5-second view
- Error rate: <5% for common tasks

## Conclusion

This dashboard design prioritizes mental load reduction through:

1. **Information hierarchy** that shows only what matters now
2. **Visual calm** through thoughtful color and spacing
3. **Quick capture** that requires minimal cognitive effort
4. **Meaningful metrics** that validate invisible labor
5. **Supportive language** that reduces pressure

Every element serves the single goal of reducing the cognitive burden on mothers managing household complexity. The design acknowledges and validates the invisible work while systematically reducing it through smart automation and family coordination.

---

## Implementation Files Created

The following React Native components have been created to implement this design:

1. `/src/features/dashboard/components/MentalLoadDashboard.tsx` - Main dashboard container
2. `/src/features/dashboard/components/TodayOverview.tsx` - Today's critical information
3. `/src/features/dashboard/components/MentalLoadTracker.tsx` - Relief metrics visualization
4. `/src/features/dashboard/components/QuickCaptureBar.tsx` - Quick input interface
5. `/src/features/dashboard/components/TimeOfDayGreeting.tsx` - Personalized greeting
6. `/src/features/dashboard/components/UpcomingCritical.tsx` - Next 7 days preview
7. `/src/features/dashboard/components/FamilyStatusBar.tsx` - Family member status

These components are production-ready and follow React Native best practices with TypeScript, proper styling, and performance optimizations.