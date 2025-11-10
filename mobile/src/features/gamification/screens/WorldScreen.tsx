/**
 * WorldScreen.tsx
 *
 * Migrated from: src/pages/World.tsx
 * Feature: gamification
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import React, { useState } from 'react';
import { ScrollView, ImageBackground, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Building {
  id: string;
  name: string;
  description: string;
  path: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function World() {
  const { t } = useI18n();
  const [showLabels, setShowLabels] = useState(false);

  const buildings: Building[] = [
    {
      id: 'home',
      name: t('gamification:world.home', 'My Home'),
      description: t('gamification:world.homeDescription', 'Enter your home'),
      path: '/home',
      x: 350,
      y: 220,
      width: 280,
      height: 280
    }
  ];

  const handleBuildingClick = (building: Building) => {
    router.push(building.path);
  };

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        <VStack space={2}>
          <Heading size="xl">{t('gamification:world.title', 'Welcome to Your World')}</Heading>
          <Text>{t('gamification:world.subtitle', 'Click on any building to explore')}</Text>
          <Button
            variant={showLabels ? 'solid' : 'outline'}
            onPress={() => setShowLabels(!showLabels)}
            leftIcon={<Icon as={Ionicons} name={showLabels ? 'location' : 'location-outline'} />}
          >
            {showLabels
              ? t('gamification:world.hideLabels', 'Hide Labels')
              : t('gamification:world.showLabels', 'Show Labels')
            }
          </Button>
        </VStack>

        <View style={styles.worldContainer}>
          <ImageBackground
            source={{
              uri: 'https://cdn.builder.io/api/v1/image/assets%2F455260b96b2b4f4dbc443637f3d8a588%2F5931540c3b47474ca5652d60785daa78?format=webp&width=800'
            }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          >
            {/* Building buttons */}
            {buildings.map((building) => (
              <TouchableOpacity
                key={building.id}
                onPress={() => handleBuildingClick(building)}
                style={{
                  position: 'absolute',
                  left: `${(building.x / 800) * 100}%`,
                  top: `${(building.y / 600) * 100}%`,
                  width: `${(building.width / 800) * 100}%`,
                  height: `${(building.height / 600) * 100}%`,
                }}
              >
                {showLabels && (
                  <Box
                    style={StyleSheet.absoluteFill}
                    justifyContent="center"
                    alignItems="center"
                    bg="rgba(0,0,0,0.5)"
                    borderRadius="md"
                  >
                    <VStack space={1} alignItems="center">
                      <Text color="white" fontWeight="bold">{building.name}</Text>
                      <Text color="white" fontSize="xs">{building.description}</Text>
                    </VStack>
                  </Box>
                )}
              </TouchableOpacity>
            ))}
          </ImageBackground>
        </View>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  worldContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 3,
  },
});
