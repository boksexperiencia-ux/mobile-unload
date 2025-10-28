import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../store';
import { useAuth } from '../../../contexts/AuthContext';
import { FamilyMember } from '../../family/store/familySlice';
import {
  SharedWalletDashboard,
  CreateSharedWalletForm,
  ExpenseSplitForm,
  ApprovalWorkflow,
  ParentalControlsManager,
  SharedWalletAnalytics,
} from '../components/SharedWallet';
import { SharedWallet, ExpenseSplit } from '../types/sharedWallet';

type ScreenMode =
  | 'dashboard'
  | 'create-wallet'
  | 'wallet-detail'
  | 'expense-split'
  | 'approval-workflow'
  | 'parental-controls'
  | 'analytics';

interface SharedWalletScreenProps {
  navigation: any;
  route: any;
}

export const SharedWalletScreen: React.FC<SharedWalletScreenProps> = ({
  navigation,
  route,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useAuth();
  const { currentWallet } = useSelector((state: RootState) => state.sharedWallet);
  const { currentFamily } = useSelector((state: RootState) => state.family);

  const [screenMode, setScreenMode] = useState<ScreenMode>('dashboard');
  const [expenseSplitData, setExpenseSplitData] = useState<{
    amount: number;
    currency: string;
  } | null>(null);

  // Mock family members data - in a real app, this would come from the family store
  const familyMembers = currentFamily?.members.map((member: FamilyMember) => ({
    id: member.id,
    name: member.name,
    email: member.email || '',
    avatar: member.avatar,
  })) || [];

  useEffect(() => {
    // Handle navigation params if coming from other screens
    if (route.params?.mode) {
      setScreenMode(route.params.mode);
    }
  }, [route.params]);

  const handleWalletSelect = (wallet: SharedWallet) => {
    setScreenMode('wallet-detail');
    // In a real app, you might navigate to a detailed wallet screen
    // For now, we'll show the analytics
    setScreenMode('analytics');
  };

  const handleCreateWallet = () => {
    setScreenMode('create-wallet');
  };

  const handleCreateWalletSuccess = () => {
    setScreenMode('dashboard');
    Alert.alert('Success', 'Shared wallet created successfully!');
  };

  const handleCreateWalletCancel = () => {
    setScreenMode('dashboard');
  };

  const handleExpenseSplit = (amount: number, currency: string) => {
    setExpenseSplitData({ amount, currency });
    setScreenMode('expense-split');
  };

  const handleExpenseSplitComplete = (splits: ExpenseSplit[]) => {
    // Handle the expense splits - in a real app, this would create a transaction
    console.log('Expense splits:', splits);
    setExpenseSplitData(null);
    setScreenMode('dashboard');
    Alert.alert('Success', 'Expense split created successfully!');
  };

  const handleExpenseSplitCancel = () => {
    setExpenseSplitData(null);
    setScreenMode('dashboard');
  };

  const handleShowApprovalWorkflow = () => {
    setScreenMode('approval-workflow');
  };

  const handleShowParentalControls = () => {
    setScreenMode('parental-controls');
  };

  const handleShowAnalytics = () => {
    setScreenMode('analytics');
  };

  const handleCloseModal = () => {
    setScreenMode('dashboard');
  };

  if (!user || !currentFamily) {
    return null;
  }

  const renderScreen = () => {
    switch (screenMode) {
      case 'dashboard':
        return (
          <SharedWalletDashboard
            familyId={currentFamily.id}
            onWalletSelect={handleWalletSelect}
            onCreateWallet={handleCreateWallet}
          />
        );

      case 'create-wallet':
        return (
          <CreateSharedWalletForm
            familyId={currentFamily.id}
            familyMembers={familyMembers}
            onSuccess={handleCreateWalletSuccess}
            onCancel={handleCreateWalletCancel}
          />
        );

      case 'expense-split':
        if (!expenseSplitData || !currentWallet) return null;
        return (
          <ExpenseSplitForm
            amount={expenseSplitData.amount}
            participants={currentWallet.participants}
            currency={expenseSplitData.currency}
            onSplitsChange={handleExpenseSplitComplete}
            onCancel={handleExpenseSplitCancel}
          />
        );

      case 'approval-workflow':
        if (!currentWallet) return null;
        return (
          <ApprovalWorkflow
            familyId={currentFamily.id}
            walletId={currentWallet.id}
            currentUserId={user.id}
            onClose={handleCloseModal}
          />
        );

      case 'parental-controls':
        if (!currentWallet) return null;
        return (
          <ParentalControlsManager
            familyId={currentFamily.id}
            walletId={currentWallet.id}
            currentUserId={user.id}
            participants={currentWallet.participants}
            onClose={handleCloseModal}
          />
        );

      case 'analytics':
        if (!currentWallet) return null;
        return (
          <SharedWalletAnalytics
            familyId={currentFamily.id}
            wallet={currentWallet}
            onClose={handleCloseModal}
          />
        );

      default:
        return (
          <SharedWalletDashboard
            familyId={currentFamily.id}
            onWalletSelect={handleWalletSelect}
            onCreateWallet={handleCreateWallet}
          />
        );
    }
  };

  return <View style={styles.container}>{renderScreen()}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
});
export default SharedWalletScreen;
