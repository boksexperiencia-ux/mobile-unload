import React, { useState, useEffect } from 'react';
import { Modal as RNModal, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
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
  Pressable,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type {
  BudgetTransaction,
  ExpenseCategory,
  CreateTransactionInput,
} from '../client/types/budget';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../client/services/budgetService';
import { useI18n } from '@/i18n/hooks';

const BudgetTransactionsScreen = () => {
  const { t } = useI18n();
  const [transactions, setTransactions] = useState<BudgetTransaction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>(
    'all'
  );
  const toast = useToast();

  const [formData, setFormData] = useState<Partial<CreateTransactionInput>>({
    type: 'expense',
    category: 'groceries' as ExpenseCategory,
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const householdId = 'household_1';
  const userId = 'user_1';

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const txns = await getTransactions(householdId);
      setTransactions(txns);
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
      if (!formData.description || !formData.amount || formData.amount <= 0) {
        toast.show({
          title: t('common:error'),
          description: t('budget:errors.requiredField'),
          bg: 'warning.500',
        });
        return;
      }

      if (editingId) {
        await updateTransaction({
          id: editingId,
          ...formData,
        });
        toast.show({
          title: t('common:success'),
          description: t('budget:success.transactionUpdated'),
          bg: 'success.500',
        });
      } else {
        await createTransaction({
          ...(formData as CreateTransactionInput),
          householdId,
          userId,
        });
        toast.show({
          title: t('common:success'),
          description: t('budget:success.transactionAdded'),
          bg: 'success.500',
        });
      }

      setFormData({
        type: 'expense',
        category: 'groceries',
        amount: 0,
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      setEditingId(null);
      setIsOpen(false);
      await loadTransactions();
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
      await deleteTransaction(id);
      toast.show({
        title: t('common:success'),
        description: t('budget:transactions.deleteSuccess'),
        bg: 'success.500',
      });
      await loadTransactions();
    } catch (error) {
      toast.show({
        title: t('common:error'),
        description: t('budget:transactions.deleteError'),
        bg: 'error.500',
      });
    }
  };

  const categories =
    formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const filtered = transactions.filter(t => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    return true;
  });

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
            <Heading size="lg">{t('budget:transactions.title')}</Heading>
            <Button
              size="sm"
              bg="purple.600"
              onPress={() => setIsOpen(true)}
              leftIcon={
                <MaterialCommunityIcons name="plus" size={18} color="white" />
              }
            >
              {t('budget:transactions.addTransaction')}
            </Button>
          </HStack>

          {/* Filter */}
          <HStack space={2}>
            {(['all', 'income', 'expense'] as const).map(type => (
              <Button
                key={type}
                size="sm"
                variant={typeFilter === type ? 'solid' : 'outline'}
                bg={typeFilter === type ? 'purple.600' : 'transparent'}
                onPress={() => setTypeFilter(type)}
              >
                {type === 'all'
                  ? t('common:filters.all')
                  : type === 'income'
                    ? t('budget:transactions.income')
                    : t('budget:transactions.expense')}
              </Button>
            ))}
          </HStack>

          {/* Transaction List */}
          <VStack space={2}>
            {filtered.length === 0 ? (
              <Text color="gray.500" textAlign="center" py={8}>
                {t('budget:transactions.noTransactions')}
              </Text>
            ) : (
              filtered
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                )
                .map(transaction => (
                  <Card key={transaction.id} p={3} borderRadius="lg">
                    <Pressable
                      onLongPress={() => {
                        setEditingId(transaction.id);
                        setFormData({
                          type: transaction.type,
                          category: transaction.category as any,
                          amount: transaction.amount,
                          description: transaction.description,
                          date: transaction.date.split('T')[0],
                        });
                        setIsOpen(true);
                      }}
                    >
                      <HStack
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <VStack flex={1}>
                          <Text fontSize="sm" fontWeight="600">
                            {transaction.description}
                          </Text>
                          <Text fontSize="xs" color="gray.600">
                            {transaction.category} •{' '}
                            {new Date(transaction.date).toLocaleDateString()}
                          </Text>
                        </VStack>
                        <VStack alignItems="flex-end">
                          <Text
                            fontSize="sm"
                            fontWeight="bold"
                            color={
                              transaction.type === 'income'
                                ? 'green.700'
                                : 'red.700'
                            }
                          >
                            {transaction.type === 'income' ? '+' : '-'}$
                            {transaction.amount.toFixed(2)}
                          </Text>
                        </VStack>
                        <Button
                          size="xs"
                          variant="ghost"
                          colorScheme="danger"
                          onPress={() => handleDelete(transaction.id)}
                          leftIcon={
                            <MaterialCommunityIcons
                              name="trash-can"
                              size={16}
                              color="#EF4444"
                            />
                          }
                        />
                      </HStack>
                    </Pressable>
                  </Card>
                ))
            )}
          </VStack>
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
              <Text style={modalStyles.headerText}>
                {editingId ? t('budget:transactions.editTransaction') : t('budget:transactions.addTransaction')}
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)} style={modalStyles.closeButton}>
                <Text style={modalStyles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </RNView>

            <ScrollView style={modalStyles.body}>
              <VStack space={3}>
                <FormControl>
                  <FormControl.Label>{t('budget:transactions.type')}</FormControl.Label>
                  <Box borderWidth={1} borderColor="gray.300" borderRadius={4}>
                    <Picker
                      selectedValue={formData.type}
                      onValueChange={(value: any) =>
                        setFormData({
                          ...formData,
                          type: value,
                          category: value === 'income' ? 'salary' : 'groceries',
                        })
                      }
                    >
                      <Picker.Item label={t('budget:transactions.expense')} value="expense" />
                      <Picker.Item label={t('budget:transactions.income')} value="income" />
                    </Picker>
                  </Box>
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:transactions.category')}</FormControl.Label>
                  <Box borderWidth={1} borderColor="gray.300" borderRadius={4}>
                    <Picker
                      selectedValue={formData.category as string}
                      onValueChange={(value: any) =>
                        setFormData({ ...formData, category: value })
                      }
                    >
                      {categories.map((cat: any) => (
                        <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
                      ))}
                    </Picker>
                  </Box>
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:transactions.amount')}</FormControl.Label>
                  <Input
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    value={formData.amount?.toString() || ''}
                    onChangeText={value =>
                      setFormData({ ...formData, amount: parseFloat(value) || 0 })
                    }
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:transactions.description')}</FormControl.Label>
                  <Input
                    placeholder={t('budget:transactions.description')}
                    value={formData.description || ''}
                    onChangeText={value =>
                      setFormData({ ...formData, description: value })
                    }
                  />
                </FormControl>

                <FormControl>
                  <FormControl.Label>{t('budget:transactions.date')}</FormControl.Label>
                  <Input
                    placeholder="YYYY-MM-DD"
                    value={formData.date || ''}
                    onChangeText={value =>
                      setFormData({ ...formData, date: value })
                    }
                  />
                </FormControl>

                <Button bg="purple.600" onPress={handleSubmit} mt={4}>
                  {editingId ? t('common:buttons.update') : t('common:buttons.save')}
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
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  body: {
    padding: 16,
  },
});

export default BudgetTransactionsScreen;
