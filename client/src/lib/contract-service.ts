/**
 * Contract Service
 * 
 * This module provides utilities for interacting with smart contracts,
 * including loading contract ABIs, creating contract instances, and
 * handling contract transactions.
 */

import { 
  Contract, Interface, Signer, JsonRpcProvider,
  TransactionResponse, TransactionReceipt, LogDescription
} from 'ethers';
import type { Provider, EventLog, Log } from 'ethers';
import { NetworkKey, getNetworkByKey, getContractAddress } from './chain-config';
import { createProvider, estimateGas, waitForTransaction } from './eth-utils';
import { trackError, trackTransaction } from './monitoring';

// MoonVaultNFT ABI
// This is a minimal ABI for the MoonVaultNFT contract - in reality, you'd load this from a JSON file
const MoonVaultNFTABI = [
  // View functions
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function totalSupply() view returns (uint256)",
  "function royaltyInfo(uint256 tokenId, uint256 salePrice) view returns (address receiver, uint256 royaltyAmount)",
  
  // Transaction functions
  "function mint(address to, string memory tokenURI) returns (uint256)",
  "function mintBatch(address to, string[] memory tokenURIs) returns (uint256[] memory)",
  "function approve(address to, uint256 tokenId)",
  "function setApprovalForAll(address operator, bool approved)",
  "function transferFrom(address from, address to, uint256 tokenId)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)",
  "function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data)",
  
  // Events
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)"
];

// Contract interface cache
const contractInterfaceCache: Record<string, ethers.Interface> = {};

// Contract instance cache
const contractInstanceCache: Record<string, ethers.Contract> = {};

/**
 * Get a contract interface
 */
export function getContractInterface(contractName: string): ethers.Interface {
  // Check cache first
  if (contractInterfaceCache[contractName]) {
    return contractInterfaceCache[contractName];
  }
  
  // Create new interface based on contract name
  let abi: any[];
  
  switch (contractName) {
    case 'MoonVaultNFT':
      abi = MoonVaultNFTABI;
      break;
    default:
      throw new Error(`Unknown contract: ${contractName}`);
  }
  
  // Create and cache interface
  const contractInterface = new ethers.Interface(abi);
  contractInterfaceCache[contractName] = contractInterface;
  
  return contractInterface;
}

/**
 * Get a deployed contract instance
 */
export async function getContract(
  contractName: string,
  networkKey: NetworkKey,
  signerOrProvider?: ethers.Signer | ethers.Provider
): Promise<ethers.Contract> {
  // Get contract address for the specified network
  let contractAddress: string | undefined;
  
  switch (contractName) {
    case 'MoonVaultNFT':
      contractAddress = getContractAddress(networkKey, 'moonVaultNFT');
      break;
    default:
      throw new Error(`Unknown contract: ${contractName}`);
  }
  
  if (!contractAddress) {
    throw new Error(`Contract ${contractName} not deployed on ${networkKey}`);
  }
  
  // Create cache key
  const cacheKey = `${contractName}-${networkKey}-${contractAddress}`;
  
  // Check cache first
  if (contractInstanceCache[cacheKey] && !signerOrProvider) {
    return contractInstanceCache[cacheKey];
  }
  
  // Get contract interface
  const contractInterface = getContractInterface(contractName);
  
  // Get provider if not provided
  let provider: ethers.Provider;
  if (!signerOrProvider) {
    provider = await createProvider(networkKey);
  } else if (signerOrProvider instanceof ethers.Signer) {
    provider = signerOrProvider.provider!;
  } else {
    provider = signerOrProvider;
  }
  
  // Create contract instance
  const contract = new ethers.Contract(
    contractAddress,
    contractInterface,
    signerOrProvider || provider
  );
  
  // Cache contract instance if no signer provided
  if (!signerOrProvider) {
    contractInstanceCache[cacheKey] = contract;
  }
  
  return contract;
}

/**
 * NFT Minting Parameters
 */
export interface MintParams {
  to: string;
  tokenURI: string;
  value?: string | bigint;
}

/**
 * Mint an NFT
 */
export async function mintNFT(
  params: MintParams,
  signer: ethers.Signer,
  networkKey: NetworkKey
): Promise<{
  transactionHash: string;
  tokenId: string;
}> {
  try {
    // Get the contract with signer
    const contract = await getContract('MoonVaultNFT', networkKey, signer);
    
    // Get the connected address
    const address = await signer.getAddress();
    
    // Prepare transaction options
    const overrides: { value?: bigint } = {};
    if (params.value) {
      overrides.value = typeof params.value === 'string' 
        ? BigInt(params.value) 
        : params.value;
    }
    
    // Estimate gas for the transaction
    const gasLimit = await estimateGas(
      {
        to: contract.target as string,
        from: address,
        data: contract.interface.encodeFunctionData('mint', [params.to, params.tokenURI]),
        ...overrides
      },
      signer.provider!
    );
    
    // Mint the NFT
    const tx = await contract.mint(params.to, params.tokenURI, {
      gasLimit,
      ...overrides
    });
    
    // Track transaction
    trackTransaction(
      tx.hash,
      networkKey,
      'mint',
      { to: params.to, tokenURI: params.tokenURI }
    );
    
    // Wait for transaction to be confirmed
    const receipt = await waitForTransaction(tx);
    
    // Extract token ID from logs
    // In the Transfer event, the tokenId is the 3rd indexed parameter
    const transferEvent = receipt.logs
      .map(log => {
        try {
          return contract.interface.parseLog({
            topics: log.topics as string[],
            data: log.data
          });
        } catch (e) {
          return null;
        }
      })
      .find(event => event && event.name === 'Transfer');
    
    if (!transferEvent) {
      throw new Error('Transfer event not found in transaction receipt');
    }
    
    return {
      transactionHash: receipt.hash,
      tokenId: transferEvent.args[2].toString()
    };
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'contract-service',
      action: 'mintNFT',
      additionalData: { params, networkKey }
    });
    throw new Error(`Failed to mint NFT: ${(error as Error).message}`);
  }
}

