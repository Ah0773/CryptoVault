import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertNftSchema, insertTransactionSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { upload, handleIPFSUpload, handleMetadataUpload } from "./ipfs";
import { WebSocketServer, WebSocket } from 'ws';
import rateLimit from 'express-rate-limit';
import NodeCache from 'node-cache';
import dotenv from 'dotenv';
import securityModule, { isProduction } from "./security";
import validators from "./validators";
import cdnConfig from "./cdn-config";
import path from "path";
import fs from "fs";

// Load environment variables
dotenv.config();

// Setup API cache
const apiCache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL || '3600', 10), // Default 1 hour TTL
  checkperiod: 120, // Check for expired entries every 2 minutes
  useClones: false // Store references, not clones
});

// Function to clear related cache entries after data mutations
function clearRelatedCaches(patterns: string[]) {
  const keys = apiCache.keys();
  const keysToClear: string[] = [];
  
  patterns.forEach(pattern => {
    keys.forEach(key => {
      if (key.includes(pattern)) {
        keysToClear.push(key);
      }
    });
  });
  
  if (keysToClear.length > 0) {
    console.log(`Clearing ${keysToClear.length} cache entries matching patterns: ${patterns.join(', ')}`);
    apiCache.del(keysToClear);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // All routes should be prefixed with /api
  
  // Create rate limiters
  const standardLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // Default 1 minute
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10), // Default 100 requests per minute
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      status: 429,
      message: "Too many requests, please try again later."
    }
  });
  
  // More strict limiter for IPFS and minting operations
  const ipfsLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // Default 1 minute
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10) / 4, // More strict - 25 requests per minute
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      status: 429,
      message: "Too many upload requests, please try again later."
    }
  });
  
  // Apply rate limiting to all API routes
  app.use('/api/', standardLimiter);
  
  // Apply more strict rate limiting to IPFS endpoints
  app.use('/api/ipfs/', ipfsLimiter);
  app.use('/api/nft', ipfsLimiter);
  
  // Cache middleware
  const cacheMiddleware = (duration: number) => {
    return (req: any, res: any, next: any) => {
      // Skip caching for non-GET requests
      if (req.method !== 'GET') {
        return next();
      }
      
      const key = `__express__${req.originalUrl || req.url}`;
      const cachedBody = apiCache.get(key);
      
      if (cachedBody) {
        res.send(cachedBody);
        return;
      }
      
      // Store the original send function
      const originalSend = res.send;
      
      // Override the send function
      res.send = function(body: any) {
        // Only cache successful responses
        if (res.statusCode < 400) {
          apiCache.set(key, body, duration);
        }
        
        // Call the original send function
        return originalSend.call(this, body);
      };
      
      next();
    };
  };
  
  // Get current user (based on wallet address)
  app.get("/api/user/:walletAddress", cacheMiddleware(300), async (req, res) => {
    const walletAddress = req.params.walletAddress;
    const user = await storage.getUserByWalletAddress(walletAddress);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    return res.json({
      id: user.id,
      username: user.username,
      walletAddress: user.walletAddress,
      avatarColor: user.avatarColor,
    });
  });
  
  // Create or connect wallet user
  app.post("/api/user/connect", async (req, res) => {
    const walletSchema = z.object({
      walletAddress: z.string().min(1),
      username: z.string().optional(),
    });
    
    try {
      const data = walletSchema.parse(req.body);
      
      // Check if user exists
      let user = await storage.getUserByWalletAddress(data.walletAddress);
      
      if (!user) {
        // Create new user
        const newUser = await storage.createUser({
          username: data.username || `user_${Date.now().toString(36)}`,
          password: `pw_${Date.now().toString(36)}`, // Random password for mock purposes
          walletAddress: data.walletAddress,
          avatarColor: "gradient-to-r from-purple-400 to-pink-400", // Default gradient
        });
        
        user = newUser;
      }
      
      return res.json({
        id: user.id,
        username: user.username,
        walletAddress: user.walletAddress,
        avatarColor: user.avatarColor,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          status: 'error',
          message: "Invalid input data", 
          errors: error.errors 
        });
      }
      console.error('Error connecting wallet:', error);
      return res.status(500).json({ 
        status: 'error',
        message: "Server error processing wallet connection" 
      });
    }
  });
  
  // Get collections
  app.get("/api/collections", cacheMiddleware(600), async (_req, res) => {
    const collections = await storage.getCollections();
    return res.json(collections);
  });
  
  // Get NFTs owned by user
  app.get("/api/nfts/:userId", cacheMiddleware(120), async (req, res) => {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    const nfts = await storage.getNftsByOwner(userId);
    return res.json(nfts);
  });
  
  // Get NFT details
  app.get("/api/nft/:id", cacheMiddleware(300), async (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid NFT ID" });
    }
    
    const nft = await storage.getNftWithCollection(id);
    
    if (!nft) {
      return res.status(404).json({ message: "NFT not found" });
    }
    
    return res.json(nft);
  });
  
  // Get transactions for a user
  app.get("/api/transactions/:userId", cacheMiddleware(120), async (req, res) => {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    const transactions = await storage.getTransactionsByUser(userId);
    return res.json(transactions);
  });
  
  // Get transactions for a specific NFT
  app.get("/api/nft/:id/transactions", cacheMiddleware(120), async (req, res) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid NFT ID" });
    }
    
    const transactions = await storage.getTransactionsByNft(id);
    return res.json(transactions);
  });
  
  // Create a transaction (for transfers, sales, etc.)
  app.post("/api/transaction", async (req, res) => {
    try {
      const transaction = insertTransactionSchema.parse(req.body);
      const result = await storage.createTransaction(transaction);
      
      // Find the related users from the transaction addresses
      const fromUser = await storage.getUserByWalletAddress(transaction.fromAddress);
      const toUser = await storage.getUserByWalletAddress(transaction.toAddress);
      
      // Clear caches that might contain now-outdated data
      const cachesToClear = [
        `/api/nft/${transaction.nftId}`,
        `/api/nft/${transaction.nftId}/transactions`
      ];
      
      // Add user-specific cache keys if users were found
      if (fromUser) {
        cachesToClear.push(
          `/api/transactions/${fromUser.id}`,
          `/api/nfts/${fromUser.id}`,
          `/api/user/${fromUser.id}/stats`
        );
      }
      
      if (toUser) {
        cachesToClear.push(
          `/api/transactions/${toUser.id}`,
          `/api/nfts/${toUser.id}`,
          `/api/user/${toUser.id}/stats`
        );
      }
      
      clearRelatedCaches(cachesToClear);
      
      // Notify connected clients about the new transaction
      if ((global as any).broadcastToClients) {
        // Format a user-friendly message based on transaction type
        let message = "NFT transaction completed";
        
        if (transaction.type === 'mint') {
          message = "New NFT minted";
        } else if (transaction.type === 'transfer') {
          message = "NFT transferred to a new owner";
        } else if (transaction.type === 'sale') {
          message = transaction.price 
            ? `NFT sold for ${transaction.price} ${transaction.currencySymbol || 'ETH'}`
            : "NFT sold";
        }
        
        (global as any).broadcastToClients({
          type: 'transaction_completed',
          transactionId: result.id,
          transactionType: transaction.type,
          nftId: transaction.nftId,
          message,
          timestamp: new Date().toISOString()
        });
      }
      
      return res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid transaction data", errors: error.errors });
      }
      return res.status(500).json({ message: "Server error" });
    }
  });
  
  // Get user stats
  app.get("/api/user/:userId/stats", cacheMiddleware(60), async (req, res) => {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    const stats = await storage.getUserStats(userId);
    return res.json(stats);
  });
  
  // Special route to add demo NFTs to a user (for testing)
  app.post("/api/user/:userId/add-demo-nfts", async (req, res) => {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    try {
      // @ts-ignore - This method exists in our storage class
      await storage.addDemoNftsToUser(userId);
      return res.json({ success: true, message: "Demo NFTs added successfully" });
    } catch (error) {
      console.error("Error adding demo NFTs:", error);
      return res.status(500).json({ message: "Error adding demo NFTs" });
    }
  });

  // IPFS upload endpoint
  app.post("/api/ipfs/upload", upload.single('file'), handleIPFSUpload);
  
  // IPFS metadata upload endpoint
  app.post("/api/ipfs/metadata", handleMetadataUpload);
  
  // Helper function to get legal documents
  const getLegalDocument = async (docPath: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const fullPath = path.join(process.cwd(), docPath);
      fs.readFile(fullPath, 'utf8', (err, data) => {
        if (err) {
          console.error(`Error reading legal document at ${fullPath}:`, err);
          reject(err);
          return;
        }
        resolve(data);
      });
    });
  };
  
  // Legal document route
  app.get("/api/legal/:document", cacheMiddleware(3600), async (req, res) => {
    try {
      const documentId = req.params.document;
      
      // Map document IDs to file paths
      const documentPaths: Record<string, string> = {
        'terms-of-service': 'docs/legal/TERMS_OF_SERVICE.md',
        'privacy-policy': 'docs/legal/PRIVACY_POLICY.md',
        'blockchain-disclaimer': 'docs/legal/BLOCKCHAIN_DISCLAIMER.md',
        'regulatory-compliance': 'docs/legal/REGULATORY_COMPLIANCE.md',
        'compliance-summary': 'docs/legal/COMPLIANCE_SUMMARY.md'
      };
      
      // Check if the requested document exists
      if (!documentPaths[documentId]) {
        return res.status(404).json({
          status: 'error',
          message: 'Legal document not found'
        });
      }
      
      // Get the document content
      const documentContent = await getLegalDocument(documentPaths[documentId]);
      
      // Send the document as plain text
      res.setHeader('Content-Type', 'text/plain');
      res.send(documentContent);
      
    } catch (error) {
      console.error('Error serving legal document:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve legal document'
      });
    }
  });
  
  // Create NFT
  app.post("/api/nft", async (req, res) => {
    try {
      const nft = insertNftSchema.parse(req.body);
      const result = await storage.createNft(nft);
      
      // Clear caches that might contain now-outdated data
      clearRelatedCaches([
        '/api/collections',
        `/api/nfts/${nft.ownerId}`,
        `/api/user/${nft.ownerId}/stats`
      ]);
      
      // Notify connected clients about the new NFT
      if ((global as any).broadcastToClients) {
        (global as any).broadcastToClients({
          type: 'nft_minted',
          nftId: result.id,
          nftName: result.name,
          collectionId: nft.collectionId,
          ownerId: nft.ownerId,
          timestamp: new Date().toISOString()
        });
      }
      
      return res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid NFT data", errors: error.errors });
      }
      return res.status(500).json({ message: "Server error" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates with connection tracking
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Track active connections and their last activity
  const activeConnections = new Map<WebSocket, { 
    lastActivity: number,
    isAlive: boolean,
    connectionId: string
  }>();
  
  // Interval for checking connection health
  const pingInterval = setInterval(() => {
    let activeCount = 0;
    let inactiveCount = 0;
    
    wss.clients.forEach((ws) => {
      const connection = activeConnections.get(ws);
      
      if (!connection) {
        // No connection data, terminate
        try {
          ws.terminate();
        } catch (e) {
          // Ignore errors during termination
        }
        return;
      }
      
      // Check if the connection has been inactive for more than 60 seconds
      const now = Date.now();
      const inactiveTime = now - connection.lastActivity;
      
      if (!connection.isAlive) {
        // Connection failed to respond to ping, terminate it
        try {
          ws.terminate();
          activeConnections.delete(ws);
          inactiveCount++;
        } catch (e) {
          // Ignore errors during termination
        }
      } else if (inactiveTime > 60000) {
        // Send a ping to check if connection is still alive
        connection.isAlive = false;
        try {
          ws.send(JSON.stringify({ type: 'ping', timestamp: new Date().toISOString() }));
        } catch (e) {
          // Connection is likely dead, terminate it
          try {
            ws.terminate();
            activeConnections.delete(ws);
            inactiveCount++;
          } catch (err) {
            // Ignore errors during termination
          }
        }
      } else {
        activeCount++;
      }
    });
    
    // Log connection stats if there's significant activity
    if (activeCount > 0 || inactiveCount > 0) {
      console.log(`WebSocket stats: ${activeCount} active, ${inactiveCount} terminated`);
    }
  }, 30000); // Check every 30 seconds
  
  // Clean up the interval when the server shuts down
  httpServer.on('close', () => {
    clearInterval(pingInterval);
  });
  
  // Set up WebSocket connection handler
  wss.on('connection', (ws) => {
    // Generate a unique ID for this connection
    const connectionId = `conn_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    console.log(`Client connected to WebSocket (${connectionId})`);
    
    // Initialize connection data
    activeConnections.set(ws, {
      lastActivity: Date.now(),
      isAlive: true,
      connectionId
    });
    
    // Send a welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to MoonVault NFT WebSocket Server'
    }));
    
    // Handle messages from clients
    ws.on('message', (message: string) => {
      try {
        // Update last activity time
        const connection = activeConnections.get(ws);
        if (connection) {
          connection.lastActivity = Date.now();
          connection.isAlive = true;
        }
        
        const data = JSON.parse(message);
        
        // Handle different message types
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ 
            type: 'pong', 
            timestamp: new Date().toISOString(),
            connectionId
          }));
        } else if (data.type === 'pong') {
          // Client responded to our ping, mark as alive
          const conn = activeConnections.get(ws);
          if (conn) {
            conn.isAlive = true;
          }
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    // Handle connection close
    ws.on('close', () => {
      const connection = activeConnections.get(ws);
      console.log(`Client disconnected from WebSocket (${connection?.connectionId || 'unknown'})`);
      activeConnections.delete(ws);
    });
    
    // Handle connection errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      // Remove the connection from active connections
      activeConnections.delete(ws);
    });
  });
  
  // Broadcast function to send messages to all connected clients
  // This can be used to notify clients of new NFTs, transactions, etc.
  (global as any).broadcastToClients = (data: any) => {
    let sentCount = 0;
    
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(JSON.stringify(data));
          sentCount++;
        } catch (error) {
          console.error('Error sending broadcast message:', error);
          // If we can't send, the connection is probably dead
          try {
            client.terminate();
            activeConnections.delete(client);
          } catch (e) {
            // Ignore errors during termination
          }
        }
      }
    });
    
    // Log the number of clients that received the broadcast
    if (sentCount > 0) {
      console.log(`Broadcast sent to ${sentCount} clients: ${data.type}`);
    }
  };
  
  return httpServer;
}
