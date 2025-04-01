/**
 * IPFS Service for uploading and storing NFT assets and metadata
 */
import { Buffer } from 'buffer';
import { envConfig } from './env-config';

// Get IPFS Gateway from environment configuration
const IPFS_GATEWAY = envConfig.ipfsGateway;

// API endpoint for uploading to IPFS
// In production, we might use Pinata, Infura IPFS, or NFT.Storage
const MOCK_UPLOAD_ENDPOINT = '/api/ipfs/upload';

/**
 * Uploads a file to IPFS
 * 
 * @param file The file to upload
 * @returns The IPFS CID (Content Identifier)
 */
export async function uploadFileToIPFS(file: File): Promise<string> {
  try {
    // For demo purposes, we'll mock the IPFS upload
    // In a real implementation, this would call an IPFS service API
    
    const formData = new FormData();
    formData.append('file', file);
    
    // In a real implementation, we would call:
    // const response = await fetch(UPLOAD_ENDPOINT, {
    //   method: 'POST',
    //   body: formData
    // });
    
    // Mock response - in real implementation, this would be parsed from the API response
    const mockCid = `ipfs-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9]/g, '')}`;
    
    return mockCid;
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw new Error('Failed to upload file to IPFS');
  }
}

/**
 * Creates and uploads NFT metadata to IPFS
 * 
 * @param metadata The NFT metadata object
 * @returns The IPFS CID for the metadata JSON
 */
export async function uploadMetadataToIPFS(metadata: {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{ trait_type: string; value: string | number }>;
}): Promise<string> {
  try {
    // Ensure the image field is a proper IPFS URI
    if (!metadata.image.startsWith('ipfs://')) {
      metadata.image = `ipfs://${metadata.image}`;
    }
    
    // Convert metadata to JSON string
    const metadataJSON = JSON.stringify(metadata);
    
    // Create a blob from the JSON
    const blob = new Blob([metadataJSON], { type: 'application/json' });
    const file = new File([blob], `${metadata.name.replace(/[^a-zA-Z0-9]/g, '')}-metadata.json`, { type: 'application/json' });
    
    // Upload the metadata JSON file to IPFS
    const cid = await uploadFileToIPFS(file);
    
    return cid;
  } catch (error) {
    console.error('Error uploading metadata to IPFS:', error);
    throw new Error('Failed to upload metadata to IPFS');
  }
}

/**
 * Gets the IPFS Gateway URL for a CID
 * 
 * @param cid The IPFS CID
 * @returns The gateway URL
 */
export function getIPFSGatewayUrl(cid: string): string {
  // Remove ipfs:// prefix if present
  const cidWithoutPrefix = cid.replace('ipfs://', '');
  return `${IPFS_GATEWAY}${cidWithoutPrefix}`;
}

/**
 * Converts an IPFS CID to an IPFS URI
 * 
 * @param cid The IPFS CID
 * @returns The IPFS URI (ipfs://...)
 */
export function toIPFSUri(cid: string): string {
  // Remove ipfs:// prefix if present to avoid duplicates
  const cidWithoutPrefix = cid.replace('ipfs://', '');
  return `ipfs://${cidWithoutPrefix}`;
}