/**
 * Transfer parameters
 */
export interface TransferParams {
  from: string;
  to: string;
  tokenId: string | number;
  data?: string;
  safe?: boolean;
}

/**
 * Transfer an NFT
 */
export async function transferNFT(
  params: TransferParams,
  signer: ethers.Signer,
  networkKey: NetworkKey
): Promise<string> {
  try {
    // Get the contract with signer
    const contract = await getContract('MoonVaultNFT', networkKey, signer);
    
    // Get the connected address
    const address = await signer.getAddress();
    
    // Ensure from address matches signer
    if (params.from.toLowerCase() !== address.toLowerCase()) {
      throw new Error('Signer address does not match from address');
    }
    
    // Choose transfer method
    const methodName = params.safe 
      ? params.data 
        ? 'safeTransferFrom(address,address,uint256,bytes)' 
        : 'safeTransferFrom(address,address,uint256)'
      : 'transferFrom';
    
    // Prepare args
    const args = [params.from, params.to, params.tokenId];
    if (params.safe && params.data) {
      args.push(params.data);
    }
    
    // Estimate gas
    const gasLimit = await estimateGas(
      {
        to: contract.target as string,
        from: address,
        data: contract.interface.encodeFunctionData(methodName, args)
      },
      signer.provider!
    );
    
    // Execute transfer
    const tx = await contract[methodName](...args, { gasLimit });
    
    // Track transaction
    trackTransaction(
      tx.hash,
      networkKey,
      'transfer',
      { from: params.from, to: params.to, tokenId: params.tokenId }
    );
    
    // Wait for transaction to be confirmed
    const receipt = await waitForTransaction(tx);
    
    return receipt.hash;
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'contract-service',
      action: 'transferNFT',
      additionalData: { params, networkKey }
    });
    throw new Error(`Failed to transfer NFT: ${(error as Error).message}`);
  }
}

/**
 * Get NFT metadata from tokenURI
 */
export async function getNFTMetadata(
  tokenId: string | number,
  networkKey: NetworkKey
): Promise<any> {
  try {
    // Get contract instance
    const contract = await getContract('MoonVaultNFT', networkKey);
    
    // Get tokenURI
    const tokenURI = await contract.tokenURI(tokenId);
    
    // Fetch metadata from tokenURI
    if (tokenURI.startsWith('ipfs://')) {
      // Convert IPFS URI to HTTP
      const ipfsGateway = 'https://ipfs.io/ipfs/';
      const cid = tokenURI.replace('ipfs://', '');
      const url = `${ipfsGateway}${cid}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch IPFS metadata: ${response.statusText}`);
      }
      
      return await response.json();
    } else if (tokenURI.startsWith('http')) {
      // Fetch from HTTP URL
      const response = await fetch(tokenURI);
      if (!response.ok) {
        throw new Error(`Failed to fetch HTTP metadata: ${response.statusText}`);
      }
      
      return await response.json();
    } else if (tokenURI.startsWith('data:application/json;base64,')) {
      // Decode base64 encoded JSON
      const base64 = tokenURI.replace('data:application/json;base64,', '');
      const json = atob(base64);
      return JSON.parse(json);
    } else {
      throw new Error(`Unsupported tokenURI format: ${tokenURI}`);
    }
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'contract-service',
      action: 'getNFTMetadata',
      additionalData: { tokenId, networkKey }
    });
    throw new Error(`Failed to get NFT metadata: ${(error as Error).message}`);
  }
}

/**
 * Get balance of NFTs for an address
 */
export async function getNFTBalance(
  address: string,
  networkKey: NetworkKey
): Promise<number> {
  try {
    // Get contract instance
    const contract = await getContract('MoonVaultNFT', networkKey);
    
    // Get balance
    const balance = await contract.balanceOf(address);
    
    return Number(balance);
  } catch (error) {
    trackError(error as Error, 'low', {
      component: 'contract-service',
      action: 'getNFTBalance',
      additionalData: { address, networkKey }
    });
    throw new Error(`Failed to get NFT balance: ${(error as Error).message}`);
  }
}

export default {
  getContractInterface,
  getContract,
  mintNFT,
  transferNFT,
  getNFTMetadata,
  getNFTBalance
};