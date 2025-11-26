/**
 * Redux DevTools Action and State Sanitizers
 *
 * Sanitizes sensitive data from Redux DevTools to prevent
 * accidental exposure of credentials, tokens, and PII.
 */

import type { AnyAction } from '@reduxjs/toolkit';

// Patterns to identify sensitive field names
const SENSITIVE_FIELD_PATTERNS = [
  /password/i,
  /token/i,
  /secret/i,
  /credential/i,
  /apiKey/i,
  /api_key/i,
  /accessToken/i,
  /access_token/i,
  /refreshToken/i,
  /refresh_token/i,
  /idToken/i,
  /id_token/i,
  /authToken/i,
  /auth_token/i,
  /sessionToken/i,
  /session_token/i,
  /bearer/i,
  /authorization/i,
  /ssn/i,
  /socialSecurity/i,
  /creditCard/i,
  /credit_card/i,
  /cardNumber/i,
  /card_number/i,
  /cvv/i,
  /cvc/i,
  /pin/i,
  /bankAccount/i,
  /bank_account/i,
  /routingNumber/i,
  /routing_number/i,
];

// Action types that may contain sensitive payloads
const SENSITIVE_ACTION_PATTERNS = [
  /auth\/login/i,
  /auth\/signup/i,
  /auth\/register/i,
  /auth\/setCredentials/i,
  /auth\/setToken/i,
  /auth\/refresh/i,
  /password/i,
  /biometric/i,
];

const REDACTED = '[REDACTED]';

/**
 * Check if a field name matches any sensitive pattern
 */
function isSensitiveField(fieldName: string): boolean {
  return SENSITIVE_FIELD_PATTERNS.some((pattern) => pattern.test(fieldName));
}

/**
 * Check if an action type matches any sensitive pattern
 */
function isSensitiveAction(actionType: string): boolean {
  return SENSITIVE_ACTION_PATTERNS.some((pattern) => pattern.test(actionType));
}

/**
 * Recursively sanitize an object, redacting sensitive fields
 */
function sanitizeObject(obj: unknown, depth = 0): unknown {
  // Prevent infinite recursion
  if (depth > 10) {
    return '[MAX_DEPTH_EXCEEDED]';
  }

  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item, depth + 1));
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (isSensitiveField(key)) {
      sanitized[key] = REDACTED;
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value, depth + 1);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Action sanitizer for Redux DevTools
 * Redacts sensitive data from action payloads before sending to DevTools
 */
export function actionSanitizer(action: AnyAction): AnyAction {
  // For sensitive actions, redact the entire payload
  if (isSensitiveAction(action.type)) {
    return {
      ...action,
      payload: REDACTED,
      meta: action.meta ? { ...action.meta, sanitized: true } : { sanitized: true },
    };
  }

  // For other actions, recursively sanitize the payload
  if (action.payload !== undefined) {
    return {
      ...action,
      payload: sanitizeObject(action.payload),
    };
  }

  return action;
}

/**
 * State sanitizer for Redux DevTools
 * Redacts sensitive data from state snapshots before sending to DevTools
 */
export function stateSanitizer(state: unknown): unknown {
  if (!state || typeof state !== 'object') {
    return state;
  }

  const sanitizedState: Record<string, unknown> = {};

  for (const [sliceName, sliceState] of Object.entries(
    state as Record<string, unknown>
  )) {
    // Special handling for auth slice - always sanitize tokens
    if (sliceName === 'auth' && sliceState && typeof sliceState === 'object') {
      sanitizedState[sliceName] = sanitizeAuthState(
        sliceState as Record<string, unknown>
      );
    } else {
      sanitizedState[sliceName] = sanitizeObject(sliceState);
    }
  }

  return sanitizedState;
}

/**
 * Special sanitizer for auth state - more aggressive redaction
 */
function sanitizeAuthState(authState: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(authState)) {
    // Always redact these fields in auth state
    if (
      key === 'token' ||
      key === 'accessToken' ||
      key === 'refreshToken' ||
      key === 'idToken' ||
      key === 'sessionToken' ||
      key === 'credentials'
    ) {
      sanitized[key] = value ? REDACTED : null;
    } else if (key === 'user' && value && typeof value === 'object') {
      // Sanitize user object but keep non-sensitive fields visible
      sanitized[key] = sanitizeUserObject(value as Record<string, unknown>);
    } else {
      sanitized[key] = sanitizeObject(value);
    }
  }

  return sanitized;
}

/**
 * Sanitize user object - keep useful debug info but redact sensitive data
 */
function sanitizeUserObject(user: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(user)) {
    // Keep these fields visible for debugging
    if (
      key === 'id' ||
      key === 'familyId' ||
      key === 'role' ||
      key === 'displayName' ||
      key === 'firstName' ||
      key === 'isVerified' ||
      key === 'createdAt' ||
      key === 'updatedAt'
    ) {
      sanitized[key] = value;
    }
    // Partially redact email (show domain only)
    else if (key === 'email' && typeof value === 'string') {
      const atIndex = value.indexOf('@');
      if (atIndex > 0) {
        sanitized[key] = `***@${value.slice(atIndex + 1)}`;
      } else {
        sanitized[key] = REDACTED;
      }
    }
    // Redact other potentially sensitive user fields
    else if (isSensitiveField(key)) {
      sanitized[key] = REDACTED;
    } else {
      sanitized[key] = sanitizeObject(value);
    }
  }

  return sanitized;
}

/**
 * DevTools configuration object with sanitizers
 */
export const devToolsConfig = {
  actionSanitizer,
  stateSanitizer,
  // Limit action history to prevent memory issues
  maxAge: 50,
  // Only connect in development
  shouldHotReload: true,
  // Trace for debugging (can be disabled if too verbose)
  trace: false,
  traceLimit: 25,
};
