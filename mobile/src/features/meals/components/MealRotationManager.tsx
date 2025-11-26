import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Button,
  IconButton,
  Input,
  Select,
  Badge,
  Divider,
  useTheme,
  Checkbox,
  FormControl,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  fetchRotationPresets,
  createRotationPreset,
  updateRotationPreset,
  deleteRotationPreset,
  applyRotationPreset,
  duplicateRotationPreset,
} from '../store/mealsSlice';
import {
  MealRotationPreset,
  MealRotationDay,
  ApplyMealRotationRequest,
} from '../types/meals';

interface MealRotationManagerProps {
  mealPlanId?: string;
  familyId: string;
  onPresetApplied?: () => void;
}

export const MealRotationManager: React.FC<MealRotationManagerProps> = ({
  mealPlanId,
  familyId,
  onPresetApplied,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const { rotationPresets, activeRotations, loading } = useAppSelector(
    state => state.meals
  );

  const [selectedPreset, setSelectedPreset] = useState<MealRotationPreset | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [applyOptions, setApplyOptions] = useState<ApplyMealRotationRequest>({
    presetId: '',
    mealPlanId: mealPlanId || '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    skipDates: [],
    adjustForHolidays: false,
  });

  const [editingPreset, setEditingPreset] = useState<Partial<MealRotationPreset>>({});

  useEffect(() => {
    dispatch(fetchRotationPresets(familyId));
  }, [dispatch, familyId]);

  const handleApplyPreset = async (preset: MealRotationPreset) => {
    if (!mealPlanId) {
      Alert.alert(t('meals.rotation.error'), t('meals.rotation.noMealPlan'));
      return;
    }

    setSelectedPreset(preset);
    setApplyOptions({
      ...applyOptions,
      presetId: preset.id,
      mealPlanId,
    });
    setShowApplyModal(true);
  };

  const confirmApplyPreset = async () => {
    try {
      await dispatch(applyRotationPreset(applyOptions)).unwrap();
      setShowApplyModal(false);
      onPresetApplied?.();
      Alert.alert(
        t('meals.rotation.success'),
        t('meals.rotation.presetApplied', { name: selectedPreset?.name })
      );
    } catch (error) {
      Alert.alert(t('meals.rotation.error'), t('meals.rotation.applyFailed'));
    }
  };

  const handleEditPreset = (preset: MealRotationPreset) => {
    setEditingPreset(preset);
    setShowEditModal(true);
  };

  const handleDeletePreset = (preset: MealRotationPreset) => {
    Alert.alert(
      t('meals.rotation.deleteConfirm'),
      t('meals.rotation.deleteMessage', { name: preset.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteRotationPreset(preset.id)).unwrap();
            } catch (error) {
              Alert.alert(t('meals.rotation.error'), t('meals.rotation.deleteFailed'));
            }
          },
        },
      ]
    );
  };

  const handleDuplicatePreset = async (preset: MealRotationPreset) => {
    try {
      const newName = `${preset.name} (${t('common.copy')})`;
      await dispatch(
        duplicateRotationPreset({ presetId: preset.id, name: newName })
      ).unwrap();
      Alert.alert(t('meals.rotation.success'), t('meals.rotation.duplicated'));
    } catch (error) {
      Alert.alert(t('meals.rotation.error'), t('meals.rotation.duplicateFailed'));
    }
  };

  const renderPresetCard = (preset: MealRotationPreset) => {
    const isActive = activeRotations.some(r => r.presetId === preset.id);
    const isSystem = preset.createdBy === 'system';

    return (
      <Box
        key={preset.id}
        bg="white"
        rounded="lg"
        shadow={2}
        p={4}
        mb={3}
        borderWidth={isActive ? 2 : 0}
        borderColor={isActive ? 'primary.500' : 'transparent'}
      >
        <HStack justifyContent="space-between" alignItems="flex-start">
          <VStack flex={1} mr={2}>
            <HStack alignItems="center" mb={1}>
              <Text style={styles.presetName}>{preset.name}</Text>
              {isActive && (
                <Badge ml={2} colorScheme="success">
                  {t('meals.rotation.active')}
                </Badge>
              )}
              {isSystem && (
                <Badge ml={2} colorScheme="info">
                  {t('meals.rotation.default')}
                </Badge>
              )}
            </HStack>
            <Text style={styles.presetDescription}>{preset.description}</Text>

            <HStack mt={2} space={2} flexWrap="wrap">
              <Badge variant="outline" colorScheme="gray">
                {t(`meals.rotation.${preset.rotationType}`)}
              </Badge>
              {preset.tags?.map(tag => (
                <Badge key={tag} variant="subtle" colorScheme="blue">
                  {tag}
                </Badge>
              ))}
            </HStack>

            {preset.usageCount > 0 && (
              <Text style={styles.usageText}>
                {t('meals.rotation.usedTimes', { count: preset.usageCount })}
              </Text>
            )}
          </VStack>

          <HStack space={1}>
            <IconButton
              icon={<MaterialIcons name="play-arrow" size={20} />}
              size="sm"
              colorScheme="primary"
              onPress={() => handleApplyPreset(preset)}
              _pressed={{ opacity: 0.5 }}
            />
            {!isSystem && (
              <>
                <IconButton
                  icon={<MaterialIcons name="edit" size={20} />}
                  size="sm"
                  colorScheme="gray"
                  onPress={() => handleEditPreset(preset)}
                  _pressed={{ opacity: 0.5 }}
                />
                <IconButton
                  icon={<MaterialIcons name="delete" size={20} />}
                  size="sm"
                  colorScheme="danger"
                  onPress={() => handleDeletePreset(preset)}
                  _pressed={{ opacity: 0.5 }}
                />
              </>
            )}
            <IconButton
              icon={<MaterialIcons name="content-copy" size={20} />}
              size="sm"
              colorScheme="gray"
              onPress={() => handleDuplicatePreset(preset)}
              _pressed={{ opacity: 0.5 }}
            />
          </HStack>
        </HStack>

        <VStack mt={3} space={1}>
          {preset.rotationDays.slice(0, 3).map((day, index) => (
            <HStack key={index} alignItems="center">
              <MaterialIcons name="calendar-today" size={16} color={theme.colors.gray[500]} />
              <Text style={styles.dayText}>
                {day.dayOfWeek !== undefined
                  ? t(`common.days.${['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][day.dayOfWeek]}`)
                  : day.dayOfMonth
                  ? t('meals.rotation.dayOfMonth', { day: day.dayOfMonth })
                  : t('meals.rotation.customDay', { day: day.dayIndex })}
              </Text>
              {day.meals.map((meal, mealIndex) => (
                <Badge key={mealIndex} ml={2} size="sm" variant="subtle">
                  {t(`meals.mealTypes.${meal.mealType}`)}
                </Badge>
              ))}
            </HStack>
          ))}
          {preset.rotationDays.length > 3 && (
            <Text style={styles.moreText}>
              {t('meals.rotation.moreDays', { count: preset.rotationDays.length - 3 })}
            </Text>
          )}
        </VStack>
      </Box>
    );
  };

  return (
    <View style={styles.container}>
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <Text style={styles.title}>{t('meals.rotation.title')}</Text>
        <Button
          size="sm"
          leftIcon={<MaterialIcons name="add" size={16} color="white" />}
          onPress={() => {
            setEditingPreset({});
            setShowEditModal(true);
          }}
        >
          {t('meals.rotation.createNew')}
        </Button>
      </HStack>

      <ScrollView showsVerticalScrollIndicator={false}>
        {loading.rotations ? (
          <Box py={8} alignItems="center">
            <Text>{t('common.loading')}</Text>
          </Box>
        ) : rotationPresets.length === 0 ? (
          <Box py={8} alignItems="center">
            <MaterialIcons name="event-repeat" size={48} color={theme.colors.gray[400]} />
            <Text style={styles.emptyText}>{t('meals.rotation.noPresets')}</Text>
            <Text style={styles.emptySubtext}>{t('meals.rotation.getStarted')}</Text>
          </Box>
        ) : (
          rotationPresets.map(renderPresetCard)
        )}
      </ScrollView>

      {/* Apply Preset Modal */}
      <Modal
        visible={showApplyModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowApplyModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t('meals.rotation.applyPreset', { name: selectedPreset?.name })}
            </Text>

            <VStack space={4} mt={4}>
              <FormControl>
                <FormControl.Label>{t('meals.rotation.startDate')}</FormControl.Label>
                <Input
                  value={applyOptions.startDate}
                  onChangeText={text =>
                    setApplyOptions({ ...applyOptions, startDate: text })
                  }
                  placeholder="YYYY-MM-DD"
                />
              </FormControl>

              <FormControl>
                <FormControl.Label>{t('meals.rotation.endDate')}</FormControl.Label>
                <Input
                  value={applyOptions.endDate}
                  onChangeText={text =>
                    setApplyOptions({ ...applyOptions, endDate: text })
                  }
                  placeholder="YYYY-MM-DD"
                />
              </FormControl>

              <Checkbox
                value="holidays"
                isChecked={applyOptions.adjustForHolidays}
                onChange={isChecked =>
                  setApplyOptions({ ...applyOptions, adjustForHolidays: isChecked })
                }
              >
                {t('meals.rotation.adjustForHolidays')}
              </Checkbox>
            </VStack>

            <HStack justifyContent="flex-end" mt={6} space={2}>
              <Button variant="ghost" onPress={() => setShowApplyModal(false)}>
                {t('common.cancel')}
              </Button>
              <Button onPress={confirmApplyPreset}>
                {t('meals.rotation.apply')}
              </Button>
            </HStack>
          </View>
        </View>
      </Modal>

      {/* Edit/Create Preset Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingPreset.id
                ? t('meals.rotation.editPreset')
                : t('meals.rotation.createPreset')}
            </Text>

            {/* Add form fields for editing preset */}

            <HStack justifyContent="flex-end" mt={6} space={2}>
              <Button variant="ghost" onPress={() => setShowEditModal(false)}>
                {t('common.cancel')}
              </Button>
              <Button
                onPress={() => {
                  // Handle save
                  setShowEditModal(false);
                }}
              >
                {t('common.save')}
              </Button>
            </HStack>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  presetName: {
    fontSize: 16,
    fontWeight: '600',
  },
  presetDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  usageText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  dayText: {
    fontSize: 12,
    marginLeft: 4,
    color: '#666',
  },
  moreText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});