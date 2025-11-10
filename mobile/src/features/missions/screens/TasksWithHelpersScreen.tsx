/**
 * TasksWithHelpersScreen.tsx
 *
 * Tasks With Helpers Screen - Unified Task Management
 * Feature: missions
 *
 * Displays a comprehensive unified view of both family tasks and helper tasks:
 * - Combined task list with filtering by type (family/helper)
 * - Category-based filtering
 * - Task assignment and reassignment
 * - Progress tracking and statistics
 * - Helper management
 * - Task actions (complete, reassign, notify, cancel)
 * - Detailed task view with instructions
 * - Feedback and rating system
 *
 * PRODUCTION-READY: Full i18n (3 languages), accessibility, NativeBase styling
 */

import React, { useState, useCallback, useMemo } from 'react';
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
  Select,
  CheckIcon,
  Menu,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { router } from '@/utils/navigation';

// ================================
// Types & Interfaces
// ================================

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
type TaskCategory = 'cleaning' | 'cooking' | 'laundry' | 'childcare' | 'petcare' | 'gardening' | 'maintenance' | 'other';
type FamilyCategory = 'home' | 'health' | 'learning' | 'family';
type Difficulty = 'easy' | 'medium' | 'hard';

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
  assigneeType: 'helper' | 'family';
  createdDate: Date;
  dueDate?: Date;
  completedDate?: Date;
  estimatedDuration: number;
  priority: TaskPriority;
  status: TaskStatus;
  location?: string;
  instructions?: string[];
  feedback?: TaskFeedback;
  timeTracking?: TimeTracking;
  notifications: TaskNotifications;
}

interface FamilyTask {
  id: string;
  title: string;
  description: string;
  xp: number;
  tickets: number;
  difficulty: Difficulty;
  category: FamilyCategory;
  completed: boolean;
  progress: number;
  maxProgress: number;
  assignedTo: string;
  assigneeType: 'family';
  dueDate?: Date;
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
}

interface FamilyMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  canAssignTasks: boolean;
  canManageHelpers: boolean;
}

type CombinedTask = (HelperTask | FamilyTask) & { type: 'helper' | 'family' };

// ================================
// Mock Data
// ================================

const mockFamilyTasks: FamilyTask[] = [
  {
    id: 'family-1',
    title: 'Clean Your Room',
    description: 'Organize and tidy up your personal space',
    xp: 50,
    tickets: 10,
    difficulty: 'easy',
    category: 'home',
    completed: false,
    progress: 0,
    maxProgress: 1,
    assignedTo: 'alex',
    assigneeType: 'family',
    dueDate: new Date('2024-04-16T18:00:00'),
  },
  {
    id: 'family-2',
    title: 'Complete Homework',
    description: 'Finish all assignments for today',
    xp: 75,
    tickets: 15,
    difficulty: 'medium',
    category: 'learning',
    completed: false,
    progress: 2,
    maxProgress: 3,
    assignedTo: 'sofia',
    assigneeType: 'family',
    dueDate: new Date('2024-04-15T20:00:00'),
  },
];

