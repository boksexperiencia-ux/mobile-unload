import React from 'react';
import { View, ViewStyle } from 'react-native';

// Spacing scale based on 4px grid system
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

type SpacingSize = keyof typeof SPACING | number;

interface SpacerProps {
  size?: SpacingSize;
  horizontal?: boolean;
  vertical?: boolean;
  style?: ViewStyle;
}

export const Spacer: React.FC<SpacerProps> = ({
  size = 'md',
  horizontal = false,
  vertical = false,
  style,
}) => {
  const getSpacingValue = (spacingSize: SpacingSize): number => {
    return typeof spacingSize === 'number' ? spacingSize : SPACING[spacingSize];
  };

  const spacingValue = getSpacingValue(size);

  const spacerStyle: ViewStyle = {
    width: horizontal ? spacingValue : undefined,
    height: vertical ? spacingValue : spacingValue,
  };

  return <View style={[spacerStyle, style]} />;
};

// Specific spacer components
export const VerticalSpacer: React.FC<{ size?: SpacingSize; style?: ViewStyle }> = ({
  size = 'md',
  style,
}) => <Spacer size={size} vertical style={style} />;

export const HorizontalSpacer: React.FC<{ size?: SpacingSize; style?: ViewStyle }> = ({
  size = 'md',
  style,
}) => <Spacer size={size} horizontal style={style} />;

// Container components with consistent spacing
interface ContainerProps {
  children: React.ReactNode;
  padding?: SpacingSize;
  paddingHorizontal?: SpacingSize;
  paddingVertical?: SpacingSize;
  paddingTop?: SpacingSize;
  paddingBottom?: SpacingSize;
  paddingLeft?: SpacingSize;
  paddingRight?: SpacingSize;
  margin?: SpacingSize;
  marginHorizontal?: SpacingSize;
  marginVertical?: SpacingSize;
  marginTop?: SpacingSize;
  marginBottom?: SpacingSize;
  marginLeft?: SpacingSize;
  marginRight?: SpacingSize;
  style?: ViewStyle;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  padding,
  paddingHorizontal,
  paddingVertical,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  margin,
  marginHorizontal,
  marginVertical,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  style,
}) => {
  const getSpacingValue = (spacingSize?: SpacingSize): number | undefined => {
    if (spacingSize === undefined) return undefined;
    return typeof spacingSize === 'number' ? spacingSize : SPACING[spacingSize];
  };

  const containerStyle: ViewStyle = {
    padding: getSpacingValue(padding),
    paddingHorizontal: getSpacingValue(paddingHorizontal),
    paddingVertical: getSpacingValue(paddingVertical),
    paddingTop: getSpacingValue(paddingTop),
    paddingBottom: getSpacingValue(paddingBottom),
    paddingLeft: getSpacingValue(paddingLeft),
    paddingRight: getSpacingValue(paddingRight),
    margin: getSpacingValue(margin),
    marginHorizontal: getSpacingValue(marginHorizontal),
    marginVertical: getSpacingValue(marginVertical),
    marginTop: getSpacingValue(marginTop),
    marginBottom: getSpacingValue(marginBottom),
    marginLeft: getSpacingValue(marginLeft),
    marginRight: getSpacingValue(marginRight),
  };

  return <View style={[containerStyle, style]}>{children}</View>;
};

// Stack component for consistent vertical spacing
interface StackProps {
  children: React.ReactNode;
  spacing?: SpacingSize;
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  style?: ViewStyle;
}

export const Stack: React.FC<StackProps> = ({
  children,
  spacing = 'md',
  align = 'stretch',
  style,
}) => {
  const spacingValue = typeof spacing === 'number' ? spacing : SPACING[spacing];
  const childrenArray = React.Children.toArray(children);

  return (
    <View style={[{ alignItems: align }, style]}>
      {childrenArray.map((child, index) => (
        <React.Fragment key={index}>
          {child}
          {index < childrenArray.length - 1 && <VerticalSpacer size={spacingValue} />}
        </React.Fragment>
      ))}
    </View>
  );
};

// Inline component for consistent horizontal spacing
interface InlineProps {
  children: React.ReactNode;
  spacing?: SpacingSize;
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  wrap?: boolean;
  style?: ViewStyle;
}

