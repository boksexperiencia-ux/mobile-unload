import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Switch,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../../../store';
import {
  fetchParentalControls,
  createParentalControl,
  updateParentalControl,
  deleteParentalControl,
} from '../../store/sharedWalletSlice';
import { ParentalControl, WalletParticipant } from '../../types/sharedWallet';
import { SharedWalletService } from '../../services/sharedWalletService';
import { useI18n } from '@/i18n/hooks';

interface ParentalControlsManagerProps {
  familyId: string;
  walletId: string;
  currentUserId: string;
  participants: WalletParticipant[];
  onClose: () => void;
}

export const ParentalControlsManager: React.FC<ParentalControlsManagerProps> = ({
  familyId,
  walletId,
  currentUserId,
  participants,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useI18n();
  const { parentalControls, currentWallet, isLoading } = useSelector(
    (state: RootState) => state.sharedWallet
  );

  const [refreshing, setRefreshing] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingControl, setEditingControl] = useState<ParentalControl | null>(null);

  const [formData, setFormData] = useState({
    childUserId: '',
    requireApprovalForAmountOver: '50',
    dailySpendingLimit: '100',
    weeklySpendingLimit: '500',
    monthlySpendingLimit: '2000',
    blockedCategories: [] as string[],
    allowedCategories: [] as string[],
    allowedMerchants: [] as string[],
    blockedMerchants: [] as string[],
    allowedHours: { start: '08:00', end: '20:00' },
    allowedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  });

  const categories = [
    t('budget:sharedWallet.parentalControlsManager.categories.foodDining'),
    t('budget:sharedWallet.parentalControlsManager.categories.transportation'),
    t('budget:sharedWallet.parentalControlsManager.categories.shopping'),
    t('budget:sharedWallet.parentalControlsManager.categories.entertainment'),
    t('budget:sharedWallet.parentalControlsManager.categories.billsUtilities'),
    t('budget:sharedWallet.parentalControlsManager.categories.healthcare'),
    t('budget:sharedWallet.parentalControlsManager.categories.education'),
    t('budget:sharedWallet.parentalControlsManager.categories.travel'),
    t('budget:sharedWallet.parentalControlsManager.categories.gaming'),
    t('budget:sharedWallet.parentalControlsManager.categories.subscriptions'),
    t('budget:sharedWallet.parentalControlsManager.categories.other'),
  ];

  const daysOfWeek = [
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.monday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.tuesday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.wednesday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.thursday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.friday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.saturday'),
    t('budget:sharedWallet.parentalControlsManager.daysOfWeek.sunday'),
  ];

  useEffect(() => {
    loadParentalControls();
  }, [familyId, walletId]);

  const loadParentalControls = async () => {
    try {
      await dispatch(fetchParentalControls({ familyId, walletId }) as any).unwrap();
    } catch (error) {
      console.error('Failed to load parental controls:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadParentalControls();
    setRefreshing(false);
  };

  const resetForm = () => {
    setFormData({
      childUserId: '',
      requireApprovalForAmountOver: '50',
      dailySpendingLimit: '100',
      weeklySpendingLimit: '500',
      monthlySpendingLimit: '2000',
      blockedCategories: [],
      allowedCategories: [],
      allowedMerchants: [],
      blockedMerchants: [],
      allowedHours: { start: '08:00', end: '20:00' },
      allowedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    });
    setEditingControl(null);
    setShowCreateForm(false);
  };

  const loadControlForEditing = (control: ParentalControl) => {
    setFormData({
      childUserId: control.childUserId,
      requireApprovalForAmountOver: control.settings.requireApprovalForAmountOver.toString(),
      dailySpendingLimit: control.settings.dailySpendingLimit.toString(),
      weeklySpendingLimit: control.settings.weeklySpendingLimit.toString(),
      monthlySpendingLimit: control.settings.monthlySpendingLimit.toString(),
      blockedCategories: control.settings.blockedCategories,
      allowedCategories: control.settings.allowedCategories,
      allowedMerchants: control.settings.allowedMerchants,
      blockedMerchants: control.settings.blockedMerchants,
      allowedHours: control.settings.timeRestrictions.allowedHours,
      allowedDays: control.settings.timeRestrictions.allowedDays,
    });
    setEditingControl(control);
    setShowCreateForm(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formData.childUserId) {
        Alert.alert(
          t('common:errors.error'),
          t('budget:sharedWallet.parentalControlsManager.errors.selectChild')
        );
        return;
      }

      const controlData: Omit<ParentalControl, 'id' | 'createdAt' | 'updatedAt'> = {
        walletId,
        childUserId: formData.childUserId,
        parentUserId: currentUserId,
        settings: {
          requireApprovalForAmountOver: parseFloat(formData.requireApprovalForAmountOver),
          blockedCategories: formData.blockedCategories,
          allowedCategories: formData.allowedCategories,
          dailySpendingLimit: parseFloat(formData.dailySpendingLimit),
          weeklySpendingLimit: parseFloat(formData.weeklySpendingLimit),
          monthlySpendingLimit: parseFloat(formData.monthlySpendingLimit),
          allowedMerchants: formData.allowedMerchants,
          blockedMerchants: formData.blockedMerchants,
          timeRestrictions: {
            allowedHours: formData.allowedHours,
            allowedDays: formData.allowedDays,
          },
        },
        isActive: true,
      };

      if (editingControl) {
        await dispatch(
          updateParentalControl({
            familyId,
            walletId,
            controlId: editingControl.id,
            updates: controlData,
          }) as any
        ).unwrap();
        Alert.alert(
          t('common:success.success'),
          t('budget:sharedWallet.parentalControlsManager.success.updated')
        );
      } else {
        await dispatch(
          createParentalControl({
            familyId,
            walletId,
            control: controlData,
          }) as any
        ).unwrap();
        Alert.alert(
          t('common:success.success'),
          t('budget:sharedWallet.parentalControlsManager.success.created')
        );
      }

      resetForm();
    } catch (error) {
      console.error('Failed to save parental control:', error);
      Alert.alert(
        t('common:errors.error'),
        t('budget:sharedWallet.parentalControlsManager.errors.saveFailed')
      );
    }
  };

  const handleDelete = (controlId: string) => {
    Alert.alert(
      t('budget:sharedWallet.parentalControlsManager.deleteControl'),
      t('budget:sharedWallet.parentalControlsManager.confirmDelete'),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        {
          text: t('common:buttons.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(
                deleteParentalControl({ familyId, walletId, controlId }) as any
              ).unwrap();
              Alert.alert(
                t('common:success.success'),
                t('budget:sharedWallet.parentalControlsManager.success.deleted')
              );
            } catch (error) {
              console.error('Failed to delete parental control:', error);
              Alert.alert(
                t('common:errors.error'),
                t('budget:sharedWallet.parentalControlsManager.errors.deleteFailed')
              );
            }
          },
        },
      ]
    );
  };

  const toggleCategory = (category: string, type: 'blocked' | 'allowed') => {
    const key = type === 'blocked' ? 'blockedCategories' : 'allowedCategories';
    const currentList = formData[key];

    if (currentList.includes(category)) {
      setFormData({
        ...formData,
        [key]: currentList.filter(c => c !== category),
      });
    } else {
      setFormData({
        ...formData,
        [key]: [...currentList, category],
      });
    }
  };

  const toggleDay = (day: string) => {
    if (formData.allowedDays.includes(day)) {
      setFormData({
        ...formData,
        allowedDays: formData.allowedDays.filter(d => d !== day),
      });
    } else {
      setFormData({
        ...formData,
        allowedDays: [...formData.allowedDays, day],
      });
    }
  };

  const getChildName = (childUserId: string) => {
    const participant = participants.find(p => p.userId === childUserId);
    return participant?.userName || t('budget:sharedWallet.parentalControlsManager.unknownUser');
  };

  const getAvailableChildren = () => {
    // Only show participants who are not the current user and don't already have controls
    const existingChildIds = parentalControls.map((c: any) => c.childUserId);
    return participants.filter(
      p => p.userId !== currentUserId && !existingChildIds.includes(p.userId)
    );
  };

  const renderControlCard = (control: ParentalControl) => (
    <View key={control.id} style={styles.controlCard}>
      <View style={styles.controlHeader}>
        <View style={styles.controlInfo}>
          <Text style={styles.childName}>{getChildName(control.childUserId)}</Text>
          <Text style={styles.controlStatus}>
            {control.isActive
              ? t('budget:sharedWallet.parentalControlsManager.status.active')
              : t('budget:sharedWallet.parentalControlsManager.status.inactive')
            }
          </Text>
        </View>
        <View style={styles.controlActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => loadControlForEditing(control)}
          >
            <Ionicons name="pencil" size={16} color="#3b82f6" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(control.id)}
          >
            <Ionicons name="trash" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.controlDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.approvalRequiredOver')}
          </Text>
          <Text style={styles.detailValue}>
            {SharedWalletService.formatCurrency(
              control.settings.requireApprovalForAmountOver,
              currentWallet?.currency || 'USD'
            )}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.dailyLimit')}
          </Text>
          <Text style={styles.detailValue}>
            {SharedWalletService.formatCurrency(
              control.settings.dailySpendingLimit,
              currentWallet?.currency || 'USD'
            )}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.weeklyLimit')}
          </Text>
          <Text style={styles.detailValue}>
            {SharedWalletService.formatCurrency(
              control.settings.weeklySpendingLimit,
              currentWallet?.currency || 'USD'
            )}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.monthlyLimit')}
          </Text>
          <Text style={styles.detailValue}>
            {SharedWalletService.formatCurrency(
              control.settings.monthlySpendingLimit,
              currentWallet?.currency || 'USD'
            )}
          </Text>
        </View>

        {control.settings.blockedCategories.length > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              {t('budget:sharedWallet.parentalControlsManager.labels.blockedCategories')}
            </Text>
            <Text style={styles.detailValue}>
              {control.settings.blockedCategories.join(', ')}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.allowedHours')}
          </Text>
          <Text style={styles.detailValue}>
            {control.settings.timeRestrictions.allowedHours.start} - {control.settings.timeRestrictions.allowedHours.end}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>
            {t('budget:sharedWallet.parentalControlsManager.labels.allowedDays')}
          </Text>
          <Text style={styles.detailValue}>
            {control.settings.timeRestrictions.allowedDays.length === 7
              ? t('budget:sharedWallet.parentalControlsManager.labels.allDays')
              : control.settings.timeRestrictions.allowedDays.join(', ')
            }
          </Text>
        </View>
      </View>
    </View>
  );

  const renderCreateForm = () => (
    <ScrollView style={styles.formContainer}>
      <View style={styles.formHeader}>
        <TouchableOpacity onPress={resetForm} style={styles.cancelButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.formTitle}>
          {editingControl
            ? t('budget:sharedWallet.parentalControlsManager.editControl')
            : t('budget:sharedWallet.parentalControlsManager.createControl')
          }
        </Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.childSelection')}
        </Text>
        <View style={styles.childSelector}>
          {editingControl ? (
            <Text style={styles.selectedChild}>
              {getChildName(formData.childUserId)}
            </Text>
          ) : (
            getAvailableChildren().map(child => (
              <TouchableOpacity
                key={child.userId}
                style={[
                  styles.childOption,
                  formData.childUserId === child.userId && styles.childOptionSelected,
                ]}
                onPress={() => setFormData({ ...formData, childUserId: child.userId })}
              >
                <Text
                  style={[
                    styles.childOptionText,
                    formData.childUserId === child.userId && styles.childOptionTextSelected,
                  ]}
                >
                  {child.userName}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.spendingLimits')}
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            {t('budget:sharedWallet.parentalControlsManager.form.requireApprovalOver')}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.requireApprovalForAmountOver}
            onChangeText={(text) =>
              setFormData({ ...formData, requireApprovalForAmountOver: text })
            }
            placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.requireApprovalOver')}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            {t('budget:sharedWallet.parentalControlsManager.form.dailySpendingLimit')}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.dailySpendingLimit}
            onChangeText={(text) =>
              setFormData({ ...formData, dailySpendingLimit: text })
            }
            placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.dailySpendingLimit')}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            {t('budget:sharedWallet.parentalControlsManager.form.weeklySpendingLimit')}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.weeklySpendingLimit}
            onChangeText={(text) =>
              setFormData({ ...formData, weeklySpendingLimit: text })
            }
            placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.weeklySpendingLimit')}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            {t('budget:sharedWallet.parentalControlsManager.form.monthlySpendingLimit')}
          </Text>
          <TextInput
            style={styles.input}
            value={formData.monthlySpendingLimit}
            onChangeText={(text) =>
              setFormData({ ...formData, monthlySpendingLimit: text })
            }
            placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.monthlySpendingLimit')}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.categoryRestrictions')}
        </Text>

        <Text style={styles.subsectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.blockedCategoriesLabel')}
        </Text>
        <View style={styles.categoryGrid}>
          {categories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                formData.blockedCategories.includes(category) && styles.categoryChipSelected,
              ]}
              onPress={() => toggleCategory(category, 'blocked')}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  formData.blockedCategories.includes(category) && styles.categoryChipTextSelected,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.timeRestrictions')}
        </Text>

        <View style={styles.timeInputs}>
          <View style={styles.timeInputGroup}>
            <Text style={styles.inputLabel}>
              {t('budget:sharedWallet.parentalControlsManager.form.startTime')}
            </Text>
            <TextInput
              style={styles.timeInput}
              value={formData.allowedHours.start}
              onChangeText={(text) =>
                setFormData({
                  ...formData,
                  allowedHours: { ...formData.allowedHours, start: text },
                })
              }
              placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.startTime')}
            />
          </View>
          <View style={styles.timeInputGroup}>
            <Text style={styles.inputLabel}>
              {t('budget:sharedWallet.parentalControlsManager.form.endTime')}
            </Text>
            <TextInput
              style={styles.timeInput}
              value={formData.allowedHours.end}
              onChangeText={(text) =>
                setFormData({
                  ...formData,
                  allowedHours: { ...formData.allowedHours, end: text },
                })
              }
              placeholder={t('budget:sharedWallet.parentalControlsManager.placeholders.endTime')}
            />
          </View>
        </View>

        <Text style={styles.subsectionTitle}>
          {t('budget:sharedWallet.parentalControlsManager.form.allowedDaysLabel')}
        </Text>
        <View style={styles.daysGrid}>
          {daysOfWeek.map(day => (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayChip,
                formData.allowedDays.includes(day) && styles.dayChipSelected,
              ]}
              onPress={() => toggleDay(day)}
            >
              <Text
                style={[
                  styles.dayChipText,
                  formData.allowedDays.includes(day) && styles.dayChipTextSelected,
                ]}
              >
                {day.substring(0, 3)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formFooter}>
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading
              ? t('budget:sharedWallet.parentalControlsManager.buttons.saving')
              : editingControl
                ? t('budget:sharedWallet.parentalControlsManager.buttons.updateControl')
                : t('budget:sharedWallet.parentalControlsManager.buttons.createControl')
            }
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  if (showCreateForm) {
    return renderCreateForm();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {t('budget:sharedWallet.parentalControlsManager.title')}
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowCreateForm(true)}
          disabled={getAvailableChildren().length === 0}
        >
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {parentalControls.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="shield-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyTitle}>
              {t('budget:sharedWallet.parentalControlsManager.emptyState.title')}
            </Text>
            <Text style={styles.emptyMessage}>
              {t('budget:sharedWallet.parentalControlsManager.emptyState.message')}
            </Text>
            {getAvailableChildren().length > 0 && (
              <TouchableOpacity
                style={styles.createFirstButton}
                onPress={() => setShowCreateForm(true)}
              >
                <Text style={styles.createFirstButtonText}>
                  {t('budget:sharedWallet.parentalControlsManager.buttons.createFirstControl')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.controlsList}>
            {parentalControls.map(renderControlCard)}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#3b82f6',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  createFirstButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  controlsList: {
    padding: 16,
  },
  controlCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  controlInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  controlStatus: {
    fontSize: 14,
    color: '#10b981',
  },
  controlActions: {
    flexDirection: 'row',
  },
  editButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
  controlDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cancelButton: {
    padding: 4,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  formSection: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    marginTop: 16,
  },
  childSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selectedChild: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '600',
  },
  childOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
    marginBottom: 8,
  },
  childOptionSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  childOptionText: {
    fontSize: 14,
    color: '#6b7280',
  },
  childOptionTextSelected: {
    color: '#ffffff',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  categoryChipText: {
    fontSize: 12,
    color: '#6b7280',
  },
  categoryChipTextSelected: {
    color: '#ffffff',
  },
  timeInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeInputGroup: {
    flex: 1,
    marginRight: 8,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
    marginBottom: 8,
    minWidth: 50,
    alignItems: 'center',
  },
  dayChipSelected: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  dayChipText: {
    fontSize: 12,
    color: '#6b7280',
  },
  dayChipTextSelected: {
    color: '#ffffff',
  },
  formFooter: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});