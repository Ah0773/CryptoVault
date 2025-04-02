/**
 * Environment Configuration
 * 
 * This module centralizes access to environment variables and provides
 * validation to ensure the application has the necessary configuration.
 */

// Define production environment check
export const isProduction = process.env.NODE_ENV === 'production';

// API Keys
export const ALCHEMY_API_KEY = process.env.VITE_ALCHEMY_API_KEY || '';
export const INFURA_API_KEY = process.env.VITE_INFURA_API_KEY || '';
export const WALLET_CONNECT_PROJECT_ID = process.env.VITE_WALLET_CONNECT_PROJECT_ID || '';
export const NFT_STORAGE_TOKEN = process.env.VITE_NFT_STORAGE_TOKEN || '';

// Contract addresses for NFT contracts across different chains
export const CONTRACT_ADDRESSES = {
  MoonVaultNFT: {
    ethereum: process.env.VITE_MOONVAULT_NFT_ETH || '',
    polygon: process.env.VITE_MOONVAULT_NFT_POLYGON || '',
    bsc: process.env.VITE_MOONVAULT_NFT_BSC || '',
    goerli: process.env.VITE_MOONVAULT_NFT_GOERLI || '',
    mumbai: process.env.VITE_MOONVAULT_NFT_MUMBAI || '',
    'bsc-testnet': process.env.VITE_MOONVAULT_NFT_BSC_TESTNET || '',
  }
};

// Feature flags
export const FEATURES = {
  useRealIPFS: isProduction || process.env.VITE_USE_REAL_IPFS === 'true',
  enableTestnets: !isProduction || process.env.VITE_ENABLE_TESTNETS === 'true',
  enableFaucet: !isProduction || process.env.VITE_ENABLE_FAUCET === 'true',
  enableENS: isProduction || process.env.VITE_ENABLE_ENS === 'true',
  enableMultisig: isProduction && process.env.VITE_ENABLE_MULTISIG !== 'false',
  disableAnalytics: !isProduction || process.env.VITE_DISABLE_ANALYTICS === 'true',
};

// Server endpoints
export const API_BASE_URL = process.env.VITE_API_BASE_URL || '';
export const IPFS_GATEWAY = process.env.VITE_IPFS_GATEWAY || 'https://ipfs.io/ipfs/';

// Validate required environment variables in production
export function validateEnvConfig(): { isValid: boolean; errors: string[] } {
  if (!isProduction) {
    return { isValid: true, errors: [] };
  }

  const errors: string[] = [];

  // Check for required API keys in production
  if (!ALCHEMY_API_KEY) {
    errors.push('Missing VITE_ALCHEMY_API_KEY environment variable');
  }
  
  if (!WALLET_CONNECT_PROJECT_ID) {
    errors.push('Missing VITE_WALLET_CONNECT_PROJECT_ID environment variable');
  }

  if (!NFT_STORAGE_TOKEN && FEATURES.useRealIPFS) {
    errors.push('Missing VITE_NFT_STORAGE_TOKEN environment variable (required for IPFS storage)');
  }

  // Check for required contract addresses in production
  const mainnetNetworks = ['ethereum', 'polygon', 'bsc'];
  for (const network of mainnetNetworks) {
    if (!CONTRACT_ADDRESSES.MoonVaultNFT[network as keyof typeof CONTRACT_ADDRESSES.MoonVaultNFT]) {
      errors.push(`Missing MoonVaultNFT contract address for ${network}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Export a default object with all configuration
export default {
  isProduction,
  ALCHEMY_API_KEY,
  INFURA_API_KEY,
  WALLET_CONNECT_PROJECT_ID,
  NFT_STORAGE_TOKEN,
  CONTRACT_ADDRESSES,
  FEATURES,
  API_BASE_URL,
  IPFS_GATEWAY,
  validateEnvConfig
};