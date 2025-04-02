/**
 * NFT Data Module
 * 
 * This module handles NFT data formatting, transformation, and utilities
 * for working with NFT metadata and media.
 */

import { NFTMetadata } from './ipfs-service';
import { bufferToString, bufferToBase64 } from './buffer-utils';
import { trackError } from './monitoring';
import { NftWithCollection } from '@shared/schema';

// Constants
const MAX_METADATA_CACHE_SIZE = 100;
const MAX_IMAGE_CACHE_SIZE = 50;

// Cache for NFT metadata and images
const metadataCache = new Map<string, NFTMetadata>();
const imageCache = new Map<string, string>();

/**
 * Buffer to data URL converter
 */
export function bufferToDataUrl(buffer: Uint8Array, mimeType = 'image/png'): string {
  try {
    const base64 = bufferToBase64(buffer);
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'nft-data',
      action: 'bufferToDataUrl'
    });
    return '';
  }
}

/**
 * Get the placeholder image for NFTs
 */
export function getPlaceholderImage(): string {
  // Base64 encoded small SVG placeholder
  return `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y2ZjZmNiIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTk5OTkiPkxvYWRpbmcgTkZUPC90ZXh0Pjwvc3ZnPg==`;
}

/**
 * Get the error image for NFTs
 */
export function getErrorImage(): string {
  // Base64 encoded small SVG error indicator
  return `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZWVlZSIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNmZjAwMDAiPkZhaWxlZCB0byBsb2FkPC90ZXh0Pjwvc3ZnPg==`;
}

/**
 * Clean and normalize metadata
 */
export function normalizeMetadata(metadata: any): NFTMetadata {
  try {
    // Ensure required fields exist
    const normalizedMetadata: NFTMetadata = {
      name: metadata.name || 'Unnamed NFT',
      description: metadata.description || '',
      image: metadata.image || getPlaceholderImage()
    };
    
    // Copy optional fields if they exist
    if (metadata.external_url) {
      normalizedMetadata.external_url = metadata.external_url;
    }
    
    if (metadata.animation_url) {
      normalizedMetadata.animation_url = metadata.animation_url;
    }
    
    // Normalize attributes
    if (Array.isArray(metadata.attributes)) {
      normalizedMetadata.attributes = metadata.attributes.map((attr: any) => ({
        trait_type: attr.trait_type || attr.name || 'Trait',
        value: attr.value || '',
        display_type: attr.display_type || undefined
      }));
    }
    
    // Normalize properties
    if (typeof metadata.properties === 'object' && metadata.properties !== null) {
      normalizedMetadata.properties = { ...metadata.properties };
    }
    
    return normalizedMetadata;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'nft-data',
      action: 'normalizeMetadata'
    });
    
    // Return basic metadata if normalization fails
    return {
      name: 'Error: Invalid Metadata',
      description: 'This NFT has invalid or corrupted metadata.',
      image: getErrorImage()
    };
  }
}

/**
 * Cache NFT metadata
 */
export function cacheMetadata(tokenId: string, metadata: NFTMetadata): void {
  try {
    // If cache is full, remove oldest item
    if (metadataCache.size >= MAX_METADATA_CACHE_SIZE) {
      const oldestKey = metadataCache.keys().next().value;
      if (oldestKey) {
        metadataCache.delete(oldestKey);
      }
    }
    
    metadataCache.set(tokenId, metadata);
  } catch (error) {
    console.error('Failed to cache metadata:', error);
  }
}

/**
 * Get cached NFT metadata
 */
export function getCachedMetadata(tokenId: string): NFTMetadata | undefined {
  return metadataCache.get(tokenId);
}

/**
 * Cache NFT image
 */
export function cacheImage(imageUrl: string, dataUrl: string): void {
  try {
    // If cache is full, remove oldest item
    if (imageCache.size >= MAX_IMAGE_CACHE_SIZE) {
      const oldestKey = imageCache.keys().next().value;
      if (oldestKey) {
        imageCache.delete(oldestKey);
      }
    }
    
    imageCache.set(imageUrl, dataUrl);
  } catch (error) {
    console.error('Failed to cache image:', error);
  }
}

/**
 * Get cached NFT image
 */
export function getCachedImage(imageUrl: string): string | undefined {
  return imageCache.get(imageUrl);
}

/**
 * Clear caches
 */
export function clearCaches(): void {
  metadataCache.clear();
  imageCache.clear();
}

/**
 * Determine if a URL is a media file
 */
