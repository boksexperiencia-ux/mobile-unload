import { Animated, InteractionManager, Platform } from 'react-native';
import { performanceMonitoring } from './performanceMonitoring';

// Animation performance optimization service
class AnimationOptimizationService {
  private animationQueue: Array<{
    id: string;
    animation: Animated.CompositeAnimation;
    priority: 'low' | 'medium' | 'high';
    callback?: () => void;
  }> = [];
  
  private runningAnimations = new Map<string, Animated.CompositeAnimation>();
  private animationMetrics = new Map<string, {
    startTime: number;
    duration: number;
    frameDrops: number;
  }>();
  
  private isProcessingQueue = false;
  private maxConcurrentAnimations = Platform.OS === 'ios' ? 8 : 6;
  private frameDropThreshold = 5; // Max acceptable frame drops

  // Queue animation with priority
  queueAnimation(
    id: string,
    animation: Animated.CompositeAnimation,
    priority: 'low' | 'medium' | 'high' = 'medium',
    callback?: () => void
  ): void {
    // Remove existing animation with same ID
    this.cancelAnimation(id);

    this.animationQueue.push({ id, animation, priority, callback });
    this.sortQueue();
    this.processQueue();
  }

  // Sort queue by priority
  private sortQueue(): void {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    this.animationQueue.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
  }

  // Process animation queue
  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.animationQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;

    while (this.animationQueue.length > 0 && this.runningAnimations.size < this.maxConcurrentAnimations) {
      const item = this.animationQueue.shift();
      if (!item) break;

      await this.runAnimation(item);
    }

    this.isProcessingQueue = false;

    // Continue processing if there are more animations
    if (this.animationQueue.length > 0) {
      setTimeout(() => this.processQueue(), 16); // Next frame
    }
  }

  // Run individual animation
  private async runAnimation(item: {
    id: string;
    animation: Animated.CompositeAnimation;
    priority: 'low' | 'medium' | 'high';
    callback?: () => void;
  }): Promise<void> {
    const { id, animation, callback } = item;

    // Wait for interactions to complete for smooth animations
    await new Promise(resolve => {
      InteractionManager.runAfterInteractions(() => {
        resolve(void 0);
      });
    });

    const startTime = Date.now();
    let frameDrops = 0;

    // Monitor frame drops during animation
    const frameMonitor = setInterval(() => {
      // This would need native module integration for accurate frame monitoring
      // For now, we'll simulate based on performance
      const currentTime = Date.now();
      const expectedFrames = (currentTime - startTime) / 16.67; // 60fps
      const actualFrames = expectedFrames - frameDrops;
      
      if (actualFrames < expectedFrames * 0.9) { // Less than 90% of expected frames
        frameDrops++;
      }
    }, 16);

    this.runningAnimations.set(id, animation);

    animation.start((finished) => {
      clearInterval(frameMonitor);
      
      const duration = Date.now() - startTime;
      
      // Record metrics
      this.animationMetrics.set(id, {
        startTime,
        duration,
        frameDrops,
      });

      // Record performance data
      performanceMonitoring.recordFrameMetrics(duration / 60, frameDrops > this.frameDropThreshold);

      this.runningAnimations.delete(id);
      
      if (finished) {
        callback?.();
      }

      // Process next animations in queue
      this.processQueue();

      // Log performance issues
      if (frameDrops > this.frameDropThreshold) {
        console.warn(`Animation ${id} dropped ${frameDrops} frames`);
      }
    });
  }

  // Cancel animation
  cancelAnimation(id: string): void {
    // Remove from queue
    this.animationQueue = this.animationQueue.filter(item => item.id !== id);

    // Stop running animation
    const runningAnimation = this.runningAnimations.get(id);
    if (runningAnimation) {
      runningAnimation.stop();
      this.runningAnimations.delete(id);
    }
  }

  // Cancel all animations
  cancelAllAnimations(): void {
    this.animationQueue = [];
    
    this.runningAnimations.forEach(animation => animation.stop());
    this.runningAnimations.clear();
  }

  // Get animation metrics
  getAnimationMetrics(): Array<{
    id: string;
    startTime: number;
    duration: number;
    frameDrops: number;
  }> {
    return Array.from(this.animationMetrics.entries()).map(([id, metrics]) => ({
      id,
      ...metrics,
    }));
  }

  // Get slow animations
  getSlowAnimations(): Array<{
    id: string;
    duration: number;
    frameDrops: number;
  }> {
    return this.getAnimationMetrics()
      .filter(metric => metric.duration > 500 || metric.frameDrops > this.frameDropThreshold)
      .sort((a, b) => b.duration - a.duration);
  }

  // Optimize animation performance
  optimizePerformance(): void {
    const slowAnimations = this.getSlowAnimations();
    
    if (slowAnimations.length > 0) {
      // Reduce concurrent animations for better performance
      this.maxConcurrentAnimations = Math.max(2, this.maxConcurrentAnimations - 1);
      console.log(`Reduced concurrent animations to ${this.maxConcurrentAnimations} due to performance issues`);
    } else if (this.maxConcurrentAnimations < (Platform.OS === 'ios' ? 8 : 6)) {
      // Increase concurrent animations if performance is good
      this.maxConcurrentAnimations++;
      console.log(`Increased concurrent animations to ${this.maxConcurrentAnimations}`);
    }
  }

  // Get performance statistics
  getPerformanceStats(): {
    totalAnimations: number;
    runningAnimations: number;
    queuedAnimations: number;
    averageDuration: number;
    averageFrameDrops: number;
    slowAnimations: number;
    maxConcurrentAnimations: number;
  } {
    const metrics = this.getAnimationMetrics();
    const averageDuration = metrics.length > 0 
      ? metrics.reduce((sum, m) => sum + m.duration, 0) / metrics.length 
      : 0;
    const averageFrameDrops = metrics.length > 0 
      ? metrics.reduce((sum, m) => sum + m.frameDrops, 0) / metrics.length 
      : 0;

    return {
      totalAnimations: metrics.length,
      runningAnimations: this.runningAnimations.size,
      queuedAnimations: this.animationQueue.length,
      averageDuration,
      averageFrameDrops,
      slowAnimations: this.getSlowAnimations().length,
      maxConcurrentAnimations: this.maxConcurrentAnimations,
    };
  }

  // Reset all data
  reset(): void {
    this.cancelAllAnimations();
    this.animationMetrics.clear();
    this.maxConcurrentAnimations = Platform.OS === 'ios' ? 8 : 6;
  }
}

