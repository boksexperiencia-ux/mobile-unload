import { ChatChannel, Message, SendMessageRequest } from '../types/chat';
import { ChatApi } from './chatApi';

export interface MissionChatIntegration {
  missionId: string;
  channelId: string;
  autoUpdates: boolean;
  notifyOnProgress: boolean;
  notifyOnCompletion: boolean;
}

export interface MissionUpdate {
  type: 'progress' | 'completion' | 'assignment' | 'comment';
  missionId: string;
  missionTitle: string;
  userId: string;
  userName: string;
  data: any;
  timestamp: string;
}

export class MissionIntegrationService {
  private static integrations: Map<string, MissionChatIntegration> = new Map();

  static async createMissionChannel(
    missionId: string,
    missionTitle: string,
    familyId: string,
    createdBy: string,
    members: string[]
  ): Promise<ChatChannel> {
    try {
      const channelData = {
        name: `Mission: ${missionTitle}`,
        description: `Discussion channel for mission: ${missionTitle}`,
        type: 'private' as const,
        members,
        familyId,
        createdBy,
      };

      const channel = await ChatApi.createChannel(channelData);

      // Create integration record
      const integration: MissionChatIntegration = {
        missionId,
        channelId: channel.id,
        autoUpdates: true,
        notifyOnProgress: true,
        notifyOnCompletion: true,
      };

      this.integrations.set(missionId, integration);

      // Send welcome message
      await this.sendSystemMessage(
        channel.id,
        `Welcome to the mission chat for "${missionTitle}"! Use this channel to coordinate and discuss progress.`,
        createdBy
      );

      return channel;
    } catch (error) {
      console.error('Failed to create mission channel:', error);
      throw error;
    }
  }

  static async linkExistingChannel(
    missionId: string,
    channelId: string,
    options: Partial<MissionChatIntegration> = {}
  ): Promise<void> {
    const integration: MissionChatIntegration = {
      missionId,
      channelId,
      autoUpdates: options.autoUpdates ?? true,
      notifyOnProgress: options.notifyOnProgress ?? true,
      notifyOnCompletion: options.notifyOnCompletion ?? true,
    };

    this.integrations.set(missionId, integration);
  }

  static async unlinkMissionChannel(missionId: string): Promise<void> {
    this.integrations.delete(missionId);
  }

  static async handleMissionUpdate(update: MissionUpdate): Promise<void> {
    const integration = this.integrations.get(update.missionId);
    if (!integration || !integration.autoUpdates) {
      return;
    }

    try {
      let message: string | null = null;
      let shouldNotify = false;

      switch (update.type) {
        case 'progress':
          if (integration.notifyOnProgress) {
            message = `🎯 ${update.userName} made progress on "${update.missionTitle}": ${update.data.progress}% complete`;
            shouldNotify = true;
          }
          break;

        case 'completion':
          if (integration.notifyOnCompletion) {
            message = `🎉 Mission "${update.missionTitle}" has been completed by ${update.userName}!`;
            shouldNotify = true;
          }
          break;

        case 'assignment':
          message = `📋 ${update.userName} has been assigned to mission "${update.missionTitle}"`;
          shouldNotify = true;
          break;

        case 'comment':
          message = `💬 ${update.userName} commented on "${update.missionTitle}": ${update.data.comment}`;
          shouldNotify = false; // Comments are less urgent
          break;

        default:
          return;
      }

      if (message) {
        await this.sendSystemMessage(integration.channelId, message, update.userId);
      }
    } catch (error) {
      console.error('Failed to handle mission update:', error);
    }
  }

  static async sendMissionProgressUpdate(
    missionId: string,
    progress: number,
    userId: string,
    userName: string,
    details?: string
  ): Promise<void> {
    const update: MissionUpdate = {
      type: 'progress',
      missionId,
      missionTitle: '', // Would be fetched from mission service
      userId,
      userName,
      data: { progress, details },
      timestamp: new Date().toISOString(),
    };

    await this.handleMissionUpdate(update);
  }

  static async sendMissionCompletion(
    missionId: string,
    userId: string,
    userName: string,
    reward?: { xp: number; tickets: number }
  ): Promise<void> {
    const update: MissionUpdate = {
      type: 'completion',
      missionId,
      missionTitle: '', // Would be fetched from mission service
      userId,
      userName,
      data: { reward },
      timestamp: new Date().toISOString(),
    };

    await this.handleMissionUpdate(update);
  }

