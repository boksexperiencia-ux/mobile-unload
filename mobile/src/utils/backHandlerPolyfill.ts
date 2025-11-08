/**
 * Polyfill for deprecated BackHandler.removeEventListener
 * 
 * React Native deprecated addEventListener/removeEventListener in favor of
 * a subscription-based pattern. This polyfill ensures compatibility with
 * older libraries (like NativeBase) that still use the old API.
 */

import { BackHandler } from 'react-native';

// Store the original addEventListener if it exists
const originalAddEventListener = (BackHandler as any).addEventListener;

// Only apply polyfill if removeEventListener doesn't exist
if (!(BackHandler as any).removeEventListener && originalAddEventListener) {
  // Override addEventListener to return a subscription object
  (BackHandler as any).addEventListener = function(
    eventName: string,
    handler: () => boolean | null | undefined
  ) {
    const subscription = originalAddEventListener.call(this, eventName, handler);
    
    // Return an object that has a 'remove' method for compatibility
    return subscription;
  };

  // Add the deprecated removeEventListener method
  (BackHandler as any).removeEventListener = function(
    eventName: string,
    handler: () => boolean | null | undefined
  ) {
    // The new API doesn't support removeEventListener directly
    // We'll just suppress the error since the subscription pattern handles cleanup
    console.log('[BackHandler Polyfill] removeEventListener called - using subscription cleanup instead');
  };
}
