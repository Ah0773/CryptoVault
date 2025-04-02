/**
 * IPFS Service Module
 * 
 * This module provides functionality for interacting with IPFS networks
 * to store and retrieve NFT metadata and assets.
 */

import { NFT_STORAGE_TOKEN, IPFS_GATEWAY, FEATURES } from './env-config';
import { bufferToBase64, stringToBuffer } from './buffer-utils';
import { trackError } from './monitoring';

// Interface for NFT metadata
export interface NFTMetadata {
  name: string;
  description: string;
  image: string | File;
  external_url?: string;
  animation_url?: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
    display_type?: string;
  }>;
  properties?: Record<string, any>;
}

// Interface for the result of an IPFS upload
export interface IPFSUploadResult {
  cid: string;
  url: string;
  gateway: string;
}

/**
 * Convert a CID to a gateway URL
 */
export function cidToUrl(cid: string, gateway = IPFS_GATEWAY): string {
  if (!cid) return '';
  
  // Handle ipfs:// format
  if (cid.startsWith('ipfs://')) {
    cid = cid.replace('ipfs://', '');
  }
  
  // Handle Qm... format
  if (cid.startsWith('Qm') || cid.startsWith('bafy')) {
    // Ensure gateway ends with slash
    const baseGateway = gateway.endsWith('/') ? gateway : `${gateway}/`;
    return `${baseGateway}${cid}`;
  }
  
  // Return the original URL if it's already HTTP(S)
  if (cid.startsWith('http')) {
    return cid;
  }
  
  return `${gateway}${cid}`;
}

/**
 * Upload a file to IPFS via NFT.Storage API
 * 
 * For production use, this requires a valid NFT_STORAGE_TOKEN in env.
 * For development, this can fallback to a mock that returns dummy CIDs.
 */
export async function uploadToIPFS(
  file: File | Blob | string,
  fileName?: string
): Promise<IPFSUploadResult> {
  try {
    // Check if we're using real IPFS
    if (FEATURES.useRealIPFS && NFT_STORAGE_TOKEN) {
      // Prepare form data
      const formData = new FormData();
      
      if (typeof file === 'string') {
        // Handle string input by converting to blob
        const blob = new Blob([stringToBuffer(file)], { 
          type: file.startsWith('{') ? 'application/json' : 'text/plain' 
        });
        formData.append('file', blob, fileName || 'file.txt');
      } else {
        const name = (file instanceof File) ? file.name : undefined;
        formData.append('file', file, fileName || name || 'file');
      }
      
      // Upload to NFT.Storage
      const response = await fetch('https://api.nft.storage/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NFT_STORAGE_TOKEN}`
        },
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`NFT.Storage upload failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (!result.ok || !result.value.cid) {
        throw new Error('Invalid response from NFT.Storage');
      }
      
      const cid = result.value.cid;
      
      return {
        cid,
        url: `ipfs://${cid}`,
        gateway: cidToUrl(cid)
      };
    } else {
      // Development fallback
      console.warn('Using mock IPFS service. Set FEATURES.useRealIPFS and NFT_STORAGE_TOKEN for production use.');
      
      // Generate a deterministic mock CID based on the file content
      let mockCid: string;
      
      if (typeof file === 'string') {
        // For strings, use a hash of the content
        const hashCode = (s: string) => {
          let h = 0;
          for (let i = 0; i < s.length; i++) {
            h = Math.imul(31, h) + s.charCodeAt(i) | 0;
          }
          return h.toString(16).padStart(8, '0');
        };
        mockCid = `QmMock${hashCode(file)}${hashCode(file.slice(5))}${hashCode(file.slice(-5))}`;
      } else {
        // For files, use the size and type
        const size = file.size.toString(16).padStart(8, '0');
        const type = (file as File).type || 'application/octet-stream';
        const typeHash = type.split('').reduce((a, b) => a + b.charCodeAt(0), 0).toString(16).padStart(8, '0');
        const name = (file as File).name || 'unnamed';
        const nameHash = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0).toString(16).padStart(8, '0');
        
        mockCid = `QmMock${size}${typeHash}${nameHash}`;
      }
      
      return {
        cid: mockCid,
        url: `ipfs://${mockCid}`,
        gateway: cidToUrl(mockCid)
      };
    }
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'ipfs-service',
      action: 'uploadToIPFS'
    });
    throw new Error(`Failed to upload to IPFS: ${(error as Error).message}`);
  }
}

/**
 * Upload NFT metadata to IPFS
 */
export async function uploadMetadataToIPFS(
  metadata: NFTMetadata
): Promise<IPFSUploadResult> {
  try {
    // Handle the image field if it's a File
    if (typeof metadata.image !== 'string') {
      const imageUpload = await uploadToIPFS(metadata.image);
      metadata = {
        ...metadata,
        image: imageUpload.url
      };
    }
    
    // Handle the animation_url field if it's a File
    if (metadata.animation_url && typeof metadata.animation_url !== 'string') {
      const animationUpload = await uploadToIPFS(metadata.animation_url);
      metadata = {
        ...metadata,
        animation_url: animationUpload.url
      };
    }
    
    // Serialize the metadata to JSON
    const metadataJSON = JSON.stringify(metadata, null, 2);
    
    // Upload the metadata
    return await uploadToIPFS(
      metadataJSON,
      'metadata.json'
    );
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'ipfs-service',
      action: 'uploadMetadataToIPFS'
    });
    throw new Error(`Failed to upload metadata to IPFS: ${(error as Error).message}`);
  }
}

/**
 * Fetch data from IPFS
 */
export async function fetchFromIPFS(
  cid: string,
  responseType: 'json' | 'text' | 'blob' = 'json'
): Promise<any> {
  try {
    const url = cidToUrl(cid);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch from IPFS: ${response.statusText}`);
    }
    
    switch (responseType) {
      case 'json':
        return await response.json();
      case 'text':
        return await response.text();
      case 'blob':
        return await response.blob();
      default:
        return await response.json();
    }
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'ipfs-service',
      action: 'fetchFromIPFS',
      additionalData: { cid }
    });
    throw new Error(`Failed to fetch from IPFS: ${(error as Error).message}`);
  }
}

/**
 * Get metadata from an IPFS tokenURI
 */
export async function getMetadataFromTokenURI(tokenURI: string): Promise<NFTMetadata> {
  try {
    // Handle ipfs:// protocol
    if (tokenURI.startsWith('ipfs://')) {
      const cid = tokenURI.replace('ipfs://', '');
      return await fetchFromIPFS(cid, 'json');
    }
    
    // Handle HTTP URLs
    if (tokenURI.startsWith('http')) {
      const response = await fetch(tokenURI);
      if (!response.ok) {
        throw new Error(`Failed to fetch token metadata: ${response.statusText}`);
      }
      return await response.json();
    }
    
    // Handle base64-encoded metadata
    if (tokenURI.startsWith('data:application/json;base64,')) {
      const base64 = tokenURI.replace('data:application/json;base64,', '');
      const decodedData = atob(base64);
      return JSON.parse(decodedData);
    }
    
    throw new Error(`Unsupported tokenURI format: ${tokenURI}`);
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'ipfs-service',
      action: 'getMetadataFromTokenURI',
      additionalData: { tokenURI }
    });
    throw new Error(`Failed to get metadata from tokenURI: ${(error as Error).message}`);
  }
}

export default {
  cidToUrl,
  uploadToIPFS,
  uploadMetadataToIPFS,
  fetchFromIPFS,
  getMetadataFromTokenURI
};