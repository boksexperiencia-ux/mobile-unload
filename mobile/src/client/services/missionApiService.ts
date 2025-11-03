import { Mission, MissionProgress } from '@/features/missions/types';

// Re-export Mission type for convenience
export type { Mission, MissionProgress };

// Mock data generator
function generateMockMissions(familyId: string): Mission[] {
  const categories = ['home', 'health', 'learning', 'chores', 'outdoor'];
  const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'medium', 'hard'];
  const statuses: Array<'available' | 'in_progress' | 'completed' | 'expired'> = [
    'available',
    'in_progress',
    'completed',
    'expired',
  ];

  const missions: Mission[] = [];
  for (let i = 0; i < 10; i++) {
    const difficulty = difficulties[i % 3];
    const status = statuses[i % 4];

    missions.push({
      id: `mission-${familyId}-${i}`,
      title: `Mission ${i + 1}`,
      description: `Description for mission ${i + 1}`,
      difficulty,
      category: categories[i % categories.length],
      reward: {
        xp: difficulty === 'easy' ? 10 : difficulty === 'medium' ? 25 : 50,
        tickets: difficulty === 'easy' ? 1 : difficulty === 'medium' ? 3 : 5,
      },
      status,
      assignedTo: [`user-${i % 3}`],
      createdBy: 'user-parent',
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      dueDate: status !== 'completed' ? new Date(Date.now() + (7 - i) * 86400000).toISOString() : undefined,
      progress: {
        currentStep: status === 'completed' ? 3 : status === 'in_progress' ? 1 : 0,
        totalSteps: 3,
        completedSteps: status === 'completed' ? ['step-1', 'step-2', 'step-3'] : status === 'in_progress' ? ['step-1'] : [],
        completedBy: status === 'completed' ? { 'step-1': `user-${i % 3}`, 'step-2': `user-${i % 3}`, 'step-3': `user-${i % 3}` } : status === 'in_progress' ? { 'step-1': `user-${i % 3}` } : {},
        startedAt: status !== 'available' ? new Date(Date.now() - i * 43200000).toISOString() : undefined,
        completedAt: status === 'completed' ? new Date(Date.now() - i * 3600000).toISOString() : undefined,
      },
      isCollaborative: i % 3 === 0,
      familyId,
    });
  }
  return missions;
}

/**
 * Get missions for a specific family
 */
export async function getMissionsByFamily(
  familyId: string
): Promise<{ success: boolean; data?: Mission[]; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay
    const missions = generateMockMissions(familyId);
    return { success: true, data: missions };
  } catch (error) {
    return { success: false, error: 'Failed to fetch missions' };
  }
}

/**
 * Get a single mission by ID
 */
export async function getMissionById(
  missionId: string
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));

    // Extract family ID from mission ID (assuming format: mission-{familyId}-{index})
    const parts = missionId.split('-');
    const familyId = parts.length >= 3 ? parts[1] : 'family-1';

    const missions = generateMockMissions(familyId);
    const mission = missions.find(m => m.id === missionId);

    if (!mission) {
      return { success: false, error: 'Mission not found' };
    }

    return { success: true, data: mission };
  } catch (error) {
    return { success: false, error: 'Failed to fetch mission' };
  }
}

/**
 * Create a new mission
 */
