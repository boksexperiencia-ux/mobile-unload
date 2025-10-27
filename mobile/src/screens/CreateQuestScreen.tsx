import React from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function CreateQuestScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <HStack
        px={4}
        py={4}
        alignItems="center"
        justifyContent="space-between"
        bg="white"
        shadow={2}
      >
        <Button
          variant="ghost"
          size="sm"
          onPress={() => navigation.goBack()}
          leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          borderRadius="xl"
        >
          Back
        </Button>

        <Heading size="lg" color="magical.purple">
          Create Quest
        </Heading>

        <Box w={16} />
      </HStack>

      <ScrollView flex={1} px={4} py={6}>
        <VStack space={6} alignItems="center">
          <Box
            w={32}
            h={32}
            bg={{
              linearGradient: {
                colors: ['#8B5CF6', '#EC4899'],
                start: [0, 0],
                end: [1, 1],
              },
            }}
            borderRadius="3xl"
            alignItems="center"
            justifyContent="center"
            shadow={8}
          >
            <Text fontSize="4xl">✨</Text>
          </Box>

          <VStack space={4} alignItems="center">
            <Heading size="2xl" color="magical.purple">
              Create New Quest
            </Heading>
            <Text textAlign="center" color="gray.600" lineHeight="md">
              Design an exciting adventure for your family with custom rewards
              and challenges!
            </Text>

            <VStack space={2} alignItems="center">
              <Ionicons name="sparkles" size={24} color="#8B5CF6" />
              <Text fontSize="sm" fontWeight="medium" color="magical.purple">
                Coming Soon
              </Text>
              <Ionicons name="sparkles" size={24} color="#8B5CF6" />
            </VStack>

            <Button
              variant="magical"
              borderRadius="xl"
              onPress={() => navigation.goBack()}
              leftIcon={<Ionicons name="sparkles" size={16} color="white" />}
            >
              Go Back to Adventure
            </Button>
          </VStack>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
