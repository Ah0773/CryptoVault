/**
 * Buffer Polyfill
 * 
 * This module provides buffer polyfill for the browser environment,
 * which is necessary for Ethereum libraries like ethers.js.
 */

import { trackError } from './monitoring';

// Add buffer to window object
function setupBufferPolyfill() {
  try {
    // Skip if buffer already exists (e.g., in Node environment)
    if (typeof window !== 'undefined' && !(window as any).Buffer) {
      // Import the buffer module asynchronously
      import('buffer').then(({ Buffer }) => {
        // Add Buffer to the global scope
        (window as any).Buffer = Buffer;
        console.log('[Buffer Polyfill] Buffer successfully added to window object');
      }).catch(error => {
        console.error('[Buffer Polyfill] Failed to load buffer module:', error);
      });
    }
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-polyfill',
      action: 'setup'
    });
    console.error('[Buffer Polyfill] Error setting up buffer polyfill:', error);
  }
}

// Setup polyfill immediately when this module is imported
setupBufferPolyfill();

// Export the setup function in case it needs to be called again
export default setupBufferPolyfill;