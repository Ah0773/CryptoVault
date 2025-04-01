/**
 * Buffer utilities for browser-compatible buffer operations
 * This is a workaround for the "buffer has been externalized for browser compatibility" warning
 */

/**
 * Convert a string to a byte array
 * This is a browser-compatible version of Buffer.from()
 */
export function stringToBytes(str: string): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(str);
}

/**
 * Convert a byte array to a string
 * This is a browser-compatible version of buffer.toString()
 */
export function bytesToString(bytes: Uint8Array): string {
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

/**
 * Convert a hex string to a byte array
 * This is a browser-compatible version of Buffer.from(hexStr, 'hex')
 */
export function hexToBytes(hexStr: string): Uint8Array {
  const bytes = new Uint8Array(hexStr.length / 2);
  for (let i = 0; i < hexStr.length; i += 2) {
    bytes[i / 2] = parseInt(hexStr.substring(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Convert a byte array to a hex string
 * This is a browser-compatible version of buffer.toString('hex')
 */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Convert a base64 string to a byte array
 * This is a browser-compatible version of Buffer.from(base64Str, 'base64')
 */
export function base64ToBytes(base64Str: string): Uint8Array {
  const binaryStr = atob(base64Str);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Convert a byte array to a base64 string
 * This is a browser-compatible version of buffer.toString('base64')
 */
export function bytesToBase64(bytes: Uint8Array): string {
  const binString = Array.from(bytes)
    .map(byte => String.fromCharCode(byte))
    .join('');
  return btoa(binString);
}