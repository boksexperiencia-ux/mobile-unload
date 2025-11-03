import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat, ImageResult } from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Get cache directory using new API
const getCacheDirectory = (): string => {
  try {
    // Try new API first (Expo SDK 54+)
    if (FileSystem.Paths?.cache?.uri) {
      return `${FileSystem.Paths.cache.uri}/images/`;
    }
  } catch (e) {
    // Fallback for older SDK versions
  }
  // Fallback to empty string if unavailable
  return 'images/';
};

// Image cache configuration
const CACHE_DIR = getCacheDirectory();
const MAX_CACHE_SIZE = 100 * 1024 * 1024; // 100MB
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

// Initialize cache directory
const initializeCacheDir = async (): Promise<void> => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(CACHE_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
    }
  } catch (error) {
    console.error('Failed to initialize image cache directory:', error);
  }
};

// Generate cache key for image
const generateCacheKey = (uri: string, options: {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: SaveFormat;
} = {}): string => {
  const { maxWidth, maxHeight, quality, format } = options;
  const optionsString = `${maxWidth || 'auto'}_${maxHeight || 'auto'}_${quality || 0.8}_${format || 'jpeg'}`;
  return `${uri.replace(/[^a-zA-Z0-9]/g, '_')}_${optionsString}`;
};

// Get cached image path
const getCachedImagePath = (cacheKey: string): string => {
  return `${CACHE_DIR}${cacheKey}.jpg`;
};

