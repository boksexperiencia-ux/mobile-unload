import React, { useState, useCallback, useEffect } from 'react';
import {
  Input,
  Icon,
  IconButton,
  HStack,
  Box,
  Spinner,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { theme } from '@/config/theme';

interface RecipeSearchBarProps {
  onSearch: (query: string) => void;
  onFilterPress: () => void;
  isLoading?: boolean;
  placeholder?: string;
}

export const RecipeSearchBar: React.FC<RecipeSearchBarProps> = ({
  onSearch,
  onFilterPress,
  isLoading = false,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Trigger search when debounced query changes
  useEffect(() => {
    onSearch(debouncedQuery);
  }, [debouncedQuery, onSearch]);

  const handleClear = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
  }, []);

  return (
    <Box style={styles.container}>
      <HStack space={2} alignItems="center">
        <Input
          flex={1}
          placeholder={placeholder || t('meals.searchRecipes')}
          value={query}
          onChangeText={setQuery}
          size="lg"
          variant="filled"
          bg={theme.colors.surface}
          borderRadius={theme.borderRadius.lg}
          borderWidth={1}
          borderColor={theme.colors.border}
          InputLeftElement={
            <Icon
              as={Ionicons}
              name="search"
              size={5}
              ml={3}
              color={theme.colors.text.secondary}
            />
          }
          InputRightElement={
            query.length > 0 ? (
              <IconButton
                icon={
                  isLoading ? (
                    <Spinner size="sm" />
                  ) : (
                    <Icon
                      as={Ionicons}
                      name="close-circle"
                      size={5}
                      color={theme.colors.text.secondary}
                    />
                  )
                }
                onPress={handleClear}
                mr={1}
              />
            ) : undefined
          }
          _focus={{
            borderColor: theme.colors.primary,
            bg: theme.colors.surface,
          }}
        />
        <IconButton
          icon={
            <Icon
              as={Ionicons}
              name="options-outline"
              size={6}
              color={theme.colors.primary}
            />
          }
          onPress={onFilterPress}
          bg={theme.colors.surface}
          borderRadius={theme.borderRadius.lg}
          borderWidth={1}
          borderColor={theme.colors.border}
          _pressed={{
            bg: theme.colors.primary,
            borderColor: theme.colors.primary,
            _icon: {
              color: theme.colors.text.inverse,
            },
          }}
        />
      </HStack>
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
});
