/**
 * Migration v005: Chat Mentions
 *
 * Adds @mention functionality and notification preferences for chat.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Migration } from './migrationManager';

const KEYS = {
  CHAT_SETTINGS: '@nestquest:chat_settings',
  MENTION_PREFERENCES: '@nestquest:mention_preferences',
  CHAT_CHANNELS: '@nestquest:chat_channels',
  UNREAD_MENTIONS: '@nestquest:unread_mentions',
};

export const migration005: Migration = {
  version: 5,
  name: 'chat_mentions',
  description: 'Add @mention functionality and notification preferences for chat',

  up: async () => {
    // Migrate existing chat settings to include mention support
    const existingChatSettings = await AsyncStorage.getItem(KEYS.CHAT_SETTINGS);

    if (existingChatSettings) {
      const chatSettings = JSON.parse(existingChatSettings);

      // Add mention-related fields to existing chat settings
      const updatedChatSettings = {
        ...chatSettings,
        mentionsEnabled: true,
        mentionHighlightColor: '#FFD700',
        mentionSoundEnabled: true,
        mentionVibrationEnabled: true,
        version: 5,
      };

      await AsyncStorage.setItem(KEYS.CHAT_SETTINGS, JSON.stringify(updatedChatSettings));
    } else {
      // Create default chat settings if none exist
      const defaultChatSettings = {
        notificationsEnabled: true,
        soundEnabled: true,
        vibrationEnabled: true,
        previewMessages: true,
        mentionsEnabled: true,
        mentionHighlightColor: '#FFD700',
        mentionSoundEnabled: true,
        mentionVibrationEnabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 5,
      };
      await AsyncStorage.setItem(KEYS.CHAT_SETTINGS, JSON.stringify(defaultChatSettings));
    }

    // Initialize mention preferences
    const existingMentionPrefs = await AsyncStorage.getItem(KEYS.MENTION_PREFERENCES);
    if (!existingMentionPrefs) {
      const defaultMentionPreferences = {
        notifyOnDirectMention: true,
        notifyOnChannelMention: true,
        notifyOnReply: true,
        quietHours: {
          enabled: false,
          start: '22:00',
          end: '07:00',
        },
        mutedChannels: [],
        mutedUsers: [],
        priorityUsers: [],
        mentionHistory: {
          enabled: true,
          retentionDays: 30,
        },
        quickMentions: {
          enabled: true,
          recentUsers: [],
          maxRecent: 5,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 5,
      };
      await AsyncStorage.setItem(KEYS.MENTION_PREFERENCES, JSON.stringify(defaultMentionPreferences));
    }

    // Initialize unread mentions tracker
    const existingUnreadMentions = await AsyncStorage.getItem(KEYS.UNREAD_MENTIONS);
    if (!existingUnreadMentions) {
      const defaultUnreadMentions = {
        mentions: [],
        totalCount: 0,
        byChannel: {},
        lastChecked: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 5,
      };
      await AsyncStorage.setItem(KEYS.UNREAD_MENTIONS, JSON.stringify(defaultUnreadMentions));
    }

    // Update existing chat channels to support mentions
    const existingChannels = await AsyncStorage.getItem(KEYS.CHAT_CHANNELS);
    if (existingChannels) {
      const channelsData = JSON.parse(existingChannels);

      // Add mention-related fields to each channel
      const updatedChannels = {
        ...channelsData,
        channels: (channelsData.channels || []).map((channel: Record<string, unknown>) => ({
          ...channel,
          mentionsEnabled: true,
          allowedMentions: ['users', 'roles', 'everyone'],
          mentionPermissions: {
            canMentionEveryone: channel.type === 'family',
            canMentionRoles: true,
            canMentionUsers: true,
          },
        })),
        version: 5,
      };

      await AsyncStorage.setItem(KEYS.CHAT_CHANNELS, JSON.stringify(updatedChannels));
    }

    console.log('Migration v005: Chat mentions added');
  },

  down: async () => {
    // Rollback: Remove mention-specific data
    await AsyncStorage.multiRemove([
      KEYS.MENTION_PREFERENCES,
      KEYS.UNREAD_MENTIONS,
    ]);

    // Revert chat settings to remove mention fields
    const chatSettingsStr = await AsyncStorage.getItem(KEYS.CHAT_SETTINGS);
    if (chatSettingsStr) {
      const chatSettings = JSON.parse(chatSettingsStr);
      const {
        mentionsEnabled,
        mentionHighlightColor,
        mentionSoundEnabled,
        mentionVibrationEnabled,
        version,
        ...rest
      } = chatSettings;
      await AsyncStorage.setItem(KEYS.CHAT_SETTINGS, JSON.stringify({
        ...rest,
        version: 4,
      }));
    }

    // Revert chat channels to remove mention fields
    const channelsStr = await AsyncStorage.getItem(KEYS.CHAT_CHANNELS);
    if (channelsStr) {
      const channelsData = JSON.parse(channelsStr);
      const updatedChannels = {
        ...channelsData,
        channels: (channelsData.channels || []).map((channel: Record<string, unknown>) => {
          const { mentionsEnabled, allowedMentions, mentionPermissions, ...channelRest } = channel;
          return channelRest;
        }),
        version: 4,
      };
      await AsyncStorage.setItem(KEYS.CHAT_CHANNELS, JSON.stringify(updatedChannels));
    }

    console.log('Migration v005: Rolled back chat mentions');
  },
};

export default migration005;
