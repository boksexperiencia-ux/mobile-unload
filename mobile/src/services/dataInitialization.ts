import { store } from '../store';
import { setFamily, setMembers } from '../features/family/store/familySlice';
// Keep missions imports for backward compatibility
import { setMissions, setAchievements } from '../features/missions/store/missionSlice';
// New delegation imports for future migration
import { setTasks, setAchievements as setDelegationAchievements } from '../features/delegation/store/delegationSlice';
import { setEvents } from '../features/calendar/store/calendarSlice';
import { 
  setUserStats, 
  setLeaderboard, 
  setRewards, 
  setStreaks 
} from '../features/gamification/store/gamificationSlice';
import {
  mockFamilyMembers,
  mockMissions,
  mockCalendarEvents,
  mockUserStats,
  mockLeaderboard,
  mockRewards,
  mockAchievements,
  mockStreaks,
} from '../data/mockData';

export const initializeMockData = () => {
  try {
    const dispatch = store.dispatch;

    console.log('Starting data initialization...');

    // Initialize family data first
    const mockFamily = {
      id: 'family1',
      name: 'The Johnson Family',
      members: mockFamilyMembers,
      settings: {
        allowChildrenToCreateMissions: true,
        requireParentalApproval: false,
        maxTicketsPerWeek: 100,
        xpMultiplier: 1,
        timezone: 'America/New_York',
        currency: 'USD',
        language: 'en',
        notifications: {
          missions: true,
          calendar: true,
          budget: true,
          achievements: true,
        },
        privacy: {
          shareLocation: false,
          shareCalendar: true,
          allowInvites: true,
        },
        parentalControls: {
          bedtime: '21:00',
          screenTimeLimit: 120,
          allowedApps: [],
          blockedWebsites: [],
        },
      },
      subscription: {
        plan: 'premium' as const,
        status: 'active' as const,
        features: ['unlimited_missions', 'advanced_analytics'],
      },
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Initialize data step by step to avoid overwhelming the store
    dispatch(setFamily(mockFamily));
    console.log('Family data initialized');

    dispatch(setMembers(mockFamilyMembers));
    console.log('Members data initialized');

    // Initialize missions data
    dispatch(setMissions(mockMissions));
    console.log('Missions data initialized');

    dispatch(setAchievements(mockAchievements));
    console.log('Achievements data initialized');

    // Initialize calendar data
    dispatch(setEvents(mockCalendarEvents));
    console.log('Calendar data initialized');

    // Initialize gamification data
    dispatch(setUserStats(mockUserStats));
    console.log('User stats initialized');

    dispatch(setLeaderboard(mockLeaderboard));
    console.log('Leaderboard initialized');

    dispatch(setRewards(mockRewards));
    console.log('Rewards initialized');

    dispatch(setStreaks(mockStreaks));
    console.log('Streaks initialized');

    console.log('Mock data initialized successfully');
  } catch (error) {
    console.error('Error initializing mock data:', error);
  }
};