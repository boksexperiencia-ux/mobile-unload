# Phase 3: Visual Design Reference

## Color Palette

### Meal Type Colors

**Used for:** Meal cards, badges, indicators

```typescript
const MEAL_TYPE_COLORS = {
  breakfast: {
    primary: '#fbbf24',      // Warm yellow - morning sunshine
    gradient: ['#fde68a', '#fbbf24'],
    light: '#fef3c7',        // Subtle background
  },
  lunch: {
    primary: '#fb923c',      // Warm orange - midday energy
    gradient: ['#fed7aa', '#fb923c'],
    light: '#ffedd5',
  },
  dinner: {
    primary: '#60a5fa',      // Cool blue - evening calm
    gradient: ['#bfdbfe', '#60a5fa'],
    light: '#dbeafe',
  },
  snack: {
    primary: '#34d399',      // Fresh green - healthy vibes
    gradient: ['#a7f3d0', '#34d399'],
    light: '#d1fae5',
  },
};
```

### Theme Colors

**Source:** `/mobile/src/config/theme.ts`

```typescript
colors: {
  primary: '#3b82f6',      // Blue - primary actions
  secondary: '#6b7280',    // Gray - secondary text
  success: '#10b981',      // Green - success states
  warning: '#f59e0b',      // Amber - warnings
  error: '#ef4444',        // Red - errors/destructive
  background: '#f9fafb',   // Off-white background
  surface: '#ffffff',      // White cards/surfaces
  text: {
    primary: '#1f2937',    // Dark gray - main text
    secondary: '#6b7280',  // Medium gray - meta text
    inverse: '#ffffff',    // White text on dark
  },
  border: '#e5e7eb',       // Light gray borders
}
```

### Nutritional Badge Colors

```typescript
const NUTRITIONAL_BADGES = {
  highProtein: '#ef4444',  // Red - protein power
  lowCarb: '#10b981',      // Green - healthy
  balanced: '#3b82f6',     // Blue - balanced nutrition
  lowCal: '#f59e0b',       // Amber - calorie conscious
};
```

---

## Typography Scale

**Source:** `/mobile/src/config/theme.ts`

### Font Sizes

```typescript
sizes: {
  xs: 12,    // Meta info, small labels
  sm: 14,    // Secondary text, captions
  md: 16,    // Body text, default
  lg: 18,    // Subheadings
  xl: 20,    // Day numbers, large text
  xxl: 24,   // Headings
  xxxl: 28,  // Large headings
}
```

### Font Weights

```typescript
weights: {
  normal: '400',    // Body text
  medium: '500',    // Emphasized text
  semibold: '600',  // Buttons, labels
  bold: '700',      // Headings, important
}
```

### Typography Usage

- **Meal card title:** Size md, Weight bold, Color white (on gradient)
- **Meal card meta:** Size xs, Weight medium, Color rgba(255,255,255,0.9)
- **Day number:** Size xxl, Weight bold, Color primary
- **Day name:** Size xs, Weight bold, Color secondary (uppercase)
- **Badge label:** Size xs, Weight semibold
- **Empty state title:** Size xl, Weight bold, Color primary
- **Empty state description:** Size md, Color secondary

---

## Spacing System

**Source:** `/mobile/src/config/theme.ts`

```typescript
spacing: {
  xs: 4,    // Minimal gap, tight spacing
  sm: 8,    // Small gap, list items
  md: 16,   // Default gap, card padding
  lg: 24,   // Large gap, section spacing
  xl: 32,   // XL gap, screen padding
  xxl: 48,  // XXL gap, major sections
}
```

### Spacing Usage

- **Card padding:** `md` (16px)
- **List item gap:** `sm` (8px)
- **Section gap:** `lg` (24px)
- **Screen padding:** `xl` (32px)
- **Meal slot gap:** `sm` or `md` depending on density
- **FAB bottom margin:** `xl` (32px)

---

## Border Radius

```typescript
borderRadius: {
  sm: 4,    // Subtle rounding
  md: 8,    // Default rounding
  lg: 12,   // Card rounding
  xl: 16,   // Large card rounding
}
```

### Radius Usage

- **Meal cards:** `md` (8px)
- **Day columns:** `lg` (12px)
- **FAB:** `28px` (circular, 56px diameter)
- **Badges:** `full` (pill shape)
- **Buttons:** `lg` (12px)
- **Bottom sheet:** `xl` (16px) on top corners

---

## Shadows & Elevation

```typescript
shadows: {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,  // Android
  },
  md: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
}
```

### Shadow Usage

- **Meal cards:** `sm` - subtle depth
- **Day columns:** `md` - medium depth
- **FAB:** `lg` - strong depth, floats above
- **Bottom sheet:** `lg` - modal elevation
- **Dragging items:** `lg` - indicates active drag

