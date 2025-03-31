import { ethers } from "ethers";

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
      
      // Convert Solana address to ETH-like format for compatibility
      // (our app expects ETH-formatted addresses)
      const ethAddress = '0x' + publicKey.toString().slice(0, 40);
      
      // Return ETH-formatted address
      return ethAddress;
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
    const wallet = ethers.Wallet.fromPhrase(seedPhrase);
    
    // Return the wallet's address
    return wallet.address;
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
