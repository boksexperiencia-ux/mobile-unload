import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';

// Feature slices
import authSlice from '../features/auth/store/authSlice';
import budgetSlice from '../features/budget/store/budgetSlice';
import sharedWalletSlice from '../features/budget/store/sharedWalletSlice';
import calendarSlice from '../features/calendar/store/calendarSlice';
import chatSlice from '../features/chat/store/chatSlice';
import missionSlice from '../features/missions/store/missionSlice';
import delegationSlice from '../features/delegation/store/delegationSlice';
import familySlice from '../features/family/store/familySlice';
import gamificationSlice from '../features/gamification/store/gamificationSlice';
import healthSlice from '../features/health/store/healthSlice';
import mealsSlice from '../features/meals/store/mealsSlice';
import mealStatsSlice from '../features/meals/store/mealStatsSlice';
import mealPreferencesSlice from '../features/meals/store/preferencesSlice';
import mentalLoadSlice from '../features/mentalLoad/store/mentalLoadSlice';
import dailyBriefingSlice from '../features/briefing/store/dailyBriefingSlice';
import onboardingSlice from '../features/onboarding/store/onboardingSlice';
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

// DevTools sanitizers for secure debugging
import { devToolsConfig } from './devToolsSanitizers';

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
    'delegation',
    'family',
    'gamification',
    'chat',
    'health',
    'meals',
    'mealStats',
    'mealPreferences',
    'mentalLoad',
    'dailyBriefing',
    'onboarding',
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
  missions: missionSlice, // Keep for backward compatibility during transition
  delegation: delegationSlice,
  family: familySlice,
  gamification: gamificationSlice,
  health: healthSlice,
  meals: mealsSlice,
  mealStats: mealStatsSlice,
  mealPreferences: mealPreferencesSlice,
  mentalLoad: mentalLoadSlice,
  dailyBriefing: dailyBriefingSlice,
  onboarding: onboardingSlice,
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
];

const devMiddleware: any[] = __DEV__
  ? [...baseMiddleware, lightweightLoggerMiddleware]
  : baseMiddleware;

// 6. CREATE STORE
export const store = configureStore({
  reducer: persistedReducer,
  // @ts-expect-error - Type widening issue with concat and custom middleware, works at runtime
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(devMiddleware),
  // Enable DevTools in development with action/state sanitization
  // to prevent sensitive data (tokens, passwords, PII) from being exposed
  // @ts-expect-error - DevToolsEnhancerOptions generic type mismatch, sanitizers work correctly
  devTools: __DEV__ ? devToolsConfig : false,
});

// 7. PERSISTOR
export const persistor = persistStore(store);

// 8. EXPORTED DISPATCH TYPE
// Now that store exists, we can safely derive AppDispatch.
export type AppDispatch = typeof store.dispatch;

// 9. TYPED HOOKS
// These are the hooks you should use throughout the app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
