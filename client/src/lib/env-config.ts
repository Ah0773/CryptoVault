/**
 * Environment Configuration
 * 
 * This module validates and exports environment variables required by the application.
 * It provides early failure when critical variables are missing in production.
 */

/**
 * Required environment variables for production environment
 */
const REQUIRED_PROD_ENV_VARS = [
  'VITE_WALLET_CONNECT_PROJECT_ID',
  'VITE_APP_MODE'
];

/**
 * Environment validation result
 */
interface EnvValidationResult {
  isValid: boolean;
  missingVars: string[];
}

/**
 * App environment configuration 
 */
export interface EnvConfig {
  isProduction: boolean;
  walletConnectProjectId: string;
  ipfsGateway: string;
  appMode: 'development' | 'production';
  sentryDsn?: string;
  logRocketAppId?: string;
}

/**
 * Validates required environment variables
 * @returns Validation result with missing variables
 */
export function validateEnv(): EnvValidationResult {
  const missingVars: string[] = [];
  
  // Only validate in production mode
  const isProd = import.meta.env.PROD || import.meta.env.VITE_APP_MODE === 'production';
  
  if (isProd) {
    for (const envVar of REQUIRED_PROD_ENV_VARS) {
      if (!import.meta.env[envVar]) {
        missingVars.push(envVar);
      }
    }
  }
  
  return {
    isValid: missingVars.length === 0,
    missingVars
  };
}

/**
 * Gets environment configuration for the application
 * @returns Environment configuration
 */
export function getEnvConfig(): EnvConfig {
  const isProduction = import.meta.env.PROD || import.meta.env.VITE_APP_MODE === 'production';
  
  return {
    isProduction,
    walletConnectProjectId: import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || '',
    ipfsGateway: import.meta.env.VITE_IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
    appMode: (import.meta.env.VITE_APP_MODE as 'development' | 'production') || 'development',
    sentryDsn: import.meta.env.VITE_SENTRY_DSN,
    logRocketAppId: import.meta.env.VITE_LOGROCKET_APP_ID
  };
}

/**
 * Environment configuration instance
 */
export const envConfig = getEnvConfig();

// Validate environment at startup
const validation = validateEnv();
if (!validation.isValid) {
  console.error(`Missing required environment variables for production: ${validation.missingVars.join(', ')}`);
  
  // In production, show error in console and potentially alert admin
  if (envConfig.isProduction) {
    // You might want to report this to your monitoring service
    throw new Error(`Application startup failed: Missing environment variables: ${validation.missingVars.join(', ')}`);
  }
}