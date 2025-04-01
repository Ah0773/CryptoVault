/**
 * IPFS Service for uploading and storing NFT assets and metadata
 */
import { Buffer } from 'buffer';
import { envConfig } from './env-config';

// Get IPFS Gateway from environment configuration
const IPFS_GATEWAY = envConfig.ipfsGateway;

// API endpoints for IPFS
const UPLOAD_ENDPOINT = '/api/ipfs/upload';
const METADATA_ENDPOINT = '/api/ipfs/metadata';

/**
 * Uploads a file to IPFS
 * 
 * @param file The file to upload
 * @returns The IPFS CID (Content Identifier)
 */
export async function uploadFileToIPFS(file: File): Promise<string> {
  try {
    // Create form data with the file
    const formData = new FormData();
    formData.append('file', file);
    
    // Call our server API to upload to IPFS
    const response = await fetch(UPLOAD_ENDPOINT, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to upload file to IPFS');
    }
    
    // Parse the response to get the CID
    const data = await response.json();
    
    if (!data.success || !data.cid) {
      throw new Error('Invalid response from IPFS upload');
    }
    
    console.log(`File uploaded to IPFS: ${data.cid}`);
    return data.cid;
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to upload file to IPFS');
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
    
    console.log(`Uploading metadata for: ${metadata.name}`);
    
    // Call our server API to upload metadata
    const response = await fetch(METADATA_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ metadata }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to upload metadata to IPFS');
    }
    
    // Parse the response to get the CID
    const data = await response.json();
    
    if (!data.success || !data.cid) {
      throw new Error('Invalid response from IPFS metadata upload');
    }
    
    console.log(`Metadata uploaded to IPFS: ${data.cid}`);
    return data.cid;
  } catch (error) {
    console.error('Error uploading metadata to IPFS:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to upload metadata to IPFS');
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