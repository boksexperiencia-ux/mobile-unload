import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Feature slices
import authSlice from '../features/auth/store/authSlice';
import budgetSlice from '../features/budget/store/budgetSlice';
import sharedWalletSlice from '../features/budget/store/sharedWalletSlice';
import calendarSlice from '../features/calendar/store/calendarSlice';
import chatSlice from '../features/chat/store/chatSlice';
import missionSlice from '../features/missions/store/missionSlice';
import familySlice from '../features/family/store/familySlice';
import gamificationSlice from '../features/gamification/store/gamificationSlice';
import healthSlice from '../features/health/store/healthSlice';
import mealsSlice from '../features/meals/store/mealsSlice';
import monetizationSlice from '../features/monetization/store/monetizationSlice';
import activitiesSlice from '../features/activities/store/activitiesSlice';
import appGridSlice from '../features/dashboard/store/appGridSlice';
import syncSlice from './syncSlice';

// App middlewares
import {
  localStorageMiddleware,
  optimisticUpdateMiddleware,
  networkMiddleware,
  // ⛔ we intentionally do NOT import loggingMiddleware anymore
  // loggingMiddleware,
} from './middleware';

// ✅ NEW lightweight logger that won't blow up Expo logs
import { lightweightLoggerMiddleware } from './lightweightLoggerMiddleware';

// Feature-specific middlewares
import { appGridMiddleware } from '../features/dashboard/store/appGridMiddleware';

// 1. PERSIST CONFIG
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: [
    'auth',
    'budget',
    'sharedWallet',
    'calendar',
    'missions',
    'family',
    'gamification',
    'chat',
    'health',
    'meals',
    'monetization',
    'activities',
    'appGrid',
    'sync',
  ],
};

// 2. ROOT REDUCER (plain non-persisted)
const rootReducer = combineReducers({
  auth: authSlice,
  budget: budgetSlice,
  sharedWallet: sharedWalletSlice,
  calendar: calendarSlice,
  chat: chatSlice,
  missions: missionSlice,
  family: familySlice,
  gamification: gamificationSlice,
  health: healthSlice,
  meals: mealsSlice,
  monetization: monetizationSlice,
  activities: activitiesSlice,
  appGrid: appGridSlice,
  sync: syncSlice,
});

// 3. EXPORTED STATE TYPE (✅ important change)
// Use rootReducer instead of store.getState() so we don't create a circular type.
export type RootState = ReturnType<typeof rootReducer>;

// 4. PERSISTED REDUCER (this is what we actually pass to the store)
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 5. BUILD MIDDLEWARE ARRAYS WITH EXPLICIT TYPES
// These are arrays of Redux middlewares. We don't need super-strong typing here.
// Giving them explicit types prevents TypeScript from trying to recursively
// inspect and infer everything (which caused your 7022 + 7023 errors).

const baseMiddleware: any[] = [
  localStorageMiddleware,
  optimisticUpdateMiddleware,
  networkMiddleware,
  appGridMiddleware,
];

const devMiddleware: any[] = __DEV__
  ? [...baseMiddleware, lightweightLoggerMiddleware]
  : baseMiddleware;

// 6. CREATE STORE
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(devMiddleware),
  devTools: __DEV__,
});

// 7. PERSISTOR
export const persistor = persistStore(store);

// 8. EXPORTED DISPATCH TYPE
// Now that store exists, we can safely derive AppDispatch.
export type AppDispatch = typeof store.dispatch;

// 9. TYPED HOOKS
// Export pre-typed versions of useDispatch and useSelector for better TypeScript support
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
