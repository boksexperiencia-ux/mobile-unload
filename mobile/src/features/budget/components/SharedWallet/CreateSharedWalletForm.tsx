import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { RootState, AppDispatch } from '../../../../store';
import { createSharedWallet } from '../../store/sharedWalletSlice';
import {
  CreateSharedWalletRequest,
  WalletParticipant,
  WalletPermission,
  WalletRule,
} from '../../types/sharedWallet';

interface CreateSharedWalletFormProps {
  familyId: string;
  familyMembers: Array<{
    id: string;
    name: string;
    email: string;
    avatar?: string;
  }>;
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateSharedWalletForm: React.FC<CreateSharedWalletFormProps> = ({
  familyId,
  familyMembers,
  onSuccess,
  onCancel,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.sharedWallet);
  const { t } = useI18n();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    currency: 'USD',
    initialBalance: '0',
  });

  const [participants, setParticipants] = useState<
    Array<Omit<WalletParticipant, 'joinedAt' | 'totalContributed'>>
  >([]);

  const [selectedMember, setSelectedMember] = useState<string>('');
  const [memberRole, setMemberRole] = useState<'admin' | 'contributor' | 'viewer'>('contributor');
  const [contributionLimit, setContributionLimit] = useState('');

  const [rules, setRules] = useState<{
    requireApprovalOver: string;
    enableApprovalRule: boolean;
    dailySpendingLimit: string;
    enableSpendingLimit: boolean;
    blockedCategories: string[];
    enableCategoryRestriction: boolean;
  }>({
    requireApprovalOver: '100',
    enableApprovalRule: false,
    dailySpendingLimit: '500',
    enableSpendingLimit: false,
    blockedCategories: [],
    enableCategoryRestriction: false,
  });

  const defaultPermissions: WalletPermission[] = [
    { action: 'add_transaction', allowed: true },
    { action: 'create_goal', allowed: false },
    { action: 'view_reports', allowed: true },
    { action: 'manage_rules', allowed: false },
    { action: 'invite_members', allowed: false },
    { action: 'approve_expenses', allowed: false },
  ];

  const getPermissionsForRole = (role: 'admin' | 'contributor' | 'viewer'): WalletPermission[] => {
    switch (role) {
      case 'admin':
        return defaultPermissions.map(p => ({ ...p, allowed: true }));
      case 'contributor':
        return defaultPermissions.map(p => ({
          ...p,
          allowed: ['add_transaction', 'view_reports'].includes(p.action),
        }));
      case 'viewer':
        return defaultPermissions.map(p => ({
          ...p,
          allowed: p.action === 'view_reports',
        }));
      default:
        return defaultPermissions;
    }
  };

  const handleAddParticipant = () => {
    if (!selectedMember) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.selectMember'));
      return;
    }

    const member = familyMembers.find(m => m.id === selectedMember);
    if (!member) return;

    const existingParticipant = participants.find(p => p.userId === selectedMember);
    if (existingParticipant) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.memberAlreadyAdded'));
      return;
    }

    const newParticipant: Omit<WalletParticipant, 'joinedAt' | 'totalContributed'> = {
      userId: member.id,
      userName: member.name,
      userAvatar: member.avatar,
      role: memberRole,
      contributionLimit: contributionLimit ? parseFloat(contributionLimit) : undefined,
      permissions: getPermissionsForRole(memberRole),
    };

    setParticipants([...participants, newParticipant]);
    setSelectedMember('');
    setContributionLimit('');
  };

  const handleRemoveParticipant = (userId: string) => {
    setParticipants(participants.filter(p => p.userId !== userId));
  };

  const handleUpdateParticipantRole = (userId: string, newRole: 'admin' | 'contributor' | 'viewer') => {
    setParticipants(participants.map(p =>
      p.userId === userId
        ? { ...p, role: newRole, permissions: getPermissionsForRole(newRole) }
        : p
    ));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.walletNameRequired'));
      return false;
    }

    if (participants.length === 0) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.participantRequired'));
      return false;
    }

    const adminCount = participants.filter(p => p.role === 'admin').length;
    if (adminCount === 0) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.adminRequired'));
      return false;
    }

    const initialBalance = parseFloat(formData.initialBalance);
    if (isNaN(initialBalance) || initialBalance < 0) {
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.invalidBalance'));
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const walletRules: Omit<WalletRule, 'id' | 'createdBy' | 'createdAt'>[] = [];

      if (rules.enableApprovalRule) {
        walletRules.push({
          type: 'approval_required',
          name: t('budget:sharedWallet.createForm.rules.approvalRequiredName'),
          description: t('budget:sharedWallet.createForm.rules.approvalRequiredReason', {
            currency: formData.currency,
            amount: rules.requireApprovalOver
          }),
          condition: {
            minApprovalAmount: parseFloat(rules.requireApprovalOver),
            requiredApprovers: 1,
          },
          action: {
            type: 'require_approval',
            message: t('budget:sharedWallet.createForm.rules.approvalRequiredMessage'),
          },
          active: true,
        });
      }

      if (rules.enableSpendingLimit) {
        walletRules.push({
          type: 'spending_limit',
          name: t('budget:sharedWallet.createForm.rules.dailySpendingName'),
          description: t('budget:sharedWallet.createForm.rules.dailySpendingReason', {
            currency: formData.currency,
            amount: rules.dailySpendingLimit
          }),
          condition: {
            maxAmount: parseFloat(rules.dailySpendingLimit),
            period: 'daily' as const,
          },
          action: {
            type: 'limit',
            message: t('budget:sharedWallet.createForm.rules.dailySpendingMessage'),
          },
          active: true,
        });
      }

      if (rules.enableCategoryRestriction && rules.blockedCategories.length > 0) {
        walletRules.push({
          type: 'category_restriction',
          name: t('budget:sharedWallet.createForm.rules.categoryRestrictions'),
          description: t('budget:sharedWallet.createForm.rules.categoryRestrictionsReason', {
            categories: rules.blockedCategories.join(', ')
          }),
          condition: {
            blockedCategories: rules.blockedCategories,
          },
          action: {
            type: 'block',
            message: t('budget:sharedWallet.createForm.rules.categoryRestrictionsMessage'),
          },
          active: true,
        });
      }

      const walletData: CreateSharedWalletRequest = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        currency: formData.currency,
        initialBalance: parseFloat(formData.initialBalance),
        participants,
        rules: walletRules,
      };

      try {
        await dispatch(createSharedWallet({ familyId, wallet: walletData }) as any).unwrap();
        Alert.alert(t('common:success'), t('budget:sharedWallet.createForm.success.created'));
        onSuccess();
      } catch (unwrapError) {
        throw unwrapError;
      }
    } catch (error) {
      console.error('Failed to create shared wallet:', error);
      Alert.alert(t('errors:error'), t('budget:sharedWallet.createForm.errors.createFailed'));
    }
  };

  const availableMembers = familyMembers.filter(
    member => !participants.some(p => p.userId === member.id)
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('budget:sharedWallet.createForm.title')}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Basic Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.createForm.sections.basicInformation')}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.walletNameRequired')}</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder={t('budget:sharedWallet.createForm.placeholders.walletName')}
            maxLength={50}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.description')}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => setFormData({ ...formData, description: text })}
            placeholder={t('budget:sharedWallet.createForm.placeholders.description')}
            multiline
            numberOfLines={3}
            maxLength={200}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.flex1]}>
            <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.currency')}</Text>
            <TextInput
              style={styles.input}
              value={formData.currency}
              onChangeText={(text) => setFormData({ ...formData, currency: text.toUpperCase() })}
              placeholder={t('budget:sharedWallet.createForm.placeholders.currency')}
              maxLength={3}
            />
          </View>
          <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
            <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.initialBalance')}</Text>
            <TextInput
              style={styles.input}
              value={formData.initialBalance}
              onChangeText={(text) => setFormData({ ...formData, initialBalance: text })}
              placeholder={t('budget:sharedWallet.createForm.placeholders.initialBalance')}
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>

      {/* Participants */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.createForm.sections.participants')}</Text>

        {availableMembers.length > 0 && (
          <View style={styles.addParticipantForm}>
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.flex2]}>
                <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.familyMember')}</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={styles.picker}
                    onPress={() => {
                      // In a real app, this would open a picker modal
                      Alert.alert(
                        t('budget:sharedWallet.createForm.dialogs.selectMember'),
                        t('budget:sharedWallet.createForm.dialogs.chooseMember'),
                        availableMembers.map(member => ({
                          text: member.name,
                          onPress: () => setSelectedMember(member.id),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.pickerText}>
                      {selectedMember
                        ? availableMembers.find(m => m.id === selectedMember)?.name
                        : t('budget:sharedWallet.createForm.placeholders.selectMember')
                      }
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
                <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.role')}</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={styles.picker}
                    onPress={() => {
                      Alert.alert(
                        t('budget:sharedWallet.createForm.dialogs.selectRole'),
                        t('budget:sharedWallet.createForm.dialogs.chooseRole'),
                        [
                          { text: t('budget:sharedWallet.createForm.roles.admin'), onPress: () => setMemberRole('admin') },
                          { text: t('budget:sharedWallet.createForm.roles.contributor'), onPress: () => setMemberRole('contributor') },
                          { text: t('budget:sharedWallet.createForm.roles.viewer'), onPress: () => setMemberRole('viewer') },
                        ]
                      );
                    }}
                  >
                    <Text style={styles.pickerText}>{t(`budget:sharedWallet.createForm.roles.${memberRole}`)}</Text>
                    <Ionicons name="chevron-down" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {memberRole === 'contributor' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.contributionLimit')}</Text>
                <TextInput
                  style={styles.input}
                  value={contributionLimit}
                  onChangeText={setContributionLimit}
                  placeholder={t('budget:sharedWallet.createForm.placeholders.contributionLimit')}
                  keyboardType="numeric"
                />
              </View>
            )}

            <TouchableOpacity style={styles.addButton} onPress={handleAddParticipant}>
              <Ionicons name="add" size={20} color="#ffffff" />
              <Text style={styles.addButtonText}>{t('budget:sharedWallet.createForm.buttons.addParticipant')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {participants.length > 0 && (
          <View style={styles.participantsList}>
            {participants.map((participant) => (
              <View key={participant.userId} style={styles.participantItem}>
                <View style={styles.participantInfo}>
                  <View style={styles.participantAvatar}>
                    <Text style={styles.participantInitial}>
                      {participant.userName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.participantDetails}>
                    <Text style={styles.participantName}>{participant.userName}</Text>
                    <Text style={styles.participantRole}>{t(`budget:sharedWallet.createForm.roles.${participant.role}`)}</Text>
                    {participant.contributionLimit && (
                      <Text style={styles.participantLimit}>
                        {t('budget:sharedWallet.createForm.participantInfo.limit', {
                          currency: formData.currency,
                          amount: participant.contributionLimit
                        })}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.participantActions}>
                  <TouchableOpacity
                    style={styles.roleButton}
                    onPress={() => {
                      Alert.alert(
                        t('budget:sharedWallet.createForm.dialogs.changeRole'),
                        t('budget:sharedWallet.createForm.dialogs.changeRoleFor', { name: participant.userName }),
                        [
                          { text: t('budget:sharedWallet.createForm.roles.admin'), onPress: () => handleUpdateParticipantRole(participant.userId, 'admin') },
                          { text: t('budget:sharedWallet.createForm.roles.contributor'), onPress: () => handleUpdateParticipantRole(participant.userId, 'contributor') },
                          { text: t('budget:sharedWallet.createForm.roles.viewer'), onPress: () => handleUpdateParticipantRole(participant.userId, 'viewer') },
                          { text: t('budget:sharedWallet.createForm.buttons.cancel'), style: 'cancel' },
                        ]
                      );
                    }}
                  >
                    <Ionicons name="settings-outline" size={16} color="#6b7280" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemoveParticipant(participant.userId)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Rules */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('budget:sharedWallet.createForm.sections.walletRules')}</Text>

        <View style={styles.ruleItem}>
          <View style={styles.ruleHeader}>
            <Text style={styles.ruleTitle}>{t('budget:sharedWallet.createForm.rules.approvalRequired')}</Text>
            <Switch
              value={rules.enableApprovalRule}
              onValueChange={(value) => setRules({ ...rules, enableApprovalRule: value })}
            />
          </View>
          {rules.enableApprovalRule && (
            <View style={styles.ruleContent}>
              <Text style={styles.ruleDescription}>
                {t('budget:sharedWallet.createForm.rules.approvalRequiredDescription')}
              </Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.approvalAmountThreshold')}</Text>
                <TextInput
                  style={styles.input}
                  value={rules.requireApprovalOver}
                  onChangeText={(text) => setRules({ ...rules, requireApprovalOver: text })}
                  placeholder={t('budget:sharedWallet.createForm.placeholders.approvalThreshold')}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.ruleItem}>
          <View style={styles.ruleHeader}>
            <Text style={styles.ruleTitle}>{t('budget:sharedWallet.createForm.rules.dailySpendingLimit')}</Text>
            <Switch
              value={rules.enableSpendingLimit}
              onValueChange={(value) => setRules({ ...rules, enableSpendingLimit: value })}
            />
          </View>
          {rules.enableSpendingLimit && (
            <View style={styles.ruleContent}>
              <Text style={styles.ruleDescription}>
                {t('budget:sharedWallet.createForm.rules.dailySpendingLimitDescription')}
              </Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>{t('budget:sharedWallet.createForm.labels.dailyLimit')}</Text>
                <TextInput
                  style={styles.input}
                  value={rules.dailySpendingLimit}
                  onChangeText={(text) => setRules({ ...rules, dailySpendingLimit: text })}
                  placeholder={t('budget:sharedWallet.createForm.placeholders.dailyLimit')}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? t('budget:sharedWallet.createForm.buttons.creating') : t('budget:sharedWallet.createForm.buttons.createWallet')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  cancelButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  section: {
    backgroundColor: '#ffffff',
    marginTop: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },
  flex2: {
    flex: 2,
  },
  marginLeft: {
    marginLeft: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
  },
  addParticipantForm: {
    backgroundColor: '#f3f4f6',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 8,
  },
  participantsList: {
    marginTop: 16,
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  participantInitial: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  participantDetails: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  participantRole: {
    fontSize: 14,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  participantLimit: {
    fontSize: 12,
    color: '#9ca3af',
  },
  participantActions: {
    flexDirection: 'row',
  },
  roleButton: {
    padding: 8,
    marginRight: 8,
  },
  removeButton: {
    padding: 8,
  },
  ruleItem: {
    marginBottom: 20,
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ruleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  ruleContent: {
    paddingLeft: 16,
  },
  ruleDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  footer: {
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