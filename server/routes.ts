import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { NFTFilterEnum, NFTSortEnum } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // API Routes
  // Prefix all routes with /api
  
  // NFT Routes
  app.get("/api/nfts", async (req, res) => {
    try {
      // Extract and validate query parameters
      const filter = NFTFilterEnum.parse(req.query.filter || 'all');
      const sort = NFTSortEnum.parse(req.query.sort || 'recent');
      
      const nfts = await storage.getNfts(filter, sort);
      res.json(nfts);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid query parameters" });
      } else {
        res.status(500).json({ error: "Failed to fetch NFTs" });
      }
    }
  });
  
  app.get("/api/nfts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid NFT ID" });
      }
      
      const nft = await storage.getNftById(id);
      if (!nft) {
        return res.status(404).json({ error: "NFT not found" });
      }
      
      res.json(nft);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch NFT" });
    }
  });
  
  app.get("/api/nfts/owner/:ownerId", async (req, res) => {
    try {
      const ownerId = parseInt(req.params.ownerId);
      if (isNaN(ownerId)) {
        return res.status(400).json({ error: "Invalid owner ID" });
      }
      
      const nfts = await storage.getNftsByOwnerId(ownerId);
      res.json(nfts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch NFTs" });
    }
  });
  
  app.post("/api/nfts/:id/favorite", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid NFT ID" });
      }
      
      const nft = await storage.toggleFavorite(id);
      if (!nft) {
        return res.status(404).json({ error: "NFT not found" });
      }
      
      res.json(nft);
    } catch (error) {
      res.status(500).json({ error: "Failed to toggle favorite" });
    }
  });
  
  app.get("/api/nfts/favorites/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const nfts = await storage.getFavorites(userId);
      res.json(nfts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });
  
  // Transaction Routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });
  
  app.get("/api/transactions/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const transactions = await storage.getTransactionsByUserId(userId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });
  
  app.get("/api/transactions/nft/:nftId", async (req, res) => {
    try {
      const nftId = parseInt(req.params.nftId);
      if (isNaN(nftId)) {
        return res.status(400).json({ error: "Invalid NFT ID" });
      }
      
      const transactions = await storage.getTransactionsByNftId(nftId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });
  
  // Wallet Routes
  app.get("/api/wallet/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const wallet = await storage.getWalletByUserId(userId);
      res.json(wallet || { isConnected: false });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch wallet" });
    }
  });
  
  app.post("/api/wallet/connect", async (req, res) => {
    try {
      const { address, userId } = req.body;
      
      if (!address || !userId) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const wallet = await storage.connectWallet(address, userId);
      res.json(wallet);
    } catch (error) {
      res.status(500).json({ error: "Failed to connect wallet" });
    }
  });
  
  app.post("/api/wallet/disconnect", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "Missing user ID" });
      }
      
      await storage.disconnectWallet(userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to disconnect wallet" });
    }
  });

  return httpServer;
}
