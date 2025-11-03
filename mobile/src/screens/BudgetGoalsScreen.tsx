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

const BudgetGoalsScreen = () => {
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
        title: 'Error',
        description: 'No se pudieron cargar las metas',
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
          title: 'Error',
          description: 'Completa los campos requeridos',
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
          title: 'Éxito',
          description: 'Meta actualizada',
          bg: 'success.500',
        });
      } else {
        await createGoal(formData as CreateGoalInput);
        toast.show({
          title: 'Éxito',
          description: 'Meta creada',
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
        title: 'Error',
        description: 'No se pudo guardar la meta',
        bg: 'error.500',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoal(id);
      toast.show({
        title: 'Éxito',
        description: 'Meta eliminada',
        bg: 'success.500',
      });
      await loadGoals();
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'No se pudo eliminar',
        bg: 'error.500',
      });
    }
  };

  const handleUpdateProgress = async (goalId: string, newAmount: number) => {
    try {
      await updateGoal({ id: goalId, currentAmount: newAmount });
      await loadGoals();
      toast.show({
        title: 'Éxito',
        description: 'Progreso actualizado',
        bg: 'success.500',
      });
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'No se pudo actualizar',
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
      savings: '💰 Ahorro',
      debt_payoff: '💳 Pagar Deuda',
      expense_reduction: '📉 Reducir Gastos',
      investment: '📈 Inversión',
      purchase: '🛍️ Compra',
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
                placeholder="Agregar monto"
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
                      title: '¡Felicidades!',
                      description: 'Meta completada 🎉',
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
            <Heading size="lg">Metas Financieras</Heading>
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

          {activeGoals.length > 0 && (
            <VStack space={2}>
              <Heading size="md" color="gray.900">
                En Progreso
              </Heading>
              {activeGoals.map(renderGoalCard)}
            </VStack>
          )}

          {completedGoals.length > 0 && (
            <VStack space={2}>
              <Heading size="md" color="green.900">
                Completadas
              </Heading>
              {completedGoals.map(renderGoalCard)}
            </VStack>
          )}

          {goals.length === 0 && (
            <Text color="gray.500" textAlign="center" py={8}>
              No hay metas. ¡Crea una para empezar!
            </Text>
          )}
        </VStack>
      </ScrollView>

      {/* Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {editingId ? 'Editar Meta' : 'Nueva Meta Financiera'}
          </Modal.Header>
          <Modal.Body>
            <VStack space={3}>
              <FormControl>
                <FormControl.Label>Nombre</FormControl.Label>
                <Input
                  placeholder="Ej: Fondo de Emergencia"
                  value={formData.name || ''}
                  onChangeText={v => setFormData({ ...formData, name: v })}
                />
              </FormControl>

              <FormControl>
                <FormControl.Label>Tipo</FormControl.Label>
                <Select
                  selectedValue={formData.type}
                  onValueChange={(v: any) =>
                    setFormData({ ...formData, type: v })
                  }
                >
                  <Select.Item label="💰 Ahorro" value="savings" />
                  <Select.Item label="💳 Pagar Deuda" value="debt_payoff" />
                  <Select.Item
                    label="📉 Reducir Gastos"
                    value="expense_reduction"
                  />
                </Select>
              </FormControl>

              <FormControl>
                <FormControl.Label>Monto Objetivo</FormControl.Label>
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
                <FormControl.Label>Fecha Objetivo</FormControl.Label>
                <Input
                  placeholder="YYYY-MM-DD"
                  value={formData.targetDate || ''}
                  onChangeText={v => setFormData({ ...formData, targetDate: v })}
                />
              </FormControl>

              <Button bg="purple.600" onPress={handleSubmit} mt={4}>
                {editingId ? 'Actualizar' : 'Crear Meta'}
              </Button>
            </VStack>
          </Modal.Body>
        </Modal.Content>
      </Modal>
    </Box>
  );
};

export default BudgetGoalsScreen;
