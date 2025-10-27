import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';


// Import feature slices
import authSlice from '../features/auth/store/authSlice';
import budgetSlice from '../features/budget/store/budgetSlice';
import sharedWalletSlice from '../features/budget/store/sharedWalletSlice';
import calendarSlice from '../features/calendar/store/calendarSlice';
import chatSlice from '../features/chat/store/chatSlice';
import missionSlice from '../features/missions/store/missionSlice';
import familySlice from '../features/family/store/familySlice';
import gamificationSlice from '../features/gamification/store/gamificationSlice';
import syncSlice from './syncSlice';

// Import middleware
import { localStorageMiddleware, optimisticUpdateMiddleware, networkMiddleware, loggingMiddleware } from './middleware';

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'budget', 'sharedWallet', 'calendar', 'missions', 'family', 'gamification', 'chat', 'sync'], // Only persist these slices
};

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  budget: budgetSlice,
  sharedWallet: sharedWalletSlice,
  calendar: calendarSlice,
  chat: chatSlice,
  missions: missionSlice,
  family: familySlice,
  gamification: gamificationSlice,
  sync: syncSlice,
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    })
    .concat(localStorageMiddleware)
    .concat(optimisticUpdateMiddleware)
    .concat(networkMiddleware)
    .concat(loggingMiddleware),
  devTools: __DEV__,
});

// Create persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;