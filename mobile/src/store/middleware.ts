import { Middleware } from '@reduxjs/toolkit';
import NetInfo from '@react-native-community/netinfo';
import { offlineQueue } from '../services/storage/offlineQueue';
import { setOnlineStatus, updateQueueStats, startSync } from './syncSlice';

// Helper type for actions with type property
interface ActionWithType {
  type: string;
}

// Type guard for action with type
function isActionWithType(action: unknown): action is ActionWithType {
  return typeof action === 'object' && action !== null && 'type' in action;
}

// Local storage middleware for immediate persistence and sync queue management
 
export const localStorageMiddleware: Middleware = (store: any) => (next) => (action) => {
    const result = next(action);

    // Actions that should trigger immediate local storage updates and potential sync
    const persistActions = [
      'budget/createTransaction/fulfilled',
      'budget/updateTransaction/fulfilled',
      'budget/deleteTransaction/fulfilled',
      'missions/createMission/fulfilled',
      'missions/updateMissionStatus/fulfilled',
      'missions/completeMission/fulfilled',
      'calendar/createEvent/fulfilled',
      'calendar/updateEvent/fulfilled',
      'calendar/deleteEvent/fulfilled',
      'family/addFamilyMember/fulfilled',
      'family/updateFamilyMember/fulfilled',
      'family/removeFamilyMember/fulfilled',
    ];

    if (isActionWithType(action) && persistActions.includes(action.type)) {
      // Data is already persisted by the local services
      if (__DEV__) {
        console.log('Local storage updated for action:', action.type);
      }

      // Update queue stats after local changes
      store.dispatch(updateQueueStats());

      // Check if we should auto-sync (async operation handled separately)
      const state = store.getState();

      // Handle async network check without blocking the middleware
      NetInfo.fetch().then(netInfo => {
        if (netInfo.isConnected &&
          state.sync.settings.autoSync &&
          !state.sync.status.isSyncing &&
          state.sync.queueStats.pending > 0) {
          // Auto-sync if conditions are met
          store.dispatch(startSync());
        }
      }).catch(error => {
        if (__DEV__) {
          console.warn('Failed to check network status:', error);
        }
      });
    }

    return result;
  };

// Optimistic update middleware for better UX
export const optimisticUpdateMiddleware: Middleware =
  (_store) => (next) => (action) => {
    // For create/update actions, we can apply optimistic updates
    // The local services already handle this, but this middleware can add additional logic

    if (isActionWithType(action) && action.type.endsWith('/pending')) {
      // Handle optimistic updates for pending actions
      const baseType = action.type.replace('/pending', '');

      switch (baseType) {
        case 'budget/createTransaction':
          // Optimistic update is handled by the local service
          break;
        case 'missions/createMission':
          // Optimistic update is handled by the local service
          break;
        case 'calendar/createEvent':
          // Optimistic update is handled by the local service
          break;
        default:
          break;
      }
    }

    return next(action);
  };

// Network monitoring middleware
 
export const networkMiddleware: Middleware = (store: any) => {
    // Set up network listener on first action
    let listenerSetup = false;

    return (next) => (action) => {
      if (!listenerSetup) {
        listenerSetup = true;

        // Monitor network status changes
        NetInfo.addEventListener(state => {
          const wasOnline = store.getState().sync.status.isOnline;
          const isOnline = state.isConnected || false;

          if (wasOnline !== isOnline) {
            store.dispatch(setOnlineStatus(isOnline));

            // If coming online and auto-sync is enabled, start sync
            if (isOnline &&
              store.getState().sync.settings.autoSync &&
              !store.getState().sync.status.isSyncing &&
              store.getState().sync.queueStats.pending > 0) {
              store.dispatch(startSync());
            }
          }
        });

        // Initialize network status
        NetInfo.fetch().then(state => {
          store.dispatch(setOnlineStatus(state.isConnected || false));
        });
      }

      return next(action);
    };
  };

// Logging middleware for development
export const loggingMiddleware: Middleware =
  (store) => (next) => (action) => {
    if (__DEV__) {
      const actionType = isActionWithType(action) ? action.type : 'unknown';
      console.group(`Action: ${actionType}`);
      console.log('Previous State:', store.getState());
      console.log('Action:', action);

      const result = next(action);

      console.log('Next State:', store.getState());
      console.groupEnd();

      return result;
    }

    return next(action);
  };
