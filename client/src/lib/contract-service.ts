/**
 * Contract interaction service for NFT minting and management
 */
import { ethers } from 'ethers';
import SimpleNFTArtifact from '../contracts/SimpleNFT.json';
import { NetworkName, getProvider } from './chain-config';
import { toIPFSUri } from './ipfs-service';

// Contract addresses from the artifact
const CONTRACT_ADDRESSES: Record<number, string> = {
  // Mumbai testnet
  80001: SimpleNFTArtifact.networks[80001]?.address,
  // Polygon mainnet
  137: SimpleNFTArtifact.networks[137]?.address
};

// Chain IDs for networks
const CHAIN_IDS: Record<NetworkName, number> = {
  'ethereum': 1,
  'polygon': 137,
  'bsc': 56
};

// Testnet Chain IDs
const TESTNET_CHAIN_IDS: Record<NetworkName, number> = {
  'ethereum': 5, // Goerli
  'polygon': 80001, // Mumbai
  'bsc': 97 // BSC Testnet
};

/**
 * Gets the NFT contract instance
 * 
 * @param network The network to use
 * @param signer Optional signer for transactions (required for state-changing operations)
 * @returns The contract instance
 */
export async function getNFTContract(network: NetworkName, signer?: ethers.Signer) {
  // Determine if we should use testnet (for development)
  const useTestnet = true; // Toggle this based on environment
  
  const chainId = useTestnet ? TESTNET_CHAIN_IDS[network] : CHAIN_IDS[network];
  const contractAddress = CONTRACT_ADDRESSES[chainId];
  
  if (!contractAddress) {
    throw new Error(`Contract not deployed on network ${network} (chain ID: ${chainId})`);
  }
  
  const provider = getProvider(network);
  const signerOrProvider = signer || provider;
  
  return new ethers.Contract(
    contractAddress,
    SimpleNFTArtifact.abi,
    signerOrProvider
  );
}

/**
 * Mints a new NFT
 * 
 * @param recipient The recipient address
 * @param metadataCid The IPFS CID for the metadata
 * @param network The network to mint on
 * @param signer The signer (wallet) to use
 * @returns The transaction receipt
 */
export async function mintNFT(
  recipient: string,
  metadataCid: string,
  network: NetworkName,
  signer: ethers.Signer
): Promise<ethers.ContractTransactionReceipt> {
  const contract = await getNFTContract(network, signer);
  
  // Convert CID to IPFS URI
  const tokenURI = toIPFSUri(metadataCid);
  
  // Call the mintNFT function on the contract
  const tx = await contract.mintNFT(recipient, tokenURI);
  
  // Wait for the transaction to be mined
  const receipt = await tx.wait();
  
  return receipt;
}

/**
 * Gets all NFTs owned by an address
 * 
 * @param ownerAddress The owner's address
 * @param network The network to query
 * @returns An array of token IDs
 */
export async function getOwnedNFTs(
  ownerAddress: string,
  network: NetworkName
): Promise<number[]> {
  try {
    const contract = await getNFTContract(network);
    
    // Note: This is a simplified implementation
    // In a real-world scenario, you would need to index events
    // or use a service like Moralis, Alchemy, or The Graph
    
    // Mock implementation for demo purposes
    // In production, you'd use contract events or an indexing service
    return [1, 2, 3]; // Placeholder
  } catch (error) {
    console.error('Error getting owned NFTs:', error);
    return [];
  }
}

/**
 * Gets the metadata URI for a token
 * 
 * @param tokenId The token ID
 * @param network The network
 * @returns The token URI
 */
export async function getTokenURI(
  tokenId: number,
  network: NetworkName
): Promise<string> {
  const contract = await getNFTContract(network);
  return await contract.tokenURI(tokenId);
}

/**
 * Checks if the wallet is the owner of the contract
 * 
 * @param walletAddress The wallet address to check
 * @param network The network
 * @returns Boolean indicating if the wallet is the contract owner
 */
export async function isContractOwner(
  walletAddress: string,
  network: NetworkName
): Promise<boolean> {
  const contract = await getNFTContract(network);
  const owner = await contract.owner();
  return owner.toLowerCase() === walletAddress.toLowerCase();
}