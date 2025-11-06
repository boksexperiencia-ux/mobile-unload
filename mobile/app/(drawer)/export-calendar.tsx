import React, { useState } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  useToast,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useAppSelector } from '@/store/hooks';
import { TouchableOpacity, Alert } from 'react-native';
import { useI18n } from '@/i18n/hooks';

type ExportFormat = 'ics' | 'csv' | 'json';

export default function ExportCalendarScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const events = useAppSelector((state: any) => state.calendar?.events || []);
  const { t } = useI18n();

  const EXPORT_FORMATS = [
    {
      id: 'ics' as ExportFormat,
      title: t('calendar:export.formats.ics'),
      icon: '📅',
      description: t('calendar:export.formats.icsDescription'),
    },
    {
      id: 'csv' as ExportFormat,
      title: t('calendar:export.formats.csv'),
      icon: '📊',
      description: t('calendar:export.formats.csvDescription'),
    },
    {
      id: 'json' as ExportFormat,
      title: t('calendar:export.formats.json'),
      icon: '💾',
      description: t('calendar:export.formats.jsonDescription'),
    },
  ];

  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('ics');
  const currentDate = new Date();
  const [startDate] = useState(
    new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  );
  const [endDate] = useState(
    new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  );
  const [isExporting, setIsExporting] = useState(false);

  const filteredEventCount = events.filter((event: any) => {
    const eventDate = new Date(event.startDateTime || event.startDate);
    return eventDate >= startDate && eventDate <= endDate;
  }).length;

  const handleExport = async () => {
    setIsExporting(true);

    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsExporting(false);

    toast.show({
      title: t('calendar:export.success'),
      description: t('calendar:export.successDescription', { format: selectedFormat.toUpperCase() }),
      bg: 'success.500',
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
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
          {t('calendar:export.back')}
        </Button>
        <Heading size="lg" color="magical.purple">
          {t('calendar:export.title')}
        </Heading>
        <Box w={16} />
      </HStack>

      <ScrollView flex={1} px={4} py={6} showsVerticalScrollIndicator={false}>
        <VStack space={6}>
          {/* Format Selection */}
          <VStack space={3}>
            <Text fontSize="md" fontWeight="semibold" color="gray.700">
              {t('calendar:export.format')}
            </Text>
            <VStack space={3}>
              {EXPORT_FORMATS.map(format => (
                <TouchableOpacity
                  key={format.id}
                  onPress={() => setSelectedFormat(format.id)}
                >
                  <Box
                    bg={selectedFormat === format.id ? 'magical.purple:alpha.20' : 'white'}
                    borderWidth={2}
                    borderColor={selectedFormat === format.id ? 'magical.purple' : 'gray.200'}
                    borderRadius="2xl"
                    p={4}
                  >
                    <HStack space={3} alignItems="center">
                      <Box
                        w={12}
                        h={12}
                        borderRadius="xl"
                        bg={selectedFormat === format.id ? 'magical.purple' : 'gray.100'}
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Text fontSize="2xl">{format.icon}</Text>
                      </Box>
                      <VStack flex={1}>
                        <Text
                          fontWeight="bold"
                          fontSize="md"
                          color={selectedFormat === format.id ? 'magical.purple' : 'gray.800'}
                        >
                          {format.title}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          {format.description}
                        </Text>
                      </VStack>
                      {selectedFormat === format.id && (
                        <Box
                          w={6}
                          h={6}
                          borderRadius="full"
                          bg="magical.purple"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Ionicons name="checkmark" size={16} color="white" />
                        </Box>
                      )}
                    </HStack>
                  </Box>
                </TouchableOpacity>
              ))}
            </VStack>
          </VStack>

          {/* Date Range */}
          <VStack space={3}>
            <Text fontSize="md" fontWeight="semibold" color="gray.700">
              {t('calendar:export.dateRange')}
            </Text>
            <Box bg="white" borderRadius="2xl" p={4} borderWidth={1} borderColor="gray.200">
              <VStack space={3}>
                <HStack justifyContent="space-between">
                  <Text color="gray.600">{t('calendar:export.from')}</Text>
                  <Text fontWeight="medium" color="gray.800">
                    {startDate.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text color="gray.600">{t('calendar:export.to')}</Text>
                  <Text fontWeight="medium" color="gray.800">
                    {endDate.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                </HStack>
              </VStack>
            </Box>
          </VStack>

          {/* Summary */}
          <Box
            bg="purple.50"
            borderRadius="2xl"
            p={4}
            borderLeftWidth={4}
            borderLeftColor="magical.purple"
          >
            <VStack space={2}>
              <Text fontWeight="bold" color="magical.purple" fontSize="md">
                {t('calendar:export.summary')}
              </Text>
              <VStack space={1}>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" color="gray.600">
                    {t('calendar:export.eventsToExport')}
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="gray.800">
                    {filteredEventCount}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" color="gray.600">
                    {t('calendar:export.formatLabel')}
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="gray.800">
                    {EXPORT_FORMATS.find(f => f.id === selectedFormat)?.title}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" color="gray.600">
                    {t('calendar:export.period')}
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="gray.800">
                    {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))}{' '}
                    {t('calendar:export.days')}
                  </Text>
                </HStack>
              </VStack>
            </VStack>
          </Box>

          {/* Format Info */}
          <Box
            bg="blue.50"
            borderRadius="2xl"
            p={4}
            borderWidth={1}
            borderColor="blue.200"
          >
            <HStack space={3} alignItems="flex-start">
              <Ionicons name="information-circle" size={24} color="#3B82F6" />
              <VStack flex={1}>
                <Text fontWeight="bold" color="blue.700" mb={1}>
                  {t('calendar:export.aboutFormat', { format: EXPORT_FORMATS.find(f => f.id === selectedFormat)?.title })}
                </Text>
                <Text color="blue.600" fontSize="sm">
                  {EXPORT_FORMATS.find(f => f.id === selectedFormat)?.description}
                </Text>
              </VStack>
            </HStack>
          </Box>

          {/* Export Button */}
          <Button
            variant="magical"
            size="lg"
            borderRadius="2xl"
            onPress={handleExport}
            isLoading={isExporting}
            isDisabled={isExporting || filteredEventCount === 0}
            leftIcon={
              !isExporting ? <MaterialCommunityIcons name="download" size={20} color="white" /> : undefined
            }
            py={4}
            shadow={6}
          >
            {isExporting ? t('calendar:export.exporting') : `${t('calendar:export.exportButton')} (${filteredEventCount})`}
          </Button>

          {filteredEventCount === 0 && (
            <Text textAlign="center" color="gray.500" fontSize="sm">
              {t('calendar:export.noEvents')}
            </Text>
          )}

          {/* Bottom padding */}
          <Box h={6} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