const mockHelperTasks: HelperTask[] = [
  {
    id: 'helper-task-1',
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
    status: 'in_progress',
    location: 'Living Room',
    instructions: [
      'Dust all furniture surfaces',
      'Vacuum carpet thoroughly',
      'Clean windows and mirrors',
    ],
    timeTracking: {
      startTime: new Date('2024-04-16T13:00:00'),
      totalMinutes: 45,
    },
    notifications: {
      helperNotified: true,
      familyNotified: false,
      reminderSent: false,
    },
  },
  {
    id: 'helper-task-2',
    title: 'Prepare Weekly Meal Prep',
    description: 'Cook and prepare meals for the week ahead',
    category: 'cooking',
    assignedTo: 'helper-1',
    assignedBy: 'mom',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-14'),
    dueDate: new Date('2024-04-17T10:00:00'),
    estimatedDuration: 180,
    priority: 'high',
    status: 'pending',
    location: 'Kitchen',
    instructions: [
      'Check meal plan for the week',
      'Prepare protein portions',
      'Cook grains and vegetables',
      'Store in labeled containers',
    ],
    notifications: {
      helperNotified: true,
      familyNotified: false,
      reminderSent: false,
    },
  },
  {
    id: 'helper-task-3',
    title: 'Laundry Service',
    description: 'Wash, dry, and fold family laundry',
    category: 'laundry',
    assignedTo: 'helper-2',
    assignedBy: 'dad',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-13'),
    completedDate: new Date('2024-04-14T16:30:00'),
    estimatedDuration: 90,
    priority: 'medium',
    status: 'completed',
    location: 'Laundry Room',
    instructions: [
      'Sort clothes by color and fabric',
      'Use gentle cycle for delicate items',
      'Fold and organize by family member',
    ],
    feedback: {
      rating: 5,
      comment: 'Excellent work as always! Everything was perfectly organized.',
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
  {
    id: 'helper-task-4',
    title: 'Babysitting - Evening',
    description: 'Supervise children during evening hours',
    category: 'childcare',
    assignedTo: 'helper-3',
    assignedBy: 'mom',
    assigneeType: 'helper',
    createdDate: new Date('2024-04-15'),
    dueDate: new Date('2024-04-18T19:00:00'),
    estimatedDuration: 240,
    priority: 'high',
    status: 'pending',
    location: 'Home',
    instructions: [
      'Prepare dinner for children',
      'Supervise homework time',
      'Bedtime routine at 8:30 PM',
      'Emergency contacts on refrigerator',
    ],
    notifications: {
      helperNotified: false,
      familyNotified: false,
      reminderSent: false,
    },
  },
];

const mockHelpers: HouseholdHelper[] = [
  {
    id: 'helper-1',
    name: 'Maria Gonzalez',
    initials: 'MG',
    color: '#60A5FA',
    role: 'Housekeeper',
    availability: ['monday', 'tuesday', 'wednesday', 'friday'],
    preferredLanguage: 'Spanish',
    startDate: new Date('2024-01-15'),
    isActive: true,
    specialties: ['cleaning', 'laundry', 'cooking'],
  },
  {
    id: 'helper-2',
    name: 'David Kim',
    initials: 'DK',
    color: '#34D399',
    role: 'House Manager',
    availability: ['tuesday', 'thursday', 'saturday', 'sunday'],
    preferredLanguage: 'English',
    startDate: new Date('2024-02-01'),
    isActive: true,
    specialties: ['laundry', 'maintenance', 'cooking'],
  },
  {
    id: 'helper-3',
    name: 'Elena Rodriguez',
    initials: 'ER',
    color: '#A78BFA',
    role: 'Babysitter',
    availability: ['monday', 'wednesday', 'friday', 'saturday'],
    preferredLanguage: 'English',
    startDate: new Date('2024-03-10'),
    isActive: true,
    specialties: ['childcare', 'cooking'],
  },
];

const mockFamilyMembers: FamilyMember[] = [
  {
    id: 'mom',
    name: 'Mom',
    role: 'parent',
    initials: 'MO',
    color: '#EC4899',
    canAssignTasks: true,
    canManageHelpers: true,
  },
  {
    id: 'dad',
    name: 'Dad',
    role: 'parent',
    initials: 'DA',
    color: '#F59E0B',
    canAssignTasks: true,
    canManageHelpers: true,
  },
  {
    id: 'alex',
    name: 'Alex',
    role: 'child',
    initials: 'AL',
    color: '#60A5FA',
    canAssignTasks: false,
    canManageHelpers: false,
  },
  {
    id: 'sofia',
    name: 'Sofia',
    role: 'child',
    initials: 'SO',
    color: '#A78BFA',
    canAssignTasks: false,
    canManageHelpers: false,
  },
];

// ================================
// Main Component
// ================================

export default function TasksWithHelpersScreen() {
  const { t } = useI18n();
  const toast = useToast();

  // State
  const [familyTasks, setFamilyTasks] = useState<FamilyTask[]>(mockFamilyTasks);
  const [helperTasks, setHelperTasks] = useState<HelperTask[]>(mockHelperTasks);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<'all' | 'family' | 'helpers'>('all');
  const [selectedTask, setSelectedTask] = useState<HelperTask | null>(null);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [taskToReassign, setTaskToReassign] = useState<HelperTask | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ================================
  // Helper Functions
  // ================================

  const getHelper = useCallback((id: string) => mockHelpers.find((h) => h.id === id), []);
  const getFamilyMember = useCallback((id: string) => mockFamilyMembers.find((m) => m.id === id), []);

  const getAssignee = useCallback(
    (task: CombinedTask) => {
      return task.assigneeType === 'helper' ? getHelper(task.assignedTo) : getFamilyMember(task.assignedTo);
    },
    [getHelper, getFamilyMember]
  );

  // ================================
  // Task Actions
  // ================================

  const completeFamilyTask = useCallback(
    (taskId: string) => {
      setFamilyTasks((tasks) =>
        tasks.map((task) =>
          task.id === taskId ? { ...task, completed: true, progress: task.maxProgress } : task
        )
      );

      const task = familyTasks.find((t) => t.id === taskId);
      if (task) {
        toast.show({
          description: t('missions:alerts.missionCompletedReward', {
            xp: task.xp,
            tickets: task.tickets,
          }),
          duration: 3000,
        });
      }
    },
    [familyTasks, t, toast]
  );

  const handleHelperTaskAction = useCallback(
    (taskId: string, action: 'reassign' | 'cancel' | 'notify' | 'view') => {
      const task = helperTasks.find((t) => t.id === taskId);
      if (!task) return;

      switch (action) {
        case 'reassign':
          setTaskToReassign(task);
          setShowReassignDialog(true);
          break;
        case 'cancel':
          setHelperTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, status: 'cancelled' as const } : t))
          );
          toast.show({
            description: t('missions:tasksWithHelpers.toast.taskCancelled'),
            duration: 2000,
          });
          break;
        case 'notify':
          toast.show({
            description: t('missions:tasksWithHelpers.toast.notificationSent'),
            duration: 2000,
          });
          break;
        case 'view':
          setSelectedTask(task);
          break;
      }
    },
    [helperTasks, t, toast]
  );

  const reassignTask = useCallback(
    (newAssignee: string, assigneeType: 'helper' | 'family') => {
      if (!taskToReassign) return;

      setHelperTasks((prev) =>
        prev.map((task) =>
          task.id === taskToReassign.id
            ? {
                ...task,
                assignedTo: newAssignee,
                assigneeType,
                status: 'pending' as const,
                notifications: {
                  ...task.notifications,
                  helperNotified: false,
                },
              }
            : task
        )
      );

      setShowReassignDialog(false);
      setTaskToReassign(null);

      toast.show({
        description: t('missions:tasksWithHelpers.toast.taskReassigned'),
        duration: 2000,
      });
    },
    [taskToReassign, t, toast]
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  }, []);

  // ================================
  // Filtered Tasks
  // ================================

  const allTasks: CombinedTask[] = useMemo(
    () => [
      ...familyTasks.map((task) => ({ ...task, type: 'family' as const })),
      ...helperTasks.map((task) => ({ ...task, type: 'helper' as const })),
    ],
    [familyTasks, helperTasks]
  );

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task) => {
      if (categoryFilter !== 'all') {
        if (task.type === 'family' && task.category !== categoryFilter) return false;
        if (task.type === 'helper' && task.category !== categoryFilter) return false;
      }

      if (assigneeFilter !== 'all') {
        if (assigneeFilter === 'family' && task.assigneeType !== 'family') return false;
        if (assigneeFilter === 'helpers' && task.assigneeType !== 'helper') return false;
      }

      return true;
    });
  }, [allTasks, categoryFilter, assigneeFilter]);

  // Statistics
  const completedTasks = useMemo(
    () =>
      filteredTasks.filter((task) =>
        task.type === 'family' ? (task as FamilyTask).completed : (task as HelperTask).status === 'completed'
      ),
    [filteredTasks]
  );

  const totalXP = useMemo(
    () =>
      familyTasks
        .filter((task) => task.completed)
        .reduce((sum, task) => sum + task.xp, 0),
    [familyTasks]
  );

  const totalTickets = useMemo(
    () =>
      familyTasks
        .filter((task) => task.completed)
        .reduce((sum, task) => sum + task.tickets, 0),
    [familyTasks]
  );

  // ================================
  // Category Icons & Colors
  // ================================

  const getCategoryIcon = (category: TaskCategory | FamilyCategory): keyof typeof Ionicons.glyphMap => {
    const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
      cleaning: 'home',
      cooking: 'restaurant',
      laundry: 'shirt',
      childcare: 'people',
      petcare: 'paw',
      gardening: 'leaf',
      maintenance: 'build',
      other: 'document-text',
      home: 'home',
      health: 'fitness',
      learning: 'book',
      family: 'heart',
    };
    return iconMap[category] || 'document-text';
  };

  const getCategoryColor = (category: TaskCategory | FamilyCategory): string => {
    const colorMap: Record<string, string> = {
      cleaning: 'blue.500',
      cooking: 'orange.500',
      laundry: 'cyan.500',
      childcare: 'pink.500',
      petcare: 'amber.500',
      gardening: 'green.500',
      maintenance: 'gray.500',
      other: 'coolGray.500',
      home: 'blue.500',
      health: 'red.500',
      learning: 'purple.500',
      family: 'pink.500',
    };
    return colorMap[category] || 'coolGray.500';
  };

  const getPriorityColor = (priority: TaskPriority): string => {
    const colorMap: Record<TaskPriority, string> = {
      low: 'green.500',
      medium: 'yellow.500',
      high: 'orange.500',
      urgent: 'red.500',
    };
    return colorMap[priority];
  };

  const getDifficultyColor = (difficulty: Difficulty): string => {
    const colorMap: Record<Difficulty, string> = {
      easy: 'green.500',
      medium: 'yellow.500',
      hard: 'orange.500',
    };
    return colorMap[difficulty];
  };

  // ================================
  // Task Card Components
  // ================================

  const HelperTaskCard = React.memo(({ task }: { task: HelperTask }) => {
    const helper = getHelper(task.assignedTo);
    const categoryColor = getCategoryColor(task.category);
    const categoryIcon = getCategoryIcon(task.category);
    const priorityColor = getPriorityColor(task.priority);
    const isOverdue = task.dueDate && task.status !== 'completed' && new Date() > task.dueDate;

    return (
      <Pressable
        onPress={() => handleHelperTaskAction(task.id, 'view')}
        accessible
        accessibilityLabel={t('missions:tasksWithHelpers.accessibility.taskCard', { title: task.title })}
        accessibilityRole="button"
      >
        <Box
          bg={task.status === 'in_progress' ? 'primary.50' : 'white'}
          borderWidth={1}
          borderColor={
            task.status === 'in_progress' ? 'primary.500' : isOverdue ? 'red.300' : 'coolGray.200'
          }
          borderRadius="lg"
          p={4}
          mb={3}
          shadow={2}
          opacity={task.status === 'completed' ? 0.75 : 1}
        >
          <VStack space={3}>
            <HStack space={3} alignItems="flex-start">
              {/* Category Icon */}
              <Box bg={categoryColor} p={3} borderRadius="xl">
                <Icon as={Ionicons} name={categoryIcon} size="md" color="white" />
              </Box>

              {/* Task Content */}
              <VStack flex={1} space={2}>
                <HStack justifyContent="space-between" alignItems="flex-start">
                  <Heading
                    size="sm"
                    flex={1}
                    strikeThrough={task.status === 'completed'}
                    color={task.status === 'completed' ? 'coolGray.400' : 'coolGray.800'}
                  >
                    {task.title}
                  </Heading>
                  <Badge
                    colorScheme="info"
                    variant="subtle"
                    borderRadius="md"
                    accessible
                    accessibilityLabel={t('missions:tasksWithHelpers.accessibility.taskStatusBadge', {
                      status: t(`missions:tasksWithHelpers.taskCard.status.${task.status}`),
                    })}
                  >
                    {t('missions:tasksWithHelpers.taskCard.helperTask')}
                  </Badge>
                </HStack>

                <Text fontSize="sm" color="coolGray.600">
                  {task.description}
                </Text>

                {/* Helper Assignment */}
                {helper && (
                  <HStack space={2} alignItems="center">
                    <Icon as={Ionicons} name="person" size="xs" color="coolGray.500" />
                    <Text fontSize="xs" color="coolGray.500">
                      {t('missions:tasksWithHelpers.taskCard.assignedTo')}
                    </Text>
                    <HStack space={2} alignItems="center">
                      <Avatar
                        size="xs"
                        bg={helper.color}
                        accessible
                        accessibilityLabel={t('missions:tasksWithHelpers.accessibility.helperAvatar', {
                          name: helper.name,
                        })}
                      >
                        {helper.initials}
                      </Avatar>
                      <Text fontSize="xs" fontWeight="medium" color="coolGray.700">
                        {helper.name}
                      </Text>
                      <Badge variant="subtle" colorScheme="coolGray" fontSize="2xs">
                        {helper.role}
                      </Badge>
                    </HStack>
                  </HStack>
                )}

                {/* Task Details */}
                <HStack space={3} flexWrap="wrap">
                  {task.location && (
                    <HStack space={1} alignItems="center">
                      <Icon as={Ionicons} name="location" size="xs" color="coolGray.500" />
                      <Text fontSize="xs" color="coolGray.600">
                        {task.location}
                      </Text>
                    </HStack>
                  )}
                  {task.dueDate && (
                    <HStack space={1} alignItems="center">
                      <Icon
                        as={Ionicons}
                        name="time"
                        size="xs"
                        color={isOverdue ? 'red.500' : 'coolGray.500'}
                      />
                      <Text fontSize="xs" color={isOverdue ? 'red.500' : 'coolGray.600'}>
                        {task.status === 'completed'
                          ? t('missions:tasksWithHelpers.taskCard.completedOn', {
                              date: task.completedDate?.toLocaleDateString(),
                            })
                          : t('missions:tasksWithHelpers.taskCard.dueOn', {
                              date: task.dueDate.toLocaleDateString(),
                            })}
                      </Text>
                    </HStack>
                  )}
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
                    accessible
                    accessibilityLabel={t('missions:tasksWithHelpers.accessibility.priorityBadge', {
                      priority: t(`missions:helperDashboard.priority.${task.priority}`),
                    })}
                  >
                    {t('missions:tasksWithHelpers.taskCard.priority', {
                      level: t(`missions:helperDashboard.priority.${task.priority}`),
                    })}
                  </Badge>
                </HStack>

                {/* Status and Progress */}
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack space={2} alignItems="center">
                    {task.status === 'completed' && (
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="checkmark-circle" size="sm" color="success.500" />
                        <Text fontSize="xs" color="success.600" fontWeight="medium">
                          {t('missions:tasksWithHelpers.taskCard.status.completed')}
                        </Text>
                        {task.feedback?.rating && (
                          <HStack space={0} ml={2}>
                            <Icon as={Ionicons} name="star" size="xs" color="yellow.500" />
                            <Text fontSize="xs" color="coolGray.600">
                              {t('missions:tasksWithHelpers.taskCard.rating', { rating: task.feedback.rating })}
                            </Text>
                          </HStack>
                        )}
                      </HStack>
                    )}
                    {task.status === 'in_progress' && (
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="play-circle" size="sm" color="primary.500" />
                        <Text fontSize="xs" color="primary.600" fontWeight="medium">
                          {t('missions:tasksWithHelpers.taskCard.status.inProgress')}
                        </Text>
                      </HStack>
                    )}
                    {task.status === 'pending' && (
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="time" size="sm" color="warning.500" />
                        <Text fontSize="xs" color="warning.600" fontWeight="medium">
                          {t('missions:tasksWithHelpers.taskCard.status.pending')}
                        </Text>
                      </HStack>
                    )}
                  </HStack>

                  {/* Action Menu */}
                  <Menu
                    trigger={(triggerProps) => (
                      <Pressable
                        {...triggerProps}
                        accessible
                        accessibilityLabel={t('missions:tasksWithHelpers.accessibility.taskActionsMenu', {
                          title: task.title,
                        })}
                        accessibilityRole="button"
                      >
                        <Icon as={Ionicons} name="ellipsis-vertical" size="sm" color="coolGray.500" />
                      </Pressable>
                    )}
                  >
                    <Menu.Item onPress={() => handleHelperTaskAction(task.id, 'view')}>
                      <HStack space={2} alignItems="center">
                        <Icon as={Ionicons} name="eye" size="sm" />
                        <Text>{t('missions:tasksWithHelpers.actions.viewDetails')}</Text>
                      </HStack>
                    </Menu.Item>
                    <Menu.Item onPress={() => handleHelperTaskAction(task.id, 'reassign')}>
                      <HStack space={2} alignItems="center">
                        <Icon as={Ionicons} name="people" size="sm" />
                        <Text>{t('missions:tasksWithHelpers.actions.reassign')}</Text>
                      </HStack>
                    </Menu.Item>
                    <Menu.Item onPress={() => handleHelperTaskAction(task.id, 'notify')}>
                      <HStack space={2} alignItems="center">
                        <Icon as={Ionicons} name="notifications" size="sm" />
                        <Text>{t('missions:tasksWithHelpers.actions.notifyHelper')}</Text>
                      </HStack>
                    </Menu.Item>
                    <Divider />
                    <Menu.Item onPress={() => handleHelperTaskAction(task.id, 'cancel')}>
                      <HStack space={2} alignItems="center">
                        <Icon as={Ionicons} name="close-circle" size="sm" color="red.500" />
                        <Text color="red.500">{t('missions:tasksWithHelpers.actions.cancelTask')}</Text>
                      </HStack>
                    </Menu.Item>
                  </Menu>
                </HStack>
              </VStack>
            </HStack>
          </VStack>
        </Box>
      </Pressable>
    );
  });

  HelperTaskCard.displayName = 'HelperTaskCard';

  const FamilyTaskCard = React.memo(({ task }: { task: FamilyTask }) => {
    const categoryColor = getCategoryColor(task.category);
    const categoryIcon = getCategoryIcon(task.category);
    const difficultyColor = getDifficultyColor(task.difficulty);
    const progressPercentage = (task.progress / task.maxProgress) * 100;
    const assignee = getFamilyMember(task.assignedTo);

    return (
      <Box
        bg={task.completed ? 'success.50' : 'white'}
        borderWidth={1}
        borderColor={task.completed ? 'success.200' : 'coolGray.200'}
        borderRadius="lg"
        p={4}
        mb={3}
        shadow={2}
        opacity={task.completed ? 0.75 : 1}
      >
        <VStack space={3}>
          <HStack space={3} alignItems="flex-start">
            {/* Category Icon */}
            <Box bg={categoryColor} p={3} borderRadius="xl">
              <Icon as={Ionicons} name={categoryIcon} size="md" color="white" />
            </Box>

            {/* Task Content */}
            <VStack flex={1} space={2}>
              <HStack justifyContent="space-between" alignItems="flex-start" flexWrap="wrap">
                <Heading
                  size="sm"
                  flex={1}
                  strikeThrough={task.completed}
                  color={task.completed ? 'coolGray.400' : 'coolGray.800'}
                >
                  {task.title}
                </Heading>
                <Badge
                  colorScheme="success"
                  variant="subtle"
                  borderRadius="md"
                  accessible
                  accessibilityLabel={t('missions:tasksWithHelpers.accessibility.taskStatusBadge', {
                    status: t('missions:tasksWithHelpers.taskCard.familyQuest'),
                  })}
                >
                  {t('missions:tasksWithHelpers.taskCard.familyQuest')}
                </Badge>
              </HStack>

              <Text fontSize="sm" color="coolGray.600">
                {task.description}
              </Text>

              {/* Family Member Assignment */}
              {assignee && (
                <HStack space={2} alignItems="center">
                  <Icon as={Ionicons} name="person" size="xs" color="coolGray.500" />
                  <Text fontSize="xs" color="coolGray.500">
                    {t('missions:tasksWithHelpers.taskCard.assignedTo')}
                  </Text>
                  <HStack space={2} alignItems="center">
                    <Avatar
                      size="xs"
                      bg={assignee.color}
                      accessible
                      accessibilityLabel={t('missions:tasksWithHelpers.accessibility.familyMemberAvatar', {
                        name: assignee.name,
                      })}
                    >
                      {assignee.initials}
                    </Avatar>
                    <Text fontSize="xs" fontWeight="medium" color="coolGray.700">
                      {assignee.name}
                    </Text>
                  </HStack>
                </HStack>
              )}

              <HStack space={2} alignItems="center">
                <Badge
                  bg={difficultyColor}
                  _text={{ color: 'white', fontWeight: 'bold', fontSize: '2xs' }}
                  accessible
                  accessibilityLabel={t('missions:tasksWithHelpers.accessibility.difficultyBadge', {
                    difficulty: t(`missions:tasksWithHelpers.difficulty.${task.difficulty}`),
                  })}
                >
                  {t(`missions:tasksWithHelpers.difficulty.${task.difficulty}`)}
                </Badge>
              </HStack>

              {/* Progress Bar */}
              {task.maxProgress > 1 && (
                <VStack space={1}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="xs" color="coolGray.600">
                      {t('missions:tasksWithHelpers.taskCard.progress')}
                    </Text>
                    <Text fontSize="xs" color="coolGray.600">
                      {task.progress}/{task.maxProgress}
                    </Text>
                  </HStack>
                  <Progress
                    value={progressPercentage}
                    colorScheme="success"
                    size="sm"
                    accessible
                    accessibilityLabel={t('missions:tasksWithHelpers.accessibility.progressBar', {
                      progress: task.progress,
                      total: task.maxProgress,
                    })}
                  />
                </VStack>
              )}

              {/* Rewards & Action */}
              <HStack justifyContent="space-between" alignItems="center" flexWrap="wrap">
                <HStack space={3}>
                  <HStack space={1} alignItems="center">
                    <Icon as={Ionicons} name="flash" size="xs" color="purple.500" />
                    <Text fontSize="xs" color="purple.600" fontWeight="medium">
                      {task.xp} XP
                    </Text>
                  </HStack>
                  <HStack space={1} alignItems="center">
                    <Icon as={Ionicons} name="ticket" size="xs" color="yellow.500" />
                    <Text fontSize="xs" color="yellow.600" fontWeight="medium">
                      {task.tickets}
                    </Text>
                  </HStack>
                </HStack>

                {!task.completed ? (
                  <Button
                    size="sm"
                    colorScheme="success"
                    onPress={() => completeFamilyTask(task.id)}
                    leftIcon={<Icon as={Ionicons} name="checkmark-circle" />}
                    accessible
                    accessibilityLabel={t('missions:tasksWithHelpers.accessibility.completeTaskButton', {
                      title: task.title,
                    })}
                    accessibilityRole="button"
                  >
                    {t('missions:tasksWithHelpers.actions.completeQuest')}
                  </Button>
                ) : (
                  <HStack space={1} alignItems="center">
                    <Icon as={Ionicons} name="trophy" size="sm" color="success.500" />
                    <Text fontSize="sm" color="success.600" fontWeight="bold">
                      {t('missions:tasksWithHelpers.actions.completed')}
                    </Text>
                  </HStack>
                )}
              </HStack>
            </VStack>
          </HStack>
        </VStack>
      </Box>
    );
  });

  FamilyTaskCard.displayName = 'FamilyTaskCard';

  // ================================
  // Render
  // ================================

  return (
    <Box flex={1} bg="coolGray.50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              accessibilityLabel={t('missions:tasksWithHelpers.accessibility.refreshTasks')}
            />
          }
        >
          <VStack space={4} p={4}>
            {/* Progress Overview */}
            <Box bg="white" borderRadius="xl" p={4} shadow={2}>
              <VStack space={3}>
                <HStack justifyContent="space-between" alignItems="center">
                  <Heading size="md" color="coolGray.800">
                    {t('missions:tasksWithHelpers.progressHeader')}
                  </Heading>
                  <HStack space={2}>
                    <Badge
                      colorScheme="yellow"
                      variant="subtle"
                      borderRadius="full"
                      px={3}
                      py={1}
                      _text={{ fontWeight: 'bold' }}
                    >
                      {t('missions:tasksWithHelpers.rewards.tickets', { count: totalTickets })}
                    </Badge>
                    <Badge
                      colorScheme="purple"
                      variant="subtle"
                      borderRadius="full"
                      px={3}
                      py={1}
                      _text={{ fontWeight: 'bold' }}
                    >
                      {t('missions:tasksWithHelpers.rewards.xp', { count: totalXP })}
                    </Badge>
                  </HStack>
                </HStack>

                <VStack space={1}>
                  <HStack justifyContent="space-between">
                    <Text fontSize="sm" color="coolGray.600">
                      {t('missions:tasksWithHelpers.overallProgress')}
                    </Text>
                    <Text fontSize="sm" color="coolGray.600" fontWeight="medium">
                      {t('missions:tasksWithHelpers.tasksCount', {
                        completed: completedTasks.length,
                        total: filteredTasks.length,
                      })}
                    </Text>
                  </HStack>
                  <Progress
                    value={
                      filteredTasks.length > 0 ? (completedTasks.length / filteredTasks.length) * 100 : 0
                    }
                    colorScheme="primary"
                    size="md"
                  />
                </VStack>
              </VStack>
            </Box>

            {/* Filters */}
            <VStack space={3}>
              {/* Category Filters */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack space={2}>
                  <Button
                    size="sm"
                    variant={categoryFilter === 'all' ? 'solid' : 'outline'}
                    colorScheme="primary"
                    onPress={() => setCategoryFilter('all')}
                    accessible
                    accessibilityLabel={t('missions:tasksWithHelpers.accessibility.filterButton')}
                    accessibilityRole="button"
                  >
                    {t('missions:tasksWithHelpers.filters.allTasks')}
                  </Button>
                  {['home', 'health', 'learning', 'family', 'cleaning', 'cooking', 'laundry'].map(
                    (category) => (
                      <Button
                        key={category}
                        size="sm"
                        variant={categoryFilter === category ? 'solid' : 'outline'}
                        colorScheme="primary"
                        onPress={() => setCategoryFilter(category)}
                        leftIcon={
                          <Icon
                            as={Ionicons}
                            name={getCategoryIcon(category as TaskCategory | FamilyCategory)}
                            size="xs"
                          />
                        }
                        accessible
                        accessibilityLabel={t('missions:tasksWithHelpers.accessibility.categoryButton', {
                          category: t(`missions:tasksWithHelpers.categories.${category}` as any),
                        })}
                        accessibilityRole="button"
                      >
                        {t(`missions:tasksWithHelpers.categories.${category}` as any)}
                      </Button>
                    )
                  )}
                </HStack>
              </ScrollView>

              {/* Assignee Filter */}
              <Select
                selectedValue={assigneeFilter}
                minWidth={200}
                accessibilityLabel={t('missions:tasksWithHelpers.filters.filterByAssignee')}
                placeholder={t('missions:tasksWithHelpers.filters.filterByAssignee')}
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
                onValueChange={(value) => setAssigneeFilter(value as 'all' | 'family' | 'helpers')}
              >
                <Select.Item
                  label={t('missions:tasksWithHelpers.filters.allAssignees')}
                  value="all"
                />
                <Select.Item
                  label={t('missions:tasksWithHelpers.filters.familyMembersOnly')}
                  value="family"
                />
                <Select.Item
                  label={t('missions:tasksWithHelpers.filters.householdHelpersOnly')}
                  value="helpers"
                />
              </Select>
            </VStack>

            {/* Task List */}
            {isLoading ? (
              <Box p={8} alignItems="center">
                <Text color="coolGray.500">{t('missions:tasksWithHelpers.loading.loadingTasks')}</Text>
              </Box>
            ) : filteredTasks.length === 0 ? (
              <Box bg="white" borderRadius="xl" p={8} alignItems="center" shadow={1}>
                <Icon as={Ionicons} name="alert-circle-outline" size="xl" color="coolGray.400" mb={3} />
                <Heading size="sm" color="coolGray.600" mb={2}>
                  {t('missions:tasksWithHelpers.empty.noTasksFound')}
                </Heading>
                <Text fontSize="sm" color="coolGray.500" textAlign="center">
                  {t('missions:tasksWithHelpers.empty.noTasksMessage')}
                </Text>
              </Box>
            ) : (
              <VStack space={0}>
                {filteredTasks.map((task) =>
                  task.type === 'helper' ? (
                    <HelperTaskCard key={task.id} task={task as HelperTask} />
                  ) : (
                    <FamilyTaskCard key={task.id} task={task as FamilyTask} />
                  )
                )}
              </VStack>
            )}

            {/* Add New Tasks */}
            <VStack space={3}>
              <Button
                variant="outline"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="primary.300"
                bg="white"
                py={4}
                onPress={() => router.push('/tasks/create')}
                leftIcon={<Icon as={Ionicons} name="add-circle" size="md" />}
                accessible
                accessibilityLabel={t('missions:tasksWithHelpers.accessibility.createTaskButton', {
                  type: 'family',
                })}
                accessibilityRole="button"
              >
                {t('missions:tasksWithHelpers.create.createFamilyQuest')}
              </Button>

              <Button
                variant="outline"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="blue.300"
                bg="white"
                py={4}
                onPress={() => router.push('/tasks/create-helper')}
                leftIcon={<Icon as={Ionicons} name="person-add" size="md" />}
                accessible
                accessibilityLabel={t('missions:tasksWithHelpers.accessibility.createTaskButton', {
                  type: 'helper',
                })}
                accessibilityRole="button"
              >
                {t('missions:tasksWithHelpers.create.assignHelperTask')}
              </Button>
            </VStack>
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Task Reassignment Modal */}
      <Modal isOpen={showReassignDialog} onClose={() => setShowReassignDialog(false)} size="lg">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {t('missions:tasksWithHelpers.reassignDialog.title')}
          </Modal.Header>
          <Modal.Body>
            {taskToReassign && (
              <VStack space={4}>
                <Text color="coolGray.600">
                  {t('missions:tasksWithHelpers.reassignDialog.description', {
                    taskTitle: taskToReassign.title,
                  })}
                </Text>

                <VStack space={3}>
                  <Heading size="sm" color="coolGray.700">
                    {t('missions:tasksWithHelpers.reassignDialog.householdHelpers')}
                  </Heading>
                  {mockHelpers
                    .filter((h) => h.isActive)
                    .map((helper) => (
                      <Pressable
                        key={helper.id}
                        onPress={() => reassignTask(helper.id, 'helper')}
                        accessible
                        accessibilityRole="button"
                      >
                        <Box bg="coolGray.50" p={3} borderRadius="md" borderWidth={1} borderColor="coolGray.200">
                          <HStack space={3} alignItems="center">
                            <Avatar
                              size="sm"
                              bg={helper.color}
                              accessible
                              accessibilityLabel={t('missions:tasksWithHelpers.accessibility.helperAvatar', {
                                name: helper.name,
                              })}
                            >
                              {helper.initials}
                            </Avatar>
                            <VStack>
                              <Text fontWeight="medium" color="coolGray.800">
                                {helper.name}
                              </Text>
                              <Text fontSize="xs" color="coolGray.500">
                                {helper.role}
                              </Text>
                            </VStack>
                          </HStack>
                        </Box>
                      </Pressable>
                    ))}
                </VStack>

                <VStack space={3}>
                  <Heading size="sm" color="coolGray.700">
                    {t('missions:tasksWithHelpers.reassignDialog.familyMembers')}
                  </Heading>
                  {mockFamilyMembers.map((member) => (
                    <Pressable
                      key={member.id}
                      onPress={() => reassignTask(member.id, 'family')}
                      accessible
                      accessibilityRole="button"
                    >
                      <Box bg="coolGray.50" p={3} borderRadius="md" borderWidth={1} borderColor="coolGray.200">
                        <HStack space={3} alignItems="center">
                          <Avatar
                            size="sm"
                            bg={member.color}
                            accessible
                            accessibilityLabel={t('missions:tasksWithHelpers.accessibility.familyMemberAvatar', {
                              name: member.name,
                            })}
                          >
                            {member.initials}
                          </Avatar>
                          <VStack>
                            <Text fontWeight="medium" color="coolGray.800">
                              {member.name}
                            </Text>
                            <Text fontSize="xs" color="coolGray.500">
                              {member.role}
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>
                    </Pressable>
                  ))}
                </VStack>
              </VStack>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" onPress={() => setShowReassignDialog(false)}>
              {t('missions:tasksWithHelpers.reassignDialog.cancel')}
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>

      {/* Task Detail Modal */}
      <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} size="lg">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            {selectedTask && (
              <HStack space={3} alignItems="center">
                <Box bg={getCategoryColor(selectedTask.category)} p={2} borderRadius="lg">
                  <Icon
                    as={Ionicons}
                    name={getCategoryIcon(selectedTask.category)}
                    size="sm"
                    color="white"
                  />
                </Box>
                <Text fontWeight="bold" fontSize="md">
                  {selectedTask.title}
                </Text>
              </HStack>
            )}
          </Modal.Header>
          <Modal.Body>
            {selectedTask && (
              <VStack space={4}>
                <VStack space={3}>
                  <HStack justifyContent="space-between" alignItems="center">
                    <VStack>
                      <Text fontSize="xs" color="coolGray.500" fontWeight="medium">
                        {t('missions:tasksWithHelpers.detailModal.assignedHelper')}
                      </Text>
                      <HStack space={2} alignItems="center" mt={1}>
                        <Avatar size="sm" bg={getHelper(selectedTask.assignedTo)?.color}>
                          {getHelper(selectedTask.assignedTo)?.initials}
                        </Avatar>
                        <Text fontWeight="medium">{getHelper(selectedTask.assignedTo)?.name}</Text>
                      </HStack>
                    </VStack>

                    <VStack alignItems="flex-end">
                      <Text fontSize="xs" color="coolGray.500" fontWeight="medium">
                        {t('missions:tasksWithHelpers.detailModal.status')}
                      </Text>
                      <Badge colorScheme="primary" mt={1}>
                        {t(`missions:tasksWithHelpers.taskCard.status.${selectedTask.status}`)}
                      </Badge>
                    </VStack>
                  </HStack>
                </VStack>

                {selectedTask.instructions && selectedTask.instructions.length > 0 && (
                  <VStack space={2}>
                    <Text fontSize="sm" fontWeight="medium" color="coolGray.700">
                      {t('missions:tasksWithHelpers.detailModal.instructions')}
                    </Text>
                    <VStack space={2}>
                      {selectedTask.instructions.map((instruction, index) => (
                        <HStack key={index} space={2} alignItems="flex-start">
                          <Text fontSize="sm" color="coolGray.500" fontWeight="medium">
                            {t('missions:tasksWithHelpers.detailModal.instruction', { number: index + 1 })}
                          </Text>
                          <Text fontSize="sm" color="coolGray.700" flex={1}>
                            {instruction}
                          </Text>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                )}

                {selectedTask.feedback && (
                  <Box bg="success.50" p={3} borderRadius="md" borderWidth={1} borderColor="success.200">
                    <Text fontSize="sm" fontWeight="medium" color="coolGray.700" mb={2}>
                      {t('missions:tasksWithHelpers.detailModal.yourFeedback')}
                    </Text>
                    <HStack space={1} mb={2}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Icon
                          key={i}
                          as={Ionicons}
                          name={i < (selectedTask.feedback?.rating || 0) ? 'star' : 'star-outline'}
                          size="sm"
                          color={i < (selectedTask.feedback?.rating || 0) ? 'yellow.500' : 'coolGray.300'}
                        />
                      ))}
                      <Text fontSize="sm" color="coolGray.600" ml={1}>
                        {t('missions:tasksWithHelpers.taskCard.rating', {
                          rating: selectedTask.feedback.rating,
                        })}
                      </Text>
                    </HStack>
                    {selectedTask.feedback.comment && (
                      <Text fontSize="sm" color="coolGray.600" italic>
                        "{selectedTask.feedback.comment}"
                      </Text>
                    )}
                  </Box>
                )}
              </VStack>
            )}
          </Modal.Body>
          <Modal.Footer>
            <HStack space={2} flexWrap="wrap">
              <Button
                variant="outline"
                size="sm"
                onPress={() => {
                  if (selectedTask) {
                    setTaskToReassign(selectedTask);
                    setSelectedTask(null);
                    setShowReassignDialog(true);
                  }
                }}
                leftIcon={<Icon as={Ionicons} name="people" />}
              >
                {t('missions:tasksWithHelpers.detailModal.actions.reassign')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onPress={() => {
                  if (selectedTask) {
                    handleHelperTaskAction(selectedTask.id, 'notify');
                  }
                }}
                leftIcon={<Icon as={Ionicons} name="notifications" />}
              >
                {t('missions:tasksWithHelpers.detailModal.actions.notifyHelper')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Icon as={Ionicons} name="chatbubble" />}
              >
                {t('missions:tasksWithHelpers.detailModal.actions.messageHelper')}
              </Button>
            </HStack>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </Box>
  );
}
