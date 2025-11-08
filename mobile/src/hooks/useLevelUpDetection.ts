/**
 * useLevelUpDetection Hook
 *
 * Detects level-up events and manages level-up celebration modals
 * 
 * Features:
 * - Detects level changes by comparing previous and current level
 * - Queues LevelUpEvent in Redux on level increase
 * - Shows LevelUpModal for uncelebrated events
 * - Calculates rewards based on level reached
 * - Marks event as celebrated on modal dismiss
 * - Handles multiple queued level-ups
 */

import { useState, useEffect, useRef } from 'react';
import { useAppSelector, useAppDispatch } from '@/store';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import {
  selectLevelUpQueue,
  queueLevelUp,
  celebrateLevelUp,
  addTickets,
  type LevelUpEvent,
} from '@/features/gamification/store/gamificationSlice';

interface UseLevelUpDetectionReturn {
  isModalVisible: boolean;
  currentEvent: LevelUpEvent | null;
  handleDismiss: () => void;
}

/**
 * Calculate rewards based on level reached
 * 
 * Reward structure:
 * - Base tickets: 50 per level
 * - Milestone bonuses at levels 5, 10, 20, 50
 * - Avatar unlocks at specific levels
 * - Feature unlocks at milestone levels
 */
function calculateRewards(level: number): LevelUpEvent['rewards'] {
  const rewards: LevelUpEvent['rewards'] = {
    tickets: 50, // Base reward
    unlockedAvatars: [],
    unlockedFeatures: [],
    unlockedAccessories: [],
  };

  // Milestone bonuses
  if (level % 10 === 0) {
    rewards.tickets += 100; // Extra 100 tickets for every 10 levels
  }

  if (level % 5 === 0) {
    rewards.tickets += 50; // Extra 50 tickets for every 5 levels
  }

  // Avatar unlocks at specific levels
  const avatarUnlocks: { [key: number]: string[] } = {
    5: ['preset_advanced_1', 'preset_advanced_2'],
    10: ['preset_expert_1', 'preset_expert_2', 'preset_expert_3'],
    20: ['preset_master_1', 'preset_master_2'],
    50: ['preset_legendary_1'],
  };

  if (avatarUnlocks[level]) {
    rewards.unlockedAvatars = avatarUnlocks[level];
  }

  // Feature unlocks at milestone levels
  const featureUnlocks: { [key: number]: string[] } = {
    5: ['advanced_stats'],
    10: ['custom_themes'],
    20: ['ai_avatar_generator'],
    50: ['legendary_badge'],
  };

  if (featureUnlocks[level]) {
    rewards.unlockedFeatures = featureUnlocks[level];
  }

  // Accessory unlocks based on level ranges
  if (level >= 5 && level < 10) {
    rewards.unlockedAccessories = ['accessory_hat_basic'];
  } else if (level >= 10 && level < 20) {
    rewards.unlockedAccessories = ['accessory_glasses_cool', 'accessory_hat_advanced'];
  } else if (level >= 20 && level < 50) {
    rewards.unlockedAccessories = ['accessory_crown', 'accessory_cape'];
  } else if (level >= 50) {
    rewards.unlockedAccessories = ['accessory_legendary_aura'];
  }

  return rewards;
}

/**
 * Hook to detect level-ups and manage celebration modals
 */
export function useLevelUpDetection(): UseLevelUpDetectionReturn {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const levelUpQueue = useAppSelector(selectLevelUpQueue);
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<LevelUpEvent | null>(null);
  
  // Track previous level to detect changes
  const prevLevelRef = useRef(user?.level || 1);

  // Detect level change and queue level-up event
  useEffect(() => {
    if (!user) return;

    const currentLevel = user.level;
    const previousLevel = prevLevelRef.current;

    // Check if level increased
    if (currentLevel > previousLevel) {
      // Handle multiple level-ups (e.g., if user gained a lot of XP at once)
      for (let level = previousLevel + 1; level <= currentLevel; level++) {
        const event: LevelUpEvent = {
          fromLevel: level - 1,
          toLevel: level,
          xpGained: user.xp,
          rewards: calculateRewards(level),
          timestamp: new Date().toISOString(),
          celebrated: false,
        };

        // Queue the level-up event
        dispatch(queueLevelUp(event));

        // Award tickets immediately
        dispatch(addTickets({ userId: user.id, tickets: event.rewards.tickets }));
      }

      // Update the previous level reference
      prevLevelRef.current = currentLevel;
    }
  }, [user?.level, user?.id, user?.xp, dispatch]);

  // Show modal for uncelebrated events
  useEffect(() => {
    // Find the first uncelebrated event
    const uncelebratedEvent = levelUpQueue.find(event => !event.celebrated);

    if (uncelebratedEvent && !isModalVisible) {
      setCurrentEvent(uncelebratedEvent);
      setIsModalVisible(true);
    } else if (!uncelebratedEvent && isModalVisible) {
      // No more uncelebrated events, hide modal
      setIsModalVisible(false);
      setCurrentEvent(null);
    }
  }, [levelUpQueue, isModalVisible]);

  // Handle modal dismiss
  const handleDismiss = () => {
    if (currentEvent) {
      // Mark the event as celebrated
      dispatch(celebrateLevelUp(currentEvent.toLevel));
    }

    // Check if there are more uncelebrated events
    const nextUncelebrated = levelUpQueue.find(
      event => !event.celebrated && event.toLevel !== currentEvent?.toLevel
    );

    if (nextUncelebrated) {
      // Show the next uncelebrated event
      setCurrentEvent(nextUncelebrated);
      setIsModalVisible(true);
    } else {
      // No more events, close modal
      setIsModalVisible(false);
      setCurrentEvent(null);
    }
  };

  return {
    isModalVisible,
    currentEvent,
    handleDismiss,
  };
}
