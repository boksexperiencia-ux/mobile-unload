// UI Components
export { Button } from './Button';
export { Input } from './Input';
export { Card, CardHeader, CardContent, CardFooter } from './Card';

// Performance-optimized UI components
export { OptimizedImage, OptimizedAvatar, OptimizedThumbnail, OptimizedHeroImage } from './OptimizedImage';
export { OptimizedFlatList, OptimizedTransactionList, OptimizedMissionList } from './OptimizedFlatList';
export {
  AnimatedContainer,
  AnimatedButton,
  AnimatedCard,
  StaggeredList,
  AnimatedLoadingSpinner,
  AnimatedProgressBar,
} from './AnimatedComponents';

// Re-export performance services for easy access
export { 
  usePagination, 
  useInfiniteScroll, 
  useVirtualPagination, 
  useSearchPagination 
} from '../../services/performance/pagination';

export { 
  createAnimation, 
  createSequence, 
  animationUtils, 
  useOptimizedAnimation 
} from '../../services/performance/animations';

export { 
  memoryManager, 
  useMemoryManager 
} from '../../services/performance/memoryManager';

export { 
  getOptimizedImageUri, 
  imageCacheManager 
} from '../../services/performance/imageOptimization';

// Performance monitoring
export { 
  usePerformanceMonitor, 
  useComponentPerformance, 
  useAsyncPerformance 
} from '../../hooks/usePerformanceMonitor';

// Debug components
export { PerformanceDashboard } from '../debug/PerformanceDashboard';