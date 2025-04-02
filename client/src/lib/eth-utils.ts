/**
 * Ethereum Utilities
 * 
 * This module provides utility functions for working with Ethereum and other EVM chains.
 */

import * as ethers from 'ethers';
import { 
  JsonRpcProvider, Wallet, Contract, Interface, 
  verifyMessage as ethVerifyMessage, formatUnits, parseUnits, isAddress,
  TransactionRequest, TransactionResponse, TransactionReceipt, Signer
} from 'ethers';
import type { Provider, FeeData } from 'ethers';
import { NetworkKey, getNetworkByKey, getBestRpcUrl } from './chain-config';
import { FEATURE_FLAGS } from './production-config';
import { trackError } from './monitoring';

/**
 * Create a provider for a specific network
 */
export async function createProvider(networkKey: NetworkKey): Promise<ethers.JsonRpcProvider> {
  try {
    // Get the best RPC URL for the network
    const rpcUrl = await getBestRpcUrl(networkKey);
    return new ethers.JsonRpcProvider(rpcUrl);
  } catch (error) {
    console.error(`Failed to create provider for ${networkKey}:`, error);
    
    // Fall back to first RPC URL if best URL selection fails
    const network = getNetworkByKey(networkKey);
    return new ethers.JsonRpcProvider(network.rpcUrls[0]);
  }
}

/**
 * Format an Ethereum address for display
 */
export function formatAddress(address: string, chars = 4): string {
  if (!address || address.length < 10) {
    return address || '';
  }
  
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
}

/**
 * Shorten address for display (alias of formatAddress for compatibility)
 */
export function shortenAddress(address: string, chars = 4): string {
  return formatAddress(address, chars);
}

/**
 * Check if an address is a valid Ethereum address
 */
export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address);
  } catch (error) {
    return false;
  }
}

/**
 * Calculate gas price with a buffer to ensure transaction goes through
 */
export async function getGasPriceWithBuffer(
  provider: ethers.Provider,
  bufferPercentage = 10
): Promise<bigint> {
  try {
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice || 0n;
    
    // Add buffer to gas price
    const buffer = (gasPrice * BigInt(bufferPercentage)) / 100n;
    return gasPrice + buffer;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'eth-utils',
      action: 'getGasPriceWithBuffer'
    });
    
    // Return default gas price if fetching fails
    return 20000000000n; // 20 gwei
  }
}

/**
 * Format amount of wei to ETH (or other token) with proper decimal places
 */
export function formatWeiToEth(wei: bigint | string, decimals = 18, displayDecimals = 4): string {
  try {
    const weiValue = typeof wei === 'string' ? BigInt(wei) : wei;
    const ethValue = ethers.formatUnits(weiValue, decimals);
    
    // Format to specified decimal places
    return parseFloat(ethValue).toFixed(displayDecimals);
  } catch (error) {
    console.error('Error formatting wei to ETH:', error);
    return '0';
  }
}

/**
 * Convert ETH (or other token) amount to wei
 */
export function parseEthToWei(eth: string | number, decimals = 18): bigint {
  try {
    return ethers.parseUnits(eth.toString(), decimals);
  } catch (error) {
    console.error('Error parsing ETH to wei:', error);
    return 0n;
  }
}

/**
 * Encode contract function data
 */
export function encodeFunction(
  contractInterface: ethers.Interface,
  functionName: string,
  args: any[] = []
): string {
  try {
    return contractInterface.encodeFunctionData(functionName, args);
  } catch (error) {
    console.error(`Error encoding function ${functionName}:`, error);
    throw error;
  }
}

/**
 * Decode contract function result
 */
export function decodeResult(
  contractInterface: ethers.Interface,
  functionName: string,
  data: string
): any {
  try {
    return contractInterface.decodeFunctionResult(functionName, data);
  } catch (error) {
    console.error(`Error decoding result for ${functionName}:`, error);
    throw error;
  }
}

/**
 * ENS name resolution (forward and reverse)
 */
