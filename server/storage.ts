import { users, type User, type InsertUser, nfts, type Nft, type InsertNft, transactions, type Transaction, type InsertTransaction } from "@shared/schema";

// Storage interface
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByWalletAddress(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // NFT operations
  getNft(id: number): Promise<Nft | undefined>;
  getNftsByUserId(userId: number): Promise<Nft[]>;
  createNft(nft: InsertNft): Promise<Nft>;
  updateNft(id: number, nft: Partial<Nft>): Promise<Nft | undefined>;
  deleteNft(id: number): Promise<boolean>;
  
  // Transaction operations
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionsByUserId(userId: number): Promise<Transaction[]>;
  getTransactionsByNftId(nftId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Collection statistics
  getTotalCollectionValue(userId: number): Promise<string>;
  getNftCount(userId: number): Promise<number>;
  getRecentTransactionCount(userId: number, days: number): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private nfts: Map<number, Nft>;
  private transactions: Map<number, Transaction>;
  private userId: number;
  private nftId: number;
  private transactionId: number;

  constructor() {
    this.users = new Map();
    this.nfts = new Map();
    this.transactions = new Map();
    this.userId = 1;
    this.nftId = 1;
    this.transactionId = 1;
    
    // Initialize with mock data for demo purposes
    this.setupMockData();
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByWalletAddress(walletAddress: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.walletAddress === walletAddress
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    return user;
  }

  // NFT operations
  async getNft(id: number): Promise<Nft | undefined> {
    return this.nfts.get(id);
  }

  async getNftsByUserId(userId: number): Promise<Nft[]> {
    return Array.from(this.nfts.values()).filter(
      (nft) => nft.userId === userId
    );
  }

  async createNft(insertNft: InsertNft): Promise<Nft> {
    const id = this.nftId++;
    const nft: Nft = { ...insertNft, id };
    this.nfts.set(id, nft);
    return nft;
  }

  async updateNft(id: number, nftData: Partial<Nft>): Promise<Nft | undefined> {
    const nft = this.nfts.get(id);
    if (!nft) return undefined;
    
    const updatedNft = { ...nft, ...nftData };
    this.nfts.set(id, updatedNft);
    return updatedNft;
  }

  async deleteNft(id: number): Promise<boolean> {
    return this.nfts.delete(id);
  }

  // Transaction operations
  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      (transaction) => transaction.userId === userId
    ).sort((a, b) => {
      return b.transactionDate.getTime() - a.transactionDate.getTime();
    });
  }

  async getTransactionsByNftId(nftId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      (transaction) => transaction.nftId === nftId
    ).sort((a, b) => {
      return b.transactionDate.getTime() - a.transactionDate.getTime();
    });
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.transactionId++;
    const transaction: Transaction = { ...insertTransaction, id };
    this.transactions.set(id, transaction);
    return transaction;
  }

  // Collection statistics
  async getTotalCollectionValue(userId: number): Promise<string> {
    const userNfts = await this.getNftsByUserId(userId);
    const totalValueInEth = userNfts.reduce((sum, nft) => {
      const valueString = nft.currentValue.replace("ETH", "").trim();
      return sum + parseFloat(valueString);
    }, 0);
    
    return totalValueInEth.toFixed(2) + " ETH";
  }

  async getNftCount(userId: number): Promise<number> {
    const userNfts = await this.getNftsByUserId(userId);
    return userNfts.length;
  }

  async getRecentTransactionCount(userId: number, days: number): Promise<number> {
    const userTransactions = await this.getTransactionsByUserId(userId);
    const now = new Date();
    const cutoffDate = new Date(now.setDate(now.getDate() - days));
    
    return userTransactions.filter(
      (transaction) => transaction.transactionDate >= cutoffDate
    ).length;
  }

  // Setup mock data for demonstration
  private setupMockData() {
    // Create a default user
    const user: User = {
      id: this.userId++,
      username: "demo_user",
      password: "password123", // In a real app, this would be hashed
      walletAddress: "0xf3b217c90acd7fcb5d5a4a61a289256f7a8c4",
      createdAt: new Date()
    };
    this.users.set(user.id, user);

    // Create sample NFTs
    const nftData = [
      {
        tokenId: "#8294",
        name: "Cosmic Perspective",
        description: "A breathtaking digital representation of our universe from a cosmic perspective, showcasing the beauty of celestial bodies and the vastness of space.",
        collection: "CryptoArt Collection",
        imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "3.45 ETH",
        lastSaleValue: "2.80 ETH",
        acquiredDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
        category: "Art",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "Cosmic Art",
          rarity: "Rare",
          edition: "3 of 10"
        },
        verified: true
      },
      {
        tokenId: "#4317",
        name: "Quantum Realm",
        description: "An exploration of the quantum realm, visualizing subatomic particles and energy fields in vibrant, abstract patterns.",
        collection: "Metaverse Artifacts",
        imageUrl: "https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "1.82 ETH",
        lastSaleValue: "1.60 ETH",
        acquiredDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        category: "Abstract",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "Digital Art",
          rarity: "Common",
          edition: "12 of 50"
        },
        verified: false
      },
      {
        tokenId: "#1256",
        name: "Ethereal Galaxy",
        description: "A surreal depiction of an ethereal galaxy, blending fantasy elements with astronomical accuracy.",
        collection: "Cosmic Wonders",
        imageUrl: "https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "5.21 ETH",
        lastSaleValue: "4.75 ETH",
        acquiredDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
        category: "Space",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "Digital Painting",
          rarity: "Epic",
          edition: "2 of 5"
        },
        verified: true
      },
      {
        tokenId: "#7823",
        name: "Color Theory",
        description: "An exploration of color theory through vibrant, geometric abstractions that challenge perception.",
        collection: "Abstract Masters",
        imageUrl: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "2.15 ETH",
        lastSaleValue: "1.90 ETH",
        acquiredDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        category: "Abstract",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "Generative Art",
          rarity: "Uncommon",
          edition: "7 of 25"
        },
        verified: false
      },
      {
        tokenId: "#3492",
        name: "Crypto Punk 3D",
        description: "A 3D reimagining of the iconic CryptoPunk aesthetic, bringing the pixel art character into the third dimension.",
        collection: "Punk Generation",
        imageUrl: "https://images.unsplash.com/photo-1614792699799-5270c344deeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "18.35 ETH",
        lastSaleValue: "15.20 ETH",
        acquiredDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
        category: "Collectible",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "3D Model",
          rarity: "Legendary",
          edition: "1 of 1"
        },
        verified: true
      },
      {
        tokenId: "#5710",
        name: "Virtual Terrain",
        description: "A procedurally generated virtual terrain that exists as a unique digital landscape in the metaverse.",
        collection: "Metaverse Lands",
        imageUrl: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        currentValue: "1.47 ETH",
        lastSaleValue: "1.30 ETH",
        acquiredDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        category: "Virtual Land",
        userId: user.id,
        metadata: {
          blockchain: "Ethereum",
          standard: "ERC-721"
        },
        properties: {
          type: "Virtual Land",
          rarity: "Uncommon",
          edition: "156 of 1000"
        },
        verified: false
      }
    ];

    // Add NFTs to storage
    nftData.forEach(nftItem => {
      const nft: Nft = {
        id: this.nftId++,
        ...nftItem
      };
      this.nfts.set(nft.id, nft);
    });

    // Create sample transactions
    const transactionData = [
      {
        type: "purchase",
        value: "3.45 ETH",
        fromAddress: "0x7Fc655e4A",
        toAddress: user.walletAddress,
        transactionDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
        nftId: 1,
        userId: user.id
      },
      {
        type: "sale",
        value: "2.78 ETH",
        fromAddress: user.walletAddress,
        toAddress: "0xA3b812F7",
        transactionDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        nftId: null, // Sold NFT that's no longer in collection
        userId: user.id
      },
      {
        type: "purchase",
        value: "1.82 ETH",
        fromAddress: "0x4c899D34",
        toAddress: user.walletAddress,
        transactionDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        nftId: 2,
        userId: user.id
      },
      {
        type: "mint",
        value: "0.25 ETH",
        fromAddress: null,
        toAddress: user.walletAddress,
        transactionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        nftId: 4,
        userId: user.id
      },
      {
        type: "purchase",
        value: "5.21 ETH",
        fromAddress: "0x9dF1bE45",
        toAddress: user.walletAddress,
        transactionDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
        nftId: 3,
        userId: user.id
      }
    ];

    // Add transactions to storage
    transactionData.forEach(txItem => {
      const transaction: Transaction = {
        id: this.transactionId++,
        ...txItem,
      };
      this.transactions.set(transaction.id, transaction);
    });
  }
}

export const storage = new MemStorage();
