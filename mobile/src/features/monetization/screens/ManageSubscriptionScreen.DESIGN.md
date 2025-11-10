# ManageSubscriptionScreen - Design Specification

## Visual Design

### Active Subscription Header
```
┌────────────────────────────────────────────┐
│ ╔══════════════════════════════════════╗ │
│ ║ 🏆 Family Pro              🛡️         ║ │
│ ║    $19.99/month                       ║ │
│ ╚══════════════════════════════════════╝ │
│ [Premium Purple-Pink Gradient Background] │
└────────────────────────────────────────────┘
```

### Trial Status Header
```
┌────────────────────────────────────────────┐
│ ┌──────────────────────────────────────┐ │
│ │ ⏱️  Free Trial                  TRIAL │ │
│ │    Family Pro                         │ │
│ └──────────────────────────────────────┘ │
│ [Blue Background]                         │
└────────────────────────────────────────────┘
```

### Subscription Details
```
┌─────────────────────────────────────┐
│ 📅 Next Billing    Dec 15, 2025    │
├─────────────────────────────────────┤
│ 💳 Billing Cycle   Monthly         │
├─────────────────────────────────────┤
│ 💰 Price           $19.99          │
├─────────────────────────────────────┤
│ ⏰ Member Since    Jan 18, 2024    │
└─────────────────────────────────────┘
```

### Trial Progress
```
┌─────────────────────────────────────────┐
│ Free Trial Progress    7 days left     │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░ 50%    │
│ Your trial ends on Dec 1, 2025.       │
│ You'll be charged $19.99 on Dec 15.   │
└─────────────────────────────────────────┘
```

### Action Buttons
```
┌─────────────────────────────────┐
│ [↔️ Change Plan              ] │
├─────────────────────────────────┤
│ [💳 Payment Methods          ] │
├─────────────────────────────────┤
│ [🧾 Billing History          ] │
├─────────────────────────────────┤
│ [⏸️  Pause Subscription       ] │
└─────────────────────────────────┘
```

### Cancel Section
```
┌─────────────────────────────────────┐
│ ⚠️  Cancel Subscription            │
│                                     │
│ You can cancel anytime. You'll     │
│ continue to have access until      │
│ your next billing date.            │
│                                     │
│ [ Cancel Subscription ]            │
└─────────────────────────────────────┘
[Red/Warning Background]
```

## Plan Change Modal

### Plan Selection
```
┌────────────────────────────────────────┐
│           Change Your Plan         [X] │
├────────────────────────────────────────┤
│                                        │
│ Choose a new plan...                   │
│                                        │
│ ┌──────────────────────────────────┐  │
│ │ ○ Basic Family                   │  │
│ │   $9.99/month                    │  │
│ │   ✓ Up to 4 family members       │  │
│ │   ✓ Basic task management        │  │
│ │   ✓ Simple budget tracking       │  │
│ └──────────────────────────────────┘  │
│                                        │
│ ┌──────────────────────────────────┐  │
│ │ ● Family Pro    [Current][Popular]│  │
│ │   $19.99/month                   │  │
│ │   ✓ Up to 8 family members       │  │
│ │   ✓ Advanced task management     │  │
│ │   ✓ Complete budget suite        │  │
│ │                                   │  │
│ │ ┌────────────────────────────┐   │  │
│ │ │ 🧮 Billing Changes         │   │  │
│ │ │ Immediate charge: $5.23    │   │  │
│ │ │ Next billing: $39.99       │   │  │
│ │ └────────────────────────────┘   │  │
│ └──────────────────────────────────┘  │
│                                        │
│ ┌──────────────────────────────────┐  │
│ │ ○ Enterprise            ⬆️ Upgrade│  │
│ │   $39.99/month                   │  │
│ │   ✓ Unlimited family members     │  │
│ │   ✓ Enterprise task management   │  │
│ │   ✓ Advanced financial suite     │  │
│ └──────────────────────────────────┘  │
│                                        │
├────────────────────────────────────────┤
│         [Cancel] [Confirm Change]      │
└────────────────────────────────────────┘
```

## Color Palette

