import Constants from 'expo-constants';
import { z } from 'zod';

const envSchema = z.object({
  APP_NAME: z.string(),
  APP_VERSION: z.string(),
  ENABLE_DEV_TOOLS: z.string().transform(val => val === 'true'),
  ENABLE_ANALYTICS: z.string().transform(val => val === 'true'),
  SENTRY_DSN: z.string().optional(),
  SENTRY_ENABLED: z.string().transform(val => val === 'true'),
  API_BASE_URL: z.string().url().refine(
    (url) => {
      // In production, enforce HTTPS
      if (!__DEV__ && !url.startsWith('https://')) {
        throw new Error('API_BASE_URL must use HTTPS in production');
      }
      return true;
    },
    { message: 'API_BASE_URL must be a valid URL and use HTTPS in production' }
  ),
});

const rawEnv = {
  APP_NAME: Constants.expoConfig?.extra?.appName || 'NestQuest Mobile',
  APP_VERSION: Constants.expoConfig?.extra?.appVersion || '1.0.0',
  ENABLE_DEV_TOOLS: Constants.expoConfig?.extra?.enableDevTools || 'true',
  ENABLE_ANALYTICS: Constants.expoConfig?.extra?.enableAnalytics || 'false',
  SENTRY_DSN: Constants.expoConfig?.extra?.sentryDsn || '',
  SENTRY_ENABLED: Constants.expoConfig?.extra?.sentryEnabled || (!__DEV__ ? 'true' : 'false'),
  API_BASE_URL: Constants.expoConfig?.extra?.apiBaseUrl || (__DEV__ ? 'http://localhost:3000/api' : 'https://api.nestquest.app'),
};

export const env = envSchema.parse(rawEnv);
