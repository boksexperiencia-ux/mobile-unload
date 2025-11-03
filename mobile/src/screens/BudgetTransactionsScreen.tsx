import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Card,
  Button,
  Modal,
  FormControl,
  Input,
  Select,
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

const BudgetTransactionsScreen = () => {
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
        title: 'Error',
        description: 'No se pudieron cargar las transacciones',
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
          title: 'Error',
          description: 'Completa todos los campos',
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
          title: 'Éxito',
          description: 'Transacción actualizada',
          bg: 'success.500',
        });
      } else {
        await createTransaction({
          ...(formData as CreateTransactionInput),
          householdId,
          userId,
        });
        toast.show({
          title: 'Éxito',
          description: 'Transacción registrada',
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
        title: 'Error',
        description: 'No se pudo guardar la transacción',
        bg: 'error.500',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTransaction(id);
      toast.show({
        title: 'Éxito',
        description: 'Transacción eliminada',
        bg: 'success.500',
      });
      await loadTransactions();
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'No se pudo eliminar',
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
            <Heading size="lg">Transacciones</Heading>
            <Button
              size="sm"
              bg="purple.600"
              onPress={() => setIsOpen(true)}
              leftIcon={
                <MaterialCommunityIcons name="plus" size={18} color="white" />
              }
            >
              Nueva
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
                  ? 'Todo'
                  : type === 'income'
                    ? 'Ingresos'
                    : 'Gastos'}
              </Button>
            ))}
          </HStack>

          {/* Transaction List */}
          <VStack space={2}>
            {filtered.length === 0 ? (
              <Text color="gray.500" textAlign="center" py={8}>
                No hay transacciones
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
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {editingId ? 'Editar Transacción' : 'Nueva Transacción'}
          </Modal.Header>
          <Modal.Body>
            <VStack space={3}>
              <FormControl>
                <FormControl.Label>Tipo</FormControl.Label>
                <Select
                  selectedValue={formData.type}
                  onValueChange={(value: any) =>
                    setFormData({
                      ...formData,
                      type: value,
                      category: value === 'income' ? 'salary' : 'groceries',
                    })
                  }
                >
                  <Select.Item label="Gasto" value="expense" />
                  <Select.Item label="Ingreso" value="income" />
                </Select>
              </FormControl>

              <FormControl>
                <FormControl.Label>Categoría</FormControl.Label>
                <Select
                  selectedValue={formData.category as string}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  {categories.map((cat: any) => (
                    <Select.Item key={cat.id} label={cat.name} value={cat.id} />
                  ))}
                </Select>
              </FormControl>

              <FormControl>
                <FormControl.Label>Monto</FormControl.Label>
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
                <FormControl.Label>Descripción</FormControl.Label>
                <Input
                  placeholder="Ej: Compra en Costco"
                  value={formData.description || ''}
                  onChangeText={value =>
                    setFormData({ ...formData, description: value })
                  }
                />
              </FormControl>

              <FormControl>
                <FormControl.Label>Fecha</FormControl.Label>
                <Input
                  placeholder="YYYY-MM-DD"
                  value={formData.date || ''}
                  onChangeText={value =>
                    setFormData({ ...formData, date: value })
                  }
                />
              </FormControl>

              <Button bg="purple.600" onPress={handleSubmit} mt={4}>
                {editingId ? 'Actualizar' : 'Guardar'}
              </Button>
            </VStack>
          </Modal.Body>
        </Modal.Content>
      </Modal>
    </Box>
  );
};

export default BudgetTransactionsScreen;
