/**
 * CDN Configuration Module
 * 
 * This module provides utility functions for integrating with a CDN (Content Delivery Network)
 * to optimize static asset delivery. It supports both local development and production modes.
 */

import path from 'path';
import express, { Express, Request, Response } from 'express';
import { isProduction } from './security';

// Define CDN configuration
const cdnConfig = {
  // The CDN base URL to use in production
  // In real deployment, this should be set to your actual CDN URL
  baseUrl: process.env.CDN_BASE_URL || (isProduction ? 'https://cdn.moonvault.replit.app' : ''),
  
  // Asset paths that should be served via CDN in production
  cdnPaths: [
    '/static',
    '/assets',
    '/images',
    '/fonts'
  ],
  
  // Cache TTL for different asset types (in seconds)
  cacheTTL: {
    js: 31536000,    // 1 year
    css: 31536000,   // 1 year
    image: 2592000,  // 30 days
    font: 31536000,  // 1 year
    default: 86400   // 1 day
  },
  
  // Whether to add version hashes to asset URLs to enable cache busting
  enableVersioning: true,
  
  // Current asset version (can be updated for major releases)
  assetVersion: process.env.ASSET_VERSION || '1.0.0',
};

/**
 * Helper function to determine the file type from a path
 */
function getFileType(filePath: string): 'js' | 'css' | 'image' | 'font' | 'default' {
  const ext = path.extname(filePath).toLowerCase();
  
  if (ext === '.js' || ext === '.jsx' || ext === '.ts' || ext === '.tsx') {
    return 'js';
  }
  
  if (ext === '.css' || ext === '.scss' || ext === '.less') {
    return 'css';
  }
  
  if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif'].includes(ext)) {
    return 'image';
  }
  
  if (['.woff', '.woff2', '.ttf', '.eot', '.otf'].includes(ext)) {
    return 'font';
  }
  
  return 'default';
}

/**
 * Configure express to use the appropriate cache-control headers for static assets
 */
export function configureStaticAssetCaching(app: Express): void {
  // Set up cache control middleware for static assets
  app.use((req: Request, res: Response, next) => {
    // Skip for non-static assets or API routes
    if (req.path.startsWith('/api') || !req.path.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
      return next();
    }
    
    const fileType = getFileType(req.path);
    const maxAge = cdnConfig.cacheTTL[fileType];
    
    // Set cache control headers
    res.setHeader('Cache-Control', `public, max-age=${maxAge}, immutable`);
    res.setHeader('Vary', 'Accept-Encoding');
    
    next();
  });
}

/**
 * Get the full URL for an asset, using CDN in production if applicable
 */
export function getAssetUrl(assetPath: string): string {
  if (!isProduction || !cdnConfig.baseUrl) {
    return assetPath;
  }
  
  // Check if this asset should be served via CDN
  const shouldUseCdn = cdnConfig.cdnPaths.some(cdnPath => 
    assetPath.startsWith(cdnPath)
  );
  
  if (!shouldUseCdn) {
    return assetPath;
  }
  
  // Add version for cache busting if enabled
  const versionedPath = cdnConfig.enableVersioning 
    ? `${assetPath}?v=${cdnConfig.assetVersion}` 
    : assetPath;
  
  // Use CDN base URL
  return `${cdnConfig.baseUrl}${versionedPath}`;
}

/**
 * Configure express to serve static assets, with proper headers for CDN
 */
export function configureStaticAssets(app: Express, publicDir: string): void {
  configureStaticAssetCaching(app);
  
  // Set up static file serving with appropriate headers
  app.use(express.static(publicDir, {
    etag: true,
    lastModified: true,
    maxAge: cdnConfig.cacheTTL.default * 1000, // Convert to milliseconds
    setHeaders: (res, filePath) => {
      const fileType = getFileType(filePath);
      const maxAge = cdnConfig.cacheTTL[fileType];
      
      res.setHeader('Cache-Control', `public, max-age=${maxAge}, immutable`);
      
      // Set content encoding options
      res.setHeader('Vary', 'Accept-Encoding');
      
      // Set content type for fonts (important for cross-origin font loading)
      if (fileType === 'font') {
        const ext = path.extname(filePath).toLowerCase();
        switch (ext) {
          case '.woff':
            res.setHeader('Content-Type', 'font/woff');
            break;
          case '.woff2':
            res.setHeader('Content-Type', 'font/woff2');
            break;
          case '.ttf':
            res.setHeader('Content-Type', 'font/ttf');
            break;
          case '.eot':
            res.setHeader('Content-Type', 'application/vnd.ms-fontobject');
            break;
          case '.otf':
            res.setHeader('Content-Type', 'font/otf');
            break;
        }
      }
    }
  }));
}

export default {
  cdnConfig,
  configureStaticAssets,
  configureStaticAssetCaching,
  getAssetUrl
};