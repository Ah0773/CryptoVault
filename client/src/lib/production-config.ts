/**
 * Production Configuration
 * 
 * This module provides centralized configuration settings for production environment,
 * including performance settings, caching strategies, and monitoring options.
 */

import { isProduction } from './env-config';

// API request timeout in milliseconds
export const API_TIMEOUT = 30000;

// CDN configuration for production
export const CDN_CONFIG = {
  // Base URL for the CDN (empty string means use relative paths)
  baseUrl: '',
  
  // Cache max age for different types of assets (in seconds)
  cacheMaxAge: {
    images: 86400 * 7, // 7 days
    scripts: 86400 * 3, // 3 days
    styles: 86400 * 3, // 3 days
    fonts: 86400 * 30, // 30 days
    other: 3600 // 1 hour
  }
};

// Monitoring configuration
export const MONITORING_CONFIG = {
  // Sampling rate for error tracking (0.0 to 1.0)
  errorSamplingRate: isProduction ? 0.1 : 1.0,
  
  // Monitoring service endpoint (if applicable)
  endpoint: '',
  
  // Enable console logging of performance metrics even in production
  verboseLogging: !isProduction,
  
  // Track React rendering performance
  trackReactPerformance: !isProduction
};

// Application feature flags specifically for production
export const PRODUCTION_FEATURES = {
  // Enable high-detail logging
  detailedLogging: false,
  
  // Enable service worker for offline support
  enableServiceWorker: true,
  
  // Use aggressive caching strategies
  aggressiveCaching: true,
  
  // Enable experimental features
  experimentalFeatures: false
};

// Feature flags for conditional functionality
export const FEATURE_FLAGS = {
  // Enable wallet features
  enableWallet: true,
  
  // Enable NFT minting
  enableMinting: true,
  
  // Enable NFT browsing
  enableBrowsing: true,
  
  // Enable transaction history
  enableTransactions: true,
  
  // Enable ENS resolution
  enableENS: isProduction || process.env.VITE_ENABLE_ENS === 'true',
  
  // Enable gas price optimization
  enableGasOptimization: true,
  
  // Enable advanced security features
  enableAdvancedSecurity: isProduction
};

// Cache durations for API responses (in milliseconds)
export const CACHE_DURATIONS = {
  // Short-lived cache for dynamic data
  short: 60 * 1000, // 1 minute
  
  // Medium-lived cache for semi-static data
  medium: 5 * 60 * 1000, // 5 minutes
  
  // Long-lived cache for static data
  long: 60 * 60 * 1000, // 1 hour
  
  // Persistent cache that survives page refreshes
  persistent: 24 * 60 * 60 * 1000, // 24 hours
};

// Maximum number of cached items for different types
export const CACHE_LIMITS = {
  // NFT metadata cache limits
  nftMetadata: 100,
  
  // Collections cache limits
  collections: 30,
  
  // Assets (images, audio, etc.) cache limits
  assets: 50,
  
  // User profile cache limits
  profiles: 20
};

// Export a combined configuration object
export default {
  isProduction,
  API_TIMEOUT,
  CDN_CONFIG,
  MONITORING_CONFIG,
  PRODUCTION_FEATURES,
  FEATURE_FLAGS,
  CACHE_DURATIONS,
  CACHE_LIMITS
};