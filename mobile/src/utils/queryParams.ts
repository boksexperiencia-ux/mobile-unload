/**
 * Query Params Utility
 *
 * Utilities for safely extracting query parameters from deep links.
 * QueryParams can be string | string[] | undefined, so we need type guards.
 */

import { ParsedURL } from 'expo-linking';

export type QueryParams = Record<string, string | string[] | undefined>;

/**
 * Get a single string value from query params
 * If the param is an array, returns the first element
 */
export function getStringParam(
  params: QueryParams,
  key: string
): string | undefined {
  const value = params[key];
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && value.length > 0) return value[0];
  return undefined;
}

/**
 * Get a string array from query params
 * If the param is a single string, returns it as an array
 */
export function getStringArrayParam(
  params: QueryParams,
  key: string
): string[] {
  const value = params[key];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return [value];
  return [];
}

/**
 * Get a number value from query params
 * Returns undefined if the param is not a valid number
 */
export function getNumberParam(
  params: QueryParams,
  key: string
): number | undefined {
  const value = getStringParam(params, key);
  if (!value) return undefined;

  const num = Number(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Get a boolean value from query params
 * Treats 'true', '1', 'yes' as true, everything else as false
 */
export function getBooleanParam(
  params: QueryParams,
  key: string,
  defaultValue: boolean = false
): boolean {
  const value = getStringParam(params, key);
  if (!value) return defaultValue;

  return ['true', '1', 'yes'].includes(value.toLowerCase());
}

/**
 * Convert QueryParams to a safe Record<string, string>
 * Takes first value of arrays, removes undefined values
 */
export function toStringRecord(params: QueryParams): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') {
      result[key] = value;
    } else if (Array.isArray(value) && value.length > 0) {
      result[key] = value[0];
    }
    // Skip undefined values
  }

  return result;
}

/**
 * Check if a query param exists
 */
export function hasParam(params: QueryParams, key: string): boolean {
  const value = params[key];
  return value !== undefined && value !== null && value !== '';
}

/**
 * Get all keys from query params
 */
export function getParamKeys(params: QueryParams): string[] {
  return Object.keys(params);
}