export async function createMission(
  mission: Omit<Mission, 'id' | 'createdAt' | 'progress'>
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 400));

    const newMission: Mission = {
      ...mission,
      id: `mission-${mission.familyId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      progress: {
        currentStep: 0,
        totalSteps: 3,
        completedSteps: [],
        completedBy: {},
      },
    };

    return { success: true, data: newMission };
  } catch (error) {
    return { success: false, error: 'Failed to create mission' };
  }
}

/**
 * Update an existing mission
 */
export async function updateMission(
  missionId: string,
  updates: Partial<Omit<Mission, 'id' | 'familyId' | 'createdAt' | 'createdBy'>>
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));

    const missionResult = await getMissionById(missionId);
    if (!missionResult.success || !missionResult.data) {
      return { success: false, error: 'Mission not found' };
    }

    const updatedMission: Mission = {
      ...missionResult.data,
      ...updates,
    };

    return { success: true, data: updatedMission };
  } catch (error) {
    return { success: false, error: 'Failed to update mission' };
  }
}

/**
 * Complete a mission
 */
export async function completeMission(
  missionId: string,
  userId: string
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));

    const missionResult = await getMissionById(missionId);
    if (!missionResult.success || !missionResult.data) {
      return { success: false, error: 'Mission not found' };
    }

    const mission = missionResult.data;

    // Update mission to completed status
    const completedMission: Mission = {
      ...mission,
      status: 'completed',
      progress: {
        ...mission.progress,
        currentStep: mission.progress.totalSteps,
        completedSteps: Array.from({ length: mission.progress.totalSteps }, (_, i) => `step-${i + 1}`),
        completedBy: Array.from({ length: mission.progress.totalSteps }, (_, i) => ({
          [`step-${i + 1}`]: userId,
        })).reduce((acc, obj) => ({ ...acc, ...obj }), {}),
        completedAt: new Date().toISOString(),
      },
    };

    return { success: true, data: completedMission };
  } catch (error) {
    return { success: false, error: 'Failed to complete mission' };
  }
}

/**
 * Delete a mission
 */
export async function deleteMission(
  missionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));

    const missionResult = await getMissionById(missionId);
    if (!missionResult.success || !missionResult.data) {
      return { success: false, error: 'Mission not found' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete mission' };
  }
}

/**
 * Get missions by status
 */
export async function getMissionsByStatus(
  familyId: string,
  status: Mission['status']
): Promise<{ success: boolean; data?: Mission[]; error?: string }> {
  try {
    const missionsResult = await getMissionsByFamily(familyId);
    if (!missionsResult.success || !missionsResult.data) {
      return { success: false, error: 'Failed to fetch missions' };
    }

    const filteredMissions = missionsResult.data.filter(m => m.status === status);
    return { success: true, data: filteredMissions };
  } catch (error) {
    return { success: false, error: 'Failed to filter missions by status' };
  }
}

/**
 * Get missions by user
 */
export async function getMissionsByUser(
  familyId: string,
  userId: string
): Promise<{ success: boolean; data?: Mission[]; error?: string }> {
  try {
    const missionsResult = await getMissionsByFamily(familyId);
    if (!missionsResult.success || !missionsResult.data) {
      return { success: false, error: 'Failed to fetch missions' };
    }

    const filteredMissions = missionsResult.data.filter(m => m.assignedTo.includes(userId));
    return { success: true, data: filteredMissions };
  } catch (error) {
    return { success: false, error: 'Failed to filter missions by user' };
  }
}

/**
 * Start a mission (change status to in_progress)
 */
export async function startMission(
  missionId: string,
  userId: string
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 250));

    const missionResult = await getMissionById(missionId);
    if (!missionResult.success || !missionResult.data) {
      return { success: false, error: 'Mission not found' };
    }

    const mission = missionResult.data;

    if (mission.status !== 'available') {
      return { success: false, error: 'Mission cannot be started' };
    }

    const startedMission: Mission = {
      ...mission,
      status: 'in_progress',
      progress: {
        ...mission.progress,
        startedAt: new Date().toISOString(),
      },
    };

    return { success: true, data: startedMission };
  } catch (error) {
    return { success: false, error: 'Failed to start mission' };
  }
}

/**
 * Update mission progress
 */
export async function updateMissionProgress(
  missionId: string,
  stepId: string,
  userId: string
): Promise<{ success: boolean; data?: Mission; error?: string }> {
  try {
    await new Promise(resolve => setTimeout(resolve, 250));

    const missionResult = await getMissionById(missionId);
    if (!missionResult.success || !missionResult.data) {
      return { success: false, error: 'Mission not found' };
    }

    const mission = missionResult.data;

    if (mission.status === 'completed' || mission.status === 'expired') {
      return { success: false, error: 'Mission cannot be updated' };
    }

    const completedSteps = [...mission.progress.completedSteps];
    if (!completedSteps.includes(stepId)) {
      completedSteps.push(stepId);
    }

    const completedBy = {
      ...mission.progress.completedBy,
      [stepId]: userId,
    };

    const currentStep = completedSteps.length;

    const updatedMission: Mission = {
      ...mission,
      status: currentStep === mission.progress.totalSteps ? 'completed' : 'in_progress',
      progress: {
        ...mission.progress,
        currentStep,
        completedSteps,
        completedBy,
        completedAt: currentStep === mission.progress.totalSteps ? new Date().toISOString() : undefined,
      },
    };

    return { success: true, data: updatedMission };
  } catch (error) {
    return { success: false, error: 'Failed to update mission progress' };
  }
}
