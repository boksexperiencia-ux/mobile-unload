import AsyncStorage from '@react-native-async-storage/async-storage';
import { ParentalControls } from '../../../types/settings';

const STORAGE_KEY = 'parental_controls';

// Age-based templates
const AGE_TEMPLATES = {
  '5-8': {
    screenTimeLimit: 60, // minutes
    bedtimeRestrictions: {
      enabled: true,
      startTime: '19:00',
      endTime: '07:00',
    },
    contentFiltering: {
      enabled: true,
      level: 'strict' as const,
    },
    allowedApps: ['educational_games', 'drawing_app', 'story_reader'],
    blockedWebsites: ['social_media', 'video_sharing', 'gaming'],
  },
  '9-12': {
    screenTimeLimit: 120, // minutes
    bedtimeRestrictions: {
      enabled: true,
      startTime: '20:00',
      endTime: '07:00',
    },
    contentFiltering: {
      enabled: true,
      level: 'moderate' as const,
    },
    allowedApps: ['educational_games', 'drawing_app', 'story_reader', 'calculator', 'music_app'],
    blockedWebsites: ['adult_content', 'gambling', 'violent_games'],
  },
  '13-16': {
    screenTimeLimit: 180, // minutes
    bedtimeRestrictions: {
      enabled: true,
      startTime: '21:00',
      endTime: '06:30',
    },
    contentFiltering: {
      enabled: true,
      level: 'relaxed' as const,
    },
    allowedApps: ['social_media', 'messaging', 'educational_apps', 'music_app', 'photo_editor'],
    blockedWebsites: ['adult_content', 'gambling'],
  },
  '17+': {
    screenTimeLimit: 240, // minutes
    bedtimeRestrictions: {
      enabled: false,
      startTime: '22:00',
      endTime: '06:00',
    },
    contentFiltering: {
      enabled: false,
      level: 'relaxed' as const,
    },
    allowedApps: [], // All apps allowed
    blockedWebsites: [], // No restrictions
  },
};

// Mock data for development
const MOCK_PARENTAL_CONTROLS: ParentalControls[] = [
  {
    childId: 'child_1',
    screenTimeLimit: 120,
    bedtimeRestrictions: {
      enabled: true,
      startTime: '20:00',
      endTime: '07:00',
    },
    contentFiltering: {
      enabled: true,
      level: 'moderate',
    },
    allowedApps: ['educational_games', 'drawing_app', 'story_reader', 'calculator'],
    blockedWebsites: ['social_media', 'adult_content', 'gambling'],
  },
];
export const getParentalControls = async (childId?: string): Promise<{ success: boolean; data?: ParentalControls | ParentalControls[]; error?: string }> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    const controls = stored ? JSON.parse(stored) : MOCK_PARENTAL_CONTROLS;
    
    // Save mock data if not exists
    if (!stored) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PARENTAL_CONTROLS));
    }
    
    if (childId) {
      const childControls = controls.find((c: ParentalControls) => c.childId === childId);
      if (!childControls) {
        return { success: false, error: 'Parental controls not found for child' };
      }
      return { success: true, data: childControls };
    }
    
    return { success: true, data: controls };
  } catch (error) {
    return { success: false, error: 'Failed to fetch parental controls' };
  }
};

export const applyAgeTemplate = async (childId: string, ageRange: keyof typeof AGE_TEMPLATES): Promise<{ success: boolean; data?: ParentalControls; error?: string }> => {
  try {
    const template = AGE_TEMPLATES[ageRange];
    if (!template) {
      return { success: false, error: 'Invalid age range' };
    }
    
    const controlsResult = await getParentalControls();
    if (!controlsResult.success || !Array.isArray(controlsResult.data)) {
      return { success: false, error: 'Failed to load parental controls' };
    }
    
    const controls = controlsResult.data;
    const controlIndex = controls.findIndex(c => c.childId === childId);
    
    if (controlIndex === -1) {
      // Create new controls for child
      const newControls: ParentalControls = {
        childId,
        ...template,
      };
      
      controls.push(newControls);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(controls));
      
      return { success: true, data: newControls };
    }
    
    controls[controlIndex] = {
      ...controls[controlIndex],
      ...template,
    };
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(controls));
    
    return { success: true, data: controls[controlIndex] };
  } catch (error) {
    return { success: false, error: 'Failed to apply age template' };
  }
};