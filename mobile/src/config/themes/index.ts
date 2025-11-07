/**
 * Theme System - Pro & Play Modes
 *
 * Exports theme configurations for both Pro (efficiency-focused)
 * and Play (engagement-focused) modes.
 */

export { proTheme, type ProTheme } from './proTheme';
export { playTheme, type PlayTheme } from './playTheme';

export type Theme = typeof import('./proTheme').proTheme | typeof import('./playTheme').playTheme;
export type ThemeMode = 'pro' | 'play';
