/**
 * NotFoundScreen.tsx
 *
 * Migrated from: src/pages/NotFound.tsx
 * Feature: debug
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import React, { useState, useEffect } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div>
      <div>
        <h1>404</Heading>
        <Text>Oops! Page not found</Text>
        <a href="/">
          Return to Home
        </a>
      </Box>
    </Box>
  );
};

export default NotFound;
