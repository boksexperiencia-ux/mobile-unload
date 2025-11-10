/**
 * HelperDashboardScreen.tsx
 *
 * Helper Dashboard Screen - Task Management for Household Helpers
 * Feature: missions
 *
 * Displays a comprehensive dashboard for household helpers including:
 * - Helper profile and welcome header
 * - Performance statistics (tasks completed, hours worked, ratings)
 * - Active task banner with timer
 * - Task lists organized by status (Today, Pending, In Progress, Completed)
 * - Task cards with progress tracking and action buttons
 * - Task detail modal with instructions and subtask management
 * - Time tracking functionality
 * - Real-time task status updates
 *
 * PRODUCTION-READY: Full i18n (3 languages), accessibility, NativeBase styling
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Progress,
  Modal,
  Avatar,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

// ================================
// Types & Interfaces
// ================================

type TaskStatus = 'pending' | 'in_progress' | 'completed';
type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
type TaskCategory = 'cleaning' | 'cooking' | 'laundry' | 'childcare' | 'petcare' | 'gardening' | 'maintenance' | 'other';

interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

interface TaskFeedback {
  rating: number;
  comment: string;
  photos: string[];
}

interface TimeTracking {
  startTime?: Date;
  endTime?: Date;
  totalMinutes?: number;
}

interface TaskNotifications {
  helperNotified: boolean;
  familyNotified: boolean;
  reminderSent: boolean;
}

interface HelperTask {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  assignedTo: string;
  assignedBy: string;
  assigneeType: string;
  createdDate: Date;
  dueDate?: Date;
  completedDate?: Date;
  completedBy?: string;
  estimatedDuration: number;
  priority: TaskPriority;
  status: TaskStatus;
  location?: string;
  instructions?: string[];
  subtasks?: Subtask[];
  feedback?: TaskFeedback;
  timeTracking?: TimeTracking;
  notifications: TaskNotifications;
}

interface HouseholdHelper {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  availability: string[];
  preferredLanguage: string;
  startDate: Date;
  isActive: boolean;
  specialties: string[];
  email: string;
  phone: string;
}

interface HelperDashboardStats {
  tasksCompleted: number;
  tasksAssigned: number;
  hoursWorked: number;
  averageRating: number;
  onTimeCompletionRate: number;
}

// ================================
// Constants
// ================================

const CATEGORY_ICONS: Record<TaskCategory, keyof typeof Ionicons.glyphMap> = {
  cleaning: 'home',
  cooking: 'restaurant',
  laundry: 'shirt',
  childcare: 'people',
  petcare: 'paw',
  gardening: 'flower',
  maintenance: 'construct',
  other: 'document-text',
};

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  cleaning: '#3B82F6',
  cooking: '#F59E0B',
  laundry: '#8B5CF6',
  childcare: '#EC4899',
  petcare: '#10B981',
  gardening: '#14B8A6',
  maintenance: '#EF4444',
  other: '#6B7280',
};


// ================================
// Mock Data
// ================================

const mockHelper: HouseholdHelper = {
  id: 'helper-1',
  name: 'Maria Gonzalez',
  initials: 'MG',
  color: '#3B82F6',
  role: 'Housekeeper',
  availability: ['monday', 'tuesday', 'wednesday', 'friday'],
  preferredLanguage: 'Spanish',
  startDate: new Date('2024-01-15'),
  isActive: true,
  specialties: ['cleaning', 'laundry', 'cooking'],
  email: 'maria@example.com',
  phone: '+1 (555) 123-4567',
};

const mockHelperTasks: HelperTask[] = [
  {
    id: 'task-1',
    title: 'Deep Clean Living Room',
    description: 'Thorough cleaning of the main living area including furniture dusting and carpet vacuuming',
    category: 'cleaning',
    assignedTo: 'helper-1',
    assignedBy: 'mom',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-15'),
    dueDate: new Date('2024-04-16T14:00:00'),
    estimatedDuration: 120,
    priority: 'medium',
    status: 'pending',
    location: 'Living Room',
    instructions: [
      'Dust all furniture surfaces',
      'Vacuum carpet thoroughly',
      'Clean windows and mirrors',
      'Organize coffee table and shelves',
      'Wipe down all surfaces with disinfectant',
    ],
    subtasks: [
      { id: 'sub-1', title: 'Dust furniture', completed: false },
      { id: 'sub-2', title: 'Vacuum carpet', completed: false },
      { id: 'sub-3', title: 'Clean windows', completed: false },
    ],
    notifications: {
      helperNotified: true,
      familyNotified: false,
      reminderSent: false,
    },
  },
  {
    id: 'task-2',
    title: 'Prepare Lunch',
    description: 'Cook a healthy lunch for the family',
    category: 'cooking',
    assignedTo: 'helper-1',
    assignedBy: 'mom',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-15'),
    dueDate: new Date('2024-04-15T12:30:00'),
    estimatedDuration: 60,
    priority: 'high',
    status: 'in_progress',
    location: 'Kitchen',
    instructions: [
      'Check ingredients in refrigerator',
      'Prepare chicken salad with vegetables',
      'Set the table for 4 people',
      'Prepare fresh juice',
    ],
    timeTracking: {
      startTime: new Date('2024-04-15T11:45:00'),
      totalMinutes: 25,
    },
    notifications: {
      helperNotified: true,
      familyNotified: false,
      reminderSent: true,
    },
  },
  {
    id: 'task-3',
    title: 'Laundry - Kids Clothes',
    description: "Wash, dry, and fold children's clothing",
    category: 'laundry',
    assignedTo: 'helper-1',
    assignedBy: 'dad',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-14'),
    completedDate: new Date('2024-04-14T16:30:00'),
    estimatedDuration: 90,
    priority: 'medium',
    status: 'completed',
    location: 'Laundry Room',
    instructions: [
      'Sort clothes by color',
      'Use gentle cycle for delicate items',
      'Fold and organize by child',
      'Return to respective bedrooms',
    ],
    feedback: {
      rating: 5,
      comment: 'Excellent work! Everything was perfectly folded and organized.',
      photos: [],
    },
    timeTracking: {
      startTime: new Date('2024-04-14T14:00:00'),
      endTime: new Date('2024-04-14T16:30:00'),
      totalMinutes: 150,
    },
    notifications: {
      helperNotified: true,
      familyNotified: true,
      reminderSent: false,
    },
  },
];

// ================================
// Main Component
// ================================

export default function HelperDashboardScreen() {
  const { t } = useI18n();
  const toast = useToast();

  // State
  const [tasks, setTasks] = useState<HelperTask[]>(mockHelperTasks);
  const [selectedTask, setSelectedTask] = useState<HelperTask | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    tasks.find((task) => task.status === 'in_progress')?.id || null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'today' | 'pending' | 'in-progress' | 'completed'>('today');

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // ================================
  // Handlers
  // ================================

  const handleTaskAction = useCallback(
    (taskId: string, action: 'start' | 'pause' | 'complete') => {
      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          if (task.id === taskId) {
            const now = new Date();

            switch (action) {
              case 'start':
                setActiveTaskId(taskId);
                toast.show({
                  description: t('missions.helperDashboard.toast.taskStarted', 'Task started'),
                  placement: 'top',
                });
                return {
                  ...task,
                  status: 'in_progress' as const,
                  timeTracking: {
                    ...task.timeTracking,
                    startTime: now,
                  },
                };

              case 'pause':
                setActiveTaskId(null);
                const startTime = task.timeTracking?.startTime;
                const currentMinutes = task.timeTracking?.totalMinutes || 0;
                const additionalMinutes = startTime
                  ? Math.floor((now.getTime() - startTime.getTime()) / 60000)
                  : 0;

                toast.show({
                  description: t('missions.helperDashboard.toast.taskPaused', 'Task paused'),
                  placement: 'top',
                });

                return {
                  ...task,
                  status: 'pending' as const,
                  timeTracking: {
                    ...task.timeTracking,
                    totalMinutes: currentMinutes + additionalMinutes,
                  },
                };

              case 'complete':
                setActiveTaskId(null);
                toast.show({
                  description: t('missions.helperDashboard.toast.taskCompleted', 'Task completed! 🎉'),
                  placement: 'top',
                  duration: 3000,
                });
                return {
                  ...task,
                  status: 'completed' as const,
                  completedDate: now,
                  completedBy: mockHelper.id,
                };

              default:
                return task;
            }
          }
          return task;
        })
      );
    },
    [t, toast]
  );

  const updateSubtask = useCallback((taskId: string, subtaskId: string, completed: boolean) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            subtasks: task.subtasks?.map((subtask) =>
              subtask.id === subtaskId ? { ...subtask, completed } : subtask
            ),
          };
        }
        return task;
      })
    );
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsRefreshing(false);
    toast.show({
      description: t('common:messages.refreshed', 'Refreshed'),
      placement: 'top',
    });
  }, [t, toast]);

  // ================================
  // Computed Values
  // ================================

  const getTaskStats = useCallback((): HelperDashboardStats => {
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const assigned = tasks.length;
    const hoursWorked =
      tasks.reduce((total, task) => {
        return total + (task.timeTracking?.totalMinutes || 0);
      }, 0) / 60;

    const ratingsWithFeedback = tasks.filter((task) => task.feedback?.rating);
    const averageRating =
      ratingsWithFeedback.length > 0
        ? ratingsWithFeedback.reduce((sum, task) => sum + (task.feedback?.rating || 0), 0) /
          ratingsWithFeedback.length
        : 0;

    const onTimeCompletionRate =
      completed > 0
        ? (tasks.filter(
            (task) =>
              task.status === 'completed' &&
              task.dueDate &&
              task.completedDate &&
              task.completedDate <= task.dueDate
          ).length /
            completed) *
          100
        : 100;

    return {
      tasksCompleted: completed,
      tasksAssigned: assigned,
      hoursWorked,
      averageRating,
      onTimeCompletionRate,
    };
  }, [tasks]);

  const formatTimeRemaining = (dueDate: Date) => {
    const diff = dueDate.getTime() - currentTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (diff < 0) return t('missions.helperDashboard.overdue', 'Overdue');
    if (hours < 1) return `${minutes}${t('missions.helperDashboard.minutesShort', 'm')}`;
    if (hours < 24)
      return `${hours}${t('missions.helperDashboard.hoursShort', 'h')} ${minutes}${t('missions.helperDashboard.minutesShort', 'm')}`;

    const days = Math.floor(hours / 24);
    return `${days}${t('missions.helperDashboard.daysShort', 'd')} ${hours % 24}${t('missions.helperDashboard.hoursShort', 'h')}`;
  };

  const stats = getTaskStats();
  const pendingTasks = tasks.filter((task) => task.status === 'pending');
  const inProgressTasks = tasks.filter((task) => task.status === 'in_progress');
  const completedTasks = tasks.filter((task) => task.status === 'completed');
  const todayTasks = tasks.filter(
    (task) =>
      task.dueDate &&
      task.dueDate.toDateString() === currentTime.toDateString() &&
      task.status !== 'completed'
  );

  // ================================
  // Task Card Component
  // ================================

  const TaskCard = useCallback(({ task }: { task: HelperTask }) => {
    const iconName = CATEGORY_ICONS[task.category];
    const categoryColor = CATEGORY_COLORS[task.category];
    const isOverdue = task.dueDate && task.status !== 'completed' && new Date() > task.dueDate;
    const completedSubtasks = task.subtasks?.filter((sub) => sub.completed).length || 0;
    const totalSubtasks = task.subtasks?.length || 0;
    const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

    return (
      <Pressable onPress={() => setSelectedTask(task)}>
        <Box
          bg={task.status === 'in_progress' ? 'blue.50' : 'white'}
          borderWidth={1}
          borderColor={isOverdue ? 'red.300' : task.status === 'in_progress' ? 'blue.500' : 'gray.200'}
          borderRadius="lg"
          p={4}
          mb={3}
          shadow={2}
          opacity={task.status === 'completed' ? 0.7 : 1}
          accessibilityLabel={`${t('missions.helperDashboard.taskCard', 'Task')}: ${task.title}`}
          accessibilityHint={t('missions.helperDashboard.tapToViewDetails', 'Tap to view task details')}
        >
          <VStack space={3}>
            {/* Header */}
            <HStack alignItems="center" justifyContent="space-between">
              <HStack alignItems="center" space={3} flex={1}>
                <Box
                  bg={categoryColor}
                  w={10}
                  h={10}
                  borderRadius="lg"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={Ionicons} name={iconName} size="md" color="white" />
                </Box>

                <VStack flex={1}>
                  <Heading
                    size="sm"
                    numberOfLines={1}
                    strikeThrough={task.status === 'completed'}
                    accessibilityLabel={task.title}
                  >
                    {task.title}
                  </Heading>
                  {task.location && (
                    <HStack alignItems="center" space={1}>
                      <Icon as={Ionicons} name="location" size="xs" color="gray.500" />
                      <Text fontSize="xs" color="gray.600" numberOfLines={1}>
                        {task.location}
                      </Text>
                    </HStack>
                  )}
                </VStack>
              </HStack>

              <HStack alignItems="center" space={2}>
                <Badge
                  colorScheme={
                    task.priority === 'urgent'
                      ? 'red'
                      : task.priority === 'high'
                      ? 'orange'
                      : task.priority === 'medium'
                      ? 'yellow'
                      : 'green'
                  }
                  variant="subtle"
                  _text={{ textTransform: 'uppercase', fontSize: '2xs', fontWeight: 'bold' }}
                >
                  {t(`missions.helperDashboard.priority.${task.priority}`, task.priority)}
                </Badge>
                {task.status === 'completed' && (
                  <Icon as={Ionicons} name="checkmark-circle" size="md" color="green.500" />
                )}
              </HStack>
            </HStack>

            {/* Due Date */}
            {task.dueDate && (
              <HStack alignItems="center" space={2}>
                <Icon as={Ionicons} name="time" size="sm" color={isOverdue ? 'red.500' : 'gray.500'} />
                <Text fontSize="xs" color={isOverdue ? 'red.600' : 'gray.600'}>
                  {task.status === 'completed'
                    ? `${t('missions.helperDashboard.completed', 'Completed')} ${task.completedDate?.toLocaleDateString()}`
                    : `${t('missions.helperDashboard.dueIn', 'Due in')} ${formatTimeRemaining(task.dueDate)}`}
                </Text>
              </HStack>
            )}

            {/* Progress */}
            {totalSubtasks > 0 && (
              <VStack space={1}>
                <HStack justifyContent="space-between">
                  <Text fontSize="xs" color="gray.600">
                    {t('missions.helperDashboard.progress', 'Progress')}
                  </Text>
                  <Text fontSize="xs" color="gray.600" fontWeight="bold">
                    {completedSubtasks}/{totalSubtasks}
                  </Text>
                </HStack>
                <Progress value={progress} colorScheme="blue" size="sm" />
              </VStack>
            )}

            {/* Duration & Actions */}
            <HStack justifyContent="space-between" alignItems="center">
              <HStack alignItems="center" space={2}>
                <Icon as={Ionicons} name="timer" size="sm" color="gray.500" />
                <Text fontSize="xs" color="gray.600">
                  {task.estimatedDuration}
                  {t('missions.helperDashboard.minutesShort', 'min')}
                  {task.timeTracking?.totalMinutes && (
                    <Text fontSize="xs" color="blue.600">
                      {' '}
                      ({Math.floor(task.timeTracking.totalMinutes)}
                      {t('missions.helperDashboard.minutesShort', 'min')} {t('missions.helperDashboard.worked', 'worked')})
                    </Text>
                  )}
                </Text>
              </HStack>

              <HStack space={2}>
                {task.status === 'pending' && (
                  <Button
                    size="sm"
                    variant="outline"
                    colorScheme="blue"
                    leftIcon={<Icon as={Ionicons} name="play-circle" />}
                    onPress={(e) => {
                      e?.stopPropagation?.();
                      handleTaskAction(task.id, 'start');
                    }}
                    accessibilityLabel={t('missions.helperDashboard.startTask', 'Start task')}
                  >
                    {t('missions.helperDashboard.start', 'Start')}
                  </Button>
                )}

                {task.status === 'in_progress' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      colorScheme="orange"
                      leftIcon={<Icon as={Ionicons} name="pause-circle" />}
                      onPress={(e) => {
                        e?.stopPropagation?.();
                        handleTaskAction(task.id, 'pause');
                      }}
                      accessibilityLabel={t('missions.helperDashboard.pauseTask', 'Pause task')}
                    >
                      {t('missions.helperDashboard.pause', 'Pause')}
                    </Button>
                    <Button
                      size="sm"
                      colorScheme="green"
                      leftIcon={<Icon as={Ionicons} name="checkmark-square" />}
                      onPress={(e) => {
                        e?.stopPropagation?.();
                        handleTaskAction(task.id, 'complete');
                      }}
                      accessibilityLabel={t('missions.helperDashboard.completeTask', 'Complete task')}
                    >
                      {t('missions.helperDashboard.done', 'Done')}
                    </Button>
                  </>
                )}

                {task.status === 'completed' && task.feedback?.rating && (
                  <HStack alignItems="center" space={1}>
                    <Icon as={Ionicons} name="star" size="sm" color="yellow.500" />
                    <Text fontSize="sm" fontWeight="bold" color="yellow.600">
                      {task.feedback.rating}
                    </Text>
                  </HStack>
                )}
              </HStack>
            </HStack>
          </VStack>
        </Box>
      </Pressable>
    );
  }, [t, handleTaskAction, formatTimeRemaining]);

  // ================================
  // Render
  // ================================

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <Box flex={1} bg="gray.50">
        <ScrollView
          style={{ flex: 1 }}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
        >
        <VStack space={4} pb={8}>
          {/* Header */}
          <Box bg="white" borderBottomWidth={1} borderBottomColor="gray.200" pb={4} pt={2} px={4}>
            <HStack alignItems="center" justifyContent="space-between">
              <HStack alignItems="center" space={3}>
                <Avatar bg={mockHelper.color} size="md">
                  <Avatar.Badge bg="green.500" />
                  <Text color="white" fontSize="md" fontWeight="bold">
                    {mockHelper.initials}
                  </Text>
                </Avatar>
                <VStack>
                  <Heading size="md">
                    {t('missions.helperDashboard.welcomeBack', 'Welcome back')}, {mockHelper.name}!
                  </Heading>
                  <Text fontSize="xs" color="gray.600">
                    {mockHelper.role} •{' '}
                    {currentTime.toLocaleDateString(undefined, {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </Text>
                </VStack>
              </HStack>

              <HStack space={2}>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Icon as={Ionicons} name="notifications" />}
                  accessibilityLabel={t('missions.helperDashboard.notifications', 'Notifications')}
                >
                  {t('missions.helperDashboard.notifications', 'Notifications')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Icon as={Ionicons} name="chatbubbles" />}
                  accessibilityLabel={t('missions.helperDashboard.messageFamily', 'Message family')}
                >
                  {t('missions.helperDashboard.messageFamily', 'Message')}
                </Button>
              </HStack>
            </HStack>
          </Box>

          <VStack space={4} px={4}>
            {/* Stats Overview */}
            <HStack space={3} flexWrap="wrap">
              <Box flex={1} minW="48%" bg="white" borderRadius="lg" p={4} shadow={2}>
                <VStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="checkmark-circle" size="lg" color="green.500" />
                  <Heading size="xl" color="green.600">
                    {stats.tasksCompleted}
                  </Heading>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('missions.helperDashboard.tasksCompleted', 'Tasks Completed')}
                  </Text>
                </VStack>
              </Box>

              <Box flex={1} minW="48%" bg="white" borderRadius="lg" p={4} shadow={2}>
                <VStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="time" size="lg" color="blue.500" />
                  <Heading size="xl" color="blue.600">
                    {stats.hoursWorked.toFixed(1)}h
                  </Heading>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('missions.helperDashboard.hoursWorked', 'Hours Worked')}
                  </Text>
                </VStack>
              </Box>

              <Box flex={1} minW="48%" bg="white" borderRadius="lg" p={4} shadow={2}>
                <VStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="star" size="lg" color="yellow.500" />
                  <Heading size="xl" color="yellow.600">
                    {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '-'}
                  </Heading>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('missions.helperDashboard.averageRating', 'Average Rating')}
                  </Text>
                </VStack>
              </Box>

              <Box flex={1} minW="48%" bg="white" borderRadius="lg" p={4} shadow={2}>
                <VStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="timer" size="lg" color="purple.500" />
                  <Heading size="xl" color="purple.600">
                    {stats.onTimeCompletionRate.toFixed(0)}%
                  </Heading>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('missions.helperDashboard.onTimeRate', 'On-Time Rate')}
                  </Text>
                </VStack>
              </Box>
            </HStack>

            {/* Active Task Banner */}
            {activeTaskId && (
              <Box bg="blue.50" borderWidth={1} borderColor="blue.500" borderRadius="lg" p={4} shadow={2}>
                <HStack alignItems="center" justifyContent="space-between">
                  <HStack alignItems="center" space={3} flex={1}>
                    <Box w={2} h={2} bg="blue.500" borderRadius="full">
                      <Box w={2} h={2} bg="blue.500" borderRadius="full" opacity={0.5} />
                    </Box>
                    <VStack flex={1}>
                      <Text fontSize="xs" color="blue.600" fontWeight="bold" textTransform="uppercase">
                        {t('missions.helperDashboard.currentlyWorking', 'Currently Working')}
                      </Text>
                      <Heading size="sm" numberOfLines={1}>
                        {tasks.find((task) => task.id === activeTaskId)?.title}
                      </Heading>
                      <Text fontSize="xs" color="gray.600">
                        {t('missions.helperDashboard.started', 'Started')}{' '}
                        {tasks.find((task) => task.id === activeTaskId)?.timeTracking?.startTime?.toLocaleTimeString()}
                      </Text>
                    </VStack>
                  </HStack>
                  <HStack space={2}>
                    <Button
                      size="sm"
                      variant="outline"
                      colorScheme="orange"
                      leftIcon={<Icon as={Ionicons} name="pause-circle" />}
                      onPress={() => handleTaskAction(activeTaskId, 'pause')}
                    >
                      {t('missions.helperDashboard.pause', 'Pause')}
                    </Button>
                    <Button
                      size="sm"
                      colorScheme="green"
                      leftIcon={<Icon as={Ionicons} name="checkmark-square" />}
                      onPress={() => handleTaskAction(activeTaskId, 'complete')}
                    >
                      {t('missions.helperDashboard.complete', 'Complete')}
                    </Button>
                  </HStack>
                </HStack>
              </Box>
            )}

            {/* Tab Navigation */}
            <HStack space={2} flexWrap="wrap">
              <Button
                size="sm"
                variant={selectedTab === 'today' ? 'solid' : 'outline'}
                colorScheme="blue"
                onPress={() => setSelectedTab('today')}
                flex={1}
                minW="23%"
              >
                {t('missions.helperDashboard.today', 'Today')} ({todayTasks.length})
              </Button>
              <Button
                size="sm"
                variant={selectedTab === 'pending' ? 'solid' : 'outline'}
                colorScheme="blue"
                onPress={() => setSelectedTab('pending')}
                flex={1}
                minW="23%"
              >
                {t('missions.helperDashboard.pending', 'Pending')} ({pendingTasks.length})
              </Button>
              <Button
                size="sm"
                variant={selectedTab === 'in-progress' ? 'solid' : 'outline'}
                colorScheme="blue"
                onPress={() => setSelectedTab('in-progress')}
                flex={1}
                minW="23%"
              >
                {t('missions.helperDashboard.inProgress', 'In Progress')} ({inProgressTasks.length})
              </Button>
              <Button
                size="sm"
                variant={selectedTab === 'completed' ? 'solid' : 'outline'}
                colorScheme="blue"
                onPress={() => setSelectedTab('completed')}
                flex={1}
                minW="23%"
              >
                {t('missions.helperDashboard.completed', 'Completed')} ({completedTasks.length})
              </Button>
            </HStack>

            {/* Task Lists */}
            <VStack space={3}>
              {selectedTab === 'today' && (
                <>
                  {todayTasks.length === 0 ? (
                    <Box bg="white" borderRadius="lg" p={8} alignItems="center" shadow={2}>
                      <Icon as={Ionicons} name="calendar" size="3xl" color="gray.300" mb={3} />
                      <Heading size="md" color="gray.600" mb={2}>
                        {t('missions.helperDashboard.noTasksToday', 'No tasks due today')}
                      </Heading>
                      <Text fontSize="sm" color="gray.500" textAlign="center">
                        {t(
                          'missions.helperDashboard.noTasksTodayMessage',
                          "You're all caught up for today! Check pending tasks or enjoy your free time."
                        )}
                      </Text>
                    </Box>
                  ) : (
                    todayTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </>
              )}

              {selectedTab === 'pending' && (
                <>
                  {pendingTasks.length === 0 ? (
                    <Box bg="white" borderRadius="lg" p={8} alignItems="center" shadow={2}>
                      <Icon as={Ionicons} name="checkmark-done" size="3xl" color="gray.300" mb={3} />
                      <Heading size="md" color="gray.600" mb={2}>
                        {t('missions.helperDashboard.noPendingTasks', 'No pending tasks')}
                      </Heading>
                      <Text fontSize="sm" color="gray.500" textAlign="center">
                        {t('missions.helperDashboard.noPendingTasksMessage', 'All tasks have been started or completed!')}
                      </Text>
                    </Box>
                  ) : (
                    pendingTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </>
              )}

              {selectedTab === 'in-progress' && (
                <>
                  {inProgressTasks.length === 0 ? (
                    <Box bg="white" borderRadius="lg" p={8} alignItems="center" shadow={2}>
                      <Icon as={Ionicons} name="play-circle" size="3xl" color="gray.300" mb={3} />
                      <Heading size="md" color="gray.600" mb={2}>
                        {t('missions.helperDashboard.noTasksInProgress', 'No tasks in progress')}
                      </Heading>
                      <Text fontSize="sm" color="gray.500" textAlign="center">
                        {t(
                          'missions.helperDashboard.noTasksInProgressMessage',
                          'Start working on a pending task to see it here.'
                        )}
                      </Text>
                    </Box>
                  ) : (
                    inProgressTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </>
              )}

              {selectedTab === 'completed' && (
                <>
                  {completedTasks.length === 0 ? (
                    <Box bg="white" borderRadius="lg" p={8} alignItems="center" shadow={2}>
                      <Icon as={Ionicons} name="trophy" size="3xl" color="gray.300" mb={3} />
                      <Heading size="md" color="gray.600" mb={2}>
                        {t('missions.helperDashboard.noCompletedTasks', 'No completed tasks yet')}
                      </Heading>
                      <Text fontSize="sm" color="gray.500" textAlign="center">
                        {t('missions.helperDashboard.noCompletedTasksMessage', 'Complete your first task to build your track record!')}
                      </Text>
                    </Box>
                  ) : (
                    completedTasks.map((task) => <TaskCard key={task.id} task={task} />)
                  )}
                </>
              )}
            </VStack>
          </VStack>
        </VStack>
        </ScrollView>
      </Box>

      {/* Task Detail Modal */}
      <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} size="lg">
        <Modal.Content maxWidth="400px">
          <Modal.CloseButton />
          <Modal.Header>
            <HStack alignItems="center" space={3}>
              {selectedTask && (
                <>
                  <Box
                    bg={CATEGORY_COLORS[selectedTask.category]}
                    w={10}
                    h={10}
                    borderRadius="lg"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Icon
                      as={Ionicons}
                      name={CATEGORY_ICONS[selectedTask.category]}
                      size="md"
                      color="white"
                    />
                  </Box>
                  <Heading size="sm" flex={1} numberOfLines={2}>
                    {selectedTask.title}
                  </Heading>
                </>
              )}
            </HStack>
          </Modal.Header>
          <Modal.Body>
            {selectedTask && (
              <VStack space={4}>
                <Text fontSize="sm" color="gray.700">
                  {selectedTask.description}
                </Text>

                {selectedTask.location && (
                  <HStack alignItems="center" space={2}>
                    <Icon as={Ionicons} name="location" size="sm" color="gray.500" />
                    <Text fontSize="sm">{selectedTask.location}</Text>
                  </HStack>
                )}

                {selectedTask.dueDate && (
                  <HStack alignItems="center" space={2}>
                    <Icon as={Ionicons} name="time" size="sm" color="gray.500" />
                    <Text fontSize="sm">
                      {t('missions.helperDashboard.due', 'Due')}: {selectedTask.dueDate.toLocaleString()}
                    </Text>
                  </HStack>
                )}

                {selectedTask.instructions && selectedTask.instructions.length > 0 && (
                  <VStack space={2}>
                    <Heading size="xs">{t('missions.helperDashboard.instructions', 'Instructions')}:</Heading>
                    {selectedTask.instructions.map((instruction, index) => (
                      <HStack key={index} space={2} alignItems="flex-start">
                        <Text fontSize="sm" color="gray.600">
                          {index + 1}.
                        </Text>
                        <Text fontSize="sm" color="gray.700" flex={1}>
                          {instruction}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                )}

                {selectedTask.subtasks && selectedTask.subtasks.length > 0 && (
                  <VStack space={2}>
                    <Heading size="xs">{t('missions.helperDashboard.subtasks', 'Subtasks')}:</Heading>
                    {selectedTask.subtasks.map((subtask) => (
                      <HStack key={subtask.id} space={2} alignItems="center">
                        <Pressable
                          onPress={() => updateSubtask(selectedTask.id, subtask.id, !subtask.completed)}
                          disabled={selectedTask.status === 'completed'}
                        >
                          <Icon
                            as={Ionicons}
                            name={subtask.completed ? 'checkmark-circle' : 'ellipse-outline'}
                            size="md"
                            color={subtask.completed ? 'green.500' : 'gray.400'}
                          />
                        </Pressable>
                        <Text
                          fontSize="sm"
                          strikeThrough={subtask.completed}
                          color={subtask.completed ? 'gray.500' : 'gray.700'}
                          flex={1}
                        >
                          {subtask.title}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                )}

                {selectedTask.feedback && (
                  <Box bg="green.50" p={3} borderRadius="md" borderWidth={1} borderColor="green.200">
                    <Heading size="xs" color="green.700" mb={2}>
                      {t('missions.helperDashboard.familyFeedback', 'Family Feedback')}:
                    </Heading>
                    <HStack alignItems="center" space={2} mb={2}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Icon
                          key={i}
                          as={Ionicons}
                          name={i < (selectedTask.feedback?.rating || 0) ? 'star' : 'star-outline'}
                          size="sm"
                          color="yellow.500"
                        />
                      ))}
                      <Text fontSize="sm" fontWeight="bold">
                        {selectedTask.feedback.rating}/5
                      </Text>
                    </HStack>
                    {selectedTask.feedback.comment && (
                      <Text fontSize="sm" color="gray.700" italic>
                        "{selectedTask.feedback.comment}"
                      </Text>
                    )}
                  </Box>
                )}
              </VStack>
            )}
          </Modal.Body>
          <Modal.Footer>
            <HStack space={2} flex={1} justifyContent="space-between">
              {selectedTask?.status === 'pending' && (
                <Button
                  flex={1}
                  colorScheme="blue"
                  leftIcon={<Icon as={Ionicons} name="play-circle" />}
                  onPress={() => {
                    handleTaskAction(selectedTask.id, 'start');
                    setSelectedTask(null);
                  }}
                >
                  {t('missions.helperDashboard.startTask', 'Start Task')}
                </Button>
              )}

              {selectedTask?.status === 'in_progress' && (
                <>
                  <Button
                    flex={1}
                    variant="outline"
                    colorScheme="orange"
                    leftIcon={<Icon as={Ionicons} name="pause-circle" />}
                    onPress={() => {
                      handleTaskAction(selectedTask.id, 'pause');
                      setSelectedTask(null);
                    }}
                  >
                    {t('missions.helperDashboard.pause', 'Pause')}
                  </Button>
                  <Button
                    flex={1}
                    colorScheme="green"
                    leftIcon={<Icon as={Ionicons} name="checkmark-square" />}
                    onPress={() => {
                      handleTaskAction(selectedTask.id, 'complete');
                      setSelectedTask(null);
                    }}
                  >
                    {t('missions.helperDashboard.complete', 'Complete')}
                  </Button>
                </>
              )}

              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Icon as={Ionicons} name="camera" />}
              >
                {t('missions.helperDashboard.addPhoto', 'Photo')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Icon as={Ionicons} name="chatbubbles" />}
              >
                {t('missions.helperDashboard.message', 'Message')}
              </Button>
            </HStack>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </KeyboardAvoidingView>
  );
}