  static async createMissionDiscussion(
    missionId: string,
    topic: string,
    userId: string
  ): Promise<void> {
    const integration = this.integrations.get(missionId);
    if (!integration) {
      throw new Error('Mission not linked to any channel');
    }

    const messageRequest: SendMessageRequest = {
      content: `💭 Discussion topic: ${topic}`,
      type: 'text',
    };

    await ChatApi.sendMessage(integration.channelId, {
      ...messageRequest,
      senderId: userId,
    });
  }

  static async shareMissionResource(
    missionId: string,
    resourceUrl: string,
    resourceName: string,
    userId: string
  ): Promise<void> {
    const integration = this.integrations.get(missionId);
    if (!integration) {
      throw new Error('Mission not linked to any channel');
    }

    const messageRequest: SendMessageRequest = {
      content: `📎 Shared resource: ${resourceName}`,
      type: 'file',
      attachments: [{
        id: `resource_${Date.now()}`,
        name: resourceName,
        url: resourceUrl,
        type: 'application/octet-stream',
        size: 0,
      }],
    };

    await ChatApi.sendMessage(integration.channelId, {
      ...messageRequest,
      senderId: userId,
    });
  }

  static async requestMissionHelp(
    missionId: string,
    helpMessage: string,
    userId: string,
    userName: string
  ): Promise<void> {
    const integration = this.integrations.get(missionId);
    if (!integration) {
      throw new Error('Mission not linked to any channel');
    }

    const messageRequest: SendMessageRequest = {
      content: `🆘 ${userName} needs help: ${helpMessage}`,
      type: 'text',
    };

    await ChatApi.sendMessage(integration.channelId, {
      ...messageRequest,
      senderId: userId,
    });
  }

  static async celebrateMissionMilestone(
    missionId: string,
    milestone: string,
    userId: string,
    userName: string
  ): Promise<void> {
    const integration = this.integrations.get(missionId);
    if (!integration) {
      return;
    }

    const celebrations = [
      '🎊 Milestone achieved!',
      '🌟 Great progress!',
      '🚀 Keep it up!',
      '💪 Awesome work!',
      '🎯 On target!',
    ];

    const celebration = celebrations[Math.floor(Math.random() * celebrations.length)];
    const message = `${celebration} ${userName} reached: ${milestone}`;

    await this.sendSystemMessage(integration.channelId, message, userId);
  }

  private static async sendSystemMessage(
    channelId: string,
    content: string,
    userId: string
  ): Promise<void> {
    const messageRequest: SendMessageRequest = {
      content,
      type: 'text',
    };

    await ChatApi.sendMessage(channelId, {
      ...messageRequest,
      senderId: userId,
    });
  }

  static getMissionIntegration(missionId: string): MissionChatIntegration | undefined {
    return this.integrations.get(missionId);
  }

  static getAllIntegrations(): MissionChatIntegration[] {
    return Array.from(this.integrations.values());
  }

  static updateIntegrationSettings(
    missionId: string,
    settings: Partial<MissionChatIntegration>
  ): void {
    const integration = this.integrations.get(missionId);
    if (integration) {
      this.integrations.set(missionId, { ...integration, ...settings });
    }
  }

  // Chat commands for mission management
  static async handleChatCommand(
    command: string,
    args: string[],
    channelId: string,
    userId: string
  ): Promise<string | null> {
    // Find mission integration for this channel
    const integration = Array.from(this.integrations.values())
      .find(int => int.channelId === channelId);

    if (!integration) {
      return null; // Not a mission channel
    }

    switch (command.toLowerCase()) {
      case '/progress':
        if (args.length > 0) {
          const progress = parseInt(args[0]);
          if (!isNaN(progress) && progress >= 0 && progress <= 100) {
            // Would update mission progress through mission service
            return `Progress updated to ${progress}%`;
          }
        }
        return 'Usage: /progress <percentage>';

      case '/complete':
        // Would mark mission as complete through mission service
        return 'Mission marked as complete! 🎉';

      case '/help':
        return `Available commands:
/progress <percentage> - Update mission progress
/complete - Mark mission as complete
/assign @user - Assign mission to user
/status - Show mission status`;

      case '/status':
        // Would fetch mission status from mission service
        return 'Mission Status: In Progress (75% complete)';

      case '/assign':
        if (args.length > 0) {
          const username = args[0].replace('@', '');
          // Would assign mission through mission service
          return `Mission assigned to ${username}`;
        }
        return 'Usage: /assign @username';

      default:
        return null; // Unknown command
    }
  }
}