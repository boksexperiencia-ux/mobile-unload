/**
 * Sound Effects Utility
 * Provides celebration sounds for gamification events
 */

import { Audio } from 'expo-av';
import { Platform } from 'react-native';

// Sound types
export type SoundType = 'xp' | 'achievement' | 'streak' | 'levelUp' | 'success' | 'error';

// Sound configuration
interface SoundConfig {
  file: any;
  volume: number;
  duration?: number;
}

// Sound file mappings (will use system sounds or add custom sounds later)
const SOUND_CONFIGS: Record<SoundType, SoundConfig> = {
  xp: {
    file: null, // Will use expo-av system sound
    volume: 0.3,
    duration: 200,
  },
  achievement: {
    file: null,
    volume: 0.5,
    duration: 800,
  },
  streak: {
    file: null,
    volume: 0.4,
    duration: 300,
  },
  levelUp: {
    file: null,
    volume: 0.6,
    duration: 1000,
  },
  success: {
    file: null,
    volume: 0.4,
    duration: 400,
  },
  error: {
    file: null,
    volume: 0.3,
    duration: 200,
  },
};

// Settings state
let soundsEnabled = true;
let masterVolume = 1.0;

// Sound cache
const soundCache = new Map<SoundType, Audio.Sound>();

/**
 * Initialize audio system
 */
export const initializeSounds = async (): Promise<void> => {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  } catch (error) {
    console.warn('[Sounds] Failed to initialize audio:', error);
  }
};

/**
 * Load a sound into cache
 */
const loadSound = async (type: SoundType): Promise<Audio.Sound | undefined> => {
  try {
    const config = SOUND_CONFIGS[type];

    // For now, we'll use system sounds
    // In production, replace with custom sound files:
    // const { sound } = await Audio.Sound.createAsync(require(`../assets/sounds/${type}.mp3`));

    // Using notification sound as placeholder
    const { sound } = await Audio.Sound.createAsync(
      { uri: 'https://www.soundjay.com/buttons/sounds/button-09.mp3' },
      {
        shouldPlay: false,
        volume: config.volume * masterVolume,
      }
    );

    soundCache.set(type, sound);
    return sound;
  } catch (error) {
    console.warn(`[Sounds] Failed to load sound: ${type}`, error);
    return undefined;
  }
};

/**
 * Play a sound effect
 */
export const playSound = async (
  type: SoundType,
  options?: { volume?: number; force?: boolean }
): Promise<void> => {
  // Check if sounds are enabled
  if (!soundsEnabled && !options?.force) {
    return;
  }

  // Web doesn't support audio well, skip
  if (Platform.OS === 'web') {
    return;
  }

  try {
    // Get or load sound
    let sound = soundCache.get(type);
    if (!sound) {
      sound = await loadSound(type);
      if (!sound) return;
    }

    // Set volume
    const volume = (options?.volume ?? SOUND_CONFIGS[type].volume) * masterVolume;
    await sound.setVolumeAsync(volume);

    // Reset position and play
    await sound.setPositionAsync(0);
    await sound.playAsync();

    // Auto-stop after duration
    const duration = SOUND_CONFIGS[type].duration;
    if (duration) {
      setTimeout(async () => {
        try {
          await sound?.stopAsync();
        } catch (e) {
          // Ignore errors on stop
        }
      }, duration);
    }
  } catch (error) {
    console.warn(`[Sounds] Failed to play sound: ${type}`, error);
  }
};

/**
 * Play XP gain sound
 */
export const playXPSound = async (xpAmount?: number): Promise<void> => {
  // Higher XP = slightly higher pitch (volume)
  const volume = xpAmount && xpAmount > 50 ? 0.4 : 0.3;
  await playSound('xp', { volume });
};

/**
 * Play achievement unlock sound
 */
export const playAchievementSound = async (): Promise<void> => {
  await playSound('achievement');
};

/**
 * Play streak milestone sound
 */
export const playStreakSound = async (streakDays?: number): Promise<void> => {
  // Longer streaks = fuller sound
  const volume = streakDays && streakDays >= 7 ? 0.5 : 0.4;
  await playSound('streak', { volume });
};

/**
 * Play level up sound
 */
export const playLevelUpSound = async (): Promise<void> => {
  await playSound('levelUp');
};

/**
 * Play success sound
 */
export const playSuccessSound = async (): Promise<void> => {
  await playSound('success');
};

/**
 * Play error sound
 */
export const playErrorSound = async (): Promise<void> => {
  await playSound('error');
};

/**
 * Enable/disable sounds
 */
export const setSoundsEnabled = (enabled: boolean): void => {
  soundsEnabled = enabled;
};

/**
 * Set master volume (0.0 to 1.0)
 */
export const setMasterVolume = (volume: number): void => {
  masterVolume = Math.max(0, Math.min(1, volume));
};

/**
 * Get current settings
 */
export const getSoundSettings = () => ({
  enabled: soundsEnabled,
  volume: masterVolume,
});

/**
 * Cleanup all sounds
 */
export const cleanupSounds = async (): Promise<void> => {
  try {
    for (const sound of soundCache.values()) {
      await sound.unloadAsync();
    }
    soundCache.clear();
  } catch (error) {
    console.warn('[Sounds] Failed to cleanup sounds:', error);
  }
};

/**
 * Preload commonly used sounds
 */
export const preloadSounds = async (types: SoundType[] = ['xp', 'achievement', 'success']): Promise<void> => {
  try {
    await Promise.all(types.map(type => loadSound(type)));
  } catch (error) {
    console.warn('[Sounds] Failed to preload sounds:', error);
  }
};

export default {
  initialize: initializeSounds,
  play: playSound,
  playXP: playXPSound,
  playAchievement: playAchievementSound,
  playStreak: playStreakSound,
  playLevelUp: playLevelUpSound,
  playSuccess: playSuccessSound,
  playError: playErrorSound,
  setEnabled: setSoundsEnabled,
  setVolume: setMasterVolume,
  getSettings: getSoundSettings,
  cleanup: cleanupSounds,
  preload: preloadSounds,
};
