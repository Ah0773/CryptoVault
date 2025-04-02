// This file contains types and utilities for handling NFT data

import { NftWithCollection, TransactionWithDetails } from "@shared/schema";

// Helper to format date relative to now (e.g., "2 days ago")
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);
  
  if (seconds < 60) {
    return "just now";
  } else if (minutes === 1) {
    return "1 minute ago";
  } else if (minutes < 60) {
    return `${minutes} minutes ago`;
  } else if (hours === 1) {
    return "1 hour ago";
  } else if (hours < 24) {
    return `${hours} hours ago`;
  } else if (days === 1) {
    return "yesterday";
  } else if (days < 30) {
    return `${days} days ago`;
  } else if (months === 1) {
    return "1 month ago";
  } else if (months < 12) {
    return `${months} months ago`;
  } else if (years === 1) {
    return "1 year ago";
  } else {
    return `${years} years ago`;
  }
}

// Helper to get transaction type color class
export function getTransactionTypeColor(type: string): string {
  switch (type.toLowerCase()) {
    case "purchase":
      return "bg-green-100 text-green-800";
    case "sale":
      return "bg-red-100 text-red-800";
    case "mint":
      return "bg-purple-100 text-purple-800";
    case "transfer":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

// Format address to short form (0x1234...5678)
export function formatShortAddress(address: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Interface to describe the NFT metadata structure
interface NftMetadata {
  attributes?: Array<{
    trait_type?: string;
    name?: string;
    value?: string | number;
    rarity?: string;
    rarity_percentage?: string | number;
    [key: string]: any;
  }>;
  [key: string]: any;
}

// Get metadata attributes with proper normalization
export function getNftAttributes(nft: NftWithCollection): Array<{
  trait_type: string;
  value: string;
  rarity?: string;
}> {
  try {
    if (!nft.metadata) return [];
    
    // Parse metadata if it's a string
    const metadata: NftMetadata = typeof nft.metadata === 'string' 
      ? JSON.parse(nft.metadata)
      : (nft.metadata as NftMetadata);
    
    // Check if attributes exist and are an array
    if (!metadata || !metadata.attributes || !Array.isArray(metadata.attributes)) {
      return [];
    }
    
    // Normalize attribute format to handle inconsistencies across platforms
    return metadata.attributes.map(attr => ({
      trait_type: attr.trait_type || attr.name || 'Property',
      value: String(attr.value || ''),
      rarity: attr.rarity || attr.rarity_percentage 
        ? `${attr.rarity || attr.rarity_percentage}%`
        : undefined
    }));
  } catch (error) {
    console.error('Error parsing NFT attributes:', error);
    return [];
  }
}