// Check if cached image exists and is valid
const isCacheValid = async (cacheKey: string): Promise<boolean> => {
  try {
    const cachedPath = getCachedImagePath(cacheKey);
    const fileInfo = await FileSystem.getInfoAsync(cachedPath);
    
    if (!fileInfo.exists) return false;
    
    // Check if cache is expired
    const cacheTime = await AsyncStorage.getItem(`image_cache_${cacheKey}`);
    if (cacheTime) {
      const cacheTimestamp = parseInt(cacheTime, 10);
      if (Date.now() - cacheTimestamp > CACHE_EXPIRY) {
        // Cache expired, remove file
        await FileSystem.deleteAsync(cachedPath, { idempotent: true });
        await AsyncStorage.removeItem(`image_cache_${cacheKey}`);
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error checking cache validity:', error);
    return false;
  }
};

// Optimize and cache image
const optimizeAndCacheImage = async (
  uri: string,
  cacheKey: string,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: SaveFormat;
  } = {}
): Promise<string> => {
  try {
    const { maxWidth = 800, maxHeight = 600, quality = 0.8, format = SaveFormat.JPEG } = options;
    
    // Download image to temp location first
    const tempPath = `${getCacheDirectory()}temp_${Date.now()}.jpg`;
    const downloadResult = await FileSystem.downloadAsync(uri, tempPath);
    
    // Optimize image
    const optimizedResult: ImageResult = await manipulateAsync(
      downloadResult.uri,
      [
        {
          resize: {
            width: maxWidth,
            height: maxHeight,
          },
        },
      ],
      {
        compress: quality,
        format,
      }
    );
    
    // Move optimized image to cache location
    const cachedPath = getCachedImagePath(cacheKey);
    await FileSystem.moveAsync({
      from: optimizedResult.uri,
      to: cachedPath,
    });
    
    // Clean up temp file
    await FileSystem.deleteAsync(downloadResult.uri, { idempotent: true });
    
    // Store cache timestamp
    await AsyncStorage.setItem(`image_cache_${cacheKey}`, Date.now().toString());
    
    return cachedPath;
  } catch (error) {
    console.error('Error optimizing and caching image:', error);
    throw error;
  }
};

// Get optimized image URI
export const getOptimizedImageUri = async (
  uri: string,
  options: {
    cacheKey?: string;
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: SaveFormat;
  } = {}
): Promise<string> => {
  try {
    // Return local images as-is
    if (typeof uri === 'number' || !uri.startsWith('http')) {
      return uri;
    }
    
    const cacheKey = options.cacheKey || generateCacheKey(uri, options);
    
    // Check if cached version exists
    if (await isCacheValid(cacheKey)) {
      return getCachedImagePath(cacheKey);
    }
    
    // Optimize and cache image
    return await optimizeAndCacheImage(uri, cacheKey, options);
  } catch (error) {
    console.error('Error getting optimized image:', error);
    // Return original URI as fallback
    return uri;
  }
};

// Image cache management
export const imageCacheManager = {
  // Get cache size
  async getCacheSize(): Promise<number> {
    try {
      await initializeCacheDir();
      const files = await FileSystem.readDirectoryAsync(CACHE_DIR);
      let totalSize = 0;
      
      for (const file of files) {
        const fileInfo = await FileSystem.getInfoAsync(`${CACHE_DIR}${file}`);
        if (fileInfo.exists && fileInfo.size) {
          totalSize += fileInfo.size;
        }
      }
      
      return totalSize;
    } catch (error) {
      console.error('Error calculating cache size:', error);
      return 0;
    }
  },
  
  // Clear expired cache
  async clearExpiredCache(): Promise<void> {
    try {
      await initializeCacheDir();
      const files = await FileSystem.readDirectoryAsync(CACHE_DIR);
      const now = Date.now();
      
      for (const file of files) {
        const cacheKey = file.replace('.jpg', '');
        const cacheTime = await AsyncStorage.getItem(`image_cache_${cacheKey}`);
        
        if (cacheTime) {
          const cacheTimestamp = parseInt(cacheTime, 10);
          if (now - cacheTimestamp > CACHE_EXPIRY) {
            await FileSystem.deleteAsync(`${CACHE_DIR}${file}`, { idempotent: true });
            await AsyncStorage.removeItem(`image_cache_${cacheKey}`);
          }
        } else {
          // No timestamp, assume expired
          await FileSystem.deleteAsync(`${CACHE_DIR}${file}`, { idempotent: true });
        }
      }
    } catch (error) {
      console.error('Error clearing expired cache:', error);
    }
  },
  
  // Clear all cache
  async clearAllCache(): Promise<void> {
    try {
      await FileSystem.deleteAsync(CACHE_DIR, { idempotent: true });
      await initializeCacheDir();
      
      // Clear AsyncStorage cache timestamps
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('image_cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing all cache:', error);
    }
  },
  
  // Manage cache size
  async manageCacheSize(): Promise<void> {
    try {
      const currentSize = await this.getCacheSize();
      
      if (currentSize > MAX_CACHE_SIZE) {
        // Clear expired cache first
        await this.clearExpiredCache();
        
        const newSize = await this.getCacheSize();
        
        // If still over limit, remove oldest files
        if (newSize > MAX_CACHE_SIZE) {
          await initializeCacheDir();
          const files = await FileSystem.readDirectoryAsync(CACHE_DIR);
          
          // Get file info with timestamps
          const fileInfos = await Promise.all(
            files.map(async (file) => {
              const filePath = `${CACHE_DIR}${file}`;
              const fileInfo = await FileSystem.getInfoAsync(filePath);
              return {
                name: file,
                path: filePath,
                modificationTime: (fileInfo as any).modificationTime || 0,
              };
            })
          );
          
          // Sort by modification time (oldest first)
          fileInfos.sort((a, b) => a.modificationTime - b.modificationTime);
          
          // Remove oldest files until under limit
          let currentSizeAfterCleanup = newSize;
          for (const fileInfo of fileInfos) {
            if (currentSizeAfterCleanup <= MAX_CACHE_SIZE * 0.8) break; // Keep 20% buffer
            
            const info = await FileSystem.getInfoAsync(fileInfo.path);
            if (info.exists && info.size) {
              await FileSystem.deleteAsync(fileInfo.path, { idempotent: true });
              currentSizeAfterCleanup -= info.size;
              
              // Remove from AsyncStorage
              const cacheKey = fileInfo.name.replace('.jpg', '');
              await AsyncStorage.removeItem(`image_cache_${cacheKey}`);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error managing cache size:', error);
    }
  },
};

// Note: OptimizedImage React component is moved to components/ui/OptimizedImage.tsx
// This file only contains the core optimization logic

// Initialize image optimization service
export const initializeImageOptimization = async (): Promise<void> => {
  await initializeCacheDir();
  await imageCacheManager.clearExpiredCache();
  await imageCacheManager.manageCacheSize();
};