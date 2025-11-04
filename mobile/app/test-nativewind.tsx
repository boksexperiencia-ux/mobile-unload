import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '~/components/ui/button';
import { Ionicons } from '@expo/vector-icons';

export default function TestNativeWindScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4 py-6">
        <View className="flex flex-col gap-6">
          {/* Header */}
          <Text className="text-3xl font-bold text-text-primary">
            NativeWind + RNR Test
          </Text>

          <Text className="text-md text-text-secondary">
            Testing TailwindCSS classes and React Native Reusables components
          </Text>

          {/* Card Example */}
          <View className="bg-white p-6 rounded-xl shadow-md border border-border">
            <Text className="text-xl font-semibold mb-2 text-text-primary">
              Card Component
            </Text>
            <Text className="text-sm text-text-secondary">
              This card uses Tailwind classes for styling
            </Text>
          </View>

          {/* Button Examples */}
          <View className="flex flex-col gap-3">
            <Text className="text-lg font-semibold text-text-primary">
              Button Variants:
            </Text>

            <Button variant="default">
              <Text className="text-white">Default Button</Text>
            </Button>

            <Button variant="outline">
              <Text className="text-text-primary">Outline Button</Text>
            </Button>

            <Button variant="destructive">
              <Text className="text-white">Destructive Button</Text>
            </Button>

            <Button variant="secondary" size="lg">
              <Text className="text-white">Large Secondary</Text>
            </Button>

            <Button variant="ghost" size="sm">
              <Text className="text-primary">Small Ghost</Text>
            </Button>
          </View>

          {/* Color Palette Test */}
          <View className="flex flex-col gap-3">
            <Text className="text-lg font-semibold text-text-primary">
              Color Palette:
            </Text>

            <View className="flex flex-row flex-wrap gap-2">
              <View className="bg-primary h-12 w-12 rounded-md" />
              <View className="bg-secondary h-12 w-12 rounded-md" />
              <View className="bg-success h-12 w-12 rounded-md" />
              <View className="bg-warning h-12 w-12 rounded-md" />
              <View className="bg-error h-12 w-12 rounded-md" />
            </View>
          </View>

          {/* Layout Test */}
          <View className="flex flex-row gap-4">
            <View className="flex-1 bg-primary-100 p-4 rounded-lg">
              <Text className="text-center font-medium">Flex 1</Text>
            </View>
            <View className="flex-1 bg-secondary-100 p-4 rounded-lg">
              <Text className="text-center font-medium">Flex 1</Text>
            </View>
          </View>

          {/* Success Message */}
          <View className="bg-success-50 border border-success-500 rounded-xl p-4">
            <Text className="text-success-700 font-semibold text-center">
              ✅ NativeWind is working correctly!
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
