/**
 * App Grid Redux Slice
 * Manages the state for the customizable app grid home screen
 */

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RootState } from '@/store';
import type {
  AppGridState,
  AppFeatureId,
  GridPosition,
  AppBadge,
  GridConfiguration,
  AppPlacement,
  AppIcon,
} from '../types/appGrid';
import { APP_REGISTRY, DEFAULT_APP_ORDER } from '../config/appRegistry';

// Storage keys
const STORAGE_KEYS = {
  GRID_LAYOUT: '@nestquest:grid_layout',
  DOCK_APPS: '@nestquest:dock_apps',
  USER_PREFERENCES: '@nestquest:grid_preferences',
} as const;

/**
 * Convert appRegistry format to AppIcon format for Redux state
 */
const convertRegistryToAppIcons = (): Record<AppFeatureId, AppIcon> => {
  const apps: Partial<Record<AppFeatureId, AppIcon>> = {};

  APP_REGISTRY.forEach(app => {
    apps[app.id as AppFeatureId] = {
      id: app.id as AppFeatureId,
      label: app.name.split(':')[1] || app.id, // Extract label from i18n key
      i18nKey: app.name,
      icon: {
        type: 'vector',
        name: app.icon,
        family: app.iconLibrary,
      },
      route: app.route,
      color: app.color,
      gradient: undefined, // Can add gradients later if needed
      requiredLevel: app.unlockLevel,
      isPremium: app.isPremium,
      isNew: app.isNew,
    };
  });

  return apps as Record<AppFeatureId, AppIcon>;
};

// Default grid placements (4x6 portrait layout)
const createDefaultPlacements = (): AppPlacement[] => {
  const placements: AppPlacement[] = [];
  const appIds = DEFAULT_APP_ORDER as AppFeatureId[];

  appIds.forEach((appId, index) => {
    const row = Math.floor(index / 4);
    const column = index % 4;

    // Find app in registry to get unlock level
    const appConfig = APP_REGISTRY.find(app => app.id === appId);
    const isLocked = appConfig ? appConfig.unlockLevel > 1 : false;

    // First 6 rows (24 apps) are on main page
    placements.push({
      appId,
      position: { row, column },
      isVisible: row < 6,
      isLocked,
      isDocked: false,
    });
  });

  return placements;
};

// Create initial state
const apps = convertRegistryToAppIcons();
const placements = createDefaultPlacements();

// Debug initial state creation
console.log('🔧 [appGridSlice] Initializing app grid state');
console.log('🔧 [appGridSlice] Apps created:', Object.keys(apps).length);
console.log('🔧 [appGridSlice] Placements created:', placements.length);
console.log('🔧 [appGridSlice] Visible placements:', placements.filter(p => p.isVisible && !p.isDocked).length);
console.log('🔧 [appGridSlice] Sample placement:', placements[0]);

// Initial state
const initialState: AppGridState = {
  apps,
  placements,
  badges: {},
  grid: {
    rows: 6,
    columns: 4,
    spacing: 16,
    iconSize: 64,
    cornerRadius: 16,
    showLabels: true,
    editMode: false,
  },
  dock: {
    maxItems: 4,
    appIds: ['tasks', 'calendar', 'chat', 'family'],
  },
  drag: {
    isDragging: false,
    draggedAppId: null,
    draggedFrom: null,
    hoveredPosition: null,
    offset: { x: 0, y: 0 },
  },
  editMode: {
    isActive: false,
    selectedApps: [],
    isRearranging: false,
    showHiddenApps: false,
  },
  userLevel: 1,
  isPremiumUser: false,
};

// Async thunks
export const loadSavedLayout = createAsyncThunk(
  'appGrid/loadLayout',
  async () => {
    try {
      const [layoutData, dockData, prefsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.GRID_LAYOUT),
        AsyncStorage.getItem(STORAGE_KEYS.DOCK_APPS),
        AsyncStorage.getItem(STORAGE_KEYS.USER_PREFERENCES),
      ]);

      return {
        placements: layoutData ? JSON.parse(layoutData) : null,
        dockApps: dockData ? JSON.parse(dockData) : null,
        preferences: prefsData ? JSON.parse(prefsData) : null,
      };
    } catch (error) {
      console.error('Failed to load saved layout:', error);
      return null;
    }
  }
);

