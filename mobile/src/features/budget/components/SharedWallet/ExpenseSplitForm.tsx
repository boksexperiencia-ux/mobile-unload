import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { SharedWalletService } from '../../services/sharedWalletService';
import { WalletParticipant, ExpenseSplit } from '../../types/sharedWallet';

interface ExpenseSplitFormProps {
  amount: number;
  participants: WalletParticipant[];
  currency: string;
  onSplitsChange: (splits: ExpenseSplit[]) => void;
  onCancel: () => void;
}

type SplitType = 'equal' | 'percentage' | 'custom';

export const ExpenseSplitForm: React.FC<ExpenseSplitFormProps> = ({
  amount,
  participants,
  currency,
  onSplitsChange,
  onCancel,
}) => {
  const { t } = useI18n();
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [splits, setSplits] = useState<ExpenseSplit[]>([]);
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});
  const [percentages, setPercentages] = useState<Record<string, string>>({});

  useEffect(() => {
    calculateSplits();
  }, [splitType, amount, participants, customAmounts, percentages]);

  const calculateSplits = () => {
    let newSplits: ExpenseSplit[] = [];

    switch (splitType) {
      case 'equal':
        newSplits = SharedWalletService.calculateExpenseSplits(
          amount,
          participants,
          'equal'
        );
        break;

      case 'percentage':
        const totalPercentage = Object.values(percentages).reduce(
          (sum, p) => sum + (parseFloat(p) || 0),
          0
        );
        
        newSplits = participants.map(participant => {
          const percentage = parseFloat(percentages[participant.userId]) || 0;
          const splitAmount = (amount * percentage) / 100;
          
          return {
            userId: participant.userId,
            userName: participant.userName,
            amount: splitAmount,
            percentage,
            status: 'pending' as const,
          };
        });
        break;

      case 'custom':
        const customSplitData = participants
          .map(p => ({
            userId: p.userId,
            amount: parseFloat(customAmounts[p.userId]) || 0,
          }))
          .filter(s => s.amount > 0);

        newSplits = SharedWalletService.calculateExpenseSplits(
          amount,
          participants,
          'custom',
          customSplitData
        );
        break;
    }

    setSplits(newSplits);
    onSplitsChange(newSplits);
  };

  const handleCustomAmountChange = (userId: string, value: string) => {
    setCustomAmounts(prev => ({
      ...prev,
      [userId]: value,
    }));
  };

  const handlePercentageChange = (userId: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    if (numValue >= 0 && numValue <= 100) {
      setPercentages(prev => ({
        ...prev,
        [userId]: value,
      }));
    }
  };

  const getTotalCustomAmount = () => {
    return Object.values(customAmounts).reduce(
      (sum, amount) => sum + (parseFloat(amount) || 0),
      0
    );
  };

  const getTotalPercentage = () => {
    return Object.values(percentages).reduce(
      (sum, percentage) => sum + (parseFloat(percentage) || 0),
      0
    );
  };

  const isValidSplit = () => {
    switch (splitType) {
      case 'equal':
        return true;
      case 'percentage':
        const totalPercentage = getTotalPercentage();
        return Math.abs(totalPercentage - 100) < 0.01;
      case 'custom':
        const totalCustom = getTotalCustomAmount();
        return Math.abs(totalCustom - amount) < 0.01;
      default:
        return false;
    }
  };

  const renderSplitTypeSelector = () => (
    <View style={styles.splitTypeSelector}>
      <Text style={styles.sectionTitle}>{t('budget:expenseSplit.splitType')}</Text>
      <View style={styles.splitTypeButtons}>
        {[
          { type: 'equal' as const, label: t('budget:expenseSplit.equalSplit'), icon: 'pie-chart-outline' },
          { type: 'percentage' as const, label: t('budget:expenseSplit.percentageSplit'), icon: 'stats-chart-outline' },
          { type: 'custom' as const, label: t('budget:expenseSplit.customAmount'), icon: 'calculator-outline' },
        ].map(({ type, label, icon }) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.splitTypeButton,
              splitType === type && styles.splitTypeButtonActive,
            ]}
            onPress={() => setSplitType(type)}
          >
            <Ionicons
              name={icon as any}
              size={20}
              color={splitType === type ? '#ffffff' : '#6b7280'}
            />
            <Text
              style={[
                styles.splitTypeButtonText,
                splitType === type && styles.splitTypeButtonTextActive,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEqualSplit = () => (
    <View style={styles.splitDetails}>
      <Text style={styles.sectionTitle}>{t('budget:expenseSplit.equalSplit')}</Text>
      <Text style={styles.splitDescription}>
        {t('budget:expenseSplit.equalDescription')}
      </Text>
      {splits.map(split => (
        <View key={split.userId} style={styles.splitItem}>
          <View style={styles.participantInfo}>
            <View style={styles.participantAvatar}>
              <Text style={styles.participantInitial}>
                {split.userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.participantName}>{split.userName}</Text>
          </View>
          <Text style={styles.splitAmount}>
            {SharedWalletService.formatCurrency(split.amount, currency)}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderPercentageSplit = () => (
    <View style={styles.splitDetails}>
      <Text style={styles.sectionTitle}>{t('budget:expenseSplit.percentageSplit')}</Text>
      <Text style={styles.splitDescription}>
        {t('budget:expenseSplit.percentageDescription')}
      </Text>

      <View style={styles.totalIndicator}>
        <Text style={styles.totalLabel}>{t('budget:expenseSplit.totalPercentage')}</Text>
        <Text
          style={[
            styles.totalValue,
            getTotalPercentage() === 100 ? styles.totalValueValid : styles.totalValueInvalid,
          ]}
        >
          {getTotalPercentage().toFixed(1)}%
        </Text>
      </View>

      {participants.map(participant => {
        const percentage = parseFloat(percentages[participant.userId]) || 0;
        const splitAmount = (amount * percentage) / 100;
        
        return (
          <View key={participant.userId} style={styles.splitItem}>
            <View style={styles.participantInfo}>
              <View style={styles.participantAvatar}>
                <Text style={styles.participantInitial}>
                  {participant.userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.participantName}>{participant.userName}</Text>
            </View>
            <View style={styles.splitInputs}>
              <TextInput
                style={styles.percentageInput}
                value={percentages[participant.userId] || ''}
                onChangeText={(value) => handlePercentageChange(participant.userId, value)}
                placeholder="0"
                keyboardType="numeric"
                maxLength={5}
              />
              <Text style={styles.percentageSymbol}>%</Text>
              <Text style={styles.splitAmount}>
                {SharedWalletService.formatCurrency(splitAmount, currency)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );

  const renderCustomSplit = () => (
    <View style={styles.splitDetails}>
      <Text style={styles.sectionTitle}>{t('budget:expenseSplit.customAmount')}</Text>
      <Text style={styles.splitDescription}>
        {t('budget:expenseSplit.customDescription')}
      </Text>

      <View style={styles.totalIndicator}>
        <Text style={styles.totalLabel}>{t('budget:expenseSplit.totalAmount')}</Text>
        <Text
          style={[
            styles.totalValue,
            Math.abs(getTotalCustomAmount() - amount) < 0.01
              ? styles.totalValueValid
              : styles.totalValueInvalid,
          ]}
        >
          {SharedWalletService.formatCurrency(getTotalCustomAmount(), currency)} / {SharedWalletService.formatCurrency(amount, currency)}
        </Text>
      </View>

      {participants.map(participant => {
        const customAmount = parseFloat(customAmounts[participant.userId]) || 0;
        
        return (
          <View key={participant.userId} style={styles.splitItem}>
            <View style={styles.participantInfo}>
              <View style={styles.participantAvatar}>
                <Text style={styles.participantInitial}>
                  {participant.userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.participantName}>{participant.userName}</Text>
            </View>
            <View style={styles.splitInputs}>
              <Text style={styles.currencySymbol}>{currency}</Text>
              <TextInput
                style={styles.amountInput}
                value={customAmounts[participant.userId] || ''}
                onChangeText={(value) => handleCustomAmountChange(participant.userId, value)}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>
          </View>
        );
      })}
    </View>
  );

  const renderSplitSummary = () => (
    <View style={styles.splitSummary}>
      <Text style={styles.sectionTitle}>{t('budget:expenseSplit.splitSummary')}</Text>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>{t('budget:expenseSplit.totalAmount')}</Text>
        <Text style={styles.summaryValue}>
          {SharedWalletService.formatCurrency(amount, currency)}
        </Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>{t('budget:expenseSplit.splitAmong')}</Text>
        <Text style={styles.summaryValue}>{t('budget:expenseSplit.participants', { count: participants.length })}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>{t('budget:expenseSplit.splitTypeLabel')}</Text>
        <Text style={styles.summaryValue}>
          {splitType === 'equal' && t('budget:expenseSplit.equalSplit')}
          {splitType === 'percentage' && t('budget:expenseSplit.percentageSplit')}
          {splitType === 'custom' && t('budget:expenseSplit.customAmount')}
        </Text>
      </View>

      {!isValidSplit() && (
        <View style={styles.validationError}>
          <Ionicons name="warning" size={16} color="#ef4444" />
          <Text style={styles.validationErrorText}>
            {splitType === 'percentage' && t('budget:expenseSplit.percentagesMustAdd')}
            {splitType === 'custom' && t('budget:expenseSplit.amountsMustEqual')}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('budget:expenseSplit.title')}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {renderSplitTypeSelector()}
        
        {splitType === 'equal' && renderEqualSplit()}
        {splitType === 'percentage' && renderPercentageSplit()}
        {splitType === 'custom' && renderCustomSplit()}
        
        {renderSplitSummary()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.confirmButton,
            !isValidSplit() && styles.confirmButtonDisabled,
          ]}
          onPress={() => {
            if (isValidSplit()) {
              onSplitsChange(splits);
            } else {
              Alert.alert(t('budget:expenseSplit.invalidSplit'), t('budget:expenseSplit.invalidSplitMessage'));
            }
          }}
          disabled={!isValidSplit()}
        >
          <Text style={styles.confirmButtonText}>{t('budget:expenseSplit.confirmSplit')}</Text>
        </TouchableOpacity>
      </View>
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
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  splitTypeSelector: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginBottom: 16,
  },
  splitTypeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  splitTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  splitTypeButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  splitTypeButtonText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    textAlign: 'center',
  },
  splitTypeButtonTextActive: {
    color: '#ffffff',
  },
  splitDetails: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginBottom: 16,
  },
  splitDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  totalIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  totalValueValid: {
    color: '#10b981',
  },
  totalValueInvalid: {
    color: '#ef4444',
  },
  splitItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  participantInitial: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  participantName: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  splitAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  splitInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  percentageInput: {
    width: 60,
    height: 36,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 14,
    textAlign: 'center',
    marginRight: 4,
  },
  percentageSymbol: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 12,
  },
  currencySymbol: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 4,
  },
  amountInput: {
    width: 80,
    height: 36,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 14,
    textAlign: 'right',
  },
  splitSummary: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  validationError: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  validationErrorText: {
    fontSize: 14,
    color: '#ef4444',
    marginLeft: 8,
    flex: 1,
  },
  footer: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  confirmButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});