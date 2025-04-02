/**
 * Blockchain Network Configuration
 * 
 * This module defines the supported blockchain networks and provides
 * utility functions for working with them.
 */

import { ALCHEMY_API_KEY, INFURA_API_KEY, CONTRACT_ADDRESSES } from './env-config';

// Chain IDs for various supported networks
export enum ChainId {
  // Mainnets
  Ethereum = 1,
  Polygon = 137,
  BinanceSmartChain = 56,
  
  // Testnets
  Goerli = 5,
  Mumbai = 80001,
  BscTestnet = 97
}

// Network names mapping
export const NETWORK_NAMES: Record<ChainId, string> = {
  [ChainId.Ethereum]: 'Ethereum',
  [ChainId.Polygon]: 'Polygon',
  [ChainId.BinanceSmartChain]: 'BSC',
  [ChainId.Goerli]: 'Goerli',
  [ChainId.Mumbai]: 'Mumbai',
  [ChainId.BscTestnet]: 'BSC Testnet'
};

// Key to identify networks for UI and storage
export type NetworkKey = 'ethereum' | 'polygon' | 'bsc' | 'goerli' | 'mumbai' | 'bsc-testnet';

// Mapping from ChainId to NetworkKey
export const CHAIN_ID_TO_NETWORK_KEY: Record<ChainId, NetworkKey> = {
  [ChainId.Ethereum]: 'ethereum',
  [ChainId.Polygon]: 'polygon',
  [ChainId.BinanceSmartChain]: 'bsc',
  [ChainId.Goerli]: 'goerli',
  [ChainId.Mumbai]: 'mumbai',
  [ChainId.BscTestnet]: 'bsc-testnet'
};

// Network-specific configurations
export interface NetworkConfig {
  chainId: ChainId;
  name: string;
  shortName: string;
  icon: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
  isTestnet: boolean;
  contracts: {
    moonVaultNFT?: string;
  };
}

// Helper function to create a network config object
const createNetworkConfig = (
  chainId: ChainId,
  name: string,
  shortName: string,
  icon: string,
  nativeCurrency: { name: string; symbol: string; decimals: number },
  rpcUrls: string[],
  blockExplorerUrls: string[],
  isTestnet: boolean,
  contracts: { moonVaultNFT?: string } = {}
): NetworkConfig => ({
  chainId,
  name,
  shortName,
  icon,
  nativeCurrency,
  rpcUrls,
  blockExplorerUrls,
  isTestnet,
  contracts
});

