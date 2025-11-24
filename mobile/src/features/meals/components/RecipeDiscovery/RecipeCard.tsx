import React, { useState } from 'react';
import {
  Box,
  Image,
  VStack,
  HStack,
  Text,
  Badge,
  Icon,
  IconButton,
  Pressable,
} from 'native-base';
import { StyleSheet, Animated, Platform } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { Recipe } from '../../types/meals';
import { theme } from '@/config/theme';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onFavoritePress: () => void;
  onLongPress?: () => void;
}

const DIFFICULTY_COLORS = {
  easy: theme.colors.success,
  medium: theme.colors.warning,
  hard: theme.colors.error,
};

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  onPress,
  onFavoritePress,
  onLongPress,
}) => {
  const { t } = useTranslation();
  const [scaleAnim] = useState(new Animated.Value(1));
  const [favoriteScale] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handleFavoritePress = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Animate heart
    Animated.sequence([
      Animated.spring(favoriteScale, {
        toValue: 1.3,
        useNativeDriver: true,
      }),
      Animated.spring(favoriteScale, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    onFavoritePress();
  };

  const handleLongPress = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    onLongPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={handleLongPress}
        style={styles.container}
      >
        <Box style={styles.card}>
          {/* Recipe Image */}
          <Box style={styles.imageContainer}>
            <Image
              source={{ uri: recipe.imageUrl }}
              alt={recipe.title}
              style={styles.image}
              resizeMode="cover"
            />

            {/* Favorite Button */}
            <Animated.View
              style={[
                styles.favoriteButton,
                { transform: [{ scale: favoriteScale }] },
              ]}
            >
              <IconButton
                icon={
                  <Icon
                    as={Ionicons}
                    name={recipe.isFavorite ? 'heart' : 'heart-outline'}
                    size={6}
                    color={recipe.isFavorite ? theme.colors.error : theme.colors.text.inverse}
                  />
                }
                onPress={handleFavoritePress}
                bg={recipe.isFavorite ? 'rgba(255, 255, 255, 0.95)' : 'rgba(0, 0, 0, 0.3)'}
                borderRadius="full"
                _pressed={{
                  bg: recipe.isFavorite ? 'rgba(255, 255, 255, 1)' : 'rgba(0, 0, 0, 0.5)',
                }}
              />
            </Animated.View>

            {/* Difficulty Badge */}
            <Box style={styles.difficultyBadge}>
              <Badge
                colorScheme={
                  recipe.difficulty === 'easy'
                    ? 'success'
                    : recipe.difficulty === 'medium'
                    ? 'warning'
                    : 'error'
                }
                variant="solid"
                borderRadius={theme.borderRadius.md}
              >
                {recipe.difficulty}
              </Badge>
            </Box>

            {/* Rating Overlay */}
            {recipe.rating > 0 && (
              <Box style={styles.ratingOverlay}>
                <HStack space={1} alignItems="center">
                  <Icon
                    as={Ionicons}
                    name="star"
                    size={4}
                    color={theme.colors.warning}
                  />
                  <Text style={styles.ratingText}>
                    {recipe.rating.toFixed(1)}
                  </Text>
                </HStack>
              </Box>
            )}
          </Box>

          {/* Recipe Info */}
          <VStack space={2} style={styles.infoContainer}>
            <Text style={styles.title} numberOfLines={2}>
              {recipe.title}
            </Text>

            <Text style={styles.description} numberOfLines={2}>
              {recipe.description}
            </Text>

            {/* Meta Info */}
            <HStack space={3} alignItems="center" flexWrap="wrap">
              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="clock-outline"
                  size={4}
                  color={theme.colors.text.secondary}
                />
                <Text style={styles.metaText}>
                  {recipe.prepTime + recipe.cookTime} min
                </Text>
              </HStack>

              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="fire"
                  size={4}
                  color={theme.colors.text.secondary}
                />
                <Text style={styles.metaText}>
                  {recipe.nutrition.calories} cal
                </Text>
              </HStack>

              <HStack space={1} alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="account-group"
                  size={4}
                  color={theme.colors.text.secondary}
                />
                <Text style={styles.metaText}>
                  {recipe.servings} servings
                </Text>
              </HStack>
            </HStack>

            {/* Tags */}
            {recipe.tags.length > 0 && (
              <HStack space={1} flexWrap="wrap" mt={1}>
                {recipe.tags.slice(0, 3).map((tag) => (
                  <Badge
                    key={tag}
                    variant="subtle"
                    colorScheme="info"
                    borderRadius={theme.borderRadius.md}
                    mb={1}
                    _text={{ fontSize: 10 }}
                  >
                    #{tag}
                  </Badge>
                ))}
                {recipe.tags.length > 3 && (
                  <Badge
                    variant="subtle"
                    colorScheme="gray"
                    borderRadius={theme.borderRadius.md}
                    mb={1}
                    _text={{ fontSize: 10 }}
                  >
                    +{recipe.tags.length - 3}
                  </Badge>
                )}
              </HStack>
            )}

            {/* Cuisine */}
            <HStack justifyContent="space-between" alignItems="center">
              <Text style={styles.cuisineText}>{recipe.cuisine}</Text>
              {recipe.reviewCount > 0 && (
                <Text style={styles.reviewCountText}>
                  {recipe.reviewCount} reviews
                </Text>
              )}
            </HStack>
          </VStack>
        </Box>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
  },
  difficultyBadge: {
    position: 'absolute',
    top: theme.spacing.sm,
    left: theme.spacing.sm,
  },
  ratingOverlay: {
    position: 'absolute',
    bottom: theme.spacing.sm,
    left: theme.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  ratingText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
  },
  infoContainer: {
    padding: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  description: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  metaText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
  cuisineText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.primary,
    textTransform: 'uppercase',
  },
  reviewCountText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
  },
});
