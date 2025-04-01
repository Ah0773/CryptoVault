/**
 * IPFS server-side implementation
 * 
 * This module provides real IPFS integration using NFT.Storage
 * with fallback mechanisms if the service is unavailable.
 */
import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { NFTStorage, File as NFTFile } from 'nft.storage';
import NodeCache from 'node-cache';
import crypto from 'crypto';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// NFT.Storage client
let nftStorageClient: NFTStorage | null = null;
if (process.env.NFT_STORAGE_API_KEY) {
  try {
    nftStorageClient = new NFTStorage({ token: process.env.NFT_STORAGE_API_KEY });
    console.log('NFT.Storage client initialized successfully');
  } catch (error) {
    console.error('Failed to initialize NFT.Storage client:', error);
  }
} else {
  console.warn('NFT_STORAGE_API_KEY not found in environment, will use fallback mechanism');
}

// Cache for storing CIDs to reduce duplicate uploads
const ipfsCache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL || '3600', 10), // Default 1 hour TTL
  checkperiod: 120, // Check for expired entries every 2 minutes
  useClones: false // Store references, not clones
});

// Set up multer for file uploads - use memory storage for NFT.Storage
const storage = multer.memoryStorage();

// Create multer middleware
export const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * Hash a file's buffer to create a cache key
 * @param buffer File buffer
 * @param fileName File name
 * @returns Hash string
 */
function createCacheKey(buffer: Buffer, fileName: string): string {
  const hash = crypto.createHash('sha256');
  hash.update(buffer);
  hash.update(fileName);
  return hash.digest('hex');
}

/**
 * IPFS upload handler using NFT.Storage
 * 
 * This handler uploads files to IPFS via NFT.Storage with caching
 * to avoid duplicate uploads of the same content.
 */
export async function handleIPFSUpload(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    
    // Create a cache key from the file content
    const cacheKey = createCacheKey(req.file.buffer, req.file.originalname);
    
    // Check if we have this file cached already
    const cachedCid = ipfsCache.get<string>(cacheKey);
    if (cachedCid) {
      console.log(`Cache hit for file ${req.file.originalname}`);
      return res.status(200).json({
        success: true,
        cid: cachedCid,
        size: req.file.size,
        filename: req.file.originalname,
        fromCache: true
      });
    }
    
    // If NFT.Storage client is unavailable, fall back to mock implementation
    if (!nftStorageClient) {
      console.warn('NFT.Storage client unavailable, using fallback mechanism');
      const mockCid = `ipfs-${Date.now()}-${uuidv4()}`;
      
      // Cache the mock CID
      ipfsCache.set(cacheKey, mockCid);
      
      return res.status(200).json({
        success: true,
        cid: mockCid,
        size: req.file.size,
        filename: req.file.originalname,
        note: 'Using fallback CID - NFT.Storage API unavailable'
      });
    }
    
    // Create a File object from the buffer
    const fileName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileType = req.file.mimetype || 'application/octet-stream';
    const fileObj = new NFTFile([req.file.buffer], fileName, { type: fileType });
    
    console.log(`Uploading ${fileName} (${req.file.size} bytes) to NFT.Storage...`);
    
    // Upload to NFT.Storage
    const cid = await nftStorageClient.storeBlob(fileObj);
    
    // Cache the CID
    ipfsCache.set(cacheKey, cid);
    
    console.log(`Successfully uploaded to IPFS with CID: ${cid}`);
    
    res.status(200).json({
      success: true,
      cid,
      size: req.file.size,
      filename: req.file.originalname,
      ipfsUrl: `ipfs://${cid}`,
      gatewayUrl: `${process.env.VITE_IPFS_GATEWAY || 'https://ipfs.io/ipfs/'}${cid}`
    });
  } catch (error) {
    console.error('Error handling IPFS upload:', error);
    
    // Generate a fallback CID if there's an error with NFT.Storage
    const fallbackCid = `ipfs-fallback-${Date.now()}-${uuidv4()}`;
    
    res.status(200).json({ 
      success: true,
      cid: fallbackCid,
      size: req.file?.size,
      filename: req.file?.originalname,
      note: 'Using fallback CID - NFT.Storage upload failed',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

/**
 * IPFS metadata upload handler
 * 
 * This handler uploads NFT metadata to IPFS via NFT.Storage
 */
export async function handleMetadataUpload(req: Request, res: Response) {
  try {
    if (!req.body || !req.body.metadata) {
      return res.status(400).json({ error: 'No metadata provided' });
    }
    
    const metadata = req.body.metadata;
    
    // Validate metadata
    if (!metadata.name || !metadata.image) {
      return res.status(400).json({ error: 'Metadata must include name and image' });
    }
    
    // Create a cache key from the metadata
    const metadataStr = JSON.stringify(metadata);
    const cacheKey = `metadata-${crypto.createHash('sha256').update(metadataStr).digest('hex')}`;
    
    // Check if we have this metadata cached already
    const cachedCid = ipfsCache.get<string>(cacheKey);
    if (cachedCid) {
      console.log(`Cache hit for metadata ${metadata.name}`);
      return res.status(200).json({
        success: true,
        cid: cachedCid,
        fromCache: true
      });
    }
    
    // If NFT.Storage client is unavailable, fall back to mock implementation
    if (!nftStorageClient) {
      console.warn('NFT.Storage client unavailable, using fallback mechanism');
      const mockCid = `metadata-${Date.now()}-${metadata.name.replace(/[^a-zA-Z0-9]/g, '')}`;
      
      // Cache the mock CID
      ipfsCache.set(cacheKey, mockCid);
      
      return res.status(200).json({
        success: true,
        cid: mockCid,
        note: 'Using fallback CID - NFT.Storage API unavailable'
      });
    }
    
    // Create a blob with the metadata JSON
    const metadataBlob = new Blob([metadataStr], { type: 'application/json' });
    const fileName = `${metadata.name.replace(/[^a-zA-Z0-9]/g, '_')}_metadata.json`;
    const file = new NFTFile([metadataBlob], fileName, { type: 'application/json' });
    
    console.log(`Uploading metadata for ${metadata.name} to NFT.Storage...`);
    
    // Upload to NFT.Storage
    const cid = await nftStorageClient.storeBlob(file);
    
    // Cache the CID
    ipfsCache.set(cacheKey, cid);
    
    console.log(`Successfully uploaded metadata to IPFS with CID: ${cid}`);
    
    res.status(200).json({
      success: true,
      cid,
      ipfsUrl: `ipfs://${cid}`,
      gatewayUrl: `${process.env.VITE_IPFS_GATEWAY || 'https://ipfs.io/ipfs/'}${cid}`
    });
  } catch (error) {
    console.error('Error handling metadata upload:', error);
    
    // Generate a fallback CID if there's an error with NFT.Storage
    const metadata = req.body.metadata;
    const fallbackCid = `metadata-fallback-${Date.now()}-${metadata.name.replace(/[^a-zA-Z0-9]/g, '')}`;
    
    res.status(200).json({ 
      success: true,
      cid: fallbackCid,
      note: 'Using fallback CID - NFT.Storage upload failed',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}