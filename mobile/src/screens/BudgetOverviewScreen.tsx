import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Card,
  Progress,
  Badge,
  Button,
  useToast,
  Heading,
  Divider,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type {
  BudgetStats,
  FinancialGoal,
  BudgetProjection,
} from '../client/types/budget';
import {
  getBudgetStats,
  getGoals,
  getBudgetProjections,
} from '../client/services/budgetService';
import { calculateFinancialHealthScore } from '../services/aiRecommendationsService';

const BudgetOverviewScreen = ({ navigation }: any) => {
  const [stats, setStats] = useState<BudgetStats | null>(null);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [projections, setProjections] = useState<BudgetProjection[]>([]);
  const [healthScore, setHealthScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const householdId = 'household_1';
  const userId = 'user_1';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const [monthlyStats, gls, projs] = await Promise.all([
        getBudgetStats(householdId, 'month'),
        getGoals(householdId),
        getBudgetProjections(householdId),
      ]);

      setStats(monthlyStats);
      setGoals(gls);
      setProjections(projs);

      // Calculate savings and debt from goals
      const savings = gls
        .filter(g => g.type === 'savings')
        .reduce((sum, g) => sum + g.currentAmount, 0);
      const debt = gls
        .filter(g => g.type === 'debt_payoff')
        .reduce((sum, g) => sum + (g.targetAmount - g.currentAmount), 0);

      const score = calculateFinancialHealthScore(
        monthlyStats.totalIncome,
        monthlyStats.totalExpenses,
        savings,
        debt
      );
      setHealthScore(score.score);
    } catch (error) {
      toast.show({
        title: 'Error',
        description: 'No se pudieron cargar los datos',
        bg: 'error.500',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    if (score >= 40) return 'error';
    return 'danger';
  };

  const getHealthMessage = (score: number) => {
    if (score >= 80) return '¡Excelente gestión financiera!';
    if (score >= 60) return 'Buen trabajo, hay espacio para mejorar';
    if (score >= 40) return 'Necesitas ajustes en tu presupuesto';
    return 'Enfócate en reducir gastos';
  };

  if (loading) {
    return (
      <VStack flex={1} justifyContent="center" alignItems="center" bg="white">
        <MaterialCommunityIcons name="loading" size={40} color="#8B5CF6" />
        <Text mt="4">Cargando presupuesto...</Text>
      </VStack>
    );
  }

  const balance = stats?.balance || 0;
  const savingsRate = stats?.totalIncome
    ? (balance / stats.totalIncome) * 100
    : 0;
  const expensePercentage = stats?.totalIncome
    ? (stats.totalExpense / stats.totalIncome) * 100
    : 0;
  const activeGoals = goals.filter(g => g.status === 'active').length;
  const completedGoals = goals.filter(g => g.status === 'completed').length;

  return (
    <ScrollView bg="white">
      <VStack space={4} p={4}>
        {/* Header */}
        <Box>
          <Heading size="lg" color="purple.700">
            Presupuesto Familiar
          </Heading>
          <Text fontSize="sm" color="gray.500">
            Gestiona tus ingresos y gastos
          </Text>
        </Box>

        {/* Health Score Card */}
        <Card bg={`${getHealthColor(healthScore)}.50`} borderRadius="lg" p={4}>
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontSize="sm" fontWeight="500" color="gray.700">
                  Salud Financiera
                </Text>
                <Text fontSize="xs" color="gray.600" mt={1}>
                  {getHealthMessage(healthScore)}
                </Text>
              </VStack>
              <VStack alignItems="center">
                <Text
                  fontSize="3xl"
                  fontWeight="bold"
                  color={`${getHealthColor(healthScore)}.700`}
                >
                  {healthScore}
                </Text>
              </VStack>
            </HStack>
            <Progress
              value={healthScore}
              bg={`${getHealthColor(healthScore)}.200`}
            />
          </VStack>
        </Card>

        {/* KPIs Grid */}
        <VStack space={3}>
          {/* Income */}
          <Card borderRadius="lg" p={4} bg="gray.50">
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontSize="sm" color="gray.600">
                  Ingresos
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="green.700" mt={1}>
                  ${stats?.totalIncome.toFixed(0)}
                </Text>
              </VStack>
              <MaterialCommunityIcons
                name="trending-up"
                size={32}
                color="#10B981"
              />
            </HStack>
          </Card>

          {/* Expenses */}
          <Card borderRadius="lg" p={4} bg="gray.50">
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontSize="sm" color="gray.600">
                  Gastos
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="red.700" mt={1}>
                  ${stats?.totalExpense.toFixed(0)}
                </Text>
              </VStack>
              <MaterialCommunityIcons
                name="trending-down"
                size={32}
                color="#EF4444"
              />
            </HStack>
          </Card>

          {/* Balance */}
          <Card
            borderRadius="lg"
            p={4}
            bg={balance >= 0 ? 'green.50' : 'red.50'}
            borderWidth={1}
            borderColor={balance >= 0 ? 'green.300' : 'red.300'}
          >
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontSize="sm" color="gray.600">
                  Balance
                </Text>
                <Text
                  fontSize="2xl"
                  fontWeight="bold"
                  color={balance >= 0 ? 'green.700' : 'red.700'}
                  mt={1}
                >
                  ${balance.toFixed(0)}
                </Text>
              </VStack>
              <MaterialCommunityIcons
                name={balance >= 0 ? 'lightning-bolt' : 'alert-circle'}
                size={32}
                color={balance >= 0 ? '#10B981' : '#EF4444'}
              />
            </HStack>
          </Card>

          {/* Savings Rate */}
          <Card borderRadius="lg" p={4} bg="blue.50">
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontSize="sm" color="gray.600">
                  Tasa de Ahorro
                </Text>
                <Text fontSize="2xl" fontWeight="bold" color="blue.700" mt={1}>
                  {savingsRate.toFixed(1)}%
                </Text>
              </VStack>
              <MaterialCommunityIcons name="target" size={32} color="#3B82F6" />
            </HStack>
          </Card>
        </VStack>

        <Divider />

        {/* Expense Distribution */}
        <VStack space={2}>
          <Heading size="md" color="gray.900">
            Distribución de Gastos
          </Heading>
          <Text fontSize="sm" color="gray.600">
            {expensePercentage.toFixed(1)}% de los ingresos
          </Text>
          <Progress
            value={Math.min(expensePercentage, 100)}
            bg={expensePercentage <= 70 ? 'green.200' : 'orange.200'}
          />

          {/* Top Categories */}
          {Object.entries(stats?.byCategory || {})
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([category, amount]) => (
              <HStack
                key={category}
                justifyContent="space-between"
                bg="gray.50"
                p={3}
                borderRadius="md"
              >
                <Text
                  fontSize="sm"
                  fontWeight="500"
                  flex={1}
                  textTransform="capitalize"
                >
                  {category}
                </Text>
                <Text fontSize="sm" fontWeight="bold">
                  ${amount.toFixed(0)}
                </Text>
              </HStack>
            ))}
        </VStack>

        <Divider />

        {/* Goals Summary */}
        <VStack space={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <Heading size="md" color="gray.900">
              Metas Financieras
            </Heading>
            <Button
              size="sm"
              bg="purple.600"
              leftIcon={
                <MaterialCommunityIcons name="plus" size={18} color="white" />
              }
              onPress={() => navigation?.navigate('BudgetGoals')}
            >
              Nueva
            </Button>
          </HStack>

          <HStack space={2}>
            <Badge colorScheme="success" p={2}>
              {activeGoals} activa{activeGoals !== 1 ? 's' : ''}
            </Badge>
            <Badge colorScheme="info" p={2}>
              {completedGoals} completada{completedGoals !== 1 ? 's' : ''}
            </Badge>
          </HStack>

          {goals.slice(0, 2).map(goal => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            return (
              <Card key={goal.id} borderRadius="lg" p={3} bg="gray.50">
                <VStack space={2}>
                  <HStack justifyContent="space-between" alignItems="center">
                    <Text fontSize="sm" fontWeight="600" flex={1}>
                      {goal.emoji} {goal.name}
                    </Text>
                    <Badge fontSize="xs">{progress.toFixed(0)}%</Badge>
                  </HStack>
                  <Progress value={progress} size="sm" />
                  <Text fontSize="xs" color="gray.600">
                    ${goal.currentAmount.toFixed(0)} / $
                    {goal.targetAmount.toFixed(0)}
                  </Text>
                </VStack>
              </Card>
            );
          })}
        </VStack>

        {/* Action Buttons */}
        <VStack space={2} mt={4}>
          <Button
            size="lg"
            bg="purple.600"
            leftIcon={
              <MaterialCommunityIcons name="plus" size={20} color="white" />
            }
            onPress={() => navigation?.navigate('BudgetTransactions')}
          >
            Registrar Gasto/Ingreso
          </Button>
          <Button
            size="lg"
            variant="outline"
            borderColor="purple.600"
            _text={{ color: 'purple.600' }}
            leftIcon={
              <MaterialCommunityIcons
                name="chart-line"
                size={20}
                color="#8B5CF6"
              />
            }
            onPress={() => navigation?.navigate('BudgetRecommendations')}
          >
            Ver Recomendaciones
          </Button>
        </VStack>
      </VStack>
    </ScrollView>
  );
};

export default BudgetOverviewScreen;
