// src/store/lightweightLoggerMiddleware.ts
import type { Middleware } from '@reduxjs/toolkit';
import type { RootState, AppDispatch } from './index';

// Helper to avoid blasting huge nested objects through console.log.
function summarize(value: any) {
  if (Array.isArray(value)) {
    return `[Array(${value.length})]`;
  }

  if (value && typeof value === 'object') {
    return `{ ${Object.keys(value).join(', ')} }`;
  }

  return value;
}

// Explicitly type the middleware with our store's dispatch/state.
// This makes `action` be `any` instead of `unknown` for logging purposes.
export const lightweightLoggerMiddleware: Middleware<
  {},            // no extra middleware options
  RootState,     // state type
  AppDispatch    // dispatch type
> = (_store) => (next) => (action) => {
  if (__DEV__) {
    try {
      // Since `action` is still structurally unknown to TS, we can safely
      // treat it as any just for logging/inspection:
      const a: any = action;

      const payloadSummary =
        'payload' in a ? summarize(a.payload) : undefined;

      if (payloadSummary !== undefined) {
        console.log(`[REDUX] ${a.type}`, payloadSummary);
      } else {
        console.log(`[REDUX] ${a.type}`);
      }
    } catch (err) {
      console.warn(
        'lightweightLoggerMiddleware failed to log action:',
        err
      );
    }
  }

  return next(action);
};