export async function resolveEns(
  provider: ethers.Provider,
  nameOrAddress: string
): Promise<string | null> {
  if (!FEATURE_FLAGS.enableENS) {
    return null;
  }

  try {
    // If input looks like an address, do reverse lookup
    if (isValidAddress(nameOrAddress)) {
      return await provider.lookupAddress(nameOrAddress) || nameOrAddress;
    }
    
    // If input looks like an ENS name, resolve to address
    if (nameOrAddress.endsWith('.eth')) {
      return await provider.resolveName(nameOrAddress) || nameOrAddress;
    }
    
    return nameOrAddress;
  } catch (error) {
    console.warn('ENS resolution error:', error);
    return nameOrAddress;
  }
}

/**
 * Validate an address or resolve an ENS name to an address
 * @param addressOrEns Ethereum address or ENS name
 * @returns Resolved Ethereum address or null if invalid
 */
export async function validateAndResolveAddress(addressOrEns: string): Promise<string | null> {
  try {
    // Direct validation if it looks like an address
    if (addressOrEns && addressOrEns.startsWith('0x') && addressOrEns.length === 42) {
      return isValidAddress(addressOrEns) ? addressOrEns : null;
    }
    
    // For ENS names or potential addresses, try to get a provider
    const provider = await createProvider('ethereum');
    
    // Try to resolve name to address (returns address for both ENS names and valid addresses)
    const resolved = await provider.resolveName(addressOrEns);
    
    return resolved;
  } catch (error) {
    console.error('Error validating/resolving address:', error);
    return null;
  }
}

/**
 * Sign a message with a wallet
 */
export async function signMessage(
  wallet: ethers.Wallet,
  message: string
): Promise<string> {
  try {
    return await wallet.signMessage(message);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'eth-utils',
      action: 'signMessage'
    });
    throw new Error(`Failed to sign message: ${(error as Error).message}`);
  }
}

/**
 * Verify a message signature
 */
export function verifyMessage(
  message: string,
  signature: string
): string {
  try {
    return ethVerifyMessage(message, signature);
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'eth-utils',
      action: 'verifyMessage'
    });
    throw new Error(`Failed to verify message: ${(error as Error).message}`);
  }
}

/**
 * Estimate gas for a transaction
 */
export async function estimateGas(
  transaction: ethers.TransactionRequest,
  provider: ethers.Provider
): Promise<bigint> {
  try {
    const gasEstimate = await provider.estimateGas(transaction);
    
    // Add a 20% buffer to the gas estimate for safety
    return (gasEstimate * 120n) / 100n;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'eth-utils',
      action: 'estimateGas',
      additionalData: { transaction }
    });
    throw new Error(`Failed to estimate gas: ${(error as Error).message}`);
  }
}

/**
 * Send a transaction and wait for it to be mined
 */
export async function sendTransaction(
  wallet: ethers.Wallet,
  transaction: ethers.TransactionRequest
): Promise<ethers.TransactionResponse> {
  try {
    // Ensure gasLimit is set
    if (!transaction.gasLimit) {
      transaction.gasLimit = await estimateGas(transaction, wallet.provider);
    }
    
    // Send the transaction
    return await wallet.sendTransaction(transaction);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'eth-utils',
      action: 'sendTransaction',
      additionalData: { transaction }
    });
    throw new Error(`Transaction failed: ${(error as Error).message}`);
  }
}

/**
 * Wait for a transaction to be confirmed
 */
export async function waitForTransaction(
  transactionResponse: ethers.TransactionResponse,
  confirmations = 1
): Promise<ethers.TransactionReceipt> {
  try {
    return await transactionResponse.wait(confirmations);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'eth-utils',
      action: 'waitForTransaction',
      additionalData: { transactionHash: transactionResponse.hash }
    });
    throw new Error(`Transaction confirmation failed: ${(error as Error).message}`);
  }
}

export default {
  createProvider,
  formatAddress,
  shortenAddress,
  isValidAddress,
  getGasPriceWithBuffer,
  formatWeiToEth,
  parseEthToWei,
  encodeFunction,
  decodeResult,
  resolveEns,
  validateAndResolveAddress,
  signMessage,
  verifyMessage,
  estimateGas,
  sendTransaction,
  waitForTransaction
};