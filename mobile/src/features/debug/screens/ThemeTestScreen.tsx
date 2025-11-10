/**
 * ThemeTestScreen.tsx
 *
 * Migrated from: src/pages/ThemeTest.tsx
 * Feature: debug
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

export default function ThemeTest() {
  const { mode, setMode, toggleMode, isFamily, isCorporate } = useTheme();

  return (
    <div style={{ backgroundColor: 'var(--color-background)' }}>
      <div>
        <Card style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
          <Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">
            <CardTitle style={{ color: 'var(--color-foreground)' }}>
              <Palette />
              Theme Testing Page
            </Heading>
          </Box>
          <VStack space={4} p={4}>
            {/* Current Theme Display */}
            <div style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}>
              <h3 style={{ color: 'var(--color-foreground)' }}>
                Current Theme: {mode}
              </Heading>
              <HStack alignItems="center">
                <HStack alignItems="center">
                  <span style={{ color: 'var(--color-foregroundSecondary)' }}>Is Family:</Text>
                  <span style={{ color: isFamily ? 'var(--color-success)' : 'var(--color-error)' }}>
                    {isFamily ? 'Yes' : 'No'}
                  </Text>
                </Box>
                <HStack alignItems="center">
                  <span style={{ color: 'var(--color-foregroundSecondary)' }}>Is Corporate:</Text>
                  <span style={{ color: isCorporate ? 'var(--color-success)' : 'var(--color-error)' }}>
                    {isCorporate ? 'Yes' : 'No'}
                  </Text>
                </Box>
              </Box>
            </Box>

            {/* Theme Controls */}
            <VStack space={4}>
              <h3 style={{ color: 'var(--color-foreground)' }}>
                Theme Controls
              </Heading>
              <div>
                <Button
                  onPress={() => setMode('family')}
                  variant={isFamily ? 'default' : 'outline'}
                >
                  <Sparkles />
                  Family Mode
                </Button>
                <Button
                  onPress={() => setMode('corporate')}
                  variant={isCorporate ? 'default' : 'outline'}
                >
                  <Building2 />
                  Corporate Mode
                </Button>
                <Button
                  onPress={toggleMode}
                  variant="outline"
                >
                  Toggle Theme
                </Button>
              </Box>
            </Box>

            {/* Theme Visual Examples */}
            <VStack space={4}>
              <h3 style={{ color: 'var(--color-foreground)' }}>
                Theme Visual Examples
              </Heading>
              
              <VStack>
                {/* Colors */}
                <div style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}>
                  <h4 style={{ color: 'var(--color-foreground)' }}>Colors</Heading>
                  <VStack space={2}>
                    <HStack alignItems="center">
                      <div style={{ backgroundColor: 'var(--color-primary)' }}></Box>
                      <span style={{ color: 'var(--color-foregroundSecondary)' }}>Primary</Text>
                    </Box>
                    <HStack alignItems="center">
                      <div style={{ backgroundColor: 'var(--color-secondary)' }}></Box>
                      <span style={{ color: 'var(--color-foregroundSecondary)' }}>Secondary</Text>
                    </Box>
                    <HStack alignItems="center">
                      <div style={{ backgroundColor: 'var(--color-accent)' }}></Box>
                      <span style={{ color: 'var(--color-foregroundSecondary)' }}>Accent</Text>
                    </Box>
                  </Box>
                </Box>

                {/* Border Radius */}
                <div style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}>
                  <h4 style={{ color: 'var(--color-foreground)' }}>Border Radius</Heading>
                  <VStack space={2}>
                    <div 
                      style={{ 
                        backgroundColor: 'var(--color-primary)', 
                        borderRadius: 'var(--radius-sm)',
                        borderColor: 'var(--color-border)'
                      }}
                    ></Box>
                    <div 
                      style={{ 
                        backgroundColor: 'var(--color-secondary)', 
                        borderRadius: 'var(--radius-lg)',
                        borderColor: 'var(--color-border)'
                      }}
                    ></Box>
                    <div 
                      style={{ 
                        backgroundColor: 'var(--color-accent)', 
                        borderRadius: 'var(--radius-xl)',
                        borderColor: 'var(--color-border)'
                      }}
                    ></Box>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Conditional Content */}
            <div style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}>
              <h4 style={{ color: 'var(--color-foreground)' }}>
                Conditional Content
              </Heading>
              <ThemeConditional
                family={
                  <div style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primaryForeground)' }}>
                    <Sparkles />
                    <Text>✨ Magical Family Mode Active! ✨</Text>
                    <Text>Playful colors, rounded corners, and lively animations</Text>
                  </Box>
                }
                corporate={
                  <div style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primaryForeground)' }}>
                    <Building2 />
                    <Text>Corporate Mode Active</Text>
                    <Text>Clean design, high contrast, and professional aesthetics</Text>
                  </Box>
                }
              />
            </Box>

            {/* localStorage Status */}
            <div style={{ backgroundColor: 'var(--color-backgroundSecondary)' }}>
              <h4 style={{ color: 'var(--color-foreground)' }}>
                localStorage Status
              </Heading>
              <Text style={{ color: 'var(--color-foregroundSecondary)' }}>
                Stored theme: {typeof window !== 'undefined' ? localStorage.getItem('nestquest-theme-mode') || 'none' : 'N/A'}
              </Text>
            </Box>
          </VStack>
        </Box>
      </Box>
    </Box>
  );
}