export const saveLayout = createAsyncThunk(
  'appGrid/saveLayout',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const { placements, dock, grid } = state.appGrid;

    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.GRID_LAYOUT, JSON.stringify(placements)),
        AsyncStorage.setItem(STORAGE_KEYS.DOCK_APPS, JSON.stringify(dock.appIds)),
        AsyncStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify({ grid })),
      ]);
    } catch (error) {
      console.error('Failed to save layout:', error);
      throw error;
    }
  }
);

// Slice
const appGridSlice = createSlice({
  name: 'appGrid',
  initialState,
  reducers: {
    // Move app to new position
    moveApp: (state, action: PayloadAction<{
      appId: AppFeatureId;
      to: GridPosition | 'dock';
      from?: GridPosition | 'dock';
    }>) => {
      const { appId, to, from } = action.payload;
      const placement = state.placements.find(p => p.appId === appId);

      if (!placement || placement.isLocked) return;

      // Remove from dock if moving from dock
      if (from === 'dock') {
        state.dock.appIds = state.dock.appIds.filter(id => id !== appId);
        placement.isDocked = false;
      }

      if (to === 'dock') {
        // Add to dock
        if (state.dock.appIds.length < state.dock.maxItems) {
          state.dock.appIds.push(appId);
          placement.isDocked = true;
          placement.isVisible = false;
        }
      } else {
        // Move to grid position
        const targetPlacement = state.placements.find(
          p => p.position.row === to.row && p.position.column === to.column
        );

        if (targetPlacement && targetPlacement.appId !== appId) {
          // Swap positions
          const tempPosition = placement.position;
          placement.position = targetPlacement.position;
          targetPlacement.position = tempPosition;
        } else {
          placement.position = to;
        }

        placement.isDocked = false;
        placement.isVisible = true;
      }
    },

    // Toggle app visibility
    toggleAppVisibility: (state, action: PayloadAction<AppFeatureId>) => {
      const placement = state.placements.find(p => p.appId === action.payload);
      if (placement && !placement.isDocked) {
        placement.isVisible = !placement.isVisible;
      }
    },

    // Update badge
    updateBadge: (state, action: PayloadAction<{
      appId: AppFeatureId;
      badge: AppBadge | null;
    }>) => {
      const { appId, badge } = action.payload;
      if (badge) {
        state.badges[appId] = badge;
      } else {
        delete state.badges[appId];
      }
    },

    // Batch update badges
    updateBadges: (state, action: PayloadAction<Partial<Record<AppFeatureId, AppBadge | null>>>) => {
      Object.entries(action.payload).forEach(([appId, badge]) => {
        if (badge) {
          state.badges[appId as AppFeatureId] = badge;
        } else {
          delete state.badges[appId as AppFeatureId];
        }
      });
    },

    // Edit mode management
    setEditMode: (state, action: PayloadAction<boolean>) => {
      state.editMode.isActive = action.payload;
      state.grid.editMode = action.payload;

      if (!action.payload) {
        // Exiting edit mode - clear selections
        state.editMode.selectedApps = [];
        state.editMode.isRearranging = false;
        state.editMode.showHiddenApps = false;
      }
    },

    // Select/deselect app in edit mode
    toggleAppSelection: (state, action: PayloadAction<AppFeatureId>) => {
      const appId = action.payload;
      const selectedIndex = state.editMode.selectedApps.indexOf(appId);

      if (selectedIndex > -1) {
        // Remove if already selected
        state.editMode.selectedApps = state.editMode.selectedApps.filter(id => id !== appId);
      } else {
        // Add if not selected
        state.editMode.selectedApps.push(appId);
      }
    },

    // Clear all selections
    clearSelections: (state) => {
      state.editMode.selectedApps = [];
    },

    // Delete selected apps (hide them)
    deleteSelectedApps: (state) => {
      state.editMode.selectedApps.forEach(appId => {
        const placement = state.placements.find(p => p.appId === appId);
        if (placement) {
          placement.isVisible = false;
          placement.isDocked = false;
        }
        // Remove from dock if present
        state.dock.appIds = state.dock.appIds.filter(id => id !== appId);
      });
      state.editMode.selectedApps = [];
    },

    // Dock management
    addToDock: (state, action: PayloadAction<AppFeatureId>) => {
      const appId = action.payload;
      if (!state.dock.appIds.includes(appId) &&
          state.dock.appIds.length < state.dock.maxItems) {
        state.dock.appIds.push(appId);

        const placement = state.placements.find(p => p.appId === appId);
        if (placement) {
          placement.isDocked = true;
          placement.isVisible = false;
        }
      }
    },

    removeFromDock: (state, action: PayloadAction<AppFeatureId>) => {
      const appId = action.payload;
      state.dock.appIds = state.dock.appIds.filter(id => id !== appId);

      const placement = state.placements.find(p => p.appId === appId);
      if (placement) {
        placement.isDocked = false;
        placement.isVisible = true;
      }
    },

    reorderDock: (state, action: PayloadAction<AppFeatureId[]>) => {
      state.dock.appIds = action.payload.slice(0, state.dock.maxItems);
    },

    // Grid configuration
    updateGridConfig: (state, action: PayloadAction<Partial<GridConfiguration>>) => {
      state.grid = { ...state.grid, ...action.payload };
    },

    // Drag and drop state
    setDragState: (state, action: PayloadAction<Partial<AppGridState['drag']>>) => {
      state.drag = { ...state.drag, ...action.payload };
    },

    startDragging: (state, action: PayloadAction<{
      appId: AppFeatureId;
      from: GridPosition | 'dock';
    }>) => {
      state.drag = {
        isDragging: true,
        draggedAppId: action.payload.appId,
        draggedFrom: action.payload.from,
        hoveredPosition: null,
        offset: { x: 0, y: 0 },
      };
    },

    updateDragOffset: (state, action: PayloadAction<{ x: number; y: number }>) => {
      state.drag.offset = action.payload;
    },

    setHoveredPosition: (state, action: PayloadAction<GridPosition | 'dock' | null>) => {
      state.drag.hoveredPosition = action.payload;
    },

    endDragging: (state) => {
      state.drag = {
        isDragging: false,
        draggedAppId: null,
        draggedFrom: null,
        hoveredPosition: null,
        offset: { x: 0, y: 0 },
      };
    },

    // User level and unlocking
    setUserLevel: (state, action: PayloadAction<number>) => {
      const newLevel = action.payload;
      state.userLevel = newLevel;

      // Unlock apps based on level
      state.placements.forEach(placement => {
        const app = state.apps[placement.appId];
        if (app.requiredLevel && app.requiredLevel <= newLevel) {
          placement.isLocked = false;
        } else if (app.requiredLevel && app.requiredLevel > newLevel) {
          placement.isLocked = true;
        }
      });
    },

    unlockApp: (state, action: PayloadAction<AppFeatureId>) => {
      const placement = state.placements.find(p => p.appId === action.payload);
      if (placement) {
        placement.isLocked = false;
      }
    },

    setPremiumStatus: (state, action: PayloadAction<boolean>) => {
      state.isPremiumUser = action.payload;

      // Unlock premium apps if user is premium
      if (action.payload) {
        state.placements.forEach(placement => {
          const app = state.apps[placement.appId];
          if (app.isPremium) {
            placement.isLocked = false;
          }
        });
      }
    },

    // Reset layout
    resetLayout: (state) => {
      console.log('🔄 [appGridSlice] Resetting layout to defaults');
      state.placements = createDefaultPlacements();
      state.dock.appIds = ['tasks', 'calendar', 'chat', 'family'];
      state.badges = {};
      state.editMode = {
        isActive: false,
        selectedApps: [],
        isRearranging: false,
        showHiddenApps: false,
      };
    },

    // Force reinitialize - useful for debugging
    forceReinitialize: (state) => {
      console.log('🔄 [appGridSlice] Force reinitializing entire state');
      const newApps = convertRegistryToAppIcons();
      const newPlacements = createDefaultPlacements();

      state.apps = newApps;
      state.placements = newPlacements;
      state.badges = {};
      state.dock.appIds = ['tasks', 'calendar', 'chat', 'family'];
      state.editMode = {
        isActive: false,
        selectedApps: [],
        isRearranging: false,
        showHiddenApps: false,
      };
      state.userLevel = 1;
      state.isPremiumUser = false;

      console.log('✅ [appGridSlice] Reinitialized with apps:', Object.keys(newApps).length);
      console.log('✅ [appGridSlice] Reinitialized with placements:', newPlacements.length);
    },

    // Batch operations
    rearrangeApps: (state, action: PayloadAction<AppPlacement[]>) => {
      state.placements = action.payload;
    },

    // Show/hide hidden apps in edit mode
    toggleHiddenApps: (state) => {
      state.editMode.showHiddenApps = !state.editMode.showHiddenApps;
    },
  },

  extraReducers: (builder) => {
    builder
      // Load saved layout
      .addCase(loadSavedLayout.fulfilled, (state, action) => {
        if (action.payload) {
          const { placements, dockApps, preferences } = action.payload;

          if (placements) {
            state.placements = placements;
          }

          if (dockApps) {
            state.dock.appIds = dockApps;
          }

          if (preferences?.grid) {
            state.grid = { ...state.grid, ...preferences.grid };
          }
        }
      })
      // Save layout success
      .addCase(saveLayout.fulfilled, (state) => {
        // Could show a success indicator
        console.log('Layout saved successfully');
      })
      .addCase(saveLayout.rejected, (state, action) => {
        console.error('Failed to save layout:', action.error);
      });
  },
});