// Export singleton instance
export const animationOptimization = new AnimationOptimizationService();

// Optimized animation utilities
export const optimizedAnimations = {
  // Create optimized fade animation
  fadeIn: (
    animatedValue: Animated.Value,
    duration: number = 300,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const animation = Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      });

      animationOptimization.queueAnimation(
        `fade-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },

  // Create optimized scale animation
  scaleIn: (
    animatedValue: Animated.Value,
    duration: number = 300,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const animation = Animated.spring(animatedValue, {
        toValue: 1,
        useNativeDriver: true,
      });

      animationOptimization.queueAnimation(
        `scale-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },

  // Create optimized slide animation
  slideIn: (
    animatedValue: Animated.Value,
    toValue: number = 0,
    duration: number = 300,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const animation = Animated.timing(animatedValue, {
        toValue,
        duration,
        useNativeDriver: true,
      });

      animationOptimization.queueAnimation(
        `slide-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },

  // Create optimized parallel animation
  parallel: (
    animations: Array<{
      animatedValue: Animated.Value;
      toValue: number;
      duration?: number;
    }>,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const parallelAnimations = animations.map(({ animatedValue, toValue, duration = 300 }) =>
        Animated.timing(animatedValue, {
          toValue,
          duration,
          useNativeDriver: true,
        })
      );

      const animation = Animated.parallel(parallelAnimations);

      animationOptimization.queueAnimation(
        `parallel-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },

  // Create optimized sequence animation
  sequence: (
    animations: Array<{
      animatedValue: Animated.Value;
      toValue: number;
      duration?: number;
    }>,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const sequenceAnimations = animations.map(({ animatedValue, toValue, duration = 300 }) =>
        Animated.timing(animatedValue, {
          toValue,
          duration,
          useNativeDriver: true,
        })
      );

      const animation = Animated.sequence(sequenceAnimations);

      animationOptimization.queueAnimation(
        `sequence-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },

  // Create optimized stagger animation
  stagger: (
    animatedValues: Animated.Value[],
    staggerDelay: number = 100,
    duration: number = 300,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<void> => {
    return new Promise((resolve) => {
      const staggerAnimations = animatedValues.map(value =>
        Animated.timing(value, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        })
      );

      const animation = Animated.stagger(staggerDelay, staggerAnimations);

      animationOptimization.queueAnimation(
        `stagger-${Date.now()}`,
        animation,
        priority,
        () => resolve()
      );
    });
  },
};

import React from 'react';

// React hook for optimized animations
export const useOptimizedAnimations = () => {
  const [stats, setStats] = React.useState(animationOptimization.getPerformanceStats());

  // Update stats periodically
  React.useEffect(() => {
    const interval = setInterval(() => {
      setStats(animationOptimization.getPerformanceStats());
      animationOptimization.optimizePerformance();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const queueAnimation = React.useCallback((
    id: string,
    animation: Animated.CompositeAnimation,
    priority: 'low' | 'medium' | 'high' = 'medium',
    callback?: () => void
  ) => {
    animationOptimization.queueAnimation(id, animation, priority, callback);
  }, []);

  const cancelAnimation = React.useCallback((id: string) => {
    animationOptimization.cancelAnimation(id);
  }, []);

  return {
    stats,
    queueAnimation,
    cancelAnimation,
    slowAnimations: animationOptimization.getSlowAnimations(),
    optimizedAnimations,
  };
};