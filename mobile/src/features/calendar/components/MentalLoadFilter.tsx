import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Box,
  HStack,
  VStack,
  Checkbox,
  Radio,
  Slider,
  Icon,
  Button,
  Divider,
  Switch,
  Actionsheet,
  useDisclose,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectLoadFilters,
  setLoadFilters,
  setLoadIntensityFilter,
  toggleHighLoadFilter,
  setLoadThreshold,
  toggleHeatMapView,
  selectHeatMapView,
} from '../store/calendarSlice';
import {
  LOAD_INTENSITY_COLORS,
  LoadIntensity,
  LOAD_THRESHOLDS,
} from '../types/calendar';

interface MentalLoadFilterProps {
  onApplyFilters?: () => void;
  showAsActionSheet?: boolean;
  compact?: boolean;
}

export const MentalLoadFilter: React.FC<MentalLoadFilterProps> = ({
  onApplyFilters,
  showAsActionSheet = false,
  compact = false,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectLoadFilters);
  const heatMapView = useAppSelector(selectHeatMapView);
  const { isOpen, onOpen, onClose } = useDisclose();

  const [selectedIntensities, setSelectedIntensities] = useState<LoadIntensity[]>(
    filters.intensity || []
  );
  const [threshold, setThreshold] = useState(filters.loadThreshold);
  const [showOnlyHigh, setShowOnlyHigh] = useState(filters.showOnlyHighLoad);

  const intensityLevels: LoadIntensity[] = ['low', 'moderate', 'high', 'overwhelming'];

  const handleIntensityToggle = (intensity: LoadIntensity) => {
    const newIntensities = selectedIntensities.includes(intensity)
      ? selectedIntensities.filter(i => i !== intensity)
      : [...selectedIntensities, intensity];

    setSelectedIntensities(newIntensities);
  };

  const handleApplyFilters = () => {
    dispatch(setLoadIntensityFilter(
      selectedIntensities.length > 0 ? selectedIntensities : undefined
    ));
    dispatch(setLoadThreshold(threshold));
    dispatch(setLoadFilters({ showOnlyHighLoad: showOnlyHigh }));

    onApplyFilters?.();
    if (showAsActionSheet) {
      onClose();
    }
  };

  const handleResetFilters = () => {
    setSelectedIntensities([]);
    setThreshold(50);
    setShowOnlyHigh(false);

    dispatch(setLoadIntensityFilter(undefined));
    dispatch(setLoadThreshold(50));
    dispatch(setLoadFilters({ showOnlyHighLoad: false }));
  };

  const renderCompactFilter = () => {
    const activeFilterCount =
      selectedIntensities.length +
      (showOnlyHigh ? 1 : 0) +
      (threshold !== 50 ? 1 : 0);

    return (
      <HStack space={2} alignItems="center">
        <Button
          leftIcon={<Icon as={MaterialIcons} name="filter-list" />}
          size="sm"
          variant={activeFilterCount > 0 ? "solid" : "outline"}
          onPress={onOpen}
          endIcon={
            activeFilterCount > 0 ? (
              <Box
                px={1.5}
                py={0.5}
                bg="white"
                borderRadius="full"
                ml={1}
              >
                <Text style={styles.filterBadge}>{activeFilterCount}</Text>
              </Box>
            ) : undefined
          }
        >
          {t('calendar.mentalLoad.filter.title')}
        </Button>

        <Button
          leftIcon={<Icon as={MaterialIcons} name="dashboard" />}
          size="sm"
          variant={heatMapView ? "solid" : "outline"}
          onPress={() => dispatch(toggleHeatMapView())}
        >
          {t('calendar.mentalLoad.heatMap')}
        </Button>
      </HStack>
    );
  };

  const renderFullFilter = () => {
    return (
      <Box p={4} bg="white" borderRadius="md" shadow={1}>
        <VStack space={4}>
          {/* Header */}
          <HStack justifyContent="space-between" alignItems="center">
            <Text style={styles.title}>{t('calendar.mentalLoad.filter.title')}</Text>
            <TouchableOpacity onPress={handleResetFilters}>
              <Text style={styles.resetButton}>{t('common.reset')}</Text>
            </TouchableOpacity>
          </HStack>

          <Divider />

          {/* Intensity Filter */}
          <VStack space={2}>
            <Text style={styles.sectionTitle}>
              {t('calendar.mentalLoad.filter.intensity')}
            </Text>
            <VStack space={2}>
              {intensityLevels.map(intensity => (
                <Checkbox
                  key={intensity}
                  value={intensity}
                  isChecked={selectedIntensities.includes(intensity)}
                  onChange={() => handleIntensityToggle(intensity)}
                  colorScheme="primary"
                >
                  <HStack space={2} alignItems="center">
                    <Box
                      width={4}
                      height={4}
                      bg={LOAD_INTENSITY_COLORS[intensity]}
                      borderRadius="sm"
                    />
                    <Text style={styles.checkboxLabel}>
                      {t(`calendar.mentalLoad.intensity.${intensity}`)}
                    </Text>
                  </HStack>
                </Checkbox>
              ))}
            </VStack>
          </VStack>

          <Divider />

          {/* High Load Filter */}
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text style={styles.sectionTitle}>
                {t('calendar.mentalLoad.filter.highLoadOnly')}
              </Text>
              <Text style={styles.sectionDescription}>
                {t('calendar.mentalLoad.filter.highLoadDescription', { threshold })}
              </Text>
            </VStack>
            <Switch
              value={showOnlyHigh}
              onValueChange={setShowOnlyHigh}
              colorScheme="primary"
            />
          </HStack>

          {/* Threshold Slider */}
          {showOnlyHigh && (
            <VStack space={2}>
              <HStack justifyContent="space-between">
                <Text style={styles.sliderLabel}>
                  {t('calendar.mentalLoad.filter.threshold')}
                </Text>
                <Text style={styles.sliderValue}>{threshold}</Text>
              </HStack>
              <Slider
                value={threshold}
                minValue={0}
                maxValue={100}
                step={5}
                onChangeEnd={setThreshold}
                colorScheme="primary"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
              <HStack justifyContent="space-between">
                <Text style={styles.sliderMinMax}>0</Text>
                <Text style={styles.sliderMinMax}>100</Text>
              </HStack>
            </VStack>
          )}

          <Divider />

          {/* View Options */}
          <VStack space={2}>
            <Text style={styles.sectionTitle}>
              {t('calendar.mentalLoad.filter.viewOptions')}
            </Text>
            <HStack justifyContent="space-between" alignItems="center">
              <Text style={styles.optionLabel}>
                {t('calendar.mentalLoad.heatMapView')}
              </Text>
              <Switch
                value={heatMapView}
                onValueChange={(value) => { dispatch(setLoadFilters({ heatMapView: value })); }}
                colorScheme="primary"
              />
            </HStack>
          </VStack>

          <Divider />

          {/* Apply Button */}
          <Button
            onPress={handleApplyFilters}
            colorScheme="primary"
            size="md"
            leftIcon={<Icon as={MaterialIcons} name="check" />}
          >
            {t('common.apply')}
          </Button>
        </VStack>
      </Box>
    );
  };

  const renderActionSheet = () => {
    return (
      <Actionsheet isOpen={isOpen} onClose={onClose}>
        <Actionsheet.Content>
          <Box w="100%" px={4} py={3}>
            <Text style={styles.actionSheetTitle}>
              {t('calendar.mentalLoad.filter.title')}
            </Text>
          </Box>

          {/* Intensity Selection */}
          <VStack w="100%" space={1} px={4}>
            <Text style={styles.actionSheetSection}>
              {t('calendar.mentalLoad.filter.intensity')}
            </Text>
            {intensityLevels.map(intensity => (
              <Actionsheet.Item
                key={intensity}
                onPress={() => handleIntensityToggle(intensity)}
              >
                <HStack space={3} alignItems="center" w="100%">
                  <Box
                    width={5}
                    height={5}
                    bg={LOAD_INTENSITY_COLORS[intensity]}
                    borderRadius="sm"
                  />
                  <Text style={styles.actionSheetOption}>
                    {t(`calendar.mentalLoad.intensity.${intensity}`)}
                  </Text>
                  {selectedIntensities.includes(intensity) && (
                    <Icon
                      as={MaterialIcons}
                      name="check"
                      size="sm"
                      color="primary.500"
                      ml="auto"
                    />
                  )}
                </HStack>
              </Actionsheet.Item>
            ))}
          </VStack>

          <Divider my={2} />

          {/* Quick Actions */}
          <VStack w="100%" space={1} px={4}>
            <Text style={styles.actionSheetSection}>
              {t('calendar.mentalLoad.filter.quickActions')}
            </Text>

            <Actionsheet.Item
              onPress={() => {
                setShowOnlyHigh(!showOnlyHigh);
                dispatch(setLoadFilters({ showOnlyHighLoad: !showOnlyHigh }));
              }}
            >
              <HStack space={3} alignItems="center" w="100%">
                <Icon as={MaterialIcons} name="warning" size="sm" color="warning.500" />
                <Text style={styles.actionSheetOption}>
                  {t('calendar.mentalLoad.filter.highLoadOnly')}
                </Text>
                {showOnlyHigh && (
                  <Icon
                    as={MaterialIcons}
                    name="check"
                    size="sm"
                    color="primary.500"
                    ml="auto"
                  />
                )}
              </HStack>
            </Actionsheet.Item>

            <Actionsheet.Item
              onPress={() => dispatch(toggleHeatMapView())}
            >
              <HStack space={3} alignItems="center" w="100%">
                <Icon as={MaterialIcons} name="dashboard" size="sm" color="info.500" />
                <Text style={styles.actionSheetOption}>
                  {t('calendar.mentalLoad.heatMapView')}
                </Text>
                {heatMapView && (
                  <Icon
                    as={MaterialIcons}
                    name="check"
                    size="sm"
                    color="primary.500"
                    ml="auto"
                  />
                )}
              </HStack>
            </Actionsheet.Item>
          </VStack>

          <Divider my={2} />

          {/* Action Buttons */}
          <HStack w="100%" space={2} px={4} pb={2}>
            <Button
              flex={1}
              variant="outline"
              onPress={handleResetFilters}
            >
              {t('common.reset')}
            </Button>
            <Button
              flex={1}
              onPress={handleApplyFilters}
            >
              {t('common.apply')}
            </Button>
          </HStack>
        </Actionsheet.Content>
      </Actionsheet>
    );
  };

  if (compact) {
    return (
      <>
        {renderCompactFilter()}
        {showAsActionSheet && renderActionSheet()}
      </>
    );
  }

  return renderFullFilter();
};

const styles = StyleSheet.create({
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  resetButton: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#555',
  },
  sliderLabel: {
    fontSize: 14,
    color: '#333',
  },
  sliderValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  sliderMinMax: {
    fontSize: 11,
    color: '#999',
  },
  optionLabel: {
    fontSize: 14,
    color: '#333',
  },
  filterBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  actionSheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  actionSheetSection: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 4,
  },
  actionSheetOption: {
    fontSize: 15,
    color: '#333',
  },
});