// Actions
export const {
  moveApp,
  toggleAppVisibility,
  updateBadge,
  updateBadges,
  setEditMode,
  toggleAppSelection,
  clearSelections,
  deleteSelectedApps,
  addToDock,
  removeFromDock,
  reorderDock,
  updateGridConfig,
  setDragState,
  startDragging,
  updateDragOffset,
  setHoveredPosition,
  endDragging,
  setUserLevel,
  unlockApp,
  setPremiumStatus,
  resetLayout,
  forceReinitialize,
  rearrangeApps,
  toggleHiddenApps,
} = appGridSlice.actions;

// Selectors
export const selectApps = (state: RootState) => state.appGrid.apps;

export const selectVisibleApps = (state: RootState) =>
  state.appGrid.placements
    .filter(p => p.isVisible && !p.isDocked)
    .map(placement => ({
      ...state.appGrid.apps[placement.appId],
      placement,
    }));

export const selectDockApps = (state: RootState) =>
  state.appGrid.dock.appIds.map(id => ({
    ...state.appGrid.apps[id],
    placement: state.appGrid.placements.find(p => p.appId === id),
  }));

export const selectAppBadge = (appId: AppFeatureId) => (state: RootState) =>
  state.appGrid.badges[appId];

export const selectAllBadges = (state: RootState) => state.appGrid.badges;

