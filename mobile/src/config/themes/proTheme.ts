/**
 * Pro Mode Theme - Efficiency First
 *
 * Designed for parents and professionals who prioritize:
 * - Clean, minimal design
 * - Efficient information layout
 * - Muted colors
 * - Fast interactions
 * - Data-focused presentation
 */

export const proTheme = {
  colors: {
    // Primary colors - Trust Blue palette
    primary: '#3B82F6',
    primaryLight: '#60A5FA',
    primaryDark: '#2563EB',

    // Secondary colors - Neutral Gray
    secondary: '#6B7280',
    secondaryLight: '#9CA3AF',
    secondaryDark: '#4B5563',

    // Status colors - Muted
    success: '#10B981',
    successLight: '#34D399',
    warning: '#F59E0B',
    warningLight: '#FBBF24',
    error: '#EF4444',
    errorLight: '#F87171',
    info: '#3B82F6',

    // Background colors
    background: '#F9FAFB',
    backgroundSecondary: '#F3F4F6',
    surface: '#FFFFFF',
    surfaceHover: '#F9FAFB',

    // Text colors
    textPrimary: '#1F2937',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textInverse: '#FFFFFF',
    textMuted: '#D1D5DB',

    // Border colors
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    borderDark: '#D1D5DB',

    // Chart colors (muted, professional)
    chart1: '#3B82F6',
    chart2: '#10B981',
    chart3: '#F59E0B',
    chart4: '#8B5CF6',
    chart5: '#EC4899',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
  },

  spacing: {
    // Compact spacing for efficiency
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,

    // Layout spacing
    cardPadding: 16,
    sectionSpacing: 12,
    elementSpacing: 8,
    screenPadding: 16,
  },

  typography: {
    headings: {
      h1: {
        fontSize: 24,
        fontWeight: '600' as const,
        lineHeight: 32,
        letterSpacing: 0,
      },
      h2: {
        fontSize: 20,
        fontWeight: '600' as const,
        lineHeight: 28,
        letterSpacing: 0,
      },
      h3: {
        fontSize: 18,
        fontWeight: '600' as const,
        lineHeight: 24,
        letterSpacing: 0,
      },
      h4: {
        fontSize: 16,
        fontWeight: '600' as const,
        lineHeight: 22,
        letterSpacing: 0,
      },
    },
    body: {
      large: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 22,
      },
      regular: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 20,
      },
      small: {
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 16,
      },
    },
    numbers: {
      fontVariant: 'tabular-nums' as const, // Monospace for alignment
      fontSize: 14,
      fontWeight: '500' as const,
    },
    weights: {
      normal: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },

  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },

  shadows: {
    // Minimal shadows
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 3,
    },
  },

  animations: {
    duration: {
      fast: 150,
      normal: 200,
      slow: 300,
    },
    easing: 'ease-out' as const,
    types: ['fade', 'slide'] as const,
  },

  components: {
    // Avatar
    avatar: {
      size: {
        small: 32,
        medium: 40,
        large: 100, // Compact for Pro mode
        xlarge: 120,
      },
    },

    // Buttons
    button: {
      height: {
        small: 32,
        medium: 40,
        large: 48,
      },
      paddingHorizontal: 16,
      borderRadius: 8,
    },

    // Cards
    card: {
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
    },

    // Icons
    icon: {
      size: {
        small: 16,
        medium: 20, // Smaller icons for Pro mode
        large: 24,
      },
    },

    // Input fields
    input: {
      height: 40,
      borderRadius: 8,
      paddingHorizontal: 12,
      fontSize: 14,
    },
  },

  layout: {
    compact: true,
    density: 'high' as const,
  },

  mode: 'pro' as const,
} as const;

export type ProTheme = typeof proTheme;