// Network configurations
export const NETWORKS: Record<NetworkKey, NetworkConfig> = {
  ethereum: createNetworkConfig(
    ChainId.Ethereum,
    'Ethereum',
    'ETH',
    '🔷',
    { name: 'Ether', symbol: 'ETH', decimals: 18 },
    [
      `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
      `https://mainnet.infura.io/v3/${INFURA_API_KEY}`,
      'https://rpc.ankr.com/eth',
      'https://cloudflare-eth.com'
    ],
    ['https://etherscan.io'],
    false,
    { moonVaultNFT: CONTRACT_ADDRESSES.MoonVaultNFT.ethereum }
  ),
  polygon: createNetworkConfig(
    ChainId.Polygon,
    'Polygon',
    'MATIC',
    '🟣',
    { name: 'Matic', symbol: 'MATIC', decimals: 18 },
    [
      `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
      'https://polygon-rpc.com',
      'https://rpc-mainnet.matic.network',
      'https://rpc.ankr.com/polygon'
    ],
    ['https://polygonscan.com'],
    false,
    { moonVaultNFT: CONTRACT_ADDRESSES.MoonVaultNFT.polygon }
  ),
  bsc: createNetworkConfig(
    ChainId.BinanceSmartChain,
    'BNB Smart Chain',
    'BSC',
    '🟡',
    { name: 'BNB', symbol: 'BNB', decimals: 18 },
    [
      'https://bsc-dataseed.binance.org',
      'https://bsc-dataseed1.defibit.io',
      'https://bsc-dataseed1.ninicoin.io',
      'https://rpc.ankr.com/bsc'
    ],
    ['https://bscscan.com'],
    false,
    { moonVaultNFT: CONTRACT_ADDRESSES.MoonVaultNFT.bsc }
  ),
  goerli: createNetworkConfig(
    ChainId.Goerli,
    'Goerli Testnet',
    'Goerli',
    '🔷',
    { name: 'Goerli Ether', symbol: 'GoerliETH', decimals: 18 },
    [
      `https://eth-goerli.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
      `https://goerli.infura.io/v3/${INFURA_API_KEY}`,
      'https://rpc.ankr.com/eth_goerli'
    ],
    ['https://goerli.etherscan.io'],
    true
  ),
  mumbai: createNetworkConfig(
    ChainId.Mumbai,
    'Mumbai Testnet',
    'Mumbai',
    '🟣',
    { name: 'Test Matic', symbol: 'tMATIC', decimals: 18 },
    [
      `https://polygon-mumbai.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
      'https://rpc-mumbai.maticvigil.com',
      'https://rpc.ankr.com/polygon_mumbai'
    ],
    ['https://mumbai.polygonscan.com'],
    true
  ),
  'bsc-testnet': createNetworkConfig(
    ChainId.BscTestnet,
    'BSC Testnet',
    'BSC Test',
    '🟡',
    { name: 'Test BNB', symbol: 'tBNB', decimals: 18 },
    [
      'https://data-seed-prebsc-1-s1.binance.org:8545',
      'https://data-seed-prebsc-2-s1.binance.org:8545',
      'https://data-seed-prebsc-1-s2.binance.org:8545'
    ],
    ['https://testnet.bscscan.com'],
    true
  )
};

// Default network for initial connection
export const DEFAULT_NETWORK: NetworkKey = 'bsc';

// Get all mainnet networks
export const getMainnetNetworks = (): NetworkConfig[] => 
  Object.values(NETWORKS).filter(network => !network.isTestnet);

// Get all testnet networks
export const getTestnetNetworks = (): NetworkConfig[] => 
  Object.values(NETWORKS).filter(network => network.isTestnet);

// Get network by chain ID
export const getNetworkByChainId = (chainId: number): NetworkConfig | undefined => 
  Object.values(NETWORKS).find(network => network.chainId === chainId);

// Get network configuration by key
export const getNetworkByKey = (key: NetworkKey): NetworkConfig => NETWORKS[key];

// Get contract address for a specific network and contract
export const getContractAddress = (
  networkKey: NetworkKey, 
  contractName: keyof NetworkConfig['contracts']
): string | undefined => {
  const network = NETWORKS[networkKey];
  return network.contracts[contractName];
};

// Format chain data for wallet connection
export const formatChainForWallet = (networkKey: NetworkKey): {
  chainId: string;
  chainName: string;
  nativeCurrency: NetworkConfig['nativeCurrency'];
  rpcUrls: string[];
  blockExplorerUrls: string[];
} => {
  const network = NETWORKS[networkKey];
  return {
    chainId: `0x${network.chainId.toString(16)}`, // Format as hex string with 0x prefix
    chainName: network.name,
    nativeCurrency: network.nativeCurrency,
    rpcUrls: network.rpcUrls,
    blockExplorerUrls: network.blockExplorerUrls
  };
};

// Check if a chain ID is supported
export const isSupportedChainId = (chainId: number): chainId is ChainId => 
  Object.values(ChainId).includes(chainId);

// Get the best RPC URL for a network (first one that responds)
export const getBestRpcUrl = async (networkKey: NetworkKey): Promise<string> => {
  const network = NETWORKS[networkKey];
  const urls = network.rpcUrls;
  
  // Try each RPC URL with a timeout
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'eth_blockNumber',
          params: []
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        return url;
      }
    } catch (error) {
      console.warn(`RPC URL ${url} failed: ${error}`);
      // Continue to the next URL
    }
  }
  
  // If all failed, return the first one as fallback
  return urls[0];
};

export default {
  ChainId,
  NETWORK_NAMES,
  NETWORKS,
  DEFAULT_NETWORK,
  getMainnetNetworks,
  getTestnetNetworks,
  getNetworkByChainId,
  getNetworkByKey,
  getContractAddress,
  formatChainForWallet,
  isSupportedChainId,
  getBestRpcUrl
};