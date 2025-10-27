import Constants from 'expo-constants';
import { z } from 'zod';

const envSchema = z.object({
  APP_NAME: z.string(),
  APP_VERSION: z.string(),
  ENABLE_DEV_TOOLS: z.string().transform(val => val === 'true'),
  ENABLE_ANALYTICS: z.string().transform(val => val === 'true'),
});

const rawEnv = {
  APP_NAME: Constants.expoConfig?.extra?.appName || 'NestQuest Mobile',
  APP_VERSION: Constants.expoConfig?.extra?.appVersion || '1.0.0',
  ENABLE_DEV_TOOLS: Constants.expoConfig?.extra?.enableDevTools || 'true',
  ENABLE_ANALYTICS: Constants.expoConfig?.extra?.enableAnalytics || 'false',
};

export const env = envSchema.parse(rawEnv);
