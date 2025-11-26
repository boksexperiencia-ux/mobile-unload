import { DelegatedTask, TaskProgress } from '@/features/delegation/types';

// Re-export DelegatedTask type for convenience
export type { DelegatedTask, TaskProgress };

// Mock data generator
function generateMockDelegatedTasks(familyId: string): DelegatedTask[] {
  const categories = ['Household', 'Childcare', 'Meals', 'Finance', 'Health', 'Planning', 'Social', 'Outdoor'];
  const priorities: Array<'low' | 'medium' | 'high' | 'urgent'> = ['low', 'medium', 'high', 'urgent'];
  const statuses: Array<'pending' | 'accepted' | 'in_progress' | 'completed' | 'declined' | 'overdue'> = [
    'pending',
    'accepted',
    'in_progress',
    'completed',
    'declined',
    'overdue',
  ];

  const tasks: DelegatedTask[] = [];
  for (let i = 0; i < 10; i++) {
    const priority = priorities[i % 4];
    const status = statuses[i % 6];

    tasks.push({
      id: `task-${familyId}-${i}`,
      title: `Task ${i + 1}`,
      description: `Description for task ${i + 1}`,
      priority,
      category: categories[i % categories.length],
      status,
      delegatedBy: 'user-parent',
      delegatedTo: `user-${i % 3}`,
      assignedTo: [`user-${i % 3}`],
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      dueDate: status !== 'completed' ? new Date(Date.now() + (7 - i) * 86400000).toISOString() : undefined,
      estimatedTime: priority === 'low' ? 15 : priority === 'medium' ? 30 : priority === 'high' ? 60 : 90,
      progress: {
        currentStep: status === 'completed' ? 3 : status === 'in_progress' ? 1 : 0,
        totalSteps: 3,
        completedSteps: status === 'completed' ? ['step-1', 'step-2', 'step-3'] : status === 'in_progress' ? ['step-1'] : [],
        completedBy: status === 'completed' ? { 'step-1': `user-${i % 3}`, 'step-2': `user-${i % 3}`, 'step-3': `user-${i % 3}` } : status === 'in_progress' ? { 'step-1': `user-${i % 3}` } : {},
        startedAt: status !== 'pending' ? new Date(Date.now() - i * 43200000).toISOString() : undefined,
        lastUpdatedAt: new Date(Date.now() - i * 3600000).toISOString(),
        percentComplete: status === 'completed' ? 100 : status === 'in_progress' ? 33 : 0,
      },
      isRecurring: i % 3 === 0,
      followUpReminders: [],
      familyId,
      mentalLoadReduction: priority === 'low' ? 5 : priority === 'medium' ? 10 : priority === 'high' ? 15 : 20,
    });
  }
  return tasks;
}

/**
 * Get delegated tasks for a specific family
 */
export async function getDelegatedTasksByFamily(
  familyId: string
): Promise<{ success: boolean; data?: DelegatedTask[]; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay
    const tasks = generateMockDelegatedTasks(familyId);
    return { success: true, data: tasks };
  } catch (error) {
    return { success: false, error: 'Failed to fetch delegated tasks' };
  }
}

/**
 * Get a single delegated task by ID
 */
export async function getDelegatedTaskById(
  taskId: string
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));

    // Extract family ID from task ID (assuming format: task-{familyId}-{index})
    const parts = taskId.split('-');
    const familyId = parts.length >= 3 ? parts[1] : 'family-1';

    const tasks = generateMockDelegatedTasks(familyId);
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return { success: false, error: 'Task not found' };
    }

    return { success: true, data: task };
  } catch (error) {
    return { success: false, error: 'Failed to fetch task' };
  }
}

/**
 * Create a new delegated task
 */
