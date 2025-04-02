/**
 * Monitoring and Error Tracking Module
 * 
 * This module provides centralized error tracking and monitoring services
 * for the MoonVault application.
 */

import productionConfig from './production-config';
const { MONITORING_CONFIG } = productionConfig;
const isProduction = process.env.NODE_ENV === 'production';

// Error severity levels
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

// Error context data
export interface ErrorContext {
  component: string;
  action?: string;
  additionalData?: Record<string, any>;
  userId?: string;
  walletAddress?: string;
  networkKey?: string;
}

// Transaction tracking data
export interface TransactionData {
  hash: string;
  networkKey: string;
  type: string;
  metadata?: Record<string, any>;
  timestamp?: number;
}

// In-memory log of recent errors (for debugging)
const recentErrors: {
  timestamp: number;
  error: Error;
  severity: ErrorSeverity;
  context?: ErrorContext;
}[] = [];

// In-memory log of recent transactions (for debugging)
const recentTransactions: TransactionData[] = [];

// Maximum number of errors to keep in memory
const MAX_RECENT_ERRORS = 50;

// Maximum number of transactions to keep in memory
const MAX_RECENT_TRANSACTIONS = 50;

/**
 * Track an error with severity and context
 */
export function trackError(
  error: Error,
  severity: ErrorSeverity = 'medium',
  context?: ErrorContext
): void {
  // Log error to console
  console.error(`[${severity.toUpperCase()}] ${error.message}`, {
    stack: error.stack,
    context
  });
  
  // Store in recent errors
  recentErrors.unshift({
    timestamp: Date.now(),
    error,
    severity,
    context
  });
  
  // Trim list to maximum size
  if (recentErrors.length > MAX_RECENT_ERRORS) {
    recentErrors.length = MAX_RECENT_ERRORS;
  }
  
  // In production, send to error monitoring service if error passes sampling
  if (isProduction) {
    // Apply sampling rate based on severity
    const shouldReport = Math.random() < getSamplingRate(severity);
    
    if (shouldReport) {
      // Example analytics reporting:
      // analyticsService.trackError(error, severity, context);
    }
  }
}

/**
 * Track a blockchain transaction
 */
export function trackTransaction(
  hash: string,
  networkKey: string,
  type: string,
  metadata?: Record<string, any>
): void {
  const transaction: TransactionData = {
    hash,
    networkKey,
    type,
    metadata,
    timestamp: Date.now()
  };
  
  // Log transaction
  console.log(`[Transaction] ${type} on ${networkKey}: ${hash}`, metadata);
  
  // Store in recent transactions
  recentTransactions.unshift(transaction);
  
  // Trim list to maximum size
  if (recentTransactions.length > MAX_RECENT_TRANSACTIONS) {
    recentTransactions.length = MAX_RECENT_TRANSACTIONS;
  }
  
  // In production, send to analytics
  if (isProduction) {
    // Example analytics reporting:
    // analyticsService.trackTransaction(transaction);
  }
}

/**
 * Get sampling rate based on severity
 */
function getSamplingRate(severity: ErrorSeverity): number {
  const baseSamplingRate = MONITORING_CONFIG.errorSamplingRate;
  
  switch (severity) {
    case 'critical':
      return 1.0; // Always report critical errors
    case 'high':
      return Math.min(baseSamplingRate * 2, 1.0);
    case 'medium':
      return baseSamplingRate;
    case 'low':
      return baseSamplingRate / 2;
    default:
      return baseSamplingRate;
  }
}

/**
 * Get recent errors (for debugging)
 */
export function getRecentErrors(): typeof recentErrors {
  return [...recentErrors];
}

/**
 * Get recent transactions (for debugging)
 */
export function getRecentTransactions(): typeof recentTransactions {
  return [...recentTransactions];
}

/**
 * Clear error logs
 */
export function clearErrorLogs(): void {
  recentErrors.length = 0;
}

/**
 * Clear transaction logs
 */
export function clearTransactionLogs(): void {
  recentTransactions.length = 0;
}

/**
 * Set up global error handling
 */
export function setupGlobalErrorHandling(): void {
  if (typeof window !== 'undefined') {
    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      trackError(
        event.error || new Error(event.message),
        'high',
        {
          component: 'window',
          action: 'uncaught-error',
          additionalData: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno
          }
        }
      );
    });
    
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const error = event.reason instanceof Error
        ? event.reason
        : new Error(String(event.reason));
      
      trackError(
        error,
        'high',
        {
          component: 'window',
          action: 'unhandled-rejection'
        }
      );
    });
    
    // Log when app goes online/offline
    window.addEventListener('online', () => {
      console.log('[Connectivity] Application is online');
    });
    
    window.addEventListener('offline', () => {
      console.warn('[Connectivity] Application is offline');
    });
  }
}

/**
 * Initialize monitoring
 */
export function initializeMonitoring(userId?: string, walletAddress?: string): void {
  console.log(`[Monitoring] Initialized for ${isProduction ? 'production' : 'development'}`);
  
  if (isProduction) {
    // Here you would initialize external monitoring services like Sentry/LogRocket
    console.log('[Monitoring] External monitoring services would be initialized here');
  }
  
  setupGlobalErrorHandling();
}

export default {
  trackError,
  trackTransaction,
  getRecentErrors,
  getRecentTransactions,
  clearErrorLogs,
  clearTransactionLogs,
  setupGlobalErrorHandling,
  initializeMonitoring
};