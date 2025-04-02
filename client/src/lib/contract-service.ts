/**
 * Contract interaction service for NFT minting and management
 * 
 * This service handles interaction with the MoonVaultNFT smart contract
 * on supported networks (Ethereum, Polygon, BSC).
 */
import { ethers } from 'ethers';
import MoonVaultNFTArtifact from '../contracts/MoonVaultNFT.json';
import { Buffer } from './buffer-polyfill';
import { NetworkName, getProvider } from './chain-config';
import { toIPFSUri } from './ipfs-service';

// Contract addresses for mainnet
// These should be updated after actual deployment
const CONTRACT_ADDRESSES: Record<NetworkName, string> = {
  'ethereum': '0x0000000000000000000000000000000000000000',
  'polygon': '0x0000000000000000000000000000000000000000',
  'bsc': '0x66fc29Ab9A3A1ce4A7bFb9c1364Dac92E97fe554'
};

// Contract addresses for testnets
// These are test contracts deployed to respective test networks
const TESTNET_CONTRACT_ADDRESSES: Record<NetworkName, string> = {
  'ethereum': '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853', // Sepolia 
  'polygon': '0x2E7dAB7635B5520fe407f30de347419a9b1bA056', // Mumbai
  'bsc': '0x2E7dAB7635B5520fe407f30de347419a9b1bA056' // BSC Testnet
};

// Chain IDs for networks
const CHAIN_IDS: Record<NetworkName, number> = {
  'ethereum': 1,
  'polygon': 137,
  'bsc': 56
};

// Testnet Chain IDs
const TESTNET_CHAIN_IDS: Record<NetworkName, number> = {
  'ethereum': 11155111, // Sepolia (updated from Goerli)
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
  // Determine if we should use testnet or mainnet
  // Check environment to determine if we should use testnet
  const useTestnet = import.meta.env.MODE === 'development';
  
  // Get the correct contract address based on network environment
  const contractAddress = useTestnet 
    ? TESTNET_CONTRACT_ADDRESSES[network] 
    : CONTRACT_ADDRESSES[network];
  
  if (!contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
    throw new Error(`Contract not deployed on network ${network}`);
  }
  
  const provider = getProvider(network);
  const signerOrProvider = signer || provider;
  
  return new ethers.Contract(
    contractAddress,
    MoonVaultNFTArtifact.abi,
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
 * @param royaltyBps Royalty percentage in basis points (optional, e.g., 250 = 2.5%)
 * @returns The transaction receipt
 */
export async function mintNFT(
  recipient: string,
  metadataCid: string,
  network: NetworkName,
  signer: ethers.Signer,
  royaltyBps: number = 250 // Default 2.5% royalty
): Promise<any> {
  const contract = await getNFTContract(network, signer);
  
  // Convert CID to IPFS URI
  const tokenURI = toIPFSUri(metadataCid);
  
  // Call the mintNFT function on the contract
  // Our contract has parameters (to, uri, royaltyBps) and is payable
  const mintFee = await contract.mintFee();
  const tx = await contract.mintNFT(recipient, tokenURI, royaltyBps, { value: mintFee });
  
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
    
    // Use the ERC721Enumerable functionality to get owned tokens
    const balance = await contract.balanceOf(ownerAddress);
    const tokenIds: number[] = [];
    
    // Loop through and get each token ID
    for (let i = 0; i < balance; i++) {
      const tokenId = await contract.tokenOfOwnerByIndex(ownerAddress, i);
      tokenIds.push(Number(tokenId));
    }
    
    return tokenIds;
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