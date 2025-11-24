import React from 'react';
import { HStack, Button, Icon, Badge } from 'native-base';
import { StyleSheet } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { theme } from '@/config/theme';

interface PantryFilterTabsProps {
  activeFilter: 'all' | 'low-stock' | 'expiring';
  onFilterChange: (filter: 'all' | 'low-stock' | 'expiring') => void;
  counts: {
    all: number;
    lowStock: number;
    expiring: number;
  };
}

export const PantryFilterTabs: React.FC<PantryFilterTabsProps> = ({
  activeFilter,
  onFilterChange,
  counts,
}) => {
  const { t } = useTranslation();

  return (
    <HStack style={styles.container} space={2}>
      <Button
        flex={1}
        variant={activeFilter === 'all' ? 'solid' : 'outline'}
        colorScheme="primary"
        size="md"
        onPress={() => onFilterChange('all')}
        borderRadius={theme.borderRadius.lg}
        leftIcon={
          <Icon
            as={MaterialCommunityIcons}
            name="format-list-bulleted"
            size={5}
          />
        }
        _text={{
          fontSize: theme.typography.sizes.sm,
        }}
      >
        {t('meals.all')} ({counts.all})
      </Button>

      <Button
        flex={1}
        variant={activeFilter === 'low-stock' ? 'solid' : 'outline'}
        colorScheme={activeFilter === 'low-stock' ? 'warning' : 'primary'}
        size="md"
        onPress={() => onFilterChange('low-stock')}
        borderRadius={theme.borderRadius.lg}
        leftIcon={
          <Icon
            as={MaterialCommunityIcons}
            name="alert-circle-outline"
            size={5}
          />
        }
        _text={{
          fontSize: theme.typography.sizes.sm,
        }}
      >
        {t('meals.lowStock')}
        {counts.lowStock > 0 && (
          <Badge
            ml={1}
            colorScheme="warning"
            variant="solid"
            borderRadius="full"
            _text={{ fontSize: 10 }}
          >
            {counts.lowStock}
          </Badge>
        )}
      </Button>

      <Button
        flex={1}
        variant={activeFilter === 'expiring' ? 'solid' : 'outline'}
        colorScheme={activeFilter === 'expiring' ? 'error' : 'primary'}
        size="md"
        onPress={() => onFilterChange('expiring')}
        borderRadius={theme.borderRadius.lg}
        leftIcon={
          <Icon
            as={Ionicons}
            name="time-outline"
            size={5}
          />
        }
        _text={{
          fontSize: theme.typography.sizes.sm,
        }}
      >
        {t('meals.expiring')}
        {counts.expiring > 0 && (
          <Badge
            ml={1}
            colorScheme="error"
            variant="solid"
            borderRadius="full"
            _text={{ fontSize: 10 }}
          >
            {counts.expiring}
          </Badge>
        )}
      </Button>
    </HStack>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
});