### Status Colors
- **Active**: Green (#10b981)
- **Trial**: Blue (#3b82f6)
- **Paused**: Yellow (#f59e0b)
- **Cancelled**: Red (#ef4444)

### Premium Gradient
- Start: Indigo (#6366f1)
- Mid: Purple (#8b5cf6)
- End: Pink (#d946ef)

### Neutral Colors
- Background: Gray 50 (#f9fafb)
- Card: White (#ffffff)
- Text Primary: Gray 900 (#111827)
- Text Secondary: Gray 600 (#4b5563)

## Typography

### Headings
- **Screen Title**: Size XL, Bold
- **Section Titles**: Size SM, Semibold
- **Card Headers**: Size LG, Bold

### Body Text
- **Primary**: Size MD, Regular
- **Secondary**: Size SM, Regular
- **Hints**: Size XS, Regular

## Spacing

### Container Padding
- Main VStack: 16px (p={4})
- Card Content: 16px (p={4})
- Button Groups: 12px (space={3})

### Element Spacing
- Section Gaps: 24px (space={6})
- Card Gaps: 16px (space={4})
- List Items: 12px (space={3})
- Inline Elements: 8px (space={2})

## Interactive States

### Button States
```
Normal:    [  Change Plan  ]
Hover:     [  Change Plan  ] (opacity 0.8)
Pressed:   [  Change Plan  ] (opacity 0.6)
Disabled:  [  Change Plan  ] (opacity 0.4)
Loading:   [⟳ Updating...  ]
```

### Radio States
```
Unselected: ○ Basic Family
Selected:   ● Family Pro
Hover:      (○) Basic Family
```

## Responsive Behavior

### Small Screens (< 375px)
- Reduce padding to 12px
- Stack horizontal elements vertically
- Reduce font sizes by 1 step

### Medium Screens (375-768px)
- Default layout
- Two-column button groups

### Large Screens (> 768px)
- Maximum content width: 500px
- Center content
- Larger modal dialogs

## Animations

### Page Transitions
- Fade in: 300ms ease-out
- Slide up: 200ms ease-out

### State Changes
- Color transitions: 150ms ease-in-out
- Opacity changes: 100ms linear

### Loading States
- Spinner rotation: 1s linear infinite
- Skeleton shimmer: 2s ease-in-out infinite

## Accessibility

### Focus Indicators
- Visible outline: 2px solid blue
- Focus order: Top to bottom, left to right

### Touch Targets
- Minimum size: 44x44 points
- Spacing between targets: 8px minimum

### Screen Reader
- All images have alt text
- All buttons have descriptive labels
- Form inputs have associated labels

## Dark Mode Support

### Colors (Dark)
- Background: Gray 900 (#111827)
- Card: Gray 800 (#1f2937)
- Text Primary: White (#ffffff)
- Text Secondary: Gray 400 (#9ca3af)

### Gradients (Dark)
- Maintain same gradient but with reduced opacity (0.9)

## Iconography

### Icons Used
- Trophy: Premium active status
- Shield-Checkmark: Security/verified
- Time: Trial/member since
- Calendar: Billing dates
- Card: Payment/billing
- Cash: Pricing
- Swap-Horizontal: Plan changes
- Receipt: Billing history
- Pause: Pause action
- Play: Resume action
- Close-Circle: Cancelled/disabled
- Warning: Alerts/warnings
- Information-Circle: Info messages
- Checkmark-Circle: Feature lists
- Trending-Up: Upgrades
- Trending-Down: Downgrades
- Calculator: Billing calculations

## Error States

### Network Error
```
┌─────────────────────────────────┐
│ ⚠️  Connection Error            │
│                                 │
│ Unable to load subscription     │
│ details. Please check your      │
│ connection and try again.       │
│                                 │
│ [ Retry ]                       │
└─────────────────────────────────┘
```

### Empty State
```
┌─────────────────────────────────┐
│         📭                      │
│                                 │
│  No Active Subscription         │
│                                 │
│  You don't have an active       │
│  subscription. Browse plans to  │
│  get started.                   │
│                                 │
│ [ Browse Plans ]                │
└─────────────────────────────────┘
```

---

**Last Updated**: 2025-11-09
