import React, { useState, useEffect } from 'react';
import { Modal as RNModal, StyleSheet, TouchableOpacity, View as RNView, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Card,
  Button,
  FormControl,
  Input,
  useToast,
  Heading,
  Progress,
  Badge,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { FinancialGoal, CreateGoalInput } from '../client/types/budget';
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
} from '../client/services/budgetService';
import { useI18n } from '@/i18n/hooks';

const BudgetGoalsScreen = () => {
  const { t } = useI18n();
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [formData, setFormData] = useState<Partial<CreateGoalInput>>({
    name: '',
    type: 'savings',
    targetAmount: 0,
    targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0],
  });

  const householdId = 'household_1';
  const userId = 'user_1';

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const gls = await getGoals(householdId);
      setGoals(gls);
    } catch (error) {
      toast.show({
        title: t('common:error'),
        description: t('budget:errors.loadFailed'),
        bg: 'error.500',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      if (
        !formData.name ||
        !formData.targetAmount ||
        formData.targetAmount <= 0
      ) {
        toast.show({
          title: t('common:error'),
          description: t('budget:errors.requiredField'),
          bg: 'warning.500',
        });
        return;
      }

      if (editingId) {
        await updateGoal({
          id: editingId,
          name: formData.name,
          targetAmount: formData.targetAmount,
          targetDate: formData.targetDate,
          type: formData.type,
        });
        toast.show({
          title: t('common:success'),
          description: t('budget:success.goalUpdated'),
          bg: 'success.500',
        });
      } else {
        await createGoal(formData as CreateGoalInput);
        toast.show({
          title: t('common:success'),
          description: t('budget:success.goalCreated'),
          bg: 'success.500',
        });
      }

      setFormData({
        name: '',
        type: 'savings',
        targetAmount: 0,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0],
      });
      setEditingId(null);
      setIsOpen(false);
      await loadGoals();
    } catch (error) {
      toast.show({
        title: t('common:error'),
        description: t('budget:errors.saveFailed'),
        bg: 'error.500',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoal(id);
      toast.show({
        title: t('common:success'),
        description: t('budget:goals.deleteSuccess'),
        bg: 'success.500',
      });
      await loadGoals();
    } catch (error) {
      toast.show({
        title: t('common:error'),
        description: t('budget:goals.deleteError'),
        bg: 'error.500',
      });
    }
  };

  const handleUpdateProgress = async (goalId: string, newAmount: number) => {
    try {
      await updateGoal({ id: goalId, currentAmount: newAmount });
      await loadGoals();
      toast.show({
        title: t('common:success'),
        description: t('budget:success.goalUpdated'),
        bg: 'success.500',
      });
    } catch (error) {
      toast.show({
        title: t('common:error'),
        description: t('budget:errors.saveFailed'),
        bg: 'error.500',
      });
    }
  };

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  const renderGoalCard = (goal: FinancialGoal) => {
    const progress = (goal.currentAmount / goal.targetAmount) * 100;
    const isCompleted = goal.status === 'completed';

    const typeLabel: Record<string, string> = {
      savings: `💰 ${t('budget:categories.savings')}`,
      debt_payoff: `💳 ${t('budget:goals.debtPayoff', 'Pagar Deuda')}`,
      expense_reduction: `📉 ${t('budget:goals.expenseReduction', 'Reducir Gastos')}`,
      investment: `📈 ${t('budget:categories.investment', 'Inversión')}`,
      purchase: `🛍️ ${t('budget:goals.purchase', 'Compra')}`,
    };

    const goalTypeLabel = typeLabel[goal.type] || goal.type;

    return (
      <Card
        key={goal.id}
        p={3}
        borderRadius="lg"
        bg={isCompleted ? 'green.50' : 'white'}
      >
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontSize="sm" fontWeight="600">
                {goal.name}
              </Text>
              <Badge
                fontSize="xs"
                colorScheme={goal.type === 'savings' ? 'success' : 'warning'}
              >
                {goalTypeLabel}
              </Badge>
            </VStack>
            <Button
              size="xs"
              variant="ghost"
              colorScheme="danger"
              onPress={() => handleDelete(goal.id)}
            >
              <MaterialCommunityIcons
                name="trash-can"
                size={18}
                color="#EF4444"
              />
            </Button>
          </HStack>

          <Progress value={Math.min(progress, 100)} size="sm" />

          <HStack justifyContent="space-between">
            <Text fontSize="xs" color="gray.600">
              ${goal.currentAmount.toFixed(0)} / ${goal.targetAmount.toFixed(0)}
            </Text>
            <Badge colorScheme={isCompleted ? 'success' : 'info'}>
              {progress.toFixed(0)}%
            </Badge>
          </HStack>

          {!isCompleted && (
            <HStack space={2}>
              <Input
                flex={1}
                size="sm"
                placeholder={t('budget:goals.addAmount', 'Add amount')}
                keyboardType="decimal-pad"
                onSubmitEditing={e => {
                  const amount = parseFloat(e.nativeEvent.text);
                  if (amount > 0) {
                    handleUpdateProgress(goal.id, goal.currentAmount + amount);
                  }
                }}
              />
              <Button
                size="sm"
                bg="purple.600"
                onPress={() => {
                  if (goal.currentAmount >= goal.targetAmount) {
                    updateGoal({
                      id: goal.id,
                      status: 'completed',
                    });
                    loadGoals();
                    toast.show({
                      title: t('common:success'),
                      description: t('budget:goals.completed'),
                      bg: 'success.500',
                    });
                  }
                }}
              >
                <MaterialCommunityIcons name="check" size={18} color="white" />
              </Button>
            </HStack>
          )}
        </VStack>
      </Card>
    );
  };

  if (loading) {
    return (
      <VStack flex={1} justifyContent="center" alignItems="center">
        <MaterialCommunityIcons name="loading" size={40} color="#8B5CF6" />
      </VStack>
    );
  }

  return (
    <Box flex={1} bg="white">
      <ScrollView>
        <VStack space={4} p={4}>
          <HStack justifyContent="space-between" alignItems="center">
            <Heading size="lg">{t('budget:goals.title')}</Heading>
            <Button
              size="sm"
              bg="purple.600"
              onPress={() => setIsOpen(true)}
              leftIcon={
                <MaterialCommunityIcons name="plus" size={18} color="white" />
              }
            >
              {t('budget:goals.createGoal')}
            </Button>
          </HStack>

          {activeGoals.length > 0 && (
            <VStack space={2}>
              <Heading size="md" color="gray.900">
                {t('budget:goals.inProgress')}
              </Heading>
              {activeGoals.map(renderGoalCard)}
            </VStack>
          )}

          {completedGoals.length > 0 && (
            <VStack space={2}>
              <Heading size="md" color="green.900">
                {t('budget:goals.completed')}
              </Heading>
              {completedGoals.map(renderGoalCard)}
            </VStack>
          )}

          {goals.length === 0 && (
            <Text color="gray.500" textAlign="center" py={8}>
              {t('budget:goals.noGoals')}
            </Text>
          )}
        </VStack>
      </ScrollView>

      {/* Modal */}
      <RNModal
        visible={isOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsOpen(false)}
      >
        <RNView style={modalStyles.overlay}>
          <RNView style={modalStyles.modalContent}>
            <RNView style={modalStyles.header}>
              <Text fontSize="lg" fontWeight="bold">
                {editingId ? t('budget:goals.editGoal') : t('budget:goals.createGoal')}
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Text fontSize="xl" color="gray.500">×</Text>
              </TouchableOpacity>
            </RNView>

            <ScrollView style={modalStyles.body}>
              <VStack space={3} p={4}>
                <FormControl>
                  <FormControl.Label>{t('budget:goals.goalName')}</FormControl.Label>
                  <Input
                    placeholder={t('budget:goals.goalName')}
                    value={formData.name || ''}
                    onChangeText={v => setFormData({ ...formData, name: v })}
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('common:type', 'Tipo')}</FormControl.Label>
                  <Box borderWidth={1} borderColor="gray.300" borderRadius={4}>
                    <Picker
                      selectedValue={formData.type}
                      onValueChange={(v: any) =>
                        setFormData({ ...formData, type: v })
                      }
                    >
                      <Picker.Item label={`💰 ${t('budget:categories.savings')}`} value="savings" />
                      <Picker.Item label={`💳 ${t('budget:goals.debtPayoff', 'Pagar Deuda')}`} value="debt_payoff" />
                      <Picker.Item
                        label={`📉 ${t('budget:goals.expenseReduction', 'Reducir Gastos')}`}
                        value="expense_reduction"
                      />
                    </Picker>
                  </Box>
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:goals.targetAmount')}</FormControl.Label>
                  <Input
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    value={formData.targetAmount?.toString() || ''}
                    onChangeText={v =>
                      setFormData({ ...formData, targetAmount: parseFloat(v) || 0 })
                    }
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:goals.deadline')}</FormControl.Label>
                  <Input
                    placeholder="YYYY-MM-DD"
                    value={formData.targetDate || ''}
                    onChangeText={v => setFormData({ ...formData, targetDate: v })}
                  />
                </FormControl>

                <Button bg="purple.600" onPress={handleSubmit} mt={4}>
                  {editingId ? t('common:buttons.update') : t('budget:goals.createGoal')}
                </Button>
              </VStack>
            </ScrollView>
          </RNView>
        </RNView>
      </RNModal>
    </Box>
  );
};

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  body: {
    maxHeight: 400,
  },
});

export default BudgetGoalsScreen;