---

## Icon System

### Meal Type Icons

**Source:** Material Community Icons

```typescript
const MEAL_TYPE_ICONS = {
  breakfast: 'food-croissant',      // Croissant icon
  lunch: 'silverware-fork-knife',   // Utensils icon
  dinner: 'food-turkey',            // Turkey icon
  snack: 'food-apple',              // Apple icon
};
```

### Nutritional Badge Icons

```typescript
const BADGE_ICONS = {
  highProtein: 'dumbbell',          // Strength
  lowCarb: 'leaf',                  // Natural
  balanced: 'scale-balance',        // Balance
  lowCal: 'fire',                   // Burn
};
```

### Action Icons

- **Edit:** `pencil` (Ionicons)
- **Delete:** `trash` (Ionicons)
- **Duplicate:** `copy` (Ionicons)
- **Share:** `share-outline` (Ionicons)
- **Add:** `add` (Ionicons)
- **Close:** `close` (Ionicons)
- **Checkmark:** `checkmark-circle` (Ionicons)
- **Menu:** `ellipsis-vertical` (Ionicons)
- **Mic:** `mic` (Ionicons) - voice input

### Icon Sizes

- **Small:** `4` (16px) - subtle indicators
- **Medium:** `5` (20px) - buttons, actions
- **Large:** `6` (24px) - primary actions
- **XL:** `7` (28px) - completion badges
- **XXL:** `8` (32px) - FAB icon

---

## Animation Timings

### Duration

```typescript
const ANIMATION_DURATION = {
  instant: 0,       // No animation
  fast: 150,        // Quick feedback
  normal: 250,      // Standard transition
  slow: 350,        // Deliberate transition
  verySlow: 500,    // Emphasis
};
```

### Easing

```typescript
// Reanimated spring config
const SPRING_CONFIG = {
  damping: 15,      // Subtle bounce
  stiffness: 150,   // Responsive
};

// Timing config
const TIMING_CONFIG = {
  duration: 250,
  easing: Easing.bezier(0.4, 0.0, 0.2, 1), // Material ease
};
```

### Animation Usage

- **Fade in/out:** 200ms - smooth appearance
- **Slide in/out:** 300ms - content transitions
- **Scale (press):** 150ms - tactile feedback
- **Spring (drag):** Auto - natural physics
- **Shimmer loop:** 1500ms - loading skeleton
- **Pulse (FAB):** 2000ms - attention

---

## Component Dimensions

### Touch Targets

- **iOS minimum:** 44x44 px
- **Android minimum:** 48x48 px
- **Comfortable:** 56x56 px

### Component Sizes

```typescript
const COMPONENT_SIZES = {
  // FAB
  fabSize: 56,
  fabIconSize: 32,

  // Day column
  dayColumnWidth: 200,
  dayColumnWidthCompact: 160,
  dayColumnWidthSpacious: 240,
  dayColumnWidthExpanded: screenWidth - 32,

  // Meal card
  mealCardMinHeight: 60,
  mealCardHeight: 70,

  // Badge
  badgeHeight: 24,
  badgePadding: 8,

  // Avatar/Icon container
  iconContainerSize: 60,

  // Bottom sheet
  bottomSheetMaxHeight: '80%',
  bottomSheetTabHeight: 50,
};
```

---

## Gradient Patterns

### Meal Card Gradients

**Linear gradients from light to primary color:**

```typescript
// Breakfast gradient
<LinearGradient
  colors={['#fde68a', '#fbbf24']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
/>

// Lunch gradient
<LinearGradient
  colors={['#fed7aa', '#fb923c']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
/>

// Dinner gradient
<LinearGradient
  colors={['#bfdbfe', '#60a5fa']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
/>

// Snack gradient
<LinearGradient
  colors={['#a7f3d0', '#34d399']}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
/>
```

### FAB Gradient

```typescript
<LinearGradient
  colors={['#3b82f6', '#2563eb']}  // Primary blue to darker
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
/>
```

### Shimmer Gradient

```typescript
<LinearGradient
  colors={[
    'transparent',
    'rgba(255, 255, 255, 0.3)',
    'transparent'
  ]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
/>
```

---

## Layout Grid

### Calendar Grid

- **Horizontal padding:** 16px
- **Column gap:** 12px
- **Day column width:** 200px (adjustable by density)
- **Horizontal scroll:** Enabled
- **Snap to column:** Optional (could enable)

### Bottom Sheet Layout

- **Max height:** 80% of screen
- **Padding:** 16px
- **Tab container:** Horizontal scroll
- **Content scroll:** Vertical
- **Action sheet item height:** 56px

