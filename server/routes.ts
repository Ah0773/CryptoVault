import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertNftSchema, insertTransactionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all NFTs for a user
  app.get("/api/nfts", async (req, res) => {
    try {
      // For MVP, we're using a hardcoded userId until auth is implemented
      const userId = 1; // Default demo user
      const nfts = await storage.getNftsByUserId(userId);
      res.json(nfts);
    } catch (error) {
      console.error("Error fetching NFTs:", error);
      res.status(500).json({ message: "Error fetching NFTs" });
    }
  });

  // Get a specific NFT by ID
  app.get("/api/nfts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid NFT ID" });
      }

      const nft = await storage.getNft(id);
      if (!nft) {
        return res.status(404).json({ message: "NFT not found" });
      }

      res.json(nft);
    } catch (error) {
      console.error("Error fetching NFT:", error);
      res.status(500).json({ message: "Error fetching NFT" });
    }
  });

  // Get transactions for a user
  app.get("/api/transactions", async (req, res) => {
    try {
      // For MVP, we're using a hardcoded userId until auth is implemented
      const userId = 1; // Default demo user
      const transactions = await storage.getTransactionsByUserId(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Error fetching transactions" });
    }
  });

  // Get transactions for a specific NFT
  app.get("/api/nfts/:id/transactions", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid NFT ID" });
      }

      const transactions = await storage.getTransactionsByNftId(id);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching NFT transactions:", error);
      res.status(500).json({ message: "Error fetching NFT transactions" });
    }
  });

  // Get wallet info
  app.get("/api/wallet", async (req, res) => {
    try {
      // For MVP, we're using a hardcoded userId until auth is implemented
      const userId = 1; // Default demo user
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const totalValue = await storage.getTotalCollectionValue(userId);
      const nftCount = await storage.getNftCount(userId);
      const recentTransactionCount = await storage.getRecentTransactionCount(userId, 30);

      res.json({
        address: user.walletAddress,
        isConnected: true,
        totalValue,
        nftCount,
        recentTransactionCount
      });
    } catch (error) {
      console.error("Error fetching wallet info:", error);
      res.status(500).json({ message: "Error fetching wallet info" });
    }
  });

  // Connect wallet (mock implementation)
  app.post("/api/wallet/connect", async (req, res) => {
    try {
      const { address } = req.body;
      
      if (!address) {
        return res.status(400).json({ message: "Wallet address is required" });
      }
      
      // Check if user with this wallet already exists
      let user = await storage.getUserByWalletAddress(address);
      
      if (!user) {
        // Create a new user with this wallet address
        user = await storage.createUser({
          username: `user_${Math.floor(Math.random() * 10000)}`,
          password: `pass_${Math.floor(Math.random() * 10000)}`, // In a real app, this would be securely handled
          walletAddress: address
        });
      }
      
      res.json({
        success: true,
        address: user.walletAddress,
        isConnected: true
      });
    } catch (error) {
      console.error("Error connecting wallet:", error);
      res.status(500).json({ message: "Error connecting wallet" });
    }
  });

  // Disconnect wallet (mock implementation)
  app.post("/api/wallet/disconnect", async (req, res) => {
    try {
      res.json({
        success: true,
        isConnected: false
      });
    } catch (error) {
      console.error("Error disconnecting wallet:", error);
      res.status(500).json({ message: "Error disconnecting wallet" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      // For MVP, we're using a hardcoded userId until auth is implemented
      const userId = 1; // Default demo user
      
      const totalValue = await storage.getTotalCollectionValue(userId);
      const nftCount = await storage.getNftCount(userId);
      const recentTransactionCount = await storage.getRecentTransactionCount(userId, 30);
      
      res.json({
        totalValue,
        nftCount,
        recentTransactionCount
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Error fetching dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
