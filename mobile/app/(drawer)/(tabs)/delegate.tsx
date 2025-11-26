/**
 * Delegation Center Screen
 *
 * Central hub for delegating tasks and tracking shared responsibilities.
 * Provides task assignment, templates, accountability tracking, and analytics.
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Button,
  Text,
  Badge,
  Icon,
  Select,
  CheckIcon,
  Pressable,
  Avatar,
  Progress,
  Divider,
  useToast,
  IconButton,
  Input,
  TextArea,
  Radio,
  Checkbox,
  FormControl,
  WarningOutlineIcon,
  ScrollView as NBScrollView,
  FlatList,
  Center,
  Spinner,
  Menu,
  ChevronDownIcon
} from 'native-base';
import { MaterialIcons, Ionicons, FontAwesome5, AntDesign } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectDelegatedTasks,
  selectTemplates,
  selectStats,
  selectPreferences,
  selectMyTasks,
  selectTasksIDelegated,
  selectPendingTasks,
  selectOverdueTasks,
  createDelegatedTask,
  createTaskFromTemplate,
  updateTaskStatus,
  completeTask,
  acceptTask,
  setFilters,
  setSortBy,
  setSortOrder,
  fetchDelegatedTasks,
  calculateDelegationStats,
  DelegatedTask,
  DelegationTemplate,
  DelegationStats
} from '@/features/delegation/store/delegationSlice';
import { selectMembers } from '@/features/family/store/familySlice';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import { format, isAfter, isBefore, addDays, parseISO, differenceInHours } from 'date-fns';

const { width: screenWidth } = Dimensions.get('window');

interface FilterState {
  priority: string[];
  category: string[];
  status: string[];
  assignee: string[];
  view: 'all' | 'my_tasks' | 'delegated' | 'pending' | 'overdue' | 'templates';
}

export default function DelegateScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  // Redux state
  const tasks = useAppSelector(selectDelegatedTasks);
  const templates = useAppSelector(selectTemplates);
  const stats = useAppSelector(selectStats);
  const preferences = useAppSelector(selectPreferences);
  const familyMembers = useAppSelector(selectMembers);
  const currentUser = useAppSelector(selectCurrentUser);

  // Local state
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DelegationTemplate | null>(null);
  const [filters, setLocalFilters] = useState<FilterState>({
    priority: [],
    category: [],
    status: [],
    assignee: [],
    view: 'all'
  });
  const [sortBy, setLocalSortBy] = useState<'created' | 'priority' | 'dueDate' | 'status'>('created');
  const [sortOrder, setLocalSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAnalytics, setShowAnalytics] = useState(false);

  // New task form state
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    category: 'Other',
    assignedTo: [] as string[],
    dueDate: '',
    dueTime: '',
    estimatedTime: 30,
    notes: '',
    isRecurring: false,
    recurrenceType: 'weekly' as 'daily' | 'weekly' | 'monthly',
    recurrenceInterval: 1,
    mentalLoadReduction: 10
  });

  // Computed values
  const myUserId = currentUser?.id || 'user-1';
  const myTasks = useAppSelector(selectMyTasks(myUserId));
  const delegatedByMe = useAppSelector(selectTasksIDelegated(myUserId));
  const pendingTasks = useAppSelector(selectPendingTasks);
  const overdueTasks = useAppSelector(selectOverdueTasks);

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    // Apply view filter
    switch (filters.view) {
      case 'my_tasks':
        filtered = myTasks;
        break;
      case 'delegated':
        filtered = delegatedByMe;
        break;
      case 'pending':
        filtered = pendingTasks;
        break;
      case 'overdue':
        filtered = overdueTasks;
        break;
      case 'templates':
        // Will handle templates separately
        return [];
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply filters
    if (filters.priority.length > 0) {
      filtered = filtered.filter(task => filters.priority.includes(task.priority));
    }
    if (filters.category.length > 0) {
      filtered = filtered.filter(task => filters.category.includes(task.category));
    }
    if (filters.status.length > 0) {
      filtered = filtered.filter(task => filters.status.includes(task.status));
    }
    if (filters.assignee.length > 0) {
      filtered = filtered.filter(task =>
        task.assignedTo.some(id => filters.assignee.includes(id))
      );
    }

    // Sort tasks
    return [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
          break;
        case 'dueDate':
          comparison = (a.dueDate || '').localeCompare(b.dueDate || '');
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'created':
        default:
          comparison = b.createdAt.localeCompare(a.createdAt);
          break;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [tasks, myTasks, delegatedByMe, pendingTasks, overdueTasks, filters, searchQuery, sortBy, sortOrder]);

  // Load initial data
  useEffect(() => {
    if (currentUser?.familyId) {
      dispatch(fetchDelegatedTasks(currentUser.familyId));
      dispatch(calculateDelegationStats({ familyId: currentUser.familyId, period: 'month' }));
    }
  }, [dispatch, currentUser]);

  // Handlers
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    if (currentUser?.familyId) {
      await dispatch(fetchDelegatedTasks(currentUser.familyId));
      await dispatch(calculateDelegationStats({ familyId: currentUser.familyId, period: 'month' }));
    }
    setIsRefreshing(false);
  }, [dispatch, currentUser]);

  const handleCreateTask = useCallback(async () => {
    if (!newTask.title || newTask.assignedTo.length === 0) {
      toast.show({
        description: t('delegation.validation.requiredFields'),
      });
      return;
    }

    try {
      await dispatch(createDelegatedTask({
        task: {
          ...newTask,
          delegatedBy: myUserId,
          delegatedTo: newTask.assignedTo[0],
          status: 'pending',
          progress: {
            currentStep: 0,
            totalSteps: 1,
            completedSteps: [],
            completedBy: {},
            percentComplete: 0
          },
          followUpReminders: [],
          familyId: currentUser?.familyId || ''
        }
      })).unwrap();

      toast.show({
        description: t('delegation.success.taskCreated'),
      });
      setShowCreateModal(false);
      resetNewTask();
    } catch (error) {
      toast.show({
        description: t('delegation.error.createFailed'),
      });
    }
  }, [newTask, dispatch, myUserId, currentUser, t, toast]);

  const handleCreateFromTemplate = useCallback(async () => {
    if (!selectedTemplate || newTask.assignedTo.length === 0) {
      toast.show({
        description: t('delegation.validation.selectAssignee'),
      });
      return;
    }

    try {
      await dispatch(createTaskFromTemplate({
        templateId: selectedTemplate.id,
        assignedTo: newTask.assignedTo[0],
        dueDate: newTask.dueDate
      })).unwrap();

      toast.show({
        description: t('delegation.success.taskCreatedFromTemplate'),
      });
      setShowTemplateModal(false);
      setSelectedTemplate(null);
      resetNewTask();
    } catch (error) {
      toast.show({
        description: t('delegation.error.templateFailed'),
      });
    }
  }, [selectedTemplate, newTask, dispatch, t, toast]);

  const handleAcceptTask = useCallback(async (taskId: string) => {
    try {
      await dispatch(acceptTask({ taskId, userId: myUserId })).unwrap();
      toast.show({
        description: t('delegation.success.taskAccepted'),
      });
    } catch (error) {
      toast.show({
        description: t('delegation.error.acceptFailed'),
      });
    }
  }, [dispatch, myUserId, t, toast]);

  const handleCompleteTask = useCallback(async (taskId: string, actualTime?: number) => {
    try {
      await dispatch(completeTask({ taskId, userId: myUserId, actualTime })).unwrap();
      toast.show({
        description: t('delegation.success.taskCompleted'),
      });
    } catch (error) {
      toast.show({
        description: t('delegation.error.completeFailed'),
      });
    }
  }, [dispatch, myUserId, t, toast]);

  const handleUpdateStatus = useCallback(async (taskId: string, status: DelegatedTask['status']) => {
    try {
      await dispatch(updateTaskStatus({ taskId, status })).unwrap();
      toast.show({
        description: t('delegation.success.statusUpdated'),
      });
    } catch (error) {
      toast.show({
        description: t('delegation.error.updateFailed'),
      });
    }
  }, [dispatch, t, toast]);

  const resetNewTask = () => {
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'Other',
      assignedTo: [],
      dueDate: '',
      dueTime: '',
      estimatedTime: 30,
      notes: '',
      isRecurring: false,
      recurrenceType: 'weekly',
      recurrenceInterval: 1,
      mentalLoadReduction: 10
    });
  };

  // Render components
  const renderQuickStats = () => (
    <HStack space={2} mb={4}>
      <Box flex={1} bg="blue.50" p={3} borderRadius="lg">
        <Text fontSize="xs" color="blue.600">{t('delegation.stats.totalDelegated')}</Text>
        <Text fontSize="2xl" fontWeight="bold" color="blue.700">{stats.totalDelegated}</Text>
      </Box>
      <Box flex={1} bg="green.50" p={3} borderRadius="lg">
        <Text fontSize="xs" color="green.600">{t('delegation.stats.completed')}</Text>
        <Text fontSize="2xl" fontWeight="bold" color="green.700">{stats.totalCompleted}</Text>
      </Box>
      <Box flex={1} bg="purple.50" p={3} borderRadius="lg">
        <Text fontSize="xs" color="purple.600">{t('delegation.stats.mentalLoadReduced')}</Text>
        <Text fontSize="2xl" fontWeight="bold" color="purple.700">{stats.mentalLoadReduced}%</Text>
      </Box>
    </HStack>
  );

  const renderFilterBar = () => (
    <HStack space={2} mb={4} alignItems="center">
      <Input
        flex={1}
        placeholder={t('delegation.search.placeholder')}
        value={searchQuery}
        onChangeText={setSearchQuery}
        InputLeftElement={
          <Icon as={Ionicons} name="search" size={5} ml={2} color="gray.400" />
        }
      />
      <Menu
        trigger={(triggerProps) => (
          <Pressable {...triggerProps}>
            <HStack alignItems="center" space={1} bg="white" px={3} py={2} borderRadius="lg">
              <Text>{t('delegation.filter.view')}</Text>
              <Icon as={ChevronDownIcon} size={4} />
            </HStack>
          </Pressable>
        )}
      >
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'all' }))}>
          {t('delegation.view.all')}
        </Menu.Item>
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'my_tasks' }))}>
          {t('delegation.view.myTasks')}
        </Menu.Item>
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'delegated' }))}>
          {t('delegation.view.delegated')}
        </Menu.Item>
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'pending' }))}>
          {t('delegation.view.pending')}
        </Menu.Item>
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'overdue' }))}>
          {t('delegation.view.overdue')}
        </Menu.Item>
        <Menu.Item onPress={() => setLocalFilters(prev => ({ ...prev, view: 'templates' }))}>
          {t('delegation.view.templates')}
        </Menu.Item>
      </Menu>
      <IconButton
        icon={<Icon as={Ionicons} name="analytics" />}
        onPress={() => setShowAnalytics(!showAnalytics)}
        variant={showAnalytics ? 'solid' : 'outline'}
        colorScheme="primary"
      />
    </HStack>
  );

  const renderTaskCard = (task: DelegatedTask) => {
    const isMyTask = task.assignedTo.includes(myUserId);
    const isDelegatedByMe = task.delegatedBy === myUserId;
    const assignee = familyMembers.find(m => m.id === task.delegatedTo);
    const isOverdue = task.dueDate && isBefore(parseISO(task.dueDate), new Date());

    return (
      <Pressable
        key={task.id}
        onPress={() => {/* Navigate to task detail */}}
      >
        <Box
          bg="white"
          p={4}
          mb={3}
          borderRadius="lg"
          shadow={2}
          borderLeftWidth={4}
          borderLeftColor={
            task.priority === 'urgent' ? 'red.500' :
            task.priority === 'high' ? 'orange.500' :
            task.priority === 'medium' ? 'yellow.500' : 'green.500'
          }
        >
          <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
            <VStack flex={1} mr={2}>
              <Text fontSize="md" fontWeight="bold" numberOfLines={1}>
                {task.title}
              </Text>
              <Text fontSize="xs" color="gray.500" numberOfLines={2}>
                {task.description}
              </Text>
            </VStack>
            <VStack alignItems="flex-end">
              <Badge
                colorScheme={
                  task.status === 'completed' ? 'green' :
                  task.status === 'in_progress' ? 'blue' :
                  task.status === 'overdue' ? 'red' :
                  task.status === 'declined' ? 'gray' : 'yellow'
                }
                variant="subtle"
                mb={1}
              >
                {t(`delegation.status.${task.status}`)}
              </Badge>
              {task.dueDate && (
                <Text fontSize="xs" color={isOverdue ? 'red.500' : 'gray.600'}>
                  {format(parseISO(task.dueDate), 'MMM dd')}
                </Text>
              )}
            </VStack>
          </HStack>

          <HStack alignItems="center" justifyContent="space-between">
            <HStack space={2} alignItems="center">
              <Avatar size="xs" bg="gray.300">
                {assignee?.name?.charAt(0) || 'U'}
              </Avatar>
              <VStack>
                <Text fontSize="xs" color="gray.600">
                  {assignee?.name || t('delegation.unassigned')}
                </Text>
                {task.category && (
                  <Badge size="sm" variant="outline">{task.category}</Badge>
                )}
              </VStack>
            </HStack>

            <HStack space={2}>
              {task.estimatedTime && (
                <HStack alignItems="center" space={1}>
                  <Icon as={Ionicons} name="time-outline" size={3} color="gray.400" />
                  <Text fontSize="xs" color="gray.600">{task.estimatedTime}m</Text>
                </HStack>
              )}
              {task.mentalLoadReduction && (
                <HStack alignItems="center" space={1}>
                  <Icon as={FontAwesome5} name="brain" size={3} color="purple.400" />
                  <Text fontSize="xs" color="purple.600">-{task.mentalLoadReduction}%</Text>
                </HStack>
              )}
            </HStack>
          </HStack>

          {task.progress && task.progress.totalSteps > 1 && (
            <Box mt={3}>
              <HStack justifyContent="space-between" mb={1}>
                <Text fontSize="xs" color="gray.600">
                  {t('delegation.progress.label')}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {Math.round(task.progress.percentComplete)}%
                </Text>
              </HStack>
              <Progress
                value={task.progress.percentComplete}
                size="sm"
                colorScheme={task.progress.percentComplete === 100 ? 'green' : 'blue'}
              />
            </Box>
          )}

          {isMyTask && task.status === 'pending' && (
            <HStack space={2} mt={3}>
              <Button
                flex={1}
                size="sm"
                colorScheme="green"
                onPress={() => handleAcceptTask(task.id)}
              >
                {t('delegation.action.accept')}
              </Button>
              <Button
                flex={1}
                size="sm"
                variant="outline"
                colorScheme="red"
                onPress={() => handleUpdateStatus(task.id, 'declined')}
              >
                {t('delegation.action.decline')}
              </Button>
            </HStack>
          )}

          {isMyTask && task.status === 'accepted' && (
            <HStack space={2} mt={3}>
              <Button
                flex={1}
                size="sm"
                colorScheme="blue"
                onPress={() => handleUpdateStatus(task.id, 'in_progress')}
              >
                {t('delegation.action.start')}
              </Button>
            </HStack>
          )}

          {isMyTask && task.status === 'in_progress' && (
            <HStack space={2} mt={3}>
              <Button
                flex={1}
                size="sm"
                colorScheme="green"
                onPress={() => handleCompleteTask(task.id, task.estimatedTime)}
              >
                {t('delegation.action.complete')}
              </Button>
            </HStack>
          )}
        </Box>
      </Pressable>
    );
  };

  const renderTemplateCard = (template: DelegationTemplate) => (
    <Pressable
      key={template.id}
      onPress={() => {
        setSelectedTemplate(template);
        setShowTemplateModal(true);
      }}
    >
      <Box
        bg="white"
        p={4}
        mb={3}
        borderRadius="lg"
        shadow={2}
        borderWidth={1}
        borderColor="gray.200"
      >
        <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
          <VStack flex={1}>
            <Text fontSize="md" fontWeight="bold">{template.name}</Text>
            <Text fontSize="sm" color="gray.600">{template.description}</Text>
          </VStack>
          <Badge colorScheme="purple" variant="subtle">
            {template.category}
          </Badge>
        </HStack>

        <HStack space={4} mt={2}>
          <HStack alignItems="center" space={1}>
            <Icon as={Ionicons} name="time-outline" size={3} color="gray.400" />
            <Text fontSize="xs" color="gray.600">{template.estimatedTime}m</Text>
          </HStack>
          {template.mentalLoadReduction && (
            <HStack alignItems="center" space={1}>
              <Icon as={FontAwesome5} name="brain" size={3} color="purple.400" />
              <Text fontSize="xs" color="purple.600">-{template.mentalLoadReduction}%</Text>
            </HStack>
          )}
          {template.isRecurring && (
            <HStack alignItems="center" space={1}>
              <Icon as={MaterialIcons} name="repeat" size={3} color="blue.400" />
              <Text fontSize="xs" color="blue.600">{t('delegation.template.recurring')}</Text>
            </HStack>
          )}
        </HStack>

        {template.steps && template.steps.length > 0 && (
          <VStack mt={3} space={1}>
            <Text fontSize="xs" fontWeight="bold" color="gray.700">
              {t('delegation.template.steps')}:
            </Text>
            {template.steps.slice(0, 3).map((step, index) => (
              <HStack key={index} alignItems="center" space={2}>
                <Icon as={MaterialIcons} name="check-circle-outline" size={3} color="gray.400" />
                <Text fontSize="xs" color="gray.600" numberOfLines={1}>{step}</Text>
              </HStack>
            ))}
            {template.steps.length > 3 && (
              <Text fontSize="xs" color="gray.500" italic>
                +{template.steps.length - 3} {t('delegation.template.moreSteps')}
              </Text>
            )}
          </VStack>
        )}

        <HStack justifyContent="space-between" alignItems="center" mt={3}>
          <HStack alignItems="center" space={1}>
            <Icon as={AntDesign} name="star" size={3} color="yellow.500" />
            <Text fontSize="xs" color="gray.600">
              {t('delegation.template.usedTimes', { count: template.usageCount })}
            </Text>
          </HStack>
          <Button
            size="sm"
            colorScheme="primary"
            variant="outline"
            onPress={() => {
              setSelectedTemplate(template);
              setShowTemplateModal(true);
            }}
          >
            {t('delegation.action.useTemplate')}
          </Button>
        </HStack>
      </Box>
    </Pressable>
  );

  const renderAnalytics = () => (
    <Box bg="white" p={4} mb={4} borderRadius="lg" shadow={2}>
      <HStack justifyContent="space-between" alignItems="center" mb={4}>
        <Heading size="sm">{t('delegation.analytics.title')}</Heading>
        <IconButton
          icon={<Icon as={Ionicons} name="close" />}
          onPress={() => setShowAnalytics(false)}
          size="sm"
        />
      </HStack>

      <VStack space={4}>
        <VStack space={2}>
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color="gray.600">{t('delegation.analytics.acceptanceRate')}</Text>
            <Text fontSize="sm" fontWeight="bold">{Math.round(stats.acceptanceRate)}%</Text>
          </HStack>
          <Progress value={stats.acceptanceRate} size="sm" colorScheme="green" />
        </VStack>

        <VStack space={2}>
          <HStack justifyContent="space-between">
            <Text fontSize="sm" color="gray.600">{t('delegation.analytics.onTimeCompletion')}</Text>
            <Text fontSize="sm" fontWeight="bold">{Math.round(stats.onTimeCompletionRate)}%</Text>
          </HStack>
          <Progress value={stats.onTimeCompletionRate} size="sm" colorScheme="blue" />
        </VStack>

        <HStack justifyContent="space-between">
          <VStack flex={1}>
            <Text fontSize="xs" color="gray.600">{t('delegation.analytics.avgCompletionTime')}</Text>
            <Text fontSize="lg" fontWeight="bold">{stats.averageCompletionTime}m</Text>
          </VStack>
          <VStack flex={1}>
            <Text fontSize="xs" color="gray.600">{t('delegation.analytics.timeReclaimed')}</Text>
            <Text fontSize="lg" fontWeight="bold">{Math.round(stats.timeReclaimed / 60)}h</Text>
          </VStack>
        </HStack>

        {stats.topDelegates.length > 0 && (
          <VStack space={2}>
            <Text fontSize="sm" fontWeight="bold" color="gray.700">
              {t('delegation.analytics.topDelegates')}
            </Text>
            {stats.topDelegates.map(delegate => {
              const member = familyMembers.find(m => m.id === delegate.userId);
              return (
                <HStack key={delegate.userId} justifyContent="space-between" alignItems="center">
                  <HStack space={2} alignItems="center">
                    <Avatar size="xs" bg="gray.300">
                      {member?.name?.charAt(0) || 'U'}
                    </Avatar>
                    <Text fontSize="sm">{member?.name || 'Unknown'}</Text>
                  </HStack>
                  <HStack space={2} alignItems="center">
                    <Badge colorScheme="green" variant="subtle">
                      {delegate.count} {t('delegation.analytics.tasks')}
                    </Badge>
                    <HStack alignItems="center">
                      <Icon as={AntDesign} name="star" size={3} color="yellow.500" />
                      <Text fontSize="xs">{delegate.rating.toFixed(1)}</Text>
                    </HStack>
                  </HStack>
                </HStack>
              );
            })}
          </VStack>
        )}

        {stats.topCategories.length > 0 && (
          <VStack space={2}>
            <Text fontSize="sm" fontWeight="bold" color="gray.700">
              {t('delegation.analytics.topCategories')}
            </Text>
            {stats.topCategories.map(cat => (
              <HStack key={cat.category} justifyContent="space-between" alignItems="center">
                <Text fontSize="sm">{cat.category}</Text>
                <Badge colorScheme="purple" variant="subtle">
                  {cat.count} {t('delegation.analytics.tasks')}
                </Badge>
              </HStack>
            ))}
          </VStack>
        )}
      </VStack>
    </Box>
  );

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <HStack justifyContent="space-between" alignItems="center" mb={4}>
              <Heading size="md">{t('delegation.create.title')}</Heading>
              <IconButton
                icon={<Icon as={Ionicons} name="close" />}
                onPress={() => setShowCreateModal(false)}
              />
            </HStack>

            <VStack space={4}>
              <FormControl isRequired>
                <FormControl.Label>{t('delegation.form.title')}</FormControl.Label>
                <Input
                  value={newTask.title}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, title: text }))}
                  placeholder={t('delegation.form.titlePlaceholder')}
                />
              </FormControl>

              <FormControl>
                <FormControl.Label>{t('delegation.form.description')}</FormControl.Label>
                {/* @ts-ignore - NativeBase TextArea typing issue */}
                <TextArea
                  value={newTask.description}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, description: text }))}
                  placeholder={t('delegation.form.descriptionPlaceholder')}
                  autoCompleteType={undefined}
                />
              </FormControl>

              <FormControl isRequired>
                <FormControl.Label>{t('delegation.form.assignTo')}</FormControl.Label>
                <Select
                  selectedValue={newTask.assignedTo[0]}
                  onValueChange={(value) => setNewTask(prev => ({ ...prev, assignedTo: [value] }))}
                  placeholder={t('delegation.form.selectAssignee')}
                  _selectedItem={{
                    bg: "primary.100",
                    endIcon: <CheckIcon size={5} />
                  }}
                >
                  {familyMembers.map(member => (
                    <Select.Item
                      key={member.id}
                      label={member.name}
                      value={member.id}
                    />
                  ))}
                </Select>
              </FormControl>

              <HStack space={3}>
                <FormControl flex={1}>
                  <FormControl.Label>{t('delegation.form.priority')}</FormControl.Label>
                  <Select
                    selectedValue={newTask.priority}
                    onValueChange={(value) => setNewTask(prev => ({ ...prev, priority: value as any }))}
                    _selectedItem={{
                      bg: "primary.100",
                      endIcon: <CheckIcon size={5} />
                    }}
                  >
                    <Select.Item label={t('delegation.priority.low')} value="low" />
                    <Select.Item label={t('delegation.priority.medium')} value="medium" />
                    <Select.Item label={t('delegation.priority.high')} value="high" />
                    <Select.Item label={t('delegation.priority.urgent')} value="urgent" />
                  </Select>
                </FormControl>

                <FormControl flex={1}>
                  <FormControl.Label>{t('delegation.form.category')}</FormControl.Label>
                  <Select
                    selectedValue={newTask.category}
                    onValueChange={(value) => setNewTask(prev => ({ ...prev, category: value }))}
                    _selectedItem={{
                      bg: "primary.100",
                      endIcon: <CheckIcon size={5} />
                    }}
                  >
                    {['Household', 'Childcare', 'Education', 'Health', 'Meals', 'Finance', 'Social', 'Other'].map(cat => (
                      <Select.Item key={cat} label={t(`delegation.category.${cat.toLowerCase()}`)} value={cat} />
                    ))}
                  </Select>
                </FormControl>
              </HStack>

              <HStack space={3}>
                <FormControl flex={1}>
                  <FormControl.Label>{t('delegation.form.dueDate')}</FormControl.Label>
                  <Input
                    value={newTask.dueDate}
                    onChangeText={(text) => setNewTask(prev => ({ ...prev, dueDate: text }))}
                    placeholder="YYYY-MM-DD"
                    InputRightElement={
                      <Icon as={Ionicons} name="calendar-outline" size={5} mr={2} color="gray.400" />
                    }
                  />
                </FormControl>

                <FormControl flex={1}>
                  <FormControl.Label>{t('delegation.form.estimatedTime')}</FormControl.Label>
                  <Input
                    value={newTask.estimatedTime.toString()}
                    onChangeText={(text) => setNewTask(prev => ({ ...prev, estimatedTime: parseInt(text) || 0 }))}
                    placeholder={t('delegation.form.minutes')}
                    keyboardType="numeric"
                    InputRightElement={
                      <Text fontSize="xs" mr={2} color="gray.400">{t('delegation.form.min')}</Text>
                    }
                  />
                </FormControl>
              </HStack>

              <FormControl>
                <FormControl.Label>{t('delegation.form.mentalLoadReduction')}</FormControl.Label>
                <HStack alignItems="center" space={2}>
                  <Icon as={FontAwesome5} name="brain" size={4} color="purple.500" />
                  <Text flex={1}>{newTask.mentalLoadReduction}%</Text>
                  <Input
                    flex={2}
                    value={newTask.mentalLoadReduction.toString()}
                    onChangeText={(text) => setNewTask(prev => ({ ...prev, mentalLoadReduction: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                    placeholder="0-100"
                  />
                </HStack>
              </FormControl>

              <FormControl>
                <Checkbox
                  value="recurring"
                  isChecked={newTask.isRecurring}
                  onChange={(isChecked) => setNewTask(prev => ({ ...prev, isRecurring: isChecked }))}
                >
                  <Text fontSize="sm">{t('delegation.form.recurring')}</Text>
                </Checkbox>
              </FormControl>

              {newTask.isRecurring && (
                <HStack space={3}>
                  <FormControl flex={1}>
                    <FormControl.Label>{t('delegation.form.recurrenceType')}</FormControl.Label>
                    <Select
                      selectedValue={newTask.recurrenceType}
                      onValueChange={(value) => setNewTask(prev => ({ ...prev, recurrenceType: value as any }))}
                      _selectedItem={{
                        bg: "primary.100",
                        endIcon: <CheckIcon size={5} />
                      }}
                    >
                      <Select.Item label={t('delegation.recurrence.daily')} value="daily" />
                      <Select.Item label={t('delegation.recurrence.weekly')} value="weekly" />
                      <Select.Item label={t('delegation.recurrence.monthly')} value="monthly" />
                    </Select>
                  </FormControl>

                  <FormControl flex={1}>
                    <FormControl.Label>{t('delegation.form.interval')}</FormControl.Label>
                    <Input
                      value={newTask.recurrenceInterval.toString()}
                      onChangeText={(text) => setNewTask(prev => ({ ...prev, recurrenceInterval: parseInt(text) || 1 }))}
                      keyboardType="numeric"
                      placeholder="1"
                    />
                  </FormControl>
                </HStack>
              )}

              <FormControl>
                <FormControl.Label>{t('delegation.form.notes')}</FormControl.Label>
                {/* @ts-ignore - NativeBase TextArea typing issue */}
                <TextArea
                  value={newTask.notes}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, notes: text }))}
                  placeholder={t('delegation.form.notesPlaceholder')}
                  autoCompleteType={undefined}
                />
              </FormControl>

              <HStack space={3} mt={4}>
                <Button
                  flex={1}
                  variant="outline"
                  onPress={() => {
                    setShowCreateModal(false);
                    resetNewTask();
                  }}
                >
                  {t('common.cancel')}
                </Button>
                <Button
                  flex={1}
                  colorScheme="primary"
                  onPress={handleCreateTask}
                  isDisabled={!newTask.title || newTask.assignedTo.length === 0}
                >
                  {t('delegation.action.create')}
                </Button>
              </HStack>
            </VStack>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderTemplateModal = () => (
    <Modal
      visible={showTemplateModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowTemplateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <HStack justifyContent="space-between" alignItems="center" mb={4}>
            <Heading size="md">{selectedTemplate?.name}</Heading>
            <IconButton
              icon={<Icon as={Ionicons} name="close" />}
              onPress={() => setShowTemplateModal(false)}
            />
          </HStack>

          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space={4}>
              <Box bg="gray.50" p={3} borderRadius="lg">
                <Text fontSize="sm" color="gray.700">{selectedTemplate?.description}</Text>
              </Box>

              {selectedTemplate?.steps && selectedTemplate.steps.length > 0 && (
                <VStack space={2}>
                  <Text fontSize="sm" fontWeight="bold" color="gray.700">
                    {t('delegation.template.steps')}:
                  </Text>
                  {selectedTemplate.steps.map((step, index) => (
                    <HStack key={index} alignItems="flex-start" space={2}>
                      <Badge size="sm" variant="solid" colorScheme="gray" mt={1}>
                        {index + 1}
                      </Badge>
                      <Text fontSize="sm" color="gray.600" flex={1}>{step}</Text>
                    </HStack>
                  ))}
                </VStack>
              )}

              <FormControl isRequired>
                <FormControl.Label>{t('delegation.form.assignTo')}</FormControl.Label>
                <Select
                  selectedValue={newTask.assignedTo[0]}
                  onValueChange={(value) => setNewTask(prev => ({ ...prev, assignedTo: [value] }))}
                  placeholder={t('delegation.form.selectAssignee')}
                  _selectedItem={{
                    bg: "primary.100",
                    endIcon: <CheckIcon size={5} />
                  }}
                >
                  {familyMembers.map(member => (
                    <Select.Item
                      key={member.id}
                      label={member.name}
                      value={member.id}
                    />
                  ))}
                </Select>
              </FormControl>

              <FormControl>
                <FormControl.Label>{t('delegation.form.dueDate')}</FormControl.Label>
                <Input
                  value={newTask.dueDate}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, dueDate: text }))}
                  placeholder="YYYY-MM-DD"
                  InputRightElement={
                    <Icon as={Ionicons} name="calendar-outline" size={5} mr={2} color="gray.400" />
                  }
                />
              </FormControl>

              <HStack space={4} p={3} bg="blue.50" borderRadius="lg">
                <HStack alignItems="center" space={1}>
                  <Icon as={Ionicons} name="time-outline" size={4} color="blue.600" />
                  <Text fontSize="sm" color="blue.600">
                    {selectedTemplate?.estimatedTime}m
                  </Text>
                </HStack>
                {selectedTemplate?.mentalLoadReduction && (
                  <HStack alignItems="center" space={1}>
                    <Icon as={FontAwesome5} name="brain" size={4} color="purple.600" />
                    <Text fontSize="sm" color="purple.600">
                      -{selectedTemplate.mentalLoadReduction}%
                    </Text>
                  </HStack>
                )}
              </HStack>

              <HStack space={3} mt={4}>
                <Button
                  flex={1}
                  variant="outline"
                  onPress={() => {
                    setShowTemplateModal(false);
                    setSelectedTemplate(null);
                    resetNewTask();
                  }}
                >
                  {t('common.cancel')}
                </Button>
                <Button
                  flex={1}
                  colorScheme="primary"
                  onPress={handleCreateFromTemplate}
                  isDisabled={newTask.assignedTo.length === 0}
                >
                  {t('delegation.action.assign')}
                </Button>
              </HStack>
            </VStack>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        <VStack space={4} padding={4}>
          <HStack justifyContent="space-between" alignItems="center">
            <Heading size="lg">{t('navigation.headers.delegationCenter')}</Heading>
            <Button
              size="sm"
              colorScheme="primary"
              leftIcon={<Icon as={Ionicons} name="add" />}
              onPress={() => setShowCreateModal(true)}
            >
              {t('delegation.action.new')}
            </Button>
          </HStack>

          {renderQuickStats()}
          {renderFilterBar()}
          {showAnalytics && renderAnalytics()}

          {filters.view === 'templates' ? (
            <VStack space={3}>
              <Heading size="sm">{t('delegation.templates.title')}</Heading>
              {templates.map(renderTemplateCard)}
            </VStack>
          ) : (
            <VStack space={3}>
              {filteredTasks.length === 0 ? (
                <Center py={10}>
                  <Icon as={MaterialIcons} name="assignment" size={16} color="gray.300" mb={4} />
                  <Text fontSize="lg" color="gray.500">
                    {t('delegation.empty.noTasks')}
                  </Text>
                  <Text fontSize="sm" color="gray.400" textAlign="center" mt={2}>
                    {t('delegation.empty.createFirst')}
                  </Text>
                  <Button
                    mt={4}
                    colorScheme="primary"
                    onPress={() => setShowCreateModal(true)}
                  >
                    {t('delegation.action.createFirst')}
                  </Button>
                </Center>
              ) : (
                filteredTasks.map(renderTaskCard)
              )}
            </VStack>
          )}
        </VStack>
      </ScrollView>

      {renderCreateModal()}
      {renderTemplateModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: screenWidth - 40,
    maxHeight: '80%',
  },
});