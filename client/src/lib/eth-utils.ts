import { ethers } from "ethers";

// Mock data for the Ethereum provider
export const mockProvider = {
  getSigner: () => ({
    getAddress: async () => "0x7a235de1",
  }),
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

// Connect to wallet
export const connectWallet = async (): Promise<string> => {
  // In a real application, this would use window.ethereum or a similar provider
  try {
    // Mock wallet connection
    // In a real app, this would be:
    // const provider = new ethers.providers.Web3Provider(window.ethereum);
    // await provider.send("eth_requestAccounts", []);
    // const signer = provider.getSigner();
    // const address = await signer.getAddress();
    
    // For now, just return a mock address
    return "0x7a235de1";
  } catch (error) {
    console.error("Error connecting to wallet:", error);
    throw new Error("Failed to connect wallet");
  }
};

// Get ETH balance
export const getEthBalance = async (address: string): Promise<string> => {
  // In a real application, this would fetch the actual balance
  // For now, just return a mock balance
  return "1.245";
};

// Convert ETH to USD
export const ethToUsd = (ethAmount: string): string => {
  // Mock conversion at a rate of $1800 per ETH
  const rate = 1800;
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
