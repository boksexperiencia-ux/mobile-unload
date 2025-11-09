import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '~/components/ui/button';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

export default function TestNativeWindScreen() {
  const { t } = useI18n();
  
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 px-4 py-6">
        <View className="flex flex-col gap-6">
          {/* Header */}
          <Text className="text-3xl font-bold text-text-primary">
            {t('common:test.nativewind.title', 'NativeWind + RNR Test')}
          </Text>

          <Text className="text-md text-text-secondary">
            {t('common:test.nativewind.subtitle', 'Testing TailwindCSS classes and React Native Reusables components')}
          </Text>

          {/* Card Example */}
          <View className="bg-white p-6 rounded-xl shadow-md border border-border">
            <Text className="text-xl font-semibold mb-2 text-text-primary">
              {t('common:test.nativewind.cardTitle', 'Card Component')}
            </Text>
            <Text className="text-sm text-text-secondary">
              {t('common:test.nativewind.cardDescription', 'This card uses Tailwind classes for styling')}
            </Text>
          </View>

          {/* Button Examples */}
          <View className="flex flex-col gap-3">
            <Text className="text-lg font-semibold text-text-primary">
              {t('common:test.nativewind.buttonVariants', 'Button Variants:')}
            </Text>

            <Button variant="default">
              <Text className="text-white">{t('common:test.nativewind.defaultButton', 'Default Button')}</Text>
            </Button>

            <Button variant="outline">
              <Text className="text-text-primary">{t('common:test.nativewind.outlineButton', 'Outline Button')}</Text>
            </Button>

            <Button variant="destructive">
              <Text className="text-white">{t('common:test.nativewind.destructiveButton', 'Destructive Button')}</Text>
            </Button>

            <Button variant="secondary" size="lg">
              <Text className="text-white">{t('common:test.nativewind.largeSecondary', 'Large Secondary')}</Text>
            </Button>

            <Button variant="ghost" size="sm">
              <Text className="text-primary">{t('common:test.nativewind.smallGhost', 'Small Ghost')}</Text>
            </Button>
          </View>

          {/* Color Palette Test */}
          <View className="flex flex-col gap-3">
            <Text className="text-lg font-semibold text-text-primary">
              {t('common:test.nativewind.colorPalette', 'Color Palette:')}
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
              <Text className="text-center font-medium">{t('common:test.nativewind.flex1', 'Flex 1')}</Text>
            </View>
            <View className="flex-1 bg-secondary-100 p-4 rounded-lg">
              <Text className="text-center font-medium">{t('common:test.nativewind.flex1', 'Flex 1')}</Text>
            </View>
          </View>

          {/* Success Message */}
          <View className="bg-success-50 border border-success-500 rounded-xl p-4">
            <Text className="text-success-700 font-semibold text-center">
              {t('common:test.nativewind.successMessage', '✅ NativeWind is working correctly!')}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