### FAB Positioning

- **Bottom:** 32px from screen bottom
- **Right:** 16px from screen edge (default)
- **Center:** Calculated (screenWidth - 56) / 2
- **Left:** 16px from screen edge

---

## Accessibility Considerations

### Color Contrast Ratios

All combinations meet WCAG 2.1 AA standards:

- **Text on white:** ≥ 4.5:1
- **Text on gradients:** White text with text-shadow for readability
- **Icons on colored backgrounds:** ≥ 3:1
- **Badge text:** High contrast combinations

### Focus Indicators

```typescript
focusStyle: {
  borderWidth: 2,
  borderColor: theme.colors.primary,
  borderRadius: theme.borderRadius.md,
}
```

### Reduced Motion Alternatives

When `isReduceMotionEnabled()`:
- Animations: Instant (duration: 0)
- Transitions: Fade only, no slide
- Haptics: Disabled
- Pulse: Disabled
- Shimmer: Static

---

## Component States

### Meal Card States

**Default:**
- Background: Gradient
- Shadow: sm
- Opacity: 1

**Pressed:**
- Scale: 0.98
- Opacity: 0.9
- Duration: 150ms

**Dragging:**
- Scale: 1.05
- Shadow: lg
- Opacity: 0.8

**Completed:**
- Checkmark overlay
- Opacity: Full (card not dimmed)

**Empty:**
- Dashed border
- Light background
- Icon opacity: 0.4

### FAB States

**Default:**
- Scale: 1
- Shadow: lg

**Pressed:**
- Scale: 0.95
- Duration: 150ms

**Pulse (onboarding):**
- Scale: 1 → 1.1 → 1
- Duration: 2000ms
- Repeat: Infinite

### Button States

**Default:**
- Background: Solid color
- Text: Inverse color

**Pressed:**
- Background: Darker shade (10%)
- Haptic: Light

**Disabled:**
- Opacity: 0.5
- Pointer events: None

---

## Platform Differences

### iOS Specific

- **Haptic patterns:** Full support (7 patterns)
- **Action Sheet:** Native bottom sheet
- **Safe area:** Automatic insets
- **Shadow:** Use shadowRadius/shadowOpacity
- **Font:** San Francisco (system default)

### Android Specific

- **Haptic patterns:** Basic support (3 patterns)
- **Action Sheet:** Custom modal
- **Safe area:** Manual handling
- **Shadow:** Use elevation
- **Font:** Roboto (system default)
- **Material ripple:** Enabled on touchables

### Web Fallbacks

- **Haptics:** Disabled
- **Gestures:** Mouse events
- **Animations:** Reduced or disabled
- **Shadows:** CSS box-shadow

---

## Density Modes

### Compact

```typescript
{
  dayColumnWidth: 160,
  dayColumnPadding: 4,
  mealSlotGap: 4,
  fontSize: -1,  // Slightly smaller
}
```

### Comfortable (Default)

```typescript
{
  dayColumnWidth: 200,
  dayColumnPadding: 8,
  mealSlotGap: 8,
  fontSize: 0,  // Normal
}
```

### Spacious

```typescript
{
  dayColumnWidth: 240,
  dayColumnPadding: 16,
  mealSlotGap: 12,
  fontSize: +1,  // Slightly larger
}
```

---

## Design Token Usage Examples

### Meal Card

```typescript
<LinearGradient
  colors={MEAL_TYPE_COLORS.breakfast.gradient}
  style={{
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    ...theme.shadows.sm,
  }}
>
  <Text style={{
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.inverse,
  }}>
    Pancakes
  </Text>
</LinearGradient>
```

### Day Header

```typescript
<Box style={{
  padding: theme.spacing.sm,
  borderRadius: theme.borderRadius.md,
  backgroundColor: theme.colors.primary,
}}>
  <Text style={{
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.inverse,
  }}>
    MON
  </Text>
  <Text style={{
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.inverse,
  }}>
    14
  </Text>
</Box>
```

---

## Figma Export Notes

*For designers creating Lottie animations or graphics:*

### Color Export

- Export colors as HEX values
- Include gradient angle/direction
- Specify shadow values exactly

### Animation Export

- Target 24-30 FPS for Lottie
- Keep file size < 100KB
- Use solid colors (no raster images)
- Test on mobile device before delivery

### Icon Export

- SVG format preferred
- 24x24 viewport for icons
- Stroke width: 2px
- Remove fills for outline icons

---

**This visual design system ensures:**
- Consistent branding across all meal components
- Accessible color combinations
- Platform-appropriate styling
- Smooth, performant animations
- Delightful micro-interactions

Use this reference when extending Phase 3 or creating new meal-related UI.
