/**
 * BackHandler Polyfill for React Native 0.80+
 *
 * In React Native 0.80+, BackHandler.removeEventListener was removed.
 * Instead, addEventListener returns a subscription object with a remove() method.
 *
 * This polyfill adds back the removeEventListener method for compatibility
 * with libraries like NativeBase that still use the old API.
 */
import { BackHandler, NativeEventSubscription } from 'react-native';

// Store subscriptions by callback function
const subscriptionMap = new WeakMap<() => boolean, NativeEventSubscription>();

// Store the original addEventListener
const originalAddEventListener = BackHandler.addEventListener.bind(BackHandler);

// Patch addEventListener to track subscriptions
BackHandler.addEventListener = (eventName: string, handler: () => boolean): NativeEventSubscription => {
  const subscription = originalAddEventListener(eventName, handler);
  subscriptionMap.set(handler, subscription);
  return subscription;
};

// Add removeEventListener polyfill if it doesn't exist
if (typeof (BackHandler as { removeEventListener?: unknown }).removeEventListener !== 'function') {
  (BackHandler as { removeEventListener: (eventName: string, handler: () => boolean) => void }).removeEventListener = (
    eventName: string,
    handler: () => boolean
  ): void => {
    const subscription = subscriptionMap.get(handler);
    if (subscription) {
      subscription.remove();
      subscriptionMap.delete(handler);
    }
  };
}

export default BackHandler;
