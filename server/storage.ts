import { 
  users, 
  nfts, 
  transactions,
  wallets,
  type User, 
  type InsertUser,
  type Nft,
  type InsertNft,
  type Transaction,
  type InsertTransaction,
  type Wallet,
  type InsertWallet,
  type NFTFilter,
  type NFTSort
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // NFT methods
  getNfts(filter: NFTFilter, sort: NFTSort): Promise<Nft[]>;
  getNftById(id: number): Promise<Nft | undefined>;
  getNftsByOwnerId(ownerId: number): Promise<Nft[]>;
  createNft(nft: InsertNft): Promise<Nft>;
  updateNft(id: number, nft: Partial<InsertNft>): Promise<Nft | undefined>;
  toggleFavorite(id: number): Promise<Nft | undefined>;
  getFavorites(userId: number): Promise<Nft[]>;
  
  // Transaction methods
  getTransactions(): Promise<Transaction[]>;
  getTransactionsByUserId(userId: number): Promise<Transaction[]>;
  getTransactionsByNftId(nftId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Wallet methods
  getWalletByUserId(userId: number): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWallet(id: number, wallet: Partial<InsertWallet>): Promise<Wallet | undefined>;
  connectWallet(address: string, userId: number): Promise<Wallet | undefined>;
  disconnectWallet(userId: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private nfts: Map<number, Nft>;
  private transactions: Map<number, Transaction>;
  private wallets: Map<number, Wallet>;
  
  private userCurrentId: number;
  private nftCurrentId: number;
  private transactionCurrentId: number;
  private walletCurrentId: number;

  constructor() {
    this.users = new Map();
    this.nfts = new Map();
    this.transactions = new Map();
    this.wallets = new Map();
    
    this.userCurrentId = 1;
    this.nftCurrentId = 1;
    this.transactionCurrentId = 1;
    this.walletCurrentId = 1;
    
    // Initialize with demo data
    this.initializeDemoData();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // NFT methods
  async getNfts(filter: NFTFilter, sort: NFTSort): Promise<Nft[]> {
    let nfts = Array.from(this.nfts.values());
    
    // Apply filter
    if (filter !== 'all') {
      nfts = nfts.filter(nft => nft.mediaType === filter);
    }
    
    // Apply sort
    switch (sort) {
      case 'recent':
        // For demo purposes, we'll use ID as a proxy for recency
        nfts.sort((a, b) => b.id - a.id);
        break;
      case 'oldest':
        nfts.sort((a, b) => a.id - b.id);
        break;
      case 'highToLow':
        nfts.sort((a, b) => {
          const priceA = parseFloat(a.price || '0');
          const priceB = parseFloat(b.price || '0');
          return priceB - priceA;
        });
        break;
      case 'lowToHigh':
        nfts.sort((a, b) => {
          const priceA = parseFloat(a.price || '0');
          const priceB = parseFloat(b.price || '0');
          return priceA - priceB;
        });
        break;
    }
    
    return nfts;
  }
  
  async getNftById(id: number): Promise<Nft | undefined> {
    return this.nfts.get(id);
  }
  
  async getNftsByOwnerId(ownerId: number): Promise<Nft[]> {
    return Array.from(this.nfts.values()).filter(
      (nft) => nft.ownerId === ownerId,
    );
  }
  
  async createNft(insertNft: InsertNft): Promise<Nft> {
    const id = this.nftCurrentId++;
    const nft: Nft = { ...insertNft, id };
    this.nfts.set(id, nft);
    return nft;
  }
  
  async updateNft(id: number, nftUpdate: Partial<InsertNft>): Promise<Nft | undefined> {
    const nft = this.nfts.get(id);
    if (!nft) return undefined;
    
    const updatedNft = { ...nft, ...nftUpdate };
    this.nfts.set(id, updatedNft);
    return updatedNft;
  }
  
  async toggleFavorite(id: number): Promise<Nft | undefined> {
    const nft = this.nfts.get(id);
    if (!nft) return undefined;
    
    const updatedNft = { ...nft, favorite: !nft.favorite };
    this.nfts.set(id, updatedNft);
    return updatedNft;
  }
  
  async getFavorites(userId: number): Promise<Nft[]> {
    return Array.from(this.nfts.values()).filter(
      (nft) => nft.ownerId === userId && nft.favorite === true,
    );
  }
  
  // Transaction methods
  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }
  
  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter((tx) => tx.userId === userId)
      .sort((a, b) => {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  }
  
  async getTransactionsByNftId(nftId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter((tx) => tx.nftId === nftId)
      .sort((a, b) => {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  }
  
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.transactionCurrentId++;
    const transaction: Transaction = { 
      ...insertTransaction, 
      id,
      timestamp: insertTransaction.timestamp || new Date()
    };
    this.transactions.set(id, transaction);
    return transaction;
  }
  
  // Wallet methods
  async getWalletByUserId(userId: number): Promise<Wallet | undefined> {
    return Array.from(this.wallets.values()).find(
      (wallet) => wallet.userId === userId,
    );
  }
  
  async createWallet(insertWallet: InsertWallet): Promise<Wallet> {
    const id = this.walletCurrentId++;
    const wallet: Wallet = { ...insertWallet, id };
    this.wallets.set(id, wallet);
    return wallet;
  }
  
  async updateWallet(id: number, walletUpdate: Partial<InsertWallet>): Promise<Wallet | undefined> {
    const wallet = this.wallets.get(id);
    if (!wallet) return undefined;
    
    const updatedWallet = { ...wallet, ...walletUpdate };
    this.wallets.set(id, updatedWallet);
    return updatedWallet;
  }
  
  async connectWallet(address: string, userId: number): Promise<Wallet | undefined> {
    // Check if wallet already exists for this user
    let wallet = await this.getWalletByUserId(userId);
    
    if (wallet) {
      // Update existing wallet
      wallet = { 
        ...wallet, 
        address, 
        isConnected: true,
        balance: "1.245",
        balanceUsd: "2,245.82"
      };
      this.wallets.set(wallet.id, wallet);
    } else {
      // Create new wallet
      wallet = await this.createWallet({
        address,
        userId,
        isConnected: true,
        balance: "1.245",
        balanceUsd: "2,245.82"
      });
    }
    
    return wallet;
  }
  
  async disconnectWallet(userId: number): Promise<void> {
    const wallet = await this.getWalletByUserId(userId);
    if (wallet) {
      wallet.isConnected = false;
      this.wallets.set(wallet.id, wallet);
    }
  }
  
  // Helper to initialize demo data
  private initializeDemoData() {
    // Create demo user
    const user = this.createUser({ username: "demo", password: "password" });
    
    // Sample NFT data
    const nftData = [
      {
        tokenId: "1234",
        name: "Cosmic Perspective",
        description: "A unique digital artwork exploring the vastness of cosmic proportions through a blend of abstract and representational elements, creating a sense of wonder and perspective.",
        collection: "CryptoArtist Collection",
        creatorName: "@cryptoartist",
        creatorAddress: "0x8c1d92c4",
        imageUrl: "https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.25",
        priceUsd: "450.75",
        contractAddress: "0x8b3e3276d2",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Abstract",
          theme: "Cosmos",
          dimensions: "3000x3000"
        },
        mediaType: "image"
      },
      {
        tokenId: "8901",
        name: "Digital Genesis",
        description: "An exploration of digital creation and the genesis of virtual reality.",
        collection: "Future Relics",
        creatorName: "@futurist",
        creatorAddress: "0x8d6712f3",
        imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.85",
        priceUsd: "1530.45",
        contractAddress: "0x9a4e5c32d1",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Futuristic",
          theme: "Genesis",
          dimensions: "4000x4000"
        },
        mediaType: "image"
      },
      {
        tokenId: "5678",
        name: "Neon Dreamscape",
        description: "A vibrant neon landscape of a cyberpunk future city.",
        collection: "Cyberpunk Series",
        creatorName: "@neoncreator",
        creatorAddress: "0x3f219d45",
        imageUrl: "https://images.unsplash.com/photo-1614101595484-712541a6cf60?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "1.2",
        priceUsd: "2160.90",
        contractAddress: "0x7b3e6c41a2",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Cyberpunk",
          theme: "Cityscape",
          dimensions: "3500x3500"
        },
        mediaType: "image"
      },
      {
        tokenId: "3456",
        name: "Abstract Dimensions",
        description: "A geometric exploration of abstract dimensions and mathematical harmony.",
        collection: "Geometric Collection",
        creatorName: "@geometrist",
        creatorAddress: "0x6a983c21",
        imageUrl: "https://images.unsplash.com/photo-1633538442832-c6b829af9bd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.45",
        priceUsd: "810.35",
        contractAddress: "0x5d2e7f31b4",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Geometric",
          theme: "Abstract",
          dimensions: "2800x2800"
        },
        mediaType: "image"
      },
      {
        tokenId: "7890",
        name: "Quantum Fragments",
        description: "A visualization of quantum particles and their mysterious behavior.",
        collection: "Digital Physics",
        creatorName: "@quantumart",
        creatorAddress: "0x4e3a2f15c6",
        imageUrl: "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.65",
        priceUsd: "1170.55",
        contractAddress: "0x2b9c8d47e5",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Scientific",
          theme: "Quantum",
          dimensions: "3200x3200"
        },
        mediaType: "image"
      },
      {
        tokenId: "2345",
        name: "Ethereal Landscapes",
        description: "A dreamlike vision of natural landscapes reimagined through digital art.",
        collection: "Nature Reimagined",
        creatorName: "@naturepixel",
        creatorAddress: "0x9b327fe4",
        imageUrl: "https://images.unsplash.com/photo-1598705352140-be958dc95a5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.35",
        priceUsd: "630.25",
        contractAddress: "0x1a5c8e3f2d",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Dreamlike",
          theme: "Nature",
          dimensions: "3600x3600"
        },
        mediaType: "image"
      },
      {
        tokenId: "4567",
        name: "Hypnotic Loops",
        description: "A mesmerizing video loop that creates a hypnotic visual experience.",
        collection: "Motion Arts",
        creatorName: "@motionlab",
        creatorAddress: "0x6b274a9e3c",
        price: "1.5",
        priceUsd: "2700.75",
        contractAddress: "0x3f7d2e8a1b",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Video Art",
          style: "Looping",
          theme: "Hypnotic",
          duration: "00:10"
        },
        mediaType: "video"
      },
      {
        tokenId: "6789",
        name: "Prismatic Thoughts",
        description: "A colorful expression of human thought patterns visualized through prismatic forms.",
        collection: "Abstract Minds",
        creatorName: "@mindscape",
        creatorAddress: "0x5e2a9f7d1c",
        imageUrl: "https://images.unsplash.com/photo-1512756290469-ec264b7fbf87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        price: "0.75",
        priceUsd: "1350.45",
        contractAddress: "0x8c4d6a3e1f",
        tokenStandard: "ERC-721",
        blockchain: "Ethereum",
        properties: {
          type: "Digital Art",
          style: "Prismatic",
          theme: "Thought",
          dimensions: "4200x4200"
        },
        mediaType: "image"
      }
    ];
    
    // Add NFTs
    nftData.forEach(async (nftItem) => {
      const nft = await this.createNft({
        ...nftItem,
        ownerId: 1,
        favorite: false
      });
    });
    
    // Create sample transactions
    const transactionData = [
      {
        type: "transfer",
        nftId: 1,
        fromAddress: "0x7c4521a8",
        toAddress: "0x7a235de1",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        userId: 1
      },
      {
        type: "purchase",
        nftId: 1,
        fromAddress: "0x7c4521a8",
        toAddress: "0x7a235de1",
        price: "0.25",
        priceUsd: "450.75",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        userId: 1
      },
      {
        type: "mint",
        nftId: 1,
        fromAddress: "0x8c1d92c4",
        timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 1 month ago
        userId: 1
      },
      {
        type: "transfer",
        nftId: 2,
        fromAddress: "0x7a235de1",
        toAddress: "0x9b327fe4",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        userId: 1
      },
      {
        type: "purchase",
        nftId: 2,
        fromAddress: "0x8d6712f3",
        toAddress: "0x7a235de1",
        price: "0.85",
        priceUsd: "1530.45",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        userId: 1
      },
      {
        type: "purchase",
        nftId: 3,
        fromAddress: "0x3f219d45",
        toAddress: "0x7a235de1",
        price: "1.2",
        priceUsd: "2160.90",
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        userId: 1
      },
      {
        type: "purchase",
        nftId: 4,
        fromAddress: "0x6a983c21",
        toAddress: "0x7a235de1",
        price: "0.45",
        priceUsd: "810.35",
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        userId: 1
      }
    ];
    
    transactionData.forEach(async (txData) => {
      await this.createTransaction(txData);
    });
    
    // Create wallet
    this.createWallet({
      address: "0x7a235de1",
      balance: "1.245",
      balanceUsd: "2,245.82",
      userId: 1,
      isConnected: false
    });
  }
}

export const storage = new MemStorage();
