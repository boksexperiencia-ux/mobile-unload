/**
 * Play Mode Theme - Joyful & Energetic
 *
 * Designed for children and families who prioritize:
 * - Colorful, vibrant design
 * - Playful animations
 * - Large touch targets
 * - Engaging visuals
 * - Fun, motivating experience
 */

export const playTheme = {
  colors: {
    // Primary colors - Vibrant Purple
    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#7C3AED',

    // Secondary colors - Hot Pink
    secondary: '#EC4899',
    secondaryLight: '#F472B6',
    secondaryDark: '#DB2777',

    // Status colors - Bright & cheerful
    success: '#10B981',
    successLight: '#34D399',
    warning: '#FBBF24',
    warningLight: '#FCD34D',
    error: '#F87171',
    errorLight: '#FCA5A5',
    info: '#3B82F6',

    // Background colors with gradients
    background: '#F3F4F6',
    backgroundGradient: 'linear-gradient(180deg, #F3F4F6 0%, #E0E7FF 100%)',
    backgroundSecondary: '#E0E7FF',
    surface: '#FFFFFF',
    surfaceHover: '#F9FAFB',

    // Text colors
    textPrimary: '#1F2937',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textInverse: '#FFFFFF',
    textMuted: '#D1D5DB',

    // Border colors with purple tint
    border: '#C7D2FE',
    borderLight: '#E0E7FF',
    borderDark: '#A5B4FC',

    // Accent colors (generous use)
    xp: '#3B82F6', // Blue
    tickets: '#FBBF24', // Gold
    streak: '#EF4444', // Fire Red
    achievements: '#8B5CF6', // Purple
    level: '#10B981', // Green

    // Gradients
    cardGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    buttonGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    levelGradient: 'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)',
    achievementGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',

    // Chart colors (vibrant, fun)
    chart1: '#8B5CF6', // Purple
    chart2: '#EC4899', // Pink
    chart3: '#F59E0B', // Orange
    chart4: '#10B981', // Green
    chart5: '#3B82F6', // Blue

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
  },

  spacing: {
    // Spacious layout for Play mode
    xs: 6,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 36,

    // Layout spacing
    cardPadding: 20,
    sectionSpacing: 20,
    elementSpacing: 16,
    screenPadding: 20,
  },

  typography: {
    headings: {
      h1: {
        fontSize: 28,
        fontWeight: '700' as const,
        lineHeight: 36,
        letterSpacing: 0.5,
      },
      h2: {
        fontSize: 24,
        fontWeight: '700' as const,
        lineHeight: 32,
        letterSpacing: 0.5,
      },
      h3: {
        fontSize: 20,
        fontWeight: '700' as const,
        lineHeight: 28,
        letterSpacing: 0.5,
      },
      h4: {
        fontSize: 18,
        fontWeight: '700' as const,
        lineHeight: 24,
        letterSpacing: 0.5,
      },
    },
    body: {
      large: {
        fontSize: 18,
        fontWeight: '400' as const,
        lineHeight: 28,
      },
      regular: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 24,
      },
      small: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 20,
      },
    },
    numbers: {
      fontSize: 18, // Larger for emphasis
      fontWeight: '600' as const,
    },
    weights: {
      normal: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },

  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
  },

  shadows: {
    // More pronounced shadows for depth
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.18,
      shadowRadius: 16,
      elevation: 12,
    },
  },

  animations: {
    duration: {
      fast: 200,
      normal: 300,
      slow: 500,
    },
    easing: 'spring' as const,
    types: ['confetti', 'scale', 'bounce', 'rotate', 'shimmer', 'slide', 'fade'] as const,
  },

  components: {
    // Avatar
    avatar: {
      size: {
        small: 40,
        medium: 48,
        large: 140, // Larger for Play mode
        xlarge: 160,
      },
    },

    // Buttons
    button: {
      height: {
        small: 40,
        medium: 48,
        large: 56,
      },
      paddingHorizontal: 24,
      borderRadius: 12,
    },

    // Cards
    card: {
      padding: 20,
      borderRadius: 16,
      borderWidth: 0, // No borders, use shadows instead
    },

    // Icons
    icon: {
      size: {
        small: 20,
        medium: 28, // Larger icons for Play mode
        large: 32,
        xlarge: 40,
      },
    },

    // Input fields
    input: {
      height: 48,
      borderRadius: 12,
      paddingHorizontal: 16,
      fontSize: 16,
    },

    // Progress bars
    progressBar: {
      height: 12,
      borderRadius: 6,
    },

    // Badges
    badge: {
      size: {
        small: 16,
        medium: 20,
        large: 24,
      },
    },
  },

  effects: {
    // Special effects for Play mode
    confetti: true,
    sparkles: true,
    particles: true,
    haptics: 'medium' as const,
    sounds: true,
  },

  layout: {
    compact: false,
    density: 'comfortable' as const,
  },

  mode: 'play' as const,
} as const;

export type PlayTheme = typeof playTheme;
