/**
 * App Grid Types and Interfaces
 * Defines the structure for the customizable app grid home screen
 */

import { ImageSourcePropType } from 'react-native';

/**
 * App feature identifiers matching the available features
 * All 26 apps in NestQuest
 */
export type AppFeatureId =
  // Organization (4)
  | 'calendar'
  | 'tasks'
  | 'quests'
  | 'reminders'
  // Finance (4)
  | 'budget'
  | 'transactions'
  | 'allowance'
  | 'goals'
  // Family (3)
  | 'family'
  | 'chat'
  | 'petcare'
  // Health (3)
  | 'health'
  | 'medication'
  | 'emergency'
  // Food (4)
  | 'meals'
  | 'recipes'
  | 'shopping'
  | 'pantry'
  // Gamification (4)
  | 'achievements'
  | 'store'
  | 'avatar'
  | 'arcade'
  // Utility (4)
  | 'analytics'
  | 'documents'
  | 'settings'
  | 'help';

/**
 * App icon configuration
 */
export interface AppIcon {
  id: AppFeatureId;
  label: string;
  i18nKey: string; // Translation key for the label
  icon: {
    type: 'vector' | 'image';
    name?: string; // For vector icons
    family?: string; // Icon family (MaterialIcons, Ionicons, etc.)
    source?: ImageSourcePropType; // For image icons
  };
  route: string; // Navigation route
  color: string; // Primary color for the app
  gradient?: [string, string]; // Optional gradient colors
  requiredLevel?: number; // Minimum user level to unlock
  isPremium?: boolean; // Premium feature flag
  isNew?: boolean; // New feature flag
}

/**
 * Grid position for an app
 */
export interface GridPosition {
  row: number;
  column: number;
}

/**
 * App placement in the grid
 */
export interface AppPlacement {
  appId: AppFeatureId;
  position: GridPosition;
  isVisible: boolean;
  isLocked: boolean;
  isDocked?: boolean; // Is in the dock
}

/**
 * Badge configuration for an app
 */
export interface AppBadge {
  count?: number;
  type: 'number' | 'dot' | 'streak' | 'new';
  color?: string;
  animated?: boolean;
}

/**
 * Grid configuration
 */
export interface GridConfiguration {
  rows: number;
  columns: number;
  spacing: number; // Pixels between items
  iconSize: number; // Icon size in pixels
  cornerRadius: number; // Icon corner radius
  showLabels: boolean;
  editMode: boolean;
}

/**
 * Dock configuration
 */
export interface DockConfiguration {
  maxItems: number;
  appIds: AppFeatureId[];
}

/**
 * Animation states
 */
export type AnimationState =
  | 'idle'
  | 'pressed'
  | 'launching'
  | 'wiggling'
  | 'dragging'
  | 'unlocking'
  | 'dropping';

/**
 * Drag and drop state
 */
export interface DragState {
  isDragging: boolean;
  draggedAppId: AppFeatureId | null;
  draggedFrom: GridPosition | 'dock' | null;
  hoveredPosition: GridPosition | 'dock' | null;
  offset: { x: number; y: number };
}

/**
 * Edit mode state
 */
export interface EditModeState {
  isActive: boolean;
  selectedApps: AppFeatureId[]; // Changed from Set to array for Redux serialization
  isRearranging: boolean;
  showHiddenApps: boolean;
}

/**
 * Complete app grid state
 */
export interface AppGridState {
  apps: Record<AppFeatureId, AppIcon>;
  placements: AppPlacement[];
  badges: Partial<Record<AppFeatureId, AppBadge>>; // Partial because not all apps have badges
  grid: GridConfiguration;
  dock: DockConfiguration;
  drag: DragState;
  editMode: EditModeState;
  userLevel: number;
  isPremiumUser: boolean;
}

/**
 * App grid actions for Redux
 */
export interface AppGridActions {
  moveApp: (appId: AppFeatureId, to: GridPosition | 'dock') => void;
  toggleAppVisibility: (appId: AppFeatureId) => void;
  updateBadge: (appId: AppFeatureId, badge: AppBadge | null) => void;
  enterEditMode: () => void;
  exitEditMode: () => void;
  resetLayout: () => void;
  unlockApp: (appId: AppFeatureId) => void;
  addToDock: (appId: AppFeatureId) => void;
  removeFromDock: (appId: AppFeatureId) => void;
  reorderDock: (appIds: AppFeatureId[]) => void;
  setGridConfiguration: (config: Partial<GridConfiguration>) => void;
}

/**
 * Gesture event types
 */
export interface GestureEvent {
  type: 'press' | 'longPress' | 'drag' | 'drop' | 'swipe' | 'pinch';
  appId?: AppFeatureId;
  position?: { x: number; y: number };
  velocity?: { x: number; y: number };
  scale?: number;
}

/**
 * Accessibility props for app icons
 */
export interface AppIconAccessibilityProps {
  accessibilityLabel: string;
  accessibilityHint: string;
  accessibilityRole: 'button';
  accessibilityState: {
    disabled?: boolean;
    selected?: boolean;
  };
  accessibilityActions?: Array<{
    name: string;
    label: string;
  }>;
  onAccessibilityAction?: (event: { actionName: string }) => void;
}

/**
 * Animation configuration
 */
export interface AnimationConfig {
  duration: {
    tap: number;
    launch: number;
    wiggle: number;
    unlock: number;
    drag: number;
    drop: number;
  };
  easing: {
    tap: string;
    launch: string;
    wiggle: string;
    unlock: string;
  };
  spring: {
    damping: number;
    stiffness: number;
    mass: number;
  };
}

/**
 * Theme configuration for the app grid
 */
export interface AppGridTheme {
  backgroundColor: string;
  dockBackgroundColor: string;
  editModeBackgroundColor: string;
  iconShadow: {
    color: string;
    offset: { width: number; height: number };
    opacity: number;
    radius: number;
  };
  badgeColors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    danger: string;
  };
  animations: AnimationConfig;
}

/**
 * Props for the AppGrid component
 */
export interface AppGridProps {
  testID?: string;
  onAppLaunch?: (appId: string) => void;
  onEditModeChange?: (isEditMode: boolean) => void;
  customTheme?: Partial<AppGridTheme>;
}