export const selectIsEditMode = (state: RootState) =>
  state.appGrid.editMode.isActive;

export const selectEditModeState = (state: RootState) => state.appGrid.editMode;

export const selectDragState = (state: RootState) => state.appGrid.drag;

export const selectGridConfig = (state: RootState) => state.appGrid.grid;

export const selectCanMoveApp = (appId: AppFeatureId) => (state: RootState) => {
  const placement = state.appGrid.placements.find(p => p.appId === appId);
  return placement ? !placement.isLocked : false;
};

export const selectIsAppLocked = (appId: AppFeatureId) => (state: RootState) => {
  const placement = state.appGrid.placements.find(p => p.appId === appId);
  return placement ? placement.isLocked : false;
};

export const selectAppByPosition = (position: GridPosition) => (state: RootState) => {
  const placement = state.appGrid.placements.find(
    p => p.position.row === position.row &&
        p.position.column === position.column &&
        p.isVisible
  );

  return placement ? state.appGrid.apps[placement.appId] : null;
};

export const selectHiddenApps = (state: RootState) =>
  state.appGrid.placements
    .filter(p => !p.isVisible && !p.isDocked)
    .map(p => state.appGrid.apps[p.appId]);

export const selectSelectedApps = (state: RootState) =>
  state.appGrid.editMode.selectedApps;

export const selectUserLevel = (state: RootState) => state.appGrid.userLevel;

export const selectIsPremiumUser = (state: RootState) => state.appGrid.isPremiumUser;

// Export reducer
export default appGridSlice.reducer;