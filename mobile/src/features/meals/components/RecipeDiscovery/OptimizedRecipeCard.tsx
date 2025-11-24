/**
 * Optimized Recipe Card Component
 * Performance improvements:
 * - React.memo for preventing unnecessary re-renders
 * - Expo Image for optimized lazy loading
 * - Reduced animation complexity
 * - Virtualization-friendly design
 */

import React, { useState, useCallback, memo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  Icon,
  IconButton,
  Pressable,
} from 'native-base';
import { StyleSheet, Animated, Platform } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Recipe } from '../../types/meals';
import { theme } from '@/config/theme';

interface OptimizedRecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onFavoritePress: () => void;
  onLongPress?: () => void;
  testID?: string;
}

const DIFFICULTY_COLORS = {
  easy: theme.colors.success,
  medium: theme.colors.warning,
  hard: theme.colors.error,
};

const blurhash =
  '|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[';

const OptimizedRecipeCardComponent: React.FC<OptimizedRecipeCardProps> = ({
  recipe,
  onPress,
  onFavoritePress,
  onLongPress,
  testID,
}) => {
  const { t } = useTranslation();
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handleFavoritePress = useCallback(() => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onFavoritePress();
  }, [onFavoritePress]);

  const handleLongPress = useCallback(() => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    onLongPress?.();
  }, [onLongPress]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={handleLongPress}
        style={styles.container}
        testID={testID || `recipe-card-${recipe.id}`}
      >
        <Box style={styles.card}>
          {/* Optimized Image with Expo Image */}
          <Box style={styles.imageContainer}>
            <Image
              source={{ uri: recipe.imageUrl }}
              placeholder={blurhash}
              contentFit="cover"
              transition={200}
              style={styles.image}
              cachePolicy="memory-disk"
              priority="normal"
            />

            {/* Favorite Button */}
            <Box style={styles.favoriteButton}>
              <IconButton
                icon={
                  <Icon
                    as={Ionicons}
                    name={recipe.isFavorite ? 'heart' : 'heart-outline'}
                    size="md"
                    color={recipe.isFavorite ? 'red.500' : 'white'}
                  />
                }
                onPress={handleFavoritePress}
                variant="unstyled"
                _pressed={{ opacity: 0.7 }}
                testID={`favorite-button-${recipe.id}`}
                accessibilityLabel={
                  recipe.isFavorite
                    ? t('meals.removeFavorite')
                    : t('meals.addFavorite')
                }
                accessibilityRole="button"
                accessibilityState={{ selected: recipe.isFavorite }}
              />
            </Box>

            {/* Difficulty Badge */}
            <Badge
              style={styles.difficultyBadge}
              bg={DIFFICULTY_COLORS[recipe.difficulty]}
              _text={{ color: 'white', fontSize: 'xs', fontWeight: 'bold' }}
            >
              {recipe.difficulty.toUpperCase()}
            </Badge>
          </Box>

          {/* Recipe Info */}
          <VStack space={2} p={3}>
            <Text fontSize="md" fontWeight="bold" numberOfLines={2}>
              {recipe.name}
            </Text>

            {recipe.description && (
              <Text fontSize="sm" color="gray.600" numberOfLines={2}>
                {recipe.description}
              </Text>
            )}

            {/* Metadata Row */}
            <HStack space={3} alignItems="center">
              {/* Cooking Time */}
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="clock-outline"
                  size="xs"
                  color="gray.500"
                />
                <Text fontSize="xs" color="gray.600">
                  {recipe.totalTime} min
                </Text>
              </HStack>

              {/* Rating */}
              {recipe.rating && (
                <HStack space={1} alignItems="center">
                  <Icon
                    as={MaterialCommunityIcons}
                    name="star"
                    size="xs"
                    color="yellow.500"
                  />
                  <Text fontSize="xs" color="gray.600">
                    {recipe.rating.toFixed(1)}
                  </Text>
                  {recipe.reviewCount && (
                    <Text fontSize="xs" color="gray.500">
                      ({recipe.reviewCount})
                    </Text>
                  )}
                </HStack>
              )}

              {/* Servings */}
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="account-group"
                  size="xs"
                  color="gray.500"
                />
                <Text fontSize="xs" color="gray.600">
                  {recipe.servings}
                </Text>
              </HStack>
            </HStack>

            {/* Tags */}
            {recipe.tags && recipe.tags.length > 0 && (
              <HStack space={1} flexWrap="wrap">
                {recipe.tags.slice(0, 3).map((tag) => (
                  <Badge
                    key={tag}
                    variant="subtle"
                    colorScheme="primary"
                    _text={{ fontSize: '2xs' }}
                  >
                    {tag}
                  </Badge>
                ))}
              </HStack>
            )}
          </VStack>
        </Box>
      </Pressable>
    </Animated.View>
  );
};

// Memoize component to prevent unnecessary re-renders
export const OptimizedRecipeCard = memo(
  OptimizedRecipeCardComponent,
  (prevProps, nextProps) => {
    // Custom comparison function
    return (
      prevProps.recipe.id === nextProps.recipe.id &&
      prevProps.recipe.isFavorite === nextProps.recipe.isFavorite &&
      prevProps.recipe.rating === nextProps.recipe.rating
    );
  }
);

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 200,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
  },
  difficultyBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
});
