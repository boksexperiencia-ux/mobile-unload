import React from 'react';
import { Text, TextStyle, StyleSheet, StyleProp } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

interface TypographyProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2' | 'caption' | 'overline';
  color?: 'primary' | 'secondary' | 'text' | 'textSecondary' | 'error' | 'warning' | 'success';
  align?: 'left' | 'center' | 'right' | 'justify';
  weight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  onPress?: () => void;
}

export const Typography: React.FC<TypographyProps> = ({
  children,
  variant = 'body1',
  color = 'text',
  align = 'left',
  weight,
  style,
  numberOfLines,
  onPress,
}) => {
  const { colors } = useTheme();

  const getVariantStyle = (): TextStyle => {
    switch (variant) {
      case 'h1':
        return styles.h1;
      case 'h2':
        return styles.h2;
      case 'h3':
        return styles.h3;
      case 'h4':
        return styles.h4;
      case 'h5':
        return styles.h5;
      case 'h6':
        return styles.h6;
      case 'body1':
        return styles.body1;
      case 'body2':
        return styles.body2;
      case 'caption':
        return styles.caption;
      case 'overline':
        return styles.overline;
      default:
        return styles.body1;
    }
  };

  const getColorValue = (): string => {
    switch (color) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary || colors.textSecondary;
      case 'text':
        return colors.text;
      case 'textSecondary':
        return colors.textSecondary;
      case 'error':
        return colors.error;
      case 'warning':
        return colors.warning || '#F59E0B';
      case 'success':
        return colors.success || '#10B981';
      default:
        return colors.text;
    }
  };

  return (
    <Text
      style={[
        getVariantStyle(),
        {
          color: getColorValue(),
          textAlign: align,
          fontWeight: weight,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};

// Specific typography components
export const Heading1: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h1" />
);

export const Heading2: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h2" />
);

export const Heading3: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h3" />
);

export const Heading4: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h4" />
);

export const Heading5: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h5" />
);

export const Heading6: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="h6" />
);

export const BodyText: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="body1" />
);

export const SmallText: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="body2" />
);

export const Caption: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="caption" />
);

export const Overline: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography {...props} variant="overline" />
);

// Specialized text components
interface LinkTextProps extends Omit<TypographyProps, 'color' | 'onPress'> {
  onPress: () => void;
  underline?: boolean;
}

export const LinkText: React.FC<LinkTextProps> = ({
  children,
  onPress,
  underline = false,
  style,
  ...props
}) => {
  const { colors } = useTheme();
  
  return (
    <Typography
      {...props}
      color="primary"
      onPress={onPress}
      style={[
        underline && { textDecorationLine: 'underline' },
        style,
      ]}
    >
      {children}
    </Typography>
  );
};

interface HighlightTextProps extends TypographyProps {
  highlightColor?: string;
  highlightStyle?: TextStyle;
}

export const HighlightText: React.FC<HighlightTextProps> = ({
  children,
  highlightColor,
  highlightStyle,
  style,
  ...props
}) => {
  const { colors } = useTheme();
  
  return (
    <Typography
      {...props}
      style={[
        {
          backgroundColor: highlightColor || colors.primary + '20',
          paddingHorizontal: 4,
          paddingVertical: 2,
          borderRadius: 4,
        },
        highlightStyle,
        style,
      ]}
    >
      {children}
    </Typography>
  );
};

interface BadgeTextProps extends TypographyProps {
  backgroundColor?: string;
  textColor?: string;
}

export const BadgeText: React.FC<BadgeTextProps> = ({
  children,
  backgroundColor,
  textColor,
  style,
  ...props
}) => {
  const { colors } = useTheme();
  
  return (
    <Typography
      {...props}
      variant="caption"
      weight="600"
      style={[
        {
          backgroundColor: backgroundColor || colors.primary,
          color: textColor || 'white',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 12,
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </Typography>
  );
};

interface MonospaceTextProps extends TypographyProps {
  backgroundColor?: string;
}

export const MonospaceText: React.FC<MonospaceTextProps> = ({
  children,
  backgroundColor,
  style,
  ...props
}) => {
  const { colors } = useTheme();
  
  return (
    <Typography
      {...props}
      variant="body2"
      style={[
        {
          fontFamily: 'monospace',
          backgroundColor: backgroundColor || colors.surface,
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </Typography>
  );
};

// Text with gradient (using multiple Text components for effect)
interface GradientTextProps extends Omit<TypographyProps, 'color'> {
  colors: string[];
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  colors: gradientColors,
  style,
  ...props
}) => {
  // Note: React Native doesn't support text gradients natively
  // This is a simplified version that uses the first color
  return (
    <Typography
      {...props}
      style={[
        {
          color: gradientColors[0],
        },
        style,
      ]}
    >
      {children}
    </Typography>
  );
};

const styles = StyleSheet.create({
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
    letterSpacing: 0,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    letterSpacing: 0.25,
  },
  h5: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
    letterSpacing: 0,
  },
  h6: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    letterSpacing: 0.15,
  },
  body1: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  body2: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  overline: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});