export async function createDelegatedTask(
  task: Omit<DelegatedTask, 'id' | 'createdAt' | 'progress'>
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 400));

    const newTask: DelegatedTask = {
      ...task,
      id: `task-${task.familyId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      progress: {
        currentStep: 0,
        totalSteps: 3,
        completedSteps: [],
        completedBy: {},
        percentComplete: 0,
      },
    };

    return { success: true, data: newTask };
  } catch (error) {
    return { success: false, error: 'Failed to create task' };
  }
}

/**
 * Update an existing delegated task
 */
export async function updateDelegatedTask(
  taskId: string,
  updates: Partial<Omit<DelegatedTask, 'id' | 'familyId' | 'createdAt' | 'delegatedBy'>>
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));

    const taskResult = await getDelegatedTaskById(taskId);
    if (!taskResult.success || !taskResult.data) {
      return { success: false, error: 'Task not found' };
    }

    const updatedTask: DelegatedTask = {
      ...taskResult.data,
      ...updates,
    };

    return { success: true, data: updatedTask };
  } catch (error) {
    return { success: false, error: 'Failed to update task' };
  }
}

/**
 * Complete a delegated task
 */
export async function completeDelegatedTask(
  taskId: string,
  userId: string
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));

    const taskResult = await getDelegatedTaskById(taskId);
    if (!taskResult.success || !taskResult.data) {
      return { success: false, error: 'Task not found' };
    }

    const task = taskResult.data;

    // Update task to completed status
    const completedTask: DelegatedTask = {
      ...task,
      status: 'completed',
      completedAt: new Date().toISOString(),
      progress: {
        ...task.progress,
        currentStep: task.progress.totalSteps,
        completedSteps: Array.from({ length: task.progress.totalSteps }, (_, i) => `step-${i + 1}`),
        completedBy: Array.from({ length: task.progress.totalSteps }, (_, i) => ({
          [`step-${i + 1}`]: userId,
        })).reduce((acc, obj) => ({ ...acc, ...obj }), {}),
        percentComplete: 100,
        lastUpdatedAt: new Date().toISOString(),
      },
    };

    return { success: true, data: completedTask };
  } catch (error) {
    return { success: false, error: 'Failed to complete task' };
  }
}

/**
 * Delete a delegated task
 */
export async function deleteDelegatedTask(
  taskId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));

    const taskResult = await getDelegatedTaskById(taskId);
    if (!taskResult.success || !taskResult.data) {
      return { success: false, error: 'Task not found' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete task' };
  }
}

/**
 * Get delegated tasks by status
 */
export async function getDelegatedTasksByStatus(
  familyId: string,
  status: DelegatedTask['status']
): Promise<{ success: boolean; data?: DelegatedTask[]; error?: string }> {
  try {
    const tasksResult = await getDelegatedTasksByFamily(familyId);
    if (!tasksResult.success || !tasksResult.data) {
      return { success: false, error: 'Failed to fetch tasks' };
    }

    const filteredTasks = tasksResult.data.filter(t => t.status === status);
    return { success: true, data: filteredTasks };
  } catch (error) {
    return { success: false, error: 'Failed to filter tasks by status' };
  }
}

/**
 * Get delegated tasks by user
 */
export async function getDelegatedTasksByUser(
  familyId: string,
  userId: string
): Promise<{ success: boolean; data?: DelegatedTask[]; error?: string }> {
  try {
    const tasksResult = await getDelegatedTasksByFamily(familyId);
    if (!tasksResult.success || !tasksResult.data) {
      return { success: false, error: 'Failed to fetch tasks' };
    }

    const filteredTasks = tasksResult.data.filter(t => t.assignedTo.includes(userId));
    return { success: true, data: filteredTasks };
  } catch (error) {
    return { success: false, error: 'Failed to filter tasks by user' };
  }
}

/**
 * Accept a delegated task
 */
export async function acceptDelegatedTask(
  taskId: string,
  userId: string
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 250));

    const taskResult = await getDelegatedTaskById(taskId);
    if (!taskResult.success || !taskResult.data) {
      return { success: false, error: 'Task not found' };
    }

    const task = taskResult.data;

    if (task.status !== 'pending') {
      return { success: false, error: 'Task cannot be accepted' };
    }

    const acceptedTask: DelegatedTask = {
      ...task,
      status: 'accepted',
      acceptedAt: new Date().toISOString(),
      progress: {
        ...task.progress,
        startedAt: new Date().toISOString(),
      },
    };

    return { success: true, data: acceptedTask };
  } catch (error) {
    return { success: false, error: 'Failed to accept task' };
  }
}

/**
 * Update task progress
 */
export async function updateTaskProgress(
  taskId: string,
  stepId: string,
  userId: string
): Promise<{ success: boolean; data?: DelegatedTask; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 250));

    const taskResult = await getDelegatedTaskById(taskId);
    if (!taskResult.success || !taskResult.data) {
      return { success: false, error: 'Task not found' };
    }

    const task = taskResult.data;

    if (task.status === 'completed' || task.status === 'declined') {
      return { success: false, error: 'Task cannot be updated' };
    }

    const completedSteps = [...task.progress.completedSteps];
    if (!completedSteps.includes(stepId)) {
      completedSteps.push(stepId);
    }

    const completedBy = {
      ...task.progress.completedBy,
      [stepId]: userId,
    };

    const currentStep = completedSteps.length;
    const percentComplete = (currentStep / task.progress.totalSteps) * 100;

    const updatedTask: DelegatedTask = {
      ...task,
      status: currentStep === task.progress.totalSteps ? 'completed' : 'in_progress',
      progress: {
        ...task.progress,
        currentStep,
        completedSteps,
        completedBy,
        percentComplete,
        lastUpdatedAt: new Date().toISOString(),
      },
      completedAt: currentStep === task.progress.totalSteps ? new Date().toISOString() : undefined,
    };

    return { success: true, data: updatedTask };
  } catch (error) {
    return { success: false, error: 'Failed to update task progress' };
  }
}