/**
 * Application monitoring and error tracking configuration
 * 
 * This module provides configuration for monitoring and error tracking services
 * such as Sentry and LogRocket. It's imported early in the application lifecycle
 * to capture all relevant events.
 */
import { envConfig } from './env-config';

/**
 * Initialize monitoring services based on environment configuration
 * This is a placeholder function for adding monitoring services
 * Add actual integration code when the monitoring services are installed
 */
export function initializeMonitoring() {
  if (!envConfig.isProduction) {
    console.log('Monitoring disabled in development environment');
    return;
  }

  try {
    // Sentry integration (when package is installed)
    if (envConfig.sentryDsn) {
      console.log('Sentry monitoring configuration found');
      // When Sentry is installed, uncomment and configure:
      /*
      import * as Sentry from '@sentry/react';
      
      Sentry.init({
        dsn: envConfig.sentryDsn,
        integrations: [
          new Sentry.BrowserTracing({
            // Set sampling rate for performance monitoring
            tracesSampleRate: 0.1,
          }),
        ],
        environment: envConfig.appMode,
        // Adjust this to control how many errors are captured
        tracesSampleRate: 0.5,
      });
      */
    }

    // LogRocket integration (when package is installed)
    if (envConfig.logRocketAppId) {
      console.log('LogRocket monitoring configuration found');
      // When LogRocket is installed, uncomment and configure:
      /*
      import LogRocket from 'logrocket';
      
      LogRocket.init(envConfig.logRocketAppId, {
        release: import.meta.env.VITE_APP_VERSION || 'development',
        dom: {
          // Don't record input values to protect user privacy
          inputSanitizer: true,
        },
        network: {
          // Don't capture request/response bodies for network requests
          requestSanitizer: request => {
            // Exclude sensitive endpoints from being logged
            if (request.url.includes('/auth/') || request.url.includes('/wallet/')) {
              return null;
            }
            return request;
          },
          responseSanitizer: response => {
            return response;
          }
        }
      });
      
      // If using Sentry, you can link LogRocket sessions to Sentry errors
      if (envConfig.sentryDsn) {
        LogRocket.getSessionURL(sessionURL => {
          Sentry.configureScope(scope => {
            scope.setExtra("logRocketSession", sessionURL);
          });
        });
      }
      */
    }

    console.log('Monitoring initialization complete');
  } catch (error) {
    console.error('Error initializing monitoring:', error);
  }
}

/**
 * Track application errors
 * @param error Error object
 * @param context Additional context information
 */
export function trackError(error: Error, context: Record<string, any> = {}) {
  if (!envConfig.isProduction) {
    console.error('Error tracked (development):', error, context);
    return;
  }

  console.error('Error tracked (production):', error, context);
  // When Sentry is installed, uncomment:
  /*
  Sentry.captureException(error, {
    extra: context
  });
  */
}

/**
 * Track application events
 * @param eventName Name of the event
 * @param properties Event properties
 */
export function trackEvent(eventName: string, properties: Record<string, any> = {}) {
  if (!envConfig.isProduction) {
    console.log('Event tracked (development):', eventName, properties);
    return;
  }

  console.log('Event tracked (production):', eventName, properties);
  // When LogRocket is installed, uncomment:
  /*
  LogRocket.track(eventName, properties);
  */
}

// Initialize monitoring on module load
if (typeof window !== 'undefined') {
  initializeMonitoring();
}