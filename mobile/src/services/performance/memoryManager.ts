import { AppState, AppStateStatus } from 'react-native';
import { imageCacheManager } from './imageOptimization';

interface MemoryUsage {
  jsHeapSizeLimit?: number;
  totalJSHeapSize?: number;
  usedJSHeapSize?: number;
}

interface MemoryWarning {
  level: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: number;
}

class MemoryManager {
  private memoryWarnings: MemoryWarning[] = [];
  private cleanupTasks: Array<() => Promise<void> | void> = [];
  private isCleaningUp = false;
  private memoryCheckInterval: ReturnType<typeof setTimeout> | null = null;
  private listeners: Array<(warning: MemoryWarning) => void> = [];
  private appStateSubscription: any = null;

  constructor() {
    this.setupAppStateListener();
    this.startMemoryMonitoring();
  }

  // Setup app state listener for background cleanup
  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  // Handle app state changes
  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    if (nextAppState === 'background') {
      // App went to background, perform cleanup
      this.performBackgroundCleanup();
    } else if (nextAppState === 'active') {
      // App became active, restart monitoring
      this.startMemoryMonitoring();
    }
  };

  // Start memory monitoring
  private startMemoryMonitoring(): void {
    if (this.memoryCheckInterval) {
      clearInterval(this.memoryCheckInterval);
    }

    // Check memory usage every 30 seconds
    this.memoryCheckInterval = setInterval(() => {
      this.checkMemoryUsage();
    }, 30000);
  }

  // Stop memory monitoring
  private stopMemoryMonitoring(): void {
    if (this.memoryCheckInterval) {
      clearInterval(this.memoryCheckInterval);
      this.memoryCheckInterval = null;
    }
  }

  // Check current memory usage
  private checkMemoryUsage(): void {
    try {
      // Get memory usage (if available)
      const memoryUsage = this.getMemoryUsage();
      
      if (memoryUsage.usedJSHeapSize && memoryUsage.jsHeapSizeLimit) {
        const usagePercentage = (memoryUsage.usedJSHeapSize / memoryUsage.jsHeapSizeLimit) * 100;
        
        let warning: MemoryWarning | null = null;
        
        if (usagePercentage > 90) {
          warning = {
            level: 'critical',
            message: `Critical memory usage: ${usagePercentage.toFixed(1)}%`,
            timestamp: Date.now(),
          };
          this.performEmergencyCleanup();
        } else if (usagePercentage > 80) {
          warning = {
            level: 'high',
            message: `High memory usage: ${usagePercentage.toFixed(1)}%`,
            timestamp: Date.now(),
          };
          this.performAggressiveCleanup();
        } else if (usagePercentage > 70) {
          warning = {
            level: 'medium',
            message: `Moderate memory usage: ${usagePercentage.toFixed(1)}%`,
            timestamp: Date.now(),
          };
          this.performStandardCleanup();
        } else if (usagePercentage > 60) {
          warning = {
            level: 'low',
            message: `Elevated memory usage: ${usagePercentage.toFixed(1)}%`,
            timestamp: Date.now(),
          };
        }
        
        if (warning) {
          this.addMemoryWarning(warning);
        }
      }
    } catch (error) {
      console.error('Error checking memory usage:', error);
    }
  }

  // Get memory usage information
  private getMemoryUsage(): MemoryUsage {
    // In React Native, we don't have direct access to memory info
    // This is a placeholder for potential native module integration
    if ((global as any).performance && (global.performance as any).memory) {
      return (global.performance as any).memory;
    }
    
    return {};
  }

  // Add memory warning
  private addMemoryWarning(warning: MemoryWarning): void {
    this.memoryWarnings.push(warning);
    
    // Keep only last 10 warnings
    if (this.memoryWarnings.length > 10) {
      this.memoryWarnings = this.memoryWarnings.slice(-10);
    }
    
    // Notify listeners
    this.listeners.forEach(listener => listener(warning));
    
    console.warn(`Memory Warning [${warning.level}]: ${warning.message}`);
  }

  // Register cleanup task
  registerCleanupTask(task: () => Promise<void> | void): () => void {
    this.cleanupTasks.push(task);
    
    // Return unregister function
    return () => {
      const index = this.cleanupTasks.indexOf(task);
      if (index > -1) {
        this.cleanupTasks.splice(index, 1);
      }
    };
  }

  // Perform standard cleanup
  private async performStandardCleanup(): Promise<void> {
    if (this.isCleaningUp) return;
    
    this.isCleaningUp = true;
    
    try {
      console.log('Performing standard memory cleanup...');
      
      // Clear expired image cache
      await imageCacheManager.clearExpiredCache();
      
      // Run registered cleanup tasks (non-critical)
      const nonCriticalTasks = this.cleanupTasks.slice(0, Math.floor(this.cleanupTasks.length / 2));
      await Promise.all(nonCriticalTasks.map(task => {
        try {
          return Promise.resolve(task());
        } catch (error) {
          console.error('Cleanup task failed:', error);
          return Promise.resolve();
        }
      }));
      
      console.log('Standard cleanup completed');
    } catch (error) {
      console.error('Standard cleanup failed:', error);
    } finally {
      this.isCleaningUp = false;
    }
  }

  // Perform aggressive cleanup
  private async performAggressiveCleanup(): Promise<void> {
    if (this.isCleaningUp) return;
    
    this.isCleaningUp = true;
    
    try {
      console.log('Performing aggressive memory cleanup...');
      
      // Manage image cache size
      await imageCacheManager.manageCacheSize();
      
      // Run all registered cleanup tasks
      await Promise.all(this.cleanupTasks.map(task => {
        try {
          return Promise.resolve(task());
        } catch (error) {
          console.error('Cleanup task failed:', error);
          return Promise.resolve();
        }
      }));
      
      // Force garbage collection if available
      if ((global as any).gc) {
        (global as any).gc();
      }
      
      console.log('Aggressive cleanup completed');
    } catch (error) {
      console.error('Aggressive cleanup failed:', error);
    } finally {
      this.isCleaningUp = false;
    }
  }

  // Perform emergency cleanup
  private async performEmergencyCleanup(): Promise<void> {
    if (this.isCleaningUp) return;
    
    this.isCleaningUp = true;
    
    try {
      console.log('Performing emergency memory cleanup...');
      
      // Clear all image cache
      await imageCacheManager.clearAllCache();
      
      // Run all cleanup tasks
      await this.performAggressiveCleanup();
      
      // Additional emergency measures could be added here
      // e.g., clearing Redux state, closing modals, etc.
      
      console.log('Emergency cleanup completed');
    } catch (error) {
      console.error('Emergency cleanup failed:', error);
    } finally {
      this.isCleaningUp = false;
    }
  }

  // Perform background cleanup when app goes to background
  private async performBackgroundCleanup(): Promise<void> {
    try {
      console.log('Performing background cleanup...');
      
      // Stop memory monitoring to save resources
      this.stopMemoryMonitoring();
      
      // Clear expired cache
      await imageCacheManager.clearExpiredCache();
      
      // Run lightweight cleanup tasks
      const lightweightTasks = this.cleanupTasks.slice(0, 3); // Only first 3 tasks
      await Promise.all(lightweightTasks.map(task => {
        try {
          return Promise.resolve(task());
        } catch (error) {
          console.error('Background cleanup task failed:', error);
          return Promise.resolve();
        }
      }));
      
      console.log('Background cleanup completed');
    } catch (error) {
      console.error('Background cleanup failed:', error);
    }
  }

  // Force cleanup
  async forceCleanup(): Promise<void> {
    await this.performAggressiveCleanup();
  }

  // Get memory warnings
  getMemoryWarnings(): MemoryWarning[] {
    return [...this.memoryWarnings];
  }

  // Clear memory warnings
  clearMemoryWarnings(): void {
    this.memoryWarnings = [];
  }

  // Add memory warning listener
  addMemoryWarningListener(callback: (warning: MemoryWarning) => void): () => void {
    this.listeners.push(callback);
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Get current memory status
  getMemoryStatus(): {
    usage: MemoryUsage;
    warnings: MemoryWarning[];
    isCleaningUp: boolean;
  } {
    return {
      usage: this.getMemoryUsage(),
      warnings: this.getMemoryWarnings(),
      isCleaningUp: this.isCleaningUp,
    };
  }

  // Destroy memory manager
  destroy(): void {
    this.stopMemoryMonitoring();
    if (this.appStateSubscription && this.appStateSubscription.remove) {
      this.appStateSubscription.remove();
    }
    this.cleanupTasks = [];
    this.listeners = [];
    this.memoryWarnings = [];
  }
}

// Export singleton instance
export const memoryManager = new MemoryManager();

import React from 'react';

// React hook for memory management
export const useMemoryManager = () => {
  const [memoryStatus, setMemoryStatus] = React.useState(memoryManager.getMemoryStatus());

  React.useEffect(() => {
    const unsubscribe = memoryManager.addMemoryWarningListener(() => {
      setMemoryStatus(memoryManager.getMemoryStatus());
    });

    return unsubscribe;
  }, []);

  const forceCleanup = React.useCallback(async () => {
    await memoryManager.forceCleanup();
    setMemoryStatus(memoryManager.getMemoryStatus());
  }, []);

  const registerCleanupTask = React.useCallback((task: () => Promise<void> | void) => {
    return memoryManager.registerCleanupTask(task);
  }, []);

  return {
    memoryStatus,
    forceCleanup,
    registerCleanupTask,
  };
};