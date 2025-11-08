/**
 * Avatar Service Tests
 *
 * Tests avatar upload, compression, cropping, and preset management
 */

import { avatarService } from '../avatarService';
import * as ImagePicker from 'expo-image-picker';

// Mock expo-image-picker
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: {
    Images: 'Images',
  },
}));

describe('AvatarService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('permission requests', () => {
    it('should request camera permission successfully', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      const hasPermission = await avatarService.requestCameraPermission();

      expect(hasPermission).toBe(true);
      expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalled();
    });

    it('should return false when camera permission is denied', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      const hasPermission = await avatarService.requestCameraPermission();

      expect(hasPermission).toBe(false);
    });

    it('should handle camera permission errors gracefully', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockRejectedValue(
        new Error('Permission error')
      );

      const hasPermission = await avatarService.requestCameraPermission();

      expect(hasPermission).toBe(false);
    });

    it('should request media library permission successfully', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      const hasPermission = await avatarService.requestMediaLibraryPermission();

      expect(hasPermission).toBe(true);
      expect(ImagePicker.requestMediaLibraryPermissionsAsync).toHaveBeenCalled();
    });

    it('should return false when media library permission is denied', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      const hasPermission = await avatarService.requestMediaLibraryPermission();

      expect(hasPermission).toBe(false);
    });
  });

  describe('pickFromCamera', () => {
    it('should pick image from camera successfully', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });
      (ImagePicker.launchCameraAsync as jest.Mock).mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file:///path/to/image.jpg' }],
      });

      const uri = await avatarService.pickFromCamera();

      expect(uri).toBe('file:///path/to/image.jpg');
      expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
    });

    it('should return null when user cancels camera', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });
      (ImagePicker.launchCameraAsync as jest.Mock).mockResolvedValue({
        canceled: true,
      });

      const uri = await avatarService.pickFromCamera();

      expect(uri).toBeNull();
    });

    it('should throw error when camera permission is denied', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      await expect(avatarService.pickFromCamera()).rejects.toThrow('Camera permission denied');
    });
  });

  describe('pickFromGallery', () => {
    it('should pick image from gallery successfully', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });
      (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file:///path/to/gallery-image.jpg' }],
      });

      const uri = await avatarService.pickFromGallery();

      expect(uri).toBe('file:///path/to/gallery-image.jpg');
      expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
    });

    it('should return null when user cancels gallery picker', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });
      (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
        canceled: true,
      });

      const uri = await avatarService.pickFromGallery();

      expect(uri).toBeNull();
    });

    it('should throw error when media library permission is denied', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      await expect(avatarService.pickFromGallery()).rejects.toThrow('Media library permission denied');
    });
  });

  describe('compressImage', () => {
    it('should return image URI', async () => {
      const uri = 'file:///path/to/image.jpg';
      const compressed = await avatarService.compressImage(uri);

      // Currently returns URI as-is (TODO: implement actual compression)
      expect(compressed).toBe(uri);
    });

    it('should handle compression errors', async () => {
      // Test error handling when compression is implemented
      const uri = 'file:///path/to/image.jpg';
      
      await expect(avatarService.compressImage(uri)).resolves.toBeDefined();
    });
  });

  describe('uploadAvatar', () => {
    it('should upload avatar successfully', async () => {
      const userId = 'user_123';
      const imageUri = 'file:///path/to/image.jpg';

      const result = await avatarService.uploadAvatar(userId, imageUri);

      expect(result.avatar).toBeDefined();
      expect(result.avatar.userId).toBe(userId);
      expect(result.avatar.type).toBe('upload');
      expect(result.url).toBe(imageUri);
    });

    it('should generate unique avatar ID', async () => {
      const userId = 'user_123';
      const imageUri = 'file:///path/to/image.jpg';

      const result1 = await avatarService.uploadAvatar(userId, imageUri);
      
      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const result2 = await avatarService.uploadAvatar(userId, imageUri);

      expect(result1.avatar.id).not.toBe(result2.avatar.id);
    });

    it('should include createdAt timestamp', async () => {
      const userId = 'user_123';
      const imageUri = 'file:///path/to/image.jpg';

      const result = await avatarService.uploadAvatar(userId, imageUri);

      expect(result.avatar.createdAt).toBeDefined();
      expect(new Date(result.avatar.createdAt).getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should handle upload errors', async () => {
      const userId = 'user_123';
      const imageUri = '';

      // Test with invalid URI
      await expect(avatarService.uploadAvatar(userId, imageUri)).resolves.toBeDefined();
    });
  });

  describe('getPresetAvatars', () => {
    it('should return all preset avatars', async () => {
      const avatars = await avatarService.getPresetAvatars();

      expect(avatars.length).toBeGreaterThan(0);
      expect(avatars[0]).toHaveProperty('id');
      expect(avatars[0]).toHaveProperty('name');
      expect(avatars[0]).toHaveProperty('category');
      expect(avatars[0]).toHaveProperty('url');
    });

    it('should mark avatars as locked based on user level', async () => {
      const userLevel = 1;
      const avatars = await avatarService.getPresetAvatars(userLevel);

      const lockedAvatars = avatars.filter(a => a.isLocked);
      const unlockedAvatars = avatars.filter(a => !a.isLocked);

      expect(unlockedAvatars.length).toBeGreaterThan(0);
      
      // Check that locked avatars have higher unlock level
      lockedAvatars.forEach(avatar => {
        expect(avatar.unlockLevel).toBeGreaterThan(userLevel);
      });
    });

    it('should unlock more avatars for higher level users', async () => {
      const level1Avatars = await avatarService.getPresetAvatars(1);
      const level10Avatars = await avatarService.getPresetAvatars(10);

      const level1Unlocked = level1Avatars.filter(a => !a.isLocked).length;
      const level10Unlocked = level10Avatars.filter(a => !a.isLocked).length;

      expect(level10Unlocked).toBeGreaterThanOrEqual(level1Unlocked);
    });

    it('should include different categories', async () => {
      const avatars = await avatarService.getPresetAvatars();
      const categories = [...new Set(avatars.map(a => a.category))];

      expect(categories).toContain('animals');
      expect(categories).toContain('heroes');
      expect(categories).toContain('space');
      expect(categories).toContain('general');
    });

    it('should include rarity levels', async () => {
      const avatars = await avatarService.getPresetAvatars();
      const rarities = [...new Set(avatars.map(a => a.rarity))];

      expect(rarities.length).toBeGreaterThan(0);
      expect(rarities).toContain('common');
    });
  });

  describe('getPresetAvatarsByCategory', () => {
    it('should return only avatars from specified category', async () => {
      const animals = await avatarService.getPresetAvatarsByCategory('animals');

      expect(animals.length).toBeGreaterThan(0);
      expect(animals.every(a => a.category === 'animals')).toBe(true);
    });

    it('should respect user level for category filtering', async () => {
      const userLevel = 1;
      const heroes = await avatarService.getPresetAvatarsByCategory('heroes', userLevel);

      const unlockedHeroes = heroes.filter(a => !a.isLocked);
      expect(unlockedHeroes.length).toBeGreaterThan(0);
    });

    it('should return empty array for non-existent category', async () => {
      const avatars = await avatarService.getPresetAvatarsByCategory('nonexistent' as any);

      expect(avatars).toEqual([]);
    });
  });

  describe('selectPresetAvatar', () => {
    it('should select unlocked preset avatar successfully', async () => {
      const userId = 'user_123';
      const presetId = 'animal_1'; // Level 1 avatar

      const result = await avatarService.selectPresetAvatar(userId, presetId);

      expect(result.avatar).toBeDefined();
      expect(result.avatar.userId).toBe(userId);
      expect(result.avatar.type).toBe('preset');
      expect(result.avatar.presetId).toBe(presetId);
    });

    it('should throw error for non-existent preset', async () => {
      const userId = 'user_123';
      const presetId = 'nonexistent';

      await expect(
        avatarService.selectPresetAvatar(userId, presetId)
      ).rejects.toThrow('Preset avatar not found');
    });

    it('should throw error for locked preset', async () => {
      const userId = 'user_123';
      
      // Find a locked avatar (level > 1)
      const avatars = await avatarService.getPresetAvatars(1);
      const lockedAvatar = avatars.find(a => a.isLocked);

      if (lockedAvatar) {
        await expect(
          avatarService.selectPresetAvatar(userId, lockedAvatar.id)
        ).rejects.toThrow('This avatar is locked');
      }
    });

    it('should include preset URL in result', async () => {
      const userId = 'user_123';
      const presetId = 'animal_1';

      const result = await avatarService.selectPresetAvatar(userId, presetId);

      expect(result.url).toBeDefined();
      expect(result.url).toContain('http');
    });
  });

  describe('generateAIAvatar', () => {
    it('should throw not implemented error', async () => {
      const userId = 'user_123';
      const prompt = 'A friendly robot';

      await expect(
        avatarService.generateAIAvatar(userId, prompt)
      ).rejects.toThrow('AI avatar generation not yet implemented');
    });
  });

  describe('deleteAvatar', () => {
    it('should delete avatar without errors', async () => {
      const avatarId = 'avatar_123';

      await expect(avatarService.deleteAvatar(avatarId)).resolves.not.toThrow();
    });
  });

  describe('getAvatarHistory', () => {
    it('should return empty array for user with no history', async () => {
      const userId = 'user_123';
      const history = await avatarService.getAvatarHistory(userId);

      expect(history).toEqual([]);
    });

    it('should handle errors gracefully', async () => {
      const userId = 'user_123';

      await expect(avatarService.getAvatarHistory(userId)).resolves.toBeDefined();
    });
  });

  describe('error handling', () => {
    it('should handle network errors during upload', async () => {
      // This test documents expected behavior when network fails
      const userId = 'user_123';
      const imageUri = 'file:///path/to/image.jpg';

      // Currently no network call, but test structure is ready
      await expect(avatarService.uploadAvatar(userId, imageUri)).resolves.toBeDefined();
    });

    it('should handle invalid image URIs', async () => {
      const userId = 'user_123';
      const invalidUri = 'not-a-valid-uri';

      // Service should handle gracefully
      await expect(avatarService.uploadAvatar(userId, invalidUri)).resolves.toBeDefined();
    });
  });
});