export const Inline: React.FC<InlineProps> = ({
  children,
  spacing = 'md',
  align = 'center',
  justify = 'flex-start',
  wrap = false,
  style,
}) => {
  const spacingValue = typeof spacing === 'number' ? spacing : SPACING[spacing];
  const childrenArray = React.Children.toArray(children);

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? 'wrap' : 'nowrap',
        },
        style,
      ]}
    >
      {childrenArray.map((child, index) => (
        <React.Fragment key={index}>
          {child}
          {index < childrenArray.length - 1 && <HorizontalSpacer size={spacingValue} />}
        </React.Fragment>
      ))}
    </View>
  );
};

// Grid component for consistent grid layouts
interface GridProps {
  children: React.ReactNode;
  columns?: number;
  spacing?: SpacingSize;
  style?: ViewStyle;
}

export const Grid: React.FC<GridProps> = ({
  children,
  columns = 2,
  spacing = 'md',
  style,
}) => {
  const spacingValue = typeof spacing === 'number' ? spacing : SPACING[spacing];
  const childrenArray = React.Children.toArray(children);
  
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < childrenArray.length; i += columns) {
    rows.push(childrenArray.slice(i, i + columns));
  }

  return (
    <View style={style}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', marginBottom: rowIndex < rows.length - 1 ? spacingValue : 0 }}>
          {row.map((child, colIndex) => (
            <View
              key={colIndex}
              style={{
                flex: 1,
                marginRight: colIndex < row.length - 1 ? spacingValue : 0,
              }}
            >
              {child}
            </View>
          ))}
          {/* Fill empty columns */}
          {row.length < columns &&
            Array.from({ length: columns - row.length }).map((_, emptyIndex) => (
              <View
                key={`empty-${emptyIndex}`}
                style={{
                  flex: 1,
                  marginRight: row.length + emptyIndex < columns - 1 ? spacingValue : 0,
                }}
              />
            ))}
        </View>
      ))}
    </View>
  );
};

// Divider component
interface DividerProps {
  spacing?: SpacingSize;
  color?: string;
  thickness?: number;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  spacing = 'md',
  color = '#E5E7EB',
  thickness = 1,
  style,
}) => {
  const spacingValue = typeof spacing === 'number' ? spacing : SPACING[spacing];

  return (
    <View style={[{ marginVertical: spacingValue }, style]}>
      <View
        style={{
          height: thickness,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

// Safe area components
interface SafeAreaProps {
  children: React.ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  style?: ViewStyle;
}

export const SafeAreaContainer: React.FC<SafeAreaProps> = ({
  children,
  edges = ['top', 'bottom'],
  style,
}) => {
  // This would typically use react-native-safe-area-context
  // For now, we'll use basic padding
  const paddingTop = edges.includes('top') ? 44 : 0; // Status bar height approximation
  const paddingBottom = edges.includes('bottom') ? 34 : 0; // Home indicator height approximation
  const paddingLeft = edges.includes('left') ? 16 : 0;
  const paddingRight = edges.includes('right') ? 16 : 0;

  return (
    <View
      style={[
        {
          paddingTop,
          paddingBottom,
          paddingLeft,
          paddingRight,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

// Utility functions for getting spacing values
export const getSpacing = (size: SpacingSize): number => {
  return typeof size === 'number' ? size : SPACING[size];
};

export const createSpacingStyle = (
  property: 'margin' | 'padding',
  size: SpacingSize
): ViewStyle => {
  const value = getSpacing(size);
  return { [property]: value };
};

export const createSpacingStyles = (styles: {
  [key in 'margin' | 'padding' | 'marginTop' | 'marginBottom' | 'marginLeft' | 'marginRight' | 'marginHorizontal' | 'marginVertical' | 'paddingTop' | 'paddingBottom' | 'paddingLeft' | 'paddingRight' | 'paddingHorizontal' | 'paddingVertical']?: SpacingSize;
}): ViewStyle => {
  const result: ViewStyle = {};
  
  Object.entries(styles).forEach(([key, value]) => {
    if (value !== undefined) {
      result[key as keyof ViewStyle] = getSpacing(value) as any;
    }
  });
  
  return result;
};