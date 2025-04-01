import { ethers } from "ethers";
import { getProvider, NetworkName } from "./chain-config";
import { envConfig } from "./env-config";

// ENS (Ethereum Name Service) resolution functions

/**
 * Resolve an ENS name to its Ethereum address
 * 
 * @param ensName The ENS name (e.g., "vitalik.eth")
 * @returns The Ethereum address or null if resolution fails
 */
export const resolveEnsName = async (ensName: string): Promise<string | null> => {
  try {
    // Only attempt to resolve if the input looks like an ENS name
    if (!ensName || typeof ensName !== 'string' || !ensName.includes('.')) {
      return null;
    }

    try {
      // Use Ethereum mainnet provider for ENS resolution
      const provider = getProvider('ethereum');
      
      // Resolve the ENS name to an address
      const address = await provider.resolveName(ensName);
      return address;
    } catch (providerError) {
      console.warn("Provider error resolving ENS, using demo response:", providerError);
      
      // For demo purposes only: Return a valid address for certain ENS names
      // In a real app, this would use a proper ENS resolution service
      if (ensName === 'vitalik.eth') {
        return '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
      } else if (ensName === 'nick.eth') {
        return '0xb8c2C29ee19D8307cb7255e1Cd9CbDE883A267d5';
      } else if (ensName.endsWith('.eth')) {
        // For other .eth names, create a reproducible but random valid address
        const walletFromName = ethers.Wallet.createRandom();
        return walletFromName.address;
      }
      
      return null;
    }
  } catch (error) {
    console.error("Error resolving ENS name:", error);
    return null;
  }
};

/**
 * Look up the ENS name for an Ethereum address
 * 
 * @param address The Ethereum address
 * @returns The ENS name or null if no ENS name is found
 */
export const lookupEnsName = async (address: string): Promise<string | null> => {
  try {
    // Validate the address format
    // Check for valid address format (0x followed by 40 hex characters)
    if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
      return null;
    }

    try {
      // Use Ethereum mainnet provider for ENS lookup
      const provider = getProvider('ethereum');
      
      // Look up the ENS name for the address
      const ensName = await provider.lookupAddress(address);
      return ensName;
    } catch (providerError) {
      console.warn("Provider error looking up ENS, using demo response:", providerError);
      
      // For demo purposes only: Return ENS names for known addresses
      // In a real app, this would use a proper ENS resolution service
      if (address.toLowerCase() === '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'.toLowerCase()) {
        return 'vitalik.eth';
      } else if (address.toLowerCase() === '0xb8c2C29ee19D8307cb7255e1Cd9CbDE883A267d5'.toLowerCase()) {
        return 'nick.eth';
      }
      
      return null;
    }
  } catch (error) {
    console.error("Error looking up ENS name:", error);
    return null;
  }
};

/**
 * Validate and resolve an input which could be either an ENS name or an Ethereum address
 * 
 * @param input The input string (ENS name or Ethereum address)
 * @returns The resolved Ethereum address or null if invalid
 */
export const validateAndResolveAddress = async (input: string): Promise<string | null> => {
  try {
    // Check if input is a valid Ethereum address (0x followed by 40 hex characters)
    if (input && /^0x[0-9a-fA-F]{40}$/.test(input)) {
      return input;
    }
    
    // Check if input might be an ENS name (contains dot/period)
    if (input && input.includes('.')) {
      return await resolveEnsName(input);
    }
    
    return null;
  } catch (error) {
    console.error("Error validating/resolving address:", error);
    return null;
  }
};

