import React, { useMemo } from 'react';
import {
  Box,
  HStack,
  VStack,
  Text,
  Icon,
  IconButton,
  Badge,
  Pressable,
  Progress,
} from 'native-base';
import { StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PantryItem } from '../../types/meals';
import { theme } from '@/config/theme';

interface PantryItemCardProps {
  item: PantryItem;
  onPress: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

const LOCATION_ICONS = {
  pantry: 'cupboard',
  fridge: 'fridge',
  freezer: 'snowflake',
};

const LOCATION_COLORS = {
  pantry: '#6b7280',
  fridge: '#3b82f6',
  freezer: '#60a5fa',
};

export const PantryItemCard: React.FC<PantryItemCardProps> = ({
  item,
  onPress,
  onDelete,
  onEdit,
}) => {
  const { t } = useTranslation();

  // Calculate expiration status
  const expirationStatus = useMemo(() => {
    if (!item.expirationDate) {
      return { status: 'none', daysLeft: null, color: theme.colors.text.secondary };
    }

    const now = new Date();
    const expDate = new Date(item.expirationDate);
    const daysLeft = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { status: 'expired', daysLeft, color: theme.colors.error };
    } else if (daysLeft <= 3) {
      return { status: 'urgent', daysLeft, color: theme.colors.error };
    } else if (daysLeft <= 7) {
      return { status: 'soon', daysLeft, color: theme.colors.warning };
    } else {
      return { status: 'good', daysLeft, color: theme.colors.success };
    }
  }, [item.expirationDate]);

  // Calculate stock level percentage
  const stockPercentage = useMemo(() => {
    return Math.min((item.amount / (item.minimumAmount * 2)) * 100, 100);
  }, [item.amount, item.minimumAmount]);

  return (
    <Pressable onPress={onPress} style={styles.container}>
      <Box style={styles.card}>
        <HStack space={3} alignItems="flex-start">
          {/* Location Icon */}
          <Box
            style={[
              styles.locationIcon,
              {
                backgroundColor: `${LOCATION_COLORS[item.location as keyof typeof LOCATION_COLORS]}20`,
              },
            ]}
          >
            <Icon
              as={MaterialCommunityIcons}
              name={LOCATION_ICONS[item.location as keyof typeof LOCATION_ICONS] as any}
              size={6}
              color={LOCATION_COLORS[item.location as keyof typeof LOCATION_COLORS]}
            />
          </Box>

          {/* Item Info */}
          <VStack flex={1} space={2}>
            <HStack justifyContent="space-between" alignItems="flex-start">
              <VStack flex={1}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.category}>{item.category}</Text>
              </VStack>

              {/* Actions Menu */}
              <HStack space={1}>
                <IconButton
                  icon={
                    <Icon
                      as={Ionicons}
                      name="pencil"
                      size={5}
                      color={theme.colors.primary}
                    />
                  }
                  onPress={onEdit}
                  size="sm"
                />
                <IconButton
                  icon={
                    <Icon
                      as={Ionicons}
                      name="trash-outline"
                      size={5}
                      color={theme.colors.error}
                    />
                  }
                  onPress={onDelete}
                  size="sm"
                />
              </HStack>
            </HStack>

            {/* Quantity Info */}
            <HStack justifyContent="space-between" alignItems="center">
              <VStack>
                <Text style={styles.amountLabel}>{t('meals.quantity')}</Text>
                <HStack space={1} alignItems="baseline">
                  <Text style={styles.amount}>
                    {item.amount}
                  </Text>
                  <Text style={styles.unit}>{item.unit}</Text>
                </HStack>
              </VStack>

              {/* Stock Level Indicator */}
              <VStack alignItems="flex-end">
                <Text style={styles.stockLabel}>{t('meals.stock')}</Text>
                <Badge
                  colorScheme={
                    item.isLowStock
                      ? 'error'
                      : stockPercentage > 50
                      ? 'success'
                      : 'warning'
                  }
                  variant="subtle"
                >
                  {item.isLowStock ? t('meals.low') : t('meals.good')}
                </Badge>
              </VStack>
            </HStack>

            {/* Stock Progress Bar */}
            <Progress
              value={stockPercentage}
              colorScheme={
                item.isLowStock
                  ? 'error'
                  : stockPercentage > 50
                  ? 'success'
                  : 'warning'
              }
              size="sm"
              borderRadius={theme.borderRadius.md}
            />

            {/* Expiration Info */}
            {expirationStatus.status !== 'none' && (
              <HStack
                space={2}
                alignItems="center"
                style={[
                  styles.expirationBadge,
                  { backgroundColor: `${expirationStatus.color}15` },
                ]}
              >
                <Icon
                  as={Ionicons}
                  name={
                    expirationStatus.status === 'expired'
                      ? 'alert-circle'
                      : 'time-outline'
                  }
                  size={4}
                  color={expirationStatus.color}
                />
                <Text style={[styles.expirationText, { color: expirationStatus.color }]}>
                  {expirationStatus.status === 'expired'
                    ? t('meals.expired')
                    : expirationStatus.daysLeft === 1
                    ? t('meals.expiresIn1Day')
                    : t('meals.expiresInDays', { days: expirationStatus.daysLeft })}
                </Text>
              </HStack>
            )}

            {/* Purchase Info */}
            {item.price && item.store && (
              <HStack justifyContent="space-between" mt={1}>
                <Text style={styles.store}>{item.store}</Text>
                <Text style={styles.price}>${item.price.toFixed(2)}</Text>
              </HStack>
            )}

            {/* Notes */}
            {item.notes && (
              <Text style={styles.notes} numberOfLines={2}>
                {item.notes}
              </Text>
            )}
          </VStack>
        </HStack>
      </Box>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.sm,
  },
  locationIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  category: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
  },
  amountLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  amount: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  unit: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  stockLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  expirationBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.md,
  },
  expirationText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  store: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
  },
  price: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.success,
  },
  notes: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontStyle: 'italic',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
});
