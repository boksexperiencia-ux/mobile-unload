/**
 * BedroomScreen.tsx
 *
 * Migrated from: src/pages/Bedroom.tsx
 * Feature: home
 *
 * Interactive bedroom screen with clickable hotspots for navigation.
 */

import React from 'react';
import { ScrollView, ImageBackground, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Box, VStack, Heading, Text, Button, Icon, Pressable } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Feature {
  id: string;
  name: string;
  path: string;
}

export default function Bedroom() {
  const { t } = useI18n();

  const features: Feature[] = [
    {
      id: 'shopping-list',
      name: t('home:bedroom.shoppingList', 'Shopping List'),
      path: '/shopping-list',
    },
    {
      id: 'chores',
      name: t('home:bedroom.chores', 'Chores'),
      path: '/chores',
    },
    {
      id: 'profile',
      name: t('home:bedroom.profile', 'Profile'),
      path: '/profile',
    },
  ];

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Icon as={Ionicons} name="arrow-back" />}
          onPress={() => router.push('/home')}
          alignSelf="flex-start"
        >
          {t('common:buttons.backToHome', 'Back to Home')}
        </Button>

        <VStack space={2}>
          <Heading size="xl">{t('home:bedroom.title', 'Bedroom')}</Heading>
          <Text color="gray.600">{t('home:bedroom.subtitle', 'Select a feature to explore')}</Text>
        </VStack>

        <View style={styles.imageContainer}>
          <ImageBackground
            source={{
              uri: 'https://cdn.builder.io/api/v1/image/assets%2F455260b96b2b4f4dbc443637f3d8a588%2F56dc557a376f487784dfcdb79be1e4c8?format=webp&width=800',
            }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          >
            <Box flex={1} justifyContent="center" alignItems="center" bg="rgba(0,0,0,0.2)">
              <VStack space={3} alignItems="center">
                {features.map((feature) => (
                  <Pressable
                    key={feature.id}
                    onPress={() => router.push(feature.path)}
                    _pressed={{ opacity: 0.8 }}
                  >
                    <Box
                      bg="white"
                      px={6}
                      py={3}
                      borderRadius="full"
                      shadow={2}
                    >
                      <Text fontWeight="bold" color="gray.800">
                        {feature.name}
                      </Text>
                    </Box>
                  </Pressable>
                ))}
              </VStack>
            </Box>
          </ImageBackground>
        </View>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
