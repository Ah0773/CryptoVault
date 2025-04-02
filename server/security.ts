/**
 * Server Security Module
 * 
 * This module provides centralized security configurations for the MoonVault API.
 * It implements:
 * - CORS protection
 * - XSS protection
 * - CSP (Content Security Policy)
 * - HPP (HTTP Parameter Pollution) prevention
 * - Helmet (Various HTTP security headers)
 * - Request validation utilities
 */

import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Define production environment check
export const isProduction = process.env.NODE_ENV === 'production';

/**
 * CORS configuration for different environments
 */
export const corsOptions = {
  // In production, only allow specific origins
  origin: isProduction 
    ? (process.env.ALLOWED_ORIGINS || 'https://moonvault.replit.app').split(',') 
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Api-Key'],
  credentials: true,
  maxAge: 86400, // 24 hours
  preflightContinue: false,
  optionsSuccessStatus: 204
};

/**
 * Configure helmet separately to avoid TypeScript issues
 */
export function configureHelmet() {
  return helmet({
    // Basic protection
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", ...(isProduction ? [] : ["'unsafe-inline'"]), 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:', 'https://ipfs.io', 'https://*.ipfs.nftstorage.link'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        connectSrc: [
          "'self'", 
          'https://api.openai.com',
          'https://*.alchemyapi.io', 
          'https://*.infura.io',
          'https://etherscan.io',
          'https://polygonscan.com',
          'https://bscscan.com',
          'wss://*.bridge.walletconnect.org',
          'https://ipfs.io',
          'https://*.nftstorage.link'
        ],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
      }
    },
    
    // Other security features
    xssFilter: true,
    noSniff: true,
    ieNoOpen: true,
    frameguard: { action: 'sameorigin' },
    hidePoweredBy: true,
    dnsPrefetchControl: { allow: false },
    
    // Production-only settings
    hsts: isProduction ? {
      maxAge: 15552000, // 180 days in seconds
      includeSubDomains: true,
      preload: true
    } : false,
    
    // Cross-origin settings
    crossOriginEmbedderPolicy: isProduction,
    crossOriginOpenerPolicy: isProduction,
    crossOriginResourcePolicy: isProduction,
    
    // Referrer policy
    referrerPolicy: {
      policy: ['same-origin']
    }
  });
}

/**
 * Validate request parameters against a Zod schema
 */
export const validateRequest = <T extends z.ZodType>(
  schema: T,
  source: 'body' | 'query' | 'params' = 'body'
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await schema.parseAsync(req[source]);
      // Add validated data to the request object
      req[source] = data;
      return next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: error.errors
        });
      }
      return res.status(500).json({
        status: 'error',
        message: 'Server error during validation'
      });
    }
  };
};

/**
 * Basic auth middleware for admin routes
 */
export const basicAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const adminUser = process.env.ADMIN_USER;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUser || !adminPassword) {
    // If admin credentials aren't configured, disable admin routes
    return res.status(501).json({ message: 'Admin routes not configured' });
  }

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Extract and decode credentials
  const base64Credentials = authHeader.split(' ')[1];
  const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
  const [username, password] = credentials.split(':');

  if (username === adminUser && password === adminPassword) {
    next();
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
};

/**
 * API key validation middleware
 */
export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'];
  const validApiKeys = (process.env.API_KEYS || '').split(',').filter(Boolean);

  // Skip API key validation if no keys are configured
  if (!validApiKeys.length) {
    return next();
  }

  if (!apiKey || !validApiKeys.includes(String(apiKey))) {
    return res.status(401).json({ message: 'Invalid or missing API key' });
  }

  next();
};

/**
 * Rate limiting per API key/IP for more aggressive rate limiting when needed
 * This supplements the standard rate limiting applied to all routes
 */
export const createKeyBasedRateLimiter = (windowMs: number, maxRequests: number) => {
  const requests = new Map<string, { count: number, resetTime: number }>();
  
  return (req: Request, res: Response, next: NextFunction) => {
    // Identify clients by API key if present, or IP address as fallback
    const clientId = String(req.headers['x-api-key'] || req.ip || 'unknown');
    const now = Date.now();
    const clientData = requests.get(clientId);
    
    if (!clientData || now > clientData.resetTime) {
      // First request in the window or window has expired
      requests.set(clientId, {
        count: 1,
        resetTime: now + windowMs
      });
      
      // Set rate limiting headers
      res.setHeader('RateLimit-Limit', String(maxRequests));
      res.setHeader('RateLimit-Remaining', String(maxRequests - 1));
      res.setHeader('RateLimit-Reset', String(Math.ceil(windowMs / 1000)));
      
      return next();
    }
    
    if (clientData.count >= maxRequests) {
      // Rate limit exceeded
      return res.status(429).json({
        status: 'error',
        message: 'Rate limit exceeded. Please try again later.'
      });
    }
    
    // Increment request count
    clientData.count++;
    requests.set(clientId, clientData);
    
    // Set rate limiting headers
    res.setHeader('RateLimit-Limit', String(maxRequests));
    res.setHeader('RateLimit-Remaining', String(maxRequests - clientData.count));
    res.setHeader('RateLimit-Reset', String(Math.ceil((clientData.resetTime - now) / 1000)));
    
    next();
  };
};

/**
 * Clean request parameters to prevent injection attacks
 * This adds an extra layer of protection beyond the schema validation
 */
export const sanitizeRequestParams = (req: Request, _res: Response, next: NextFunction) => {
  // Sanitize common problematic inputs
  const sanitizeValue = (value: any): any => {
    if (typeof value === 'string') {
      // Remove potential script tags and problematic sequences
      return value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .replace(/data:/gi, 'data_:');
    }
    
    if (typeof value === 'object' && value !== null) {
      // Recurse into objects/arrays
      Object.keys(value).forEach(key => {
        value[key] = sanitizeValue(value[key]);
      });
    }
    
    return value;
  };
  
  // Sanitize body, query, and params
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  
  next();
};

/**
 * Add security headers middleware
 */
export const securityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  // Additional security headers not covered by Helmet
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Download-Options', 'noopen');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  
  if (isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
    res.setHeader('Expect-CT', 'enforce, max-age=86400');
  }
  
  next();
};

/**
 * CDN preparation headers for optimized asset delivery
 */
export const cdnOptimizationHeaders = (req: Request, res: Response, next: NextFunction) => {
  // Only apply to static assets in production
  if (isProduction && req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    // Set cache control headers for CDN and browser caching
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    
    // Add Vary header for proper caching with compression
    res.setHeader('Vary', 'Accept-Encoding');
    
    // Set ETag for efficient caching
    if (!res.getHeader('ETag')) {
      // Simple etag based on URL and modification time
      const etag = `W/"${req.path}-${Date.now().toString().substring(0, 8)}"`;
      res.setHeader('ETag', etag);
    }
    
    // Enable Cross-Origin Resource Sharing for CDN assets
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  
  next();
};

// Export all security middleware
export default {
  cors: cors(corsOptions),
  helmet: configureHelmet(),
  hpp,
  basicAuth,
  apiKeyAuth,
  validateRequest,
  securityHeaders,
  sanitizeRequestParams,
  cdnOptimizationHeaders,
  createKeyBasedRateLimiter
};