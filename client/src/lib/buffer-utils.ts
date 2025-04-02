/**
 * Buffer Utilities
 * 
 * This module provides utility functions for working with buffers in both
 * Node.js and browser environments. These functions are particularly useful
 * for handling binary data in blockchain applications.
 */

import { trackError } from './monitoring';

/**
 * Safely create a Buffer from various input types.
 * This handles both Node.js and browser environments.
 */
export function createBuffer(
  data: string | ArrayBuffer | Uint8Array | number[], 
  encoding?: BufferEncoding
): Uint8Array {
  try {
    // If we have access to Buffer (Node.js or polyfilled), use it
    if (typeof Buffer !== 'undefined') {
      if (typeof data === 'string') {
        return Buffer.from(data, encoding);
      } else if (data instanceof Uint8Array) {
        return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
      } else if (Array.isArray(data)) {
        return Buffer.from(data);
      } else if (data instanceof ArrayBuffer) {
        return Buffer.from(data);
      }
    }
    
    // Fallback for browsers without Buffer
    if (typeof data === 'string') {
      // Convert string to Uint8Array using TextEncoder
      const encoder = new TextEncoder();
      return encoder.encode(data);
    } else if (data instanceof Uint8Array) {
      return data;
    } else if (Array.isArray(data)) {
      return new Uint8Array(data);
    } else if (data instanceof ArrayBuffer) {
      return new Uint8Array(data);
    }
    
    throw new Error('Unsupported data type for buffer creation');
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'createBuffer'
    });
    
    // Return empty buffer as fallback
    return new Uint8Array(0);
  }
}

/**
 * Convert a buffer to a hexadecimal string
 */
export function bufferToHex(buffer: Uint8Array): string {
  try {
    // If we have access to Buffer, use it for performance
    if (typeof Buffer !== 'undefined' && buffer instanceof Buffer) {
      return buffer.toString('hex');
    }
    
    // Fallback for browsers without Buffer
    return Array.from(buffer)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'bufferToHex'
    });
    return '';
  }
}

/**
 * Convert a hexadecimal string to a buffer
 */
export function hexToBuffer(hex: string): Uint8Array {
  try {
    // Ensure the hex string has the correct format
    const formattedHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    // Ensure even length
    const paddedHex = formattedHex.length % 2 === 0 ? formattedHex : `0${formattedHex}`;
    
    // If we have access to Buffer, use it for performance
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(paddedHex, 'hex');
    }
    
    // Fallback for browsers without Buffer
    const bytes = new Uint8Array(paddedHex.length / 2);
    for (let i = 0; i < paddedHex.length; i += 2) {
      bytes[i / 2] = parseInt(paddedHex.substring(i, i + 2), 16);
    }
    return bytes;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'hexToBuffer'
    });
    return new Uint8Array(0);
  }
}

/**
 * Convert a UTF-8 string to a buffer
 */
export function stringToBuffer(text: string): Uint8Array {
  try {
    // If we have access to Buffer, use it
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(text, 'utf8');
    }
    
    // Fallback for browsers without Buffer
    const encoder = new TextEncoder();
    return encoder.encode(text);
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'stringToBuffer'
    });
    return new Uint8Array(0);
  }
}

/**
 * Convert a buffer to a UTF-8 string
 */
export function bufferToString(buffer: Uint8Array): string {
  try {
    // If we have access to Buffer, use it
    if (typeof Buffer !== 'undefined' && buffer instanceof Buffer) {
      return buffer.toString('utf8');
    }
    
    // Fallback for browsers without Buffer
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(buffer);
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'bufferToString'
    });
    return '';
  }
}

/**
 * Convert a buffer to base64 string
 */
export function bufferToBase64(buffer: Uint8Array): string {
  try {
    // If we have access to Buffer, use it
    if (typeof Buffer !== 'undefined' && buffer instanceof Buffer) {
      return buffer.toString('base64');
    }
    
    // Fallback for browsers without Buffer
    if (typeof btoa === 'function') {
      const binary = Array.from(buffer)
        .map(b => String.fromCharCode(b))
        .join('');
      return btoa(binary);
    }
    
    throw new Error('No Base64 encoding function available');
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'bufferToBase64'
    });
    return '';
  }
}

/**
 * Convert a base64 string to a buffer
 */
export function base64ToBuffer(base64: string): Uint8Array {
  try {
    // If we have access to Buffer, use it
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(base64, 'base64');
    }
    
    // Fallback for browsers without Buffer
    if (typeof atob === 'function') {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    
    throw new Error('No Base64 decoding function available');
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'base64ToBuffer'
    });
    return new Uint8Array(0);
  }
}

/**
 * Concatenate multiple buffers into a single buffer
 */
export function concatBuffers(...buffers: Uint8Array[]): Uint8Array {
  try {
    // Calculate total length
    const totalLength = buffers.reduce((acc, buf) => acc + buf.byteLength, 0);
    
    // Create a new buffer and copy the data
    const result = new Uint8Array(totalLength);
    let offset = 0;
    
    for (const buffer of buffers) {
      result.set(buffer, offset);
      offset += buffer.byteLength;
    }
    
    return result;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'buffer-utils',
      action: 'concatBuffers'
    });
    return new Uint8Array(0);
  }
}

/**
 * Compare two buffers for equality
 */
export function buffersEqual(a: Uint8Array, b: Uint8Array): boolean {
  try {
    if (a.byteLength !== b.byteLength) {
      return false;
    }
    
    for (let i = 0; i < a.byteLength; i++) {
      if (a[i] !== b[i]) {
        return false;
      }
    }
    
    return true;
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'buffer-utils',
      action: 'buffersEqual'
    });
    return false;
  }
}

export default {
  createBuffer,
  bufferToHex,
  hexToBuffer,
  stringToBuffer,
  bufferToString,
  bufferToBase64,
  base64ToBuffer,
  concatBuffers,
  buffersEqual
};