export function isMediaFile(url: string): boolean {
  if (!url) return false;
  
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
  const audioExtensions = ['.mp3', '.wav', '.ogg', '.flac'];
  const modelExtensions = ['.glb', '.gltf'];
  
  const allExtensions = [...imageExtensions, ...videoExtensions, ...audioExtensions, ...modelExtensions];
  
  return allExtensions.some(ext => url.toLowerCase().endsWith(ext));
}

/**
 * Get media type from URL
 */
export function getMediaType(url: string): 'image' | 'video' | 'audio' | 'model' | 'unknown' {
  if (!url) return 'unknown';
  
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
  const audioExtensions = ['.mp3', '.wav', '.ogg', '.flac'];
  const modelExtensions = ['.glb', '.gltf'];
  
  const lowerUrl = url.toLowerCase();
  
  if (imageExtensions.some(ext => lowerUrl.endsWith(ext))) {
    return 'image';
  }
  
  if (videoExtensions.some(ext => lowerUrl.endsWith(ext))) {
    return 'video';
  }
  
  if (audioExtensions.some(ext => lowerUrl.endsWith(ext))) {
    return 'audio';
  }
  
  if (modelExtensions.some(ext => lowerUrl.endsWith(ext))) {
    return 'model';
  }
  
  return 'unknown';
}

/**
 * Generate a color based on a string (e.g., for NFT collection backgrounds)
 */
export function stringToColor(str: string): string {
  if (!str) return '#b0b0b0';
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xFF;
    color += ('00' + value.toString(16)).substr(-2);
  }
  
  return color;
}

/**
 * Get a contrast color (black or white) based on background color
 */
export function getContrastColor(hexColor: string): '#ffffff' | '#000000' {
  // Default to black if format is invalid
  if (!hexColor || !hexColor.startsWith('#') || hexColor.length !== 7) {
    return '#000000';
  }
  
  // Convert hex to RGB
  const r = parseInt(hexColor.substr(1, 2), 16);
  const g = parseInt(hexColor.substr(3, 2), 16);
  const b = parseInt(hexColor.substr(5, 2), 16);
  
  // Calculate luminance - YIQ method
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  
  // Return black for light colors, white for dark colors
  return (yiq >= 128) ? '#000000' : '#ffffff';
}

/**
 * Format a timestamp as a relative time string (e.g., "2 hours ago")
 */
export function formatRelativeTime(timestamp: string | number | Date): string {
  if (!timestamp) return 'Unknown';
  
  const date = typeof timestamp === 'object' 
    ? timestamp 
    : new Date(timestamp);
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);
  
  if (diffSec < 60) {
    return 'Just now';
  } else if (diffMin < 60) {
    return `${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
  } else if (diffHour < 24) {
    return `${diffHour} ${diffHour === 1 ? 'hour' : 'hours'} ago`;
  } else if (diffDay < 30) {
    return `${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
  } else if (diffMonth < 12) {
    return `${diffMonth} ${diffMonth === 1 ? 'month' : 'months'} ago`;
  } else {
    return `${diffYear} ${diffYear === 1 ? 'year' : 'years'} ago`;
  }
}

/**
 * Format a short version of an Ethereum address
 */
export function formatShortAddress(address: string): string {
  if (!address || address.length < 10) return address || '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Get attributes from NFT metadata or empty array if none exist
 */
export function getNftAttributes(nft: NftWithCollection): { trait_type: string; value: string; rarity?: string }[] {
  try {
    if (!nft || !nft.metadata) return [];
    
    // Try to parse metadata if it's a string
    const metadata = typeof nft.metadata === 'string' 
      ? JSON.parse(nft.metadata)
      : nft.metadata;
    
    // Check if attributes exist and are an array
    if (!metadata || !metadata.attributes || !Array.isArray(metadata.attributes)) {
      return [];
    }
    
    // Normalize attribute format
    return metadata.attributes.map((attr: any) => ({
      trait_type: attr.trait_type || attr.name || 'Property',
      value: String(attr.value || ''),
      rarity: attr.rarity || attr.rarity_percentage 
        ? `${attr.rarity || attr.rarity_percentage}%`
        : undefined
    }));
  } catch (error) {
    console.error('Error parsing NFT attributes:', error);
    return [];
  }
}

export default {
  bufferToDataUrl,
  getPlaceholderImage,
  getErrorImage,
  normalizeMetadata,
  cacheMetadata,
  getCachedMetadata,
  cacheImage,
  getCachedImage,
  clearCaches,
  isMediaFile,
  getMediaType,
  stringToColor,
  getContrastColor,
  formatRelativeTime,
  formatShortAddress,
  getNftAttributes
};