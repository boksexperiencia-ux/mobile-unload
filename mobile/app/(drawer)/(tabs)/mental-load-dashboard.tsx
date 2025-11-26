import React, { useEffect, useState, useRef } from 'react';
import {
  ScrollView,
  RefreshControl,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Text,
  Progress,
  Badge,
  IconButton,
  Button,
  useTheme,
  Divider,
  Pressable,
} from 'native-base';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { router } from '@/utils/navigation';
import {
  selectCurrentAssessment,
  selectInvisibleTasks,
  selectCategories,
  selectLoadDistribution,
  selectTotalLoad,
  selectIsOverloaded,
  selectHighPriorityTasks,
  performMentalLoadAssessment,
  calculateTotalLoad,
} from '@/features/mentalLoad/store/mentalLoadSlice';
import { selectDelegatedTasks } from '@/features/delegation/store/delegationSlice';
import type { InvisibleTask, MentalLoadCategory } from '@/features/mentalLoad/store/mentalLoadSlice';

const { width: screenWidth } = Dimensions.get('window');

const LoadMeter: React.FC<{ load: number; threshold: number }> = ({ load, threshold }) => {
  const theme = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;
  const { t } = useTranslation();

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: load,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [load]);

  const getLoadColor = () => {
    if (load <= 30) return theme.colors.success[500];
    if (load <= 60) return theme.colors.warning[500];
    if (load <= threshold) return theme.colors.orange[500];
    return theme.colors.danger[500];
  };

  const getLoadStatus = () => {
    if (load <= 30) return t('mentalLoad.status.low');
    if (load <= 60) return t('mentalLoad.status.moderate');
    if (load <= threshold) return t('mentalLoad.status.high');
    return t('mentalLoad.status.overloaded');
  };

  return (
    <Box bg="white" rounded="xl" shadow={3} p={4} mb={4}>
      <VStack space={3}>
        <HStack justifyContent="space-between" alignItems="center">
          <Text fontSize="lg" fontWeight="bold">
            {t('mentalLoad.currentLoad')}
          </Text>
          <Badge colorScheme={load > threshold ? 'danger' : 'info'}>
            {getLoadStatus()}
          </Badge>
        </HStack>

        <Box>
          <Progress
            value={load}
            size="xl"
            colorScheme={
              load <= 30
                ? 'success'
                : load <= 60
                ? 'warning'
                : load <= threshold
                ? 'orange'
                : 'danger'
            }
          />
          <HStack justifyContent="space-between" mt={2}>
            <Text fontSize="2xl" fontWeight="bold" color={getLoadColor()}>
              {Math.round(load)}%
            </Text>
            <Text fontSize="xs" color="gray.500">
              {t('mentalLoad.threshold')}: {threshold}%
            </Text>
          </HStack>
        </Box>

        {load > threshold && (
          <Box bg="danger.50" p={3} rounded="md">
            <HStack space={2} alignItems="center">
              <MaterialIcons name="warning" size={20} color={theme.colors.danger[500]} />
              <Text fontSize="sm" color="danger.700" flex={1}>
                {t('mentalLoad.overloadWarning')}
              </Text>
            </HStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

const CategoryBreakdown: React.FC<{
  categories: MentalLoadCategory[];
  onCategoryPress: (category: MentalLoadCategory) => void;
}> = ({ categories, onCategoryPress }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const sortedCategories = [...categories].sort((a, b) => b.currentLoad - a.currentLoad);

  return (
    <Box bg="white" rounded="xl" shadow={3} p={4} mb={4}>
      <Text fontSize="lg" fontWeight="bold" mb={3}>
        {t('mentalLoad.categoryBreakdown')}
      </Text>

      <VStack space={3}>
        {sortedCategories.map(category => (
          <Pressable key={category.id} onPress={() => onCategoryPress(category)}>
            {({ isPressed }) => (
              <Box
                bg={isPressed ? 'gray.50' : 'white'}
                borderWidth={1}
                borderColor="gray.200"
                rounded="lg"
                p={3}
              >
                <HStack alignItems="center" justifyContent="space-between">
                  <HStack space={3} alignItems="center" flex={1}>
                    {category.icon && (
                      <MaterialIcons
                        name={category.icon as any}
                        size={24}
                        color={category.color || theme.colors.gray[600]}
                      />
                    )}
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        {category.name}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {category.tasks.length} {t('mentalLoad.tasks')}
                      </Text>
                    </VStack>
                  </HStack>
                  <HStack alignItems="center" space={2}>
                    <Text fontSize="sm" fontWeight="bold">
                      {Math.round(category.currentLoad)}%
                    </Text>
                    <MaterialIcons name="chevron-right" size={20} color={theme.colors.gray[400]} />
                  </HStack>
                </HStack>
                <Progress
                  value={category.currentLoad}
                  size="xs"
                  mt={2}
                  colorScheme={category.currentLoad > 70 ? 'danger' : 'primary'}
                />
              </Box>
            )}
          </Pressable>
        ))}
      </VStack>
    </Box>
  );
};

const InvisibleTaskTracker: React.FC<{
  tasks: InvisibleTask[];
  onTaskPress: (task: InvisibleTask) => void;
}> = ({ tasks, onTaskPress }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const urgentTasks = tasks.filter(task => task.loadWeight >= 7);
  const recentTasks = tasks.slice(0, 5);

  return (
    <Box bg="white" rounded="xl" shadow={3} p={4} mb={4}>
      <HStack justifyContent="space-between" alignItems="center" mb={3}>
        <Text fontSize="lg" fontWeight="bold">
          {t('mentalLoad.invisibleTasks')}
        </Text>
        <Badge variant="subtle" colorScheme="purple">
          {tasks.length} {t('mentalLoad.total')}
        </Badge>
      </HStack>

      {urgentTasks.length > 0 && (
        <Box bg="orange.50" p={3} rounded="md" mb={3}>
          <Text fontSize="sm" fontWeight="medium" color="orange.800" mb={2}>
            {t('mentalLoad.urgentTasks')}
          </Text>
          <VStack space={2}>
            {urgentTasks.slice(0, 3).map(task => (
              <TouchableOpacity key={task.id} onPress={() => onTaskPress(task)}>
                <HStack space={2} alignItems="center">
                  <MaterialCommunityIcons
                    name="alert-octagon"
                    size={16}
                    color={theme.colors.orange[600]}
                  />
                  <Text fontSize="sm" color="orange.700" flex={1}>
                    {task.title}
                  </Text>
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        </Box>
      )}

      <VStack space={2}>
        {recentTasks.map(task => (
          <TouchableOpacity key={task.id} onPress={() => onTaskPress(task)}>
            <HStack justifyContent="space-between" alignItems="center" py={2}>
              <VStack flex={1}>
                <Text fontSize="sm" fontWeight="medium">
                  {task.title}
                </Text>
                <HStack space={2} alignItems="center" mt={1}>
                  <Badge size="sm" variant="subtle" colorScheme="gray">
                    {t(`mentalLoad.frequency.${task.frequency}`)}
                  </Badge>
                  {task.isDelegatable && (
                    <Badge size="sm" variant="subtle" colorScheme="green">
                      {t('mentalLoad.delegatable')}
                    </Badge>
                  )}
                  {task.isAutomatable && (
                    <Badge size="sm" variant="subtle" colorScheme="blue">
                      {t('mentalLoad.automatable')}
                    </Badge>
                  )}
                </HStack>
              </VStack>
              <IconButton
                icon={<MaterialIcons name="arrow-forward" size={16} />}
                size="sm"
                variant="ghost"
                onPress={() => onTaskPress(task)}
              />
            </HStack>
          </TouchableOpacity>
        ))}
      </VStack>

      <Button
        mt={3}
        size="sm"
        variant="outline"
        onPress={() => router.push('/mental-load/tasks')}
      >
        {t('mentalLoad.viewAllTasks')}
      </Button>
    </Box>
  );
};

const QuickDelegationActions: React.FC = () => {
  const { t } = useTranslation();
  const delegatedTasks = useAppSelector(selectDelegatedTasks);
  const pendingDelegations = delegatedTasks.filter(task => task.status === 'pending');

  return (
    <Box bg="white" rounded="xl" shadow={3} p={4} mb={4}>
      <Text fontSize="lg" fontWeight="bold" mb={3}>
        {t('mentalLoad.quickActions')}
      </Text>

      <VStack space={3}>
        <TouchableOpacity onPress={() => router.push('/delegation/create')}>
          <HStack
            bg="primary.50"
            p={3}
            rounded="lg"
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack space={3} alignItems="center">
              <MaterialIcons name="add-task" size={24} color="#3B82F6" />
              <Text fontSize="sm" fontWeight="medium" color="primary.700">
                {t('mentalLoad.delegateTask')}
              </Text>
            </HStack>
            <MaterialIcons name="chevron-right" size={20} color="#3B82F6" />
          </HStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/delegation/templates')}>
          <HStack
            bg="purple.50"
            p={3}
            rounded="lg"
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack space={3} alignItems="center">
              <MaterialIcons name="content-copy" size={24} color="#8B5CF6" />
              <Text fontSize="sm" fontWeight="medium" color="purple.700">
                {t('mentalLoad.useTemplate')}
              </Text>
            </HStack>
            <MaterialIcons name="chevron-right" size={20} color="#8B5CF6" />
          </HStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/automation/setup')}>
          <HStack
            bg="green.50"
            p={3}
            rounded="lg"
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack space={3} alignItems="center">
              <MaterialCommunityIcons name="robot" size={24} color="#10B981" />
              <Text fontSize="sm" fontWeight="medium" color="green.700">
                {t('mentalLoad.automateTask')}
              </Text>
            </HStack>
            <MaterialIcons name="chevron-right" size={20} color="#10B981" />
          </HStack>
        </TouchableOpacity>

        {pendingDelegations.length > 0 && (
          <Box bg="yellow.50" p={3} rounded="lg">
            <HStack space={2} alignItems="center">
              <MaterialIcons name="pending" size={20} color="#F59E0B" />
              <Text fontSize="sm" color="yellow.700">
                {t('mentalLoad.pendingDelegations', { count: pendingDelegations.length })}
              </Text>
            </HStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default function MentalLoadDashboardScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);

  const currentAssessment = useAppSelector(selectCurrentAssessment);
  const invisibleTasks = useAppSelector(selectInvisibleTasks);
  const categories = useAppSelector(selectCategories);
  const loadDistribution = useAppSelector(selectLoadDistribution);
  const totalLoad = useAppSelector(selectTotalLoad);
  const isOverloaded = useAppSelector(selectIsOverloaded);
  const highPriorityTasks = useAppSelector(selectHighPriorityTasks);
  const loadThreshold = useAppSelector(state => state.mentalLoad.loadThreshold);
  const isLoading = useAppSelector(state => state.mentalLoad.isLoading);
  const error = useAppSelector(state => state.mentalLoad.error);

  // Get user info from auth
  const user = useAppSelector(state => state.auth.user);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      await dispatch(
        performMentalLoadAssessment({
          userId: user.id,
          familyId: user.familyId,
        })
      ).unwrap();
      dispatch(calculateTotalLoad());
    } catch (error) {
      console.error('Failed to load mental load data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleCategoryPress = (category: MentalLoadCategory) => {
    router.push({
      pathname: '/mental-load/category',
      params: { categoryId: category.id },
    });
  };

  const handleTaskPress = (task: InvisibleTask) => {
    router.push({
      pathname: '/mental-load/task',
      params: { taskId: task.id },
    });
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>{t('common.pleaseLogin')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Box bg="danger.50" p={4} rounded="lg">
          <Text color="danger.700">{error}</Text>
          <Button mt={3} onPress={loadDashboardData}>
            {t('common.retry')}
          </Button>
        </Box>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      <VStack space={0} pb={20}>
        {/* Header */}
        <Box px={4} pt={4} pb={2}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text fontSize="2xl" fontWeight="bold">
                {t('mentalLoad.dashboard')}
              </Text>
              <Text fontSize="sm" color="gray.500">
                {new Date().toLocaleDateString()}
              </Text>
            </VStack>
            <IconButton
              icon={<MaterialIcons name="settings" size={24} />}
              onPress={() => router.push('/mental-load/settings')}
            />
          </HStack>
        </Box>

        <Box px={4}>
          {/* Load Meter */}
          <LoadMeter load={totalLoad} threshold={loadThreshold} />

          {/* Category Breakdown */}
          <CategoryBreakdown
            categories={categories}
            onCategoryPress={handleCategoryPress}
          />

          {/* Invisible Task Tracker */}
          <InvisibleTaskTracker
            tasks={invisibleTasks}
            onTaskPress={handleTaskPress}
          />

          {/* Quick Delegation Actions */}
          <QuickDelegationActions />

          {/* Recommendations */}
          {currentAssessment?.recommendations && currentAssessment.recommendations.length > 0 && (
            <Box bg="white" rounded="xl" shadow={3} p={4} mb={4}>
              <Text fontSize="lg" fontWeight="bold" mb={3}>
                {t('mentalLoad.recommendations')}
              </Text>
              <VStack space={2}>
                {currentAssessment.recommendations.map((rec, index) => (
                  <HStack key={index} space={2} alignItems="flex-start">
                    <MaterialIcons
                      name="lightbulb"
                      size={16}
                      color={theme.colors.yellow[600]}
                      style={{ marginTop: 2 }}
                    />
                    <Text fontSize="sm" flex={1}>
                      {rec}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </Box>
          )}
        </Box>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
});