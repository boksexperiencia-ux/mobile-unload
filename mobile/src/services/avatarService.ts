import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { Avatar, PresetAvatar, AvatarUploadResponse, CropData } from '@/types/avatar';
import { performanceMonitoring } from './performance/performanceMonitoring';

// Mock preset avatars (in production, fetch from API/CDN)
const PRESET_AVATARS: PresetAvatar[] = [
  // Animals
  { id: 'animal_1', name: 'Cat', category: 'animals', url: 'https://api.dicebear.com/7.x/cat/svg?seed=Felix', thumbnailUrl: 'https://api.dicebear.com/7.x/cat/svg?seed=Felix&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
  { id: 'animal_2', name: 'Dog', category: 'animals', url: 'https://api.dicebear.com/7.x/dog/svg?seed=Buddy', thumbnailUrl: 'https://api.dicebear.com/7.x/dog/svg?seed=Buddy&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
  { id: 'animal_3', name: 'Bear', category: 'animals', url: 'https://api.dicebear.com/7.x/identicon/svg?seed=Bear', thumbnailUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=Bear&size=100', unlockLevel: 5, isLocked: false, rarity: 'rare' },

  // Heroes
  { id: 'hero_1', name: 'Superhero', category: 'heroes', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hero1', thumbnailUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hero1&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
  { id: 'hero_2', name: 'Warrior', category: 'heroes', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Warrior', thumbnailUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Warrior&size=100', unlockLevel: 10, isLocked: false, rarity: 'epic' },

  // Space
  { id: 'space_1', name: 'Astronaut', category: 'space', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Astro', thumbnailUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Astro&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
  { id: 'space_2', name: 'Alien', category: 'space', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alien', thumbnailUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alien&size=100', unlockLevel: 15, isLocked: false, rarity: 'legendary' },

  // General
  { id: 'general_1', name: 'Smiley', category: 'general', url: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Happy', thumbnailUrl: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Happy&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
  { id: 'general_2', name: 'Cool', category: 'general', url: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Cool', thumbnailUrl: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Cool&size=100', unlockLevel: 1, isLocked: false, rarity: 'common' },
];

class AvatarService {
  /**
   * Request camera permissions
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  /**
   * Request media library permissions
   */
  async requestMediaLibraryPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting media library permission:', error);
      return false;
    }
  }

  /**
   * Pick image from camera
   */
  async pickFromCamera(): Promise<string | null> {
    try {
      const hasPermission = await this.requestCameraPermission();
      if (!hasPermission) {
        throw new Error('Camera permission denied');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }

      return null;
    } catch (error) {
      console.error('Error picking from camera:', error);
      throw error;
    }
  }

  /**
   * Pick image from gallery
   */
  async pickFromGallery(): Promise<string | null> {
    try {
      const hasPermission = await this.requestMediaLibraryPermission();
      if (!hasPermission) {
        throw new Error('Media library permission denied');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }

      return null;
    } catch (error) {
      console.error('Error picking from gallery:', error);
      throw error;
    }
  }

  /**
   * Compress and resize image
   * Target: max 500KB file size, max 512px dimension
   */
  async compressImage(uri: string, maxWidth: number = 512, maxHeight: number = 512): Promise<string> {
    try {
      const startTime = Date.now();
      
      // Resize and compress the image
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [
          {
            resize: {
              width: maxWidth,
              height: maxHeight,
            },
          },
        ],
        {
          compress: 0.8, // 80% quality
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // Check file size
      const fileInfo = await FileSystem.getInfoAsync(manipulatedImage.uri);
      const fileSizeKB = fileInfo.exists && 'size' in fileInfo ? fileInfo.size / 1024 : 0;

      // If still too large, compress more aggressively
      if (fileSizeKB > 500) {
        const secondPass = await ImageManipulator.manipulateAsync(
          manipulatedImage.uri,
          [],
          {
            compress: 0.6, // 60% quality
            format: ImageManipulator.SaveFormat.JPEG,
          }
        );

        const duration = Date.now() - startTime;
        console.log(`[AvatarService] Image compressed in ${duration}ms (${fileSizeKB.toFixed(1)}KB -> ${(fileInfo.exists && 'size' in fileInfo ? fileInfo.size / 1024 : 0).toFixed(1)}KB)`);
        
        return secondPass.uri;
      }

      const duration = Date.now() - startTime;
      console.log(`[AvatarService] Image compressed in ${duration}ms (${fileSizeKB.toFixed(1)}KB)`);
      
      return manipulatedImage.uri;
    } catch (error) {
      console.error('Error compressing image:', error);
      throw error;
    }
  }

  /**
   * Upload avatar to server
   * @param userId - User ID
   * @param imageUri - Local image URI
   * @param onProgress - Optional progress callback (0-100)
   * @returns Avatar object with URL
   * Target: <3s upload time
   */
  async uploadAvatar(
    userId: string, 
    imageUri: string,
    onProgress?: (progress: number) => void
  ): Promise<AvatarUploadResponse> {
    try {
      const uploadStartTime = Date.now();
      
      // Report initial progress
      onProgress?.(10);

      // Compress image first
      const compressedUri = await this.compressImage(imageUri);
      onProgress?.(40);

      // In production, upload to your storage service (S3, Cloudinary, etc.)
      // For now, we'll simulate an upload with progress updates

      // Simulate upload with progress
      for (let progress = 50; progress <= 90; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        onProgress?.(progress);
      }

      // Mock response - in production, this would be the actual uploaded URL
      const uploadedUrl = compressedUri; // Replace with actual CDN URL

      const avatar: Avatar = {
        id: `avatar_${Date.now()}`,
        userId,
        type: 'upload',
        url: uploadedUrl,
        createdAt: new Date().toISOString(),
      };

      onProgress?.(100);

      const uploadDuration = Date.now() - uploadStartTime;
      console.log(`[AvatarService] Avatar uploaded in ${uploadDuration}ms`);

      // Record performance metrics
      performanceMonitoring.recordComponentPerformance('AvatarUpload', uploadDuration);

      // Log warning if upload took too long
      if (uploadDuration > 3000) {
        console.warn(`[AvatarService] Avatar upload exceeded 3s target: ${uploadDuration}ms`);
      }

      return {
        avatar,
        url: uploadedUrl,
      };
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }

  /**
   * Get available preset avatars
   * @param userLevel - Current user level to filter locked avatars
   */
  async getPresetAvatars(userLevel: number = 1): Promise<PresetAvatar[]> {
    try {
      // In production, fetch from API
      // For now, return mock data with lock status based on level
      const avatarsWithLockStatus = PRESET_AVATARS.map(avatar => ({
        ...avatar,
        isLocked: (avatar.unlockLevel ?? 1) > userLevel,
      }));

      return avatarsWithLockStatus;
    } catch (error) {
      console.error('Error getting preset avatars:', error);
      throw error;
    }
  }

  /**
   * Get preset avatars by category
   */
  async getPresetAvatarsByCategory(
    category: PresetAvatar['category'],
    userLevel: number = 1
  ): Promise<PresetAvatar[]> {
    try {
      const allAvatars = await this.getPresetAvatars(userLevel);
      return allAvatars.filter(avatar => avatar.category === category);
    } catch (error) {
      console.error('Error getting preset avatars by category:', error);
      throw error;
    }
  }

  /**
   * Select preset avatar
   * @param userId - User ID
   * @param presetId - Preset avatar ID
   */
  async selectPresetAvatar(userId: string, presetId: string): Promise<AvatarUploadResponse> {
    try {
      const presetAvatars = await this.getPresetAvatars();
      const selectedPreset = presetAvatars.find(avatar => avatar.id === presetId);

      if (!selectedPreset) {
        throw new Error('Preset avatar not found');
      }

      if (selectedPreset.isLocked) {
        throw new Error('This avatar is locked. Reach the required level to unlock it.');
      }

      const avatar: Avatar = {
        id: `avatar_${Date.now()}`,
        userId,
        type: 'preset',
        url: selectedPreset.url,
        presetId: selectedPreset.id,
        createdAt: new Date().toISOString(),
      };

      return {
        avatar,
        url: selectedPreset.url,
      };
    } catch (error) {
      console.error('Error selecting preset avatar:', error);
      throw error;
    }
  }

  /**
   * Generate AI avatar (placeholder for Phase 4)
   * @param userId - User ID
   * @param prompt - AI generation prompt
   */
  async generateAIAvatar(userId: string, prompt: string): Promise<AvatarUploadResponse> {
    try {
      // TODO: Implement in Phase 4 with actual AI service (DALL-E, Stable Diffusion, etc.)
      throw new Error('AI avatar generation not yet implemented');
    } catch (error) {
      console.error('Error generating AI avatar:', error);
      throw error;
    }
  }

  /**
   * Delete avatar
   * @param avatarId - Avatar ID to delete
   */
  async deleteAvatar(avatarId: string): Promise<void> {
    try {
      // In production, delete from storage service
      // For now, just a placeholder
      console.log('Deleting avatar:', avatarId);
    } catch (error) {
      console.error('Error deleting avatar:', error);
      throw error;
    }
  }

  /**
   * Get user's avatar history
   * @param userId - User ID
   */
  async getAvatarHistory(userId: string): Promise<Avatar[]> {
    try {
      // In production, fetch from API
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('Error getting avatar history:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const avatarService = new AvatarService();
export default avatarService;
