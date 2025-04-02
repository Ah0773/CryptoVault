/**
 * API Validator Module
 * 
 * This module provides Zod validation schemas for all API endpoints to ensure
 * proper request validation before processing.
 */

import { z } from 'zod';
import { insertNftSchema, insertTransactionSchema, insertUserSchema } from '@shared/schema';

// Common validation patterns
const WALLET_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;
const IPFS_HASH_REGEX = /^(ipfs:\/\/|Qm)[a-zA-Z0-9]{44,64}$/;
const CONTRACT_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;
const TRANSACTION_HASH_REGEX = /^0x[a-fA-F0-9]{64}$/;

// ------------ User Validators ------------

// User connect/wallet validation
export const walletConnectSchema = z.object({
  walletAddress: z.string().regex(WALLET_ADDRESS_REGEX, 'Invalid wallet address format'),
  username: z.string().min(3).max(30).optional(),
});

// User update validation
export const userUpdateSchema = z.object({
  username: z.string().min(3).max(30).optional(),
  avatarColor: z.string().min(3).max(100).optional(),
  bio: z.string().max(500).optional(),
});

// User search validation
export const userSearchSchema = z.object({
  query: z.string().min(1).max(50),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// ------------ NFT Validators ------------

// Enhanced NFT creation validation
export const createNftSchema = insertNftSchema.extend({
  // Ensure imageUrl is a proper IPFS hash or URL
  imageUrl: z.string().url().or(z.string().regex(IPFS_HASH_REGEX, 'Invalid IPFS hash format')),
  
  // Ensure metadataUrl is a proper IPFS hash or URL
  metadataUrl: z.string().url().or(z.string().regex(IPFS_HASH_REGEX, 'Invalid IPFS hash format')),
  
  // Additional safety checks
  name: z.string().min(1).max(100).trim(),
  description: z.string().max(1000).trim().optional(),
  
  // Validate owner ID
  ownerId: z.number().int().positive(),
  
  // Validate collection ID
  collectionId: z.number().int().positive(),
  
  // Additional validation for token ID
  tokenId: z.number().int().nonnegative().optional(),
});

// NFT transfer validation
export const nftTransferSchema = z.object({
  nftId: z.number().int().positive(),
  fromAddress: z.string().regex(WALLET_ADDRESS_REGEX, 'Invalid source wallet address'),
  toAddress: z.string().regex(WALLET_ADDRESS_REGEX, 'Invalid destination wallet address'),
  price: z.number().nonnegative().optional(),
  currencySymbol: z.string().max(10).optional(),
  transactionHash: z.string().regex(TRANSACTION_HASH_REGEX, 'Invalid transaction hash').optional(),
});

// NFT search parameters
export const nftSearchSchema = z.object({
  query: z.string().max(100).optional(),
  collectionId: z.number().int().positive().optional(),
  ownerId: z.number().int().positive().optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().nonnegative().optional(),
  sortBy: z.enum(['createdAt', 'price', 'name']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// ------------ Transaction Validators ------------

// Enhanced transaction validation
export const createTransactionSchema = insertTransactionSchema.extend({
  // Validate transaction type
  type: z.enum(['mint', 'transfer', 'sale', 'burn']),
  
  // Validate addresses
  fromAddress: z.string().regex(WALLET_ADDRESS_REGEX, 'Invalid source wallet address'),
  toAddress: z.string().regex(WALLET_ADDRESS_REGEX, 'Invalid destination wallet address'),
  
  // Ensure price is valid when provided
  price: z.number().nonnegative().optional(),
  
  // Additional validation
  transactionHash: z.string().regex(TRANSACTION_HASH_REGEX, 'Invalid transaction hash').optional(),
  blockNumber: z.number().int().nonnegative().optional(),
  networkId: z.number().int().nonnegative().optional(),
});

// Transaction search
export const transactionSearchSchema = z.object({
  userId: z.number().int().positive().optional(),
  nftId: z.number().int().positive().optional(),
  type: z.enum(['mint', 'transfer', 'sale', 'burn']).optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// ------------ IPFS Validators ------------

// IPFS Upload validation
export const ipfsUploadSchema = z.object({
  file: z.any(), // Handled by multer middleware
});

// IPFS Metadata validation
export const ipfsMetadataSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  image: z.string().url().or(z.string().regex(IPFS_HASH_REGEX, 'Invalid IPFS hash format')).optional(),
  external_url: z.string().url().optional(),
  attributes: z
    .array(
      z.object({
        trait_type: z.string().min(1).max(50),
        value: z.union([z.string(), z.number(), z.boolean()]),
        display_type: z.string().optional(),
      })
    )
    .optional(),
});

// Export all schemas as an object for easy access
export default {
  walletConnectSchema,
  userUpdateSchema,
  userSearchSchema,
  createNftSchema,
  nftTransferSchema,
  nftSearchSchema,
  createTransactionSchema,
  transactionSearchSchema,
  ipfsUploadSchema,
  ipfsMetadataSchema,
};