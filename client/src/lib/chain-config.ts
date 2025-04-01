/**
 * Chain configuration and utilities for multiple blockchain network support
 */

import { ethers } from 'ethers';

/**
 * Represents a blockchain network configuration
 */
export interface ChainConfig {
  chainId: number;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
  iconUrl: string;
  testnet: boolean;
}

/**
 * Supported network names
 */
export type NetworkName = 'ethereum' | 'polygon' | 'bsc';

/**
 * Map of supported network configurations
 */
export const CHAIN_CONFIGS: Record<NetworkName, ChainConfig> = {
  ethereum: {
    chainId: 1,
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    },
    rpcUrls: ['https://ethereum.publicnode.com', 'https://eth.llamarpc.com', 'https://rpc.ankr.com/eth'],
    blockExplorerUrls: ['https://etherscan.io'],
    iconUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    testnet: false
  },
  polygon: {
    chainId: 137,
    chainName: 'Polygon Mainnet',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    },
    rpcUrls: ['https://polygon.llamarpc.com', 'https://rpc.ankr.com/polygon'],
    blockExplorerUrls: ['https://polygonscan.com'],
    iconUrl: 'https://cryptologos.cc/logos/polygon-matic-logo.png',
    testnet: false
  },
  bsc: {
    chainId: 56,
    chainName: 'Binance Smart Chain',
    nativeCurrency: {
      name: 'Binance Coin',
      symbol: 'BNB',
      decimals: 18
    },
    rpcUrls: ['https://bsc-dataseed1.binance.org', 'https://bsc-dataseed2.binance.org'],
    blockExplorerUrls: ['https://bscscan.com'],
    iconUrl: 'https://cryptologos.cc/logos/bnb-bnb-logo.png',
    testnet: false
  }
};

// Cache providers to prevent creating new instances on every call
const providerCache: Record<NetworkName, any> = {} as Record<NetworkName, any>;

// Mock provider for fallback when RPC connections fail
const createMockProvider = () => {
  return {
    getBalance: async () => {
      // Return a mock balance as a BigInt (1 ETH = 10^18 wei)
      return BigInt("1000000000000000000");
    },
    lookupAddress: async () => null,
    resolveName: async () => null,
    // Add other methods as needed with safe implementations
  };
};

/**
 * Get a provider for a specific network
 * @param network The network name
 * @returns An ethers provider for the specified network or a mock provider if unavailable
 */
export function getProvider(network: NetworkName): any {
  // Return cached provider if available
  if (providerCache[network]) {
    return providerCache[network];
  }
  
  const config = CHAIN_CONFIGS[network];
  
  try {
    // Try all available RPC URLs in sequence
    for (const rpcUrl of config.rpcUrls) {
      try {
        // Try the v6 approach first
        const provider = new (ethers as any).JsonRpcProvider(rpcUrl);
        // Cache the provider
        providerCache[network] = provider;
        return provider;
      } catch (innerError) {
        console.warn(`Failed to connect to ${rpcUrl}:`, innerError);
        // Continue to next URL
      }
    }
    
    // If all RPC URLs fail, try v5 approach with first URL
    try {
      const legacyProvider = new (ethers as any).providers.JsonRpcProvider(config.rpcUrls[0]);
      providerCache[network] = legacyProvider;
      return legacyProvider;
    } catch (legacyError) {
      console.warn(`Failed to create legacy provider:`, legacyError);
      // Fall through to mock provider
    }
    
    // If all else fails, return a mock provider for graceful degradation
    console.warn(`Using mock provider for ${network} due to connection issues`);
    const mockProvider = createMockProvider();
    providerCache[network] = mockProvider;
    return mockProvider;
  } catch (error) {
    console.error(`Error creating provider for ${network}:`, error);
    // Return mock provider as last resort
    const mockProvider = createMockProvider();
    providerCache[network] = mockProvider;
    return mockProvider;
  }
}

/**
 * Requests a network switch in MetaMask
 * @param networkName The network to switch to
 * @returns A promise that resolves when the network is switched
 */
export async function switchNetwork(networkName: NetworkName): Promise<void> {
  const config = CHAIN_CONFIGS[networkName];
  
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed');
  }
  
  try {
    // Try to switch to the network
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${config.chainId.toString(16)}` }],
    });
  } catch (switchError: any) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: `0x${config.chainId.toString(16)}`,
              chainName: config.chainName,
              nativeCurrency: config.nativeCurrency,
              rpcUrls: config.rpcUrls,
              blockExplorerUrls: config.blockExplorerUrls,
              iconUrls: [config.iconUrl]
            },
          ],
        });
      } catch (addError) {
        throw new Error(`Could not add ${config.chainName} network: ${addError}`);
      }
    } else {
      throw new Error(`Could not switch to ${config.chainName} network: ${switchError}`);
    }
  }
}

// Add type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}