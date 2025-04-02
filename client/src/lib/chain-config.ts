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

/**
 * Get a provider for a specific network
 * @param network The network name
 * @returns An ethers provider for the specified network
 */
export function getProvider(network: NetworkName): any {
  const config = CHAIN_CONFIGS[network];
  
  // Since we're having TypeScript compatibility issues with ethers versions,
  // use a more flexible approach with a type cast
  try {
    // Try the v6 approach first
    return new (ethers as any).JsonRpcProvider(config.rpcUrls[0]);
  } catch (error) {
    // Fallback to v5 approach if v6 fails
    return new (ethers as any).providers.JsonRpcProvider(config.rpcUrls[0]);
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