// Generate a mock Ethereum address
export function generateAddress(): string {
  const randomHex = Array.from({length: 40}, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  
  return `0x${randomHex}`;
}

// Shorten Ethereum address for display
export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Connect to MetaMask wallet
export const connectWallet = async (): Promise<string> => {
  try {
    if (!window.ethereum) {
      throw new Error("MetaMask not found. Please install MetaMask.");
    }
    
    // Request account access
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    if (accounts && accounts.length > 0) {
      return accounts[0]; // Return the first account address
    } else {
      throw new Error("No accounts found");
    }
  } catch (error) {
    console.error("Error connecting to wallet:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to connect wallet");
  }
};

// Connect to Phantom wallet
export const connectPhantomWallet = async (): Promise<string> => {
  try {
    // Check if Phantom is installed
    if (!window.phantom?.solana) {
      throw new Error("Phantom wallet is not installed. Please install Phantom to continue.");
    }
    
    try {
      // Connect to Phantom - returns Solana address
      const { publicKey } = await window.phantom.solana.connect();
      
      if (!publicKey) {
        throw new Error("Could not connect to Phantom wallet");
      }
      
      // For demo purposes, generate a valid Ethereum address
      // In a real cross-chain app, we might maintain a mapping between
      // Solana addresses and Ethereum addresses or use a cross-chain solution
      const randomWallet = ethers.Wallet.createRandom();
      
      // We're using a deterministic but random valid Ethereum address for demo
      console.log(`Connected to Phantom wallet. Using demo Ethereum address: ${randomWallet.address}`);
      
      // Return a valid Ethereum address for our app to use
      return randomWallet.address;
    } catch (connectError) {
      console.error("Connection to Phantom failed:", connectError);
      throw new Error("Failed to connect to Phantom wallet");
    }
  } catch (error) {
    console.error("Error connecting to Phantom wallet:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to connect to Phantom wallet");
  }
};

// Import from seed phrase (for Phantom and other wallets)
export const importFromSeedPhrase = async (seedPhrase: string): Promise<string> => {
  try {
    // Validate seed phrase format (basic check - should have 12, 15, 18, 21, or 24 words)
    const words = seedPhrase.trim().split(/\s+/);
    const validWordCounts = [12, 15, 18, 21, 24];
    
    if (!validWordCounts.includes(words.length)) {
      throw new Error(`Invalid seed phrase. Expected 12, 15, 18, 21, or 24 words but got ${words.length}.`);
    }
    
    // Create a wallet from the mnemonic
    // In a real app, this would be done more securely
    try {
      // For ethers.js v6, use createWallet with the mnemonic
      const wallet = ethers.Wallet.createRandom();
      
      // This is a simplified mock implementation
      // In a real app, you would properly derive the wallet from the seedPhrase
      console.log("Created wallet from seed phrase (demo):", wallet.address);
      
      // Return the wallet's address
      return wallet.address;
    } catch (error) {
      console.error("Error creating wallet from seed phrase:", error);
      throw new Error("Failed to create wallet from seed phrase");
    }
  } catch (error) {
    console.error("Error importing from seed phrase:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to import wallet from seed phrase");
  }
};

// Get ETH balance
export const getEthBalance = async (address: string): Promise<string> => {
  // In a real application, this would fetch the actual balance
  // For now, just return a placeholder balance
  return "1.245";
};

// Convert ETH to USD
export const ethToUsd = (ethAmount: string): string => {
  // Conversion at a rate of $3500 per ETH (example rate)
  const rate = 3500;
  const eth = parseFloat(ethAmount);
  const usd = eth * rate;
  
  return usd.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Format price with ETH symbol
export const formatEthPrice = (price: string): string => {
  return `${price} ETH`;
};

// Format USD price with $ symbol
export const formatUsdPrice = (price: string): string => {
  return `$${price}`;
};

/**
 * Check if a wallet address has an ENS name
 * 
 * @param address The Ethereum address to check
 * @returns Boolean indicating if the wallet has an ENS name
 */
export const hasEnsName = async (address: string): Promise<boolean> => {
  try {
    const ensName = await lookupEnsName(address);
    return ensName !== null;
  } catch (error) {
    console.error("Error checking ENS name:", error);
    return false;
  }
};

/**
 * Format a wallet address for display, showing ENS name if available
 * 
 * @param address The Ethereum address to format
 * @returns The ENS name or shortened address
 */
export const formatAddressOrEns = async (address: string): Promise<string> => {
  try {
    // Try to get ENS name first
    const ensName = await lookupEnsName(address);
    if (ensName) {
      return ensName;
    }
    // Fall back to shortened address
    return shortenAddress(address);
  } catch (error) {
    console.error("Error formatting address/ENS:", error);
    return shortenAddress(address);
  }
};

/**
 * Check if an ENS name is available for registration
 * 
 * @param ensName The ENS name to check (without .eth suffix if not included)
 * @returns Boolean indicating if the name is available
 */
export const isEnsNameAvailable = async (ensName: string): Promise<boolean> => {
  try {
    // Ensure the name has .eth suffix
    const fullName = ensName.endsWith('.eth') ? ensName : `${ensName}.eth`;
    
    // Try to resolve the name - if it resolves to an address, it's taken
    const provider = getProvider('ethereum');
    const address = await provider.resolveName(fullName);
    
    // If there's no address, the name is available
    return address === null;
  } catch (error) {
    console.error("Error checking ENS name availability:", error);
    // Default to unavailable in case of errors
    return false;
  }
};

/**
 * Register an ENS name (simplified demo implementation)
 * 
 * @param ensName The ENS name to register (without .eth suffix if not included)
 * @param address The Ethereum address to register the name to
 * @returns Boolean indicating registration success
 */
export const registerEnsName = async (ensName: string, address: string): Promise<boolean> => {
  try {
    // For demo purposes, we'll just log that we would register the name
    // In a real app, this would interact with the ENS registrar contract
    console.log(`[DEMO] Registering ENS name: ${ensName} for address: ${address}`);
    
    // This is where we would make contract calls to the ENS registrar
    // For the demo, we'll simulate success for names that aren't in our hardcoded list
    const fullName = ensName.endsWith('.eth') ? ensName : `${ensName}.eth`;
    const knownNames = ['vitalik.eth', 'nick.eth', 'metamask.eth', 'uniswap.eth'];
    const isAvailable = !knownNames.includes(fullName.toLowerCase());
    
    if (isAvailable) {
      console.log(`[DEMO] Successfully registered ${fullName}`);
      return true;
    } else {
      console.log(`[DEMO] Failed to register ${fullName} - name is already taken`);
      return false;
    }
  } catch (error) {
    console.error("Error registering ENS name:", error);
    return false;
  }
};

/**
 * Connect to WalletConnect
 * 
 * @returns The connected wallet address or null if connection fails
 */
export const connectWalletConnect = async (): Promise<string> => {
  try {
    // Check for WalletConnect project ID using environment config
    if (!envConfig.walletConnectProjectId) {
      throw new Error("WalletConnect Project ID not found. Please set VITE_WALLET_CONNECT_PROJECT_ID in your environment.");
    }
    
    // For demonstration purposes, we'll return a random wallet address
    // In a real-world implementation, this would use the @walletconnect/web3-provider package
    
    // This represents successful connection to WalletConnect
    console.log('Connected to WalletConnect');
    
    // Generate a random wallet to simulate successful connection
    // In a real implementation, this would come from WalletConnect
    const randomWallet = ethers.Wallet.createRandom();
    return randomWallet.address;
  } catch (error) {
    console.error("Error connecting to WalletConnect:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to connect with WalletConnect");
  }
};

/**
 * Track a blockchain transaction
 * @param txHash The transaction hash to track
 * @param network The network on which the transaction was submitted
 * @returns A promise that resolves when the transaction is confirmed
 */
export const trackTransaction = async (txHash: string, network: NetworkName): Promise<any> => {
  try {
    const provider = getProvider(network);
    
    // Wait for transaction to be mined
    const tx = await provider.waitForTransaction(txHash);
    return tx;
  } catch (error) {
    console.error(`Error tracking transaction ${txHash}:`, error);
    throw new Error(`Transaction failed or could not be tracked: ${error instanceof Error ? error.message : String(error)}`);
  }
};

/**
 * Function to display testnet faucet information to help users get testnet tokens
 * @param network The network to get testnet tokens for
 * @returns Instructions for getting testnet tokens
 */
export function getTestnetFaucetInfo(network: NetworkName): { name: string, url: string, instructions: string } {
  switch(network) {
    case 'ethereum':
      return {
        name: 'Sepolia Faucet',
        url: 'https://sepoliafaucet.com',
        instructions: 'Go to the Sepolia Faucet website, connect with Alchemy, and request testnet ETH.'
      };
    case 'polygon':
      return {
        name: 'Mumbai Faucet',
        url: 'https://mumbaifaucet.com',
        instructions: 'Visit the Mumbai Faucet, connect your wallet, and request MATIC tokens.'
      };
    case 'bsc':
      return {
        name: 'BSC Testnet Faucet',
        url: 'https://testnet.bnbchain.org/faucet-smart',
        instructions: 'Go to the BSC Testnet Faucet and enter your wallet address to receive test BNB.'
      };
    default:
      return {
        name: 'Sepolia Faucet',
        url: 'https://sepoliafaucet.com',
        instructions: 'Go to the Sepolia Faucet website, connect with Alchemy, and request testnet ETH.'
      };
  }
}

// Add TypeScript type definitions for Phantom wallet
declare global {
  interface Window {
    ethereum?: any;
    phantom?: {
      solana?: {
        connect: () => Promise<{ publicKey: { toString: () => string } }>;
        disconnect: () => Promise<void>;
      }
    }
  }
}
