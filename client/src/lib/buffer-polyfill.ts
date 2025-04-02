/**
 * Buffer Polyfill for browser environments
 * This polyfill helps ethers.js and other libraries that expect Node.js Buffer to be available
 */

// Import our browser-compatible buffer utility functions
import { stringToBytes, bytesToString, hexToBytes, bytesToHex } from './buffer-utils';

// Create a simplified Buffer-like class that wraps Uint8Array
class BufferPolyfill extends Uint8Array {
  // Static methods that mimic Buffer
  static from(data: string | ArrayBuffer | ArrayLike<number>, encoding?: string): BufferPolyfill {
    if (typeof data === 'string') {
      if (encoding === 'hex') {
        return new BufferPolyfill(hexToBytes(data));
      } else if (encoding === 'base64') {
        // Use built-in base64 decoding
        const binary = atob(data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        return new BufferPolyfill(bytes);
      } else {
        // Default to UTF-8
        return new BufferPolyfill(stringToBytes(data));
      }
    } else if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
      return new BufferPolyfill(data);
    }
    return new BufferPolyfill(Uint8Array.from(data));
  }

  // Override toString to mimic Buffer.toString()
  toString(encoding?: string): string {
    if (encoding === 'hex') {
      return bytesToHex(this);
    } else if (encoding === 'base64') {
      // Use built-in base64 encoding
      const binary = Array.from(this)
        .map(byte => String.fromCharCode(byte))
        .join('');
      return btoa(binary);
    } else {
      // Default to UTF-8
      return bytesToString(this);
    }
  }
}

// Attempt to provide a global Buffer polyfill if needed
// This is wrapped in try-catch to prevent issues if Buffer is already defined
// or if window/global is not available
try {
  if (typeof window !== 'undefined') {
    // Browser environment
    if (!window.Buffer) {
      (window as any).Buffer = BufferPolyfill;
    }
  } else if (typeof global !== 'undefined') {
    // Node-like environment
    if (!global.Buffer) {
      (global as any).Buffer = BufferPolyfill;
    }
  }
} catch (e) {
  console.warn('Failed to polyfill Buffer:', e);
}

export default BufferPolyfill;