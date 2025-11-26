/**
 * StarRating Component
 *
 * A reusable star rating component for collecting user ratings.
 */

import React, { memo, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '@/config/theme';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  onRatingChange?: (rating: number) => void;
  size?: number;
  color?: string;
  emptyColor?: string;
  disabled?: boolean;
  showHalfStars?: boolean;
}

export const StarRating = memo(function StarRating({
  rating,
  maxRating = 5,
  onRatingChange,
  size = 32,
  color = theme.colors.warning,
  emptyColor = theme.colors.text.secondary,
  disabled = false,
  showHalfStars = false,
}: StarRatingProps) {
  const handleStarPress = useCallback(
    (index: number) => {
      if (disabled || !onRatingChange) return;

      // Trigger haptic feedback
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const newRating = index + 1;
      onRatingChange(newRating);
    },
    [disabled, onRatingChange]
  );

  const renderStar = useCallback(
    (index: number) => {
      const starNumber = index + 1;
      let iconName: 'star' | 'star-half' | 'star-outline' = 'star-outline';
      let iconColor = emptyColor;

      if (rating >= starNumber) {
        iconName = 'star';
        iconColor = color;
      } else if (showHalfStars && rating >= starNumber - 0.5) {
        iconName = 'star-half';
        iconColor = color;
      }

      return (
        <TouchableOpacity
          key={index}
          onPress={() => handleStarPress(index)}
          disabled={disabled}
          style={styles.starButton}
          activeOpacity={disabled ? 1 : 0.7}
          accessibilityLabel={`Rate ${starNumber} star${starNumber > 1 ? 's' : ''}`}
          accessibilityRole="button"
          accessibilityState={{ selected: rating >= starNumber }}
        >
          <Ionicons name={iconName} size={size} color={iconColor} />
        </TouchableOpacity>
      );
    },
    [rating, color, emptyColor, size, disabled, showHalfStars, handleStarPress]
  );

  return (
    <View style={styles.container} accessibilityRole="radiogroup">
      {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starButton: {
    padding: 4,
  },
});

export default StarRating;
