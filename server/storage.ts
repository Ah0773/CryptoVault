import { 
  users, 
  collections, 
  nfts, 
  transactions, 
  type User, 
  type InsertUser,
  type Collection,
  type InsertCollection,
  type Nft,
  type InsertNft,
  type Transaction,
  type InsertTransaction,
  type NftWithCollection,
  type TransactionWithDetails
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByWalletAddress(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Collection methods
  getCollection(id: number): Promise<Collection | undefined>;
  getCollectionBySymbol(symbol: string): Promise<Collection | undefined>;
  getCollections(): Promise<Collection[]>;
  createCollection(collection: InsertCollection): Promise<Collection>;
  
  // NFT methods
  getNft(id: number): Promise<Nft | undefined>;
  getNftWithCollection(id: number): Promise<NftWithCollection | undefined>;
  getNftsByOwner(ownerId: number): Promise<NftWithCollection[]>;
  getNftsByCollection(collectionId: number): Promise<Nft[]>;
  createNft(nft: InsertNft): Promise<Nft>;
  
  // Transaction methods
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionsByNft(nftId: number): Promise<Transaction[]>;
  getTransactionsByUser(userId: number): Promise<TransactionWithDetails[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Dashboard stats
  getUserStats(userId: number): Promise<{
    totalNfts: number;
    collections: number;
    floorValue: string;
    lastTransaction: string;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private collections: Map<number, Collection>;
  private nfts: Map<number, Nft>;
  private transactions: Map<number, Transaction>;
  
  userIdCounter: number;
  collectionIdCounter: number;
  nftIdCounter: number;
  transactionIdCounter: number;

  constructor() {
    this.users = new Map();
    this.collections = new Map();
    this.nfts = new Map();
    this.transactions = new Map();
    
    this.userIdCounter = 1;
    this.collectionIdCounter = 1;
    this.nftIdCounter = 1;
    this.transactionIdCounter = 1;
    
    // Add default data for development
    this.initializeDefaultData();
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
  
  async getUserByWalletAddress(walletAddress: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.walletAddress.toLowerCase() === walletAddress.toLowerCase(),
    );
  }

  async addDemoNftsToUser(userId: number): Promise<void> {
    // Get all collections
    const collections = await this.getCollections();
    if (collections.length === 0) return;
    
    // Get existing NFTs for this user to avoid duplicates
    const existingNfts = await this.getNftsByOwner(userId);
    if (existingNfts.length > 0) return; // User already has NFTs
    
    // Create demo NFTs for this user
    const demoNfts: InsertNft[] = [
      {
        name: "CryptoPunk #7804",
        description: "One of the 9 Alien punks and the only one with the pipe, cap and small shades. This is the fifth most valuable CryptoPunk.",
        tokenId: "7804",
        imageUrl: "https://i.seadn.io/gae/LcsqCwKSboPqUboMPQnDDOQzXKuN-9IQlEJyOM7y3bGpzw5zFeSWEiz7SJ0uptC9NfsUvf_ZdQqQqZi8SrWPK2HwOvxQmwtKr9K-?auto=format&w=1000",
        price: "15.5",
        acquiredAt: new Date().toISOString(),
        ownerId: userId,
        collectionId: collections[0].id,
        metadata: JSON.stringify({
          attributes: [
            { trait_type: "Type", value: "Alien" },
            { trait_type: "Accessories", value: "Pipe" },
            { trait_type: "Hat", value: "Cap" },
            { trait_type: "Glasses", value: "Small Shades" }
          ]
        })
      },
      {
        name: "Bored Ape #8817",
        description: "Bored Ape #8817 is a notable NFT from the BAYC collection, featuring a gold fur trait that's highly valued in the collection.",
        tokenId: "8817",
        imageUrl: "https://i.seadn.io/gae/ZWEV2gf7iqLzs-R3cK3hqznVs8uKAQSC-L-4RXswy2Akuu4szFLVhTgKoXfIU_sH-GJg7IWRd_-ot58ypFY23VHhk3HmWDcw9fVu?auto=format&w=1000",
        price: "92.5",
        acquiredAt: new Date().toISOString(),
        ownerId: userId,
        collectionId: collections[1].id,
        metadata: JSON.stringify({
          attributes: [
            { trait_type: "Fur", value: "Gold" },
            { trait_type: "Eyes", value: "Bored" },
            { trait_type: "Mouth", value: "Bored" },
            { trait_type: "Clothes", value: "Navy Striped Tee" }
          ]
        })
      },
      {
        name: "Meta Ape #1135",
        description: "A unique digital collectible from the Bored Apes collection, living on the Ethereum blockchain.",
        tokenId: "1135",
        imageUrl: "https://i.seadn.io/gae/iofetZEyiEIGcNyJKpbOafb_efJyikR3kNpwoL01OSWcINo9LK_5VBUvoHpHMIyUxAUcm2QaHH-wy-dQMT8OYbwm_7GZ_Y2IJUzgEw?auto=format&w=1000",
        price: "68.5",
        acquiredAt: new Date().toISOString(),
        ownerId: userId,
        collectionId: collections[2].id,
        metadata: JSON.stringify({
          attributes: [
            { trait_type: "Background", value: "Space", rarity: "2%" },
            { trait_type: "Fur", value: "Golden", rarity: "1%" },
            { trait_type: "Eyes", value: "Laser", rarity: "3%" },
            { trait_type: "Mouth", value: "Grin", rarity: "8%" },
            { trait_type: "Head", value: "Space Helmet", rarity: "2%" }
          ]
        })
      },
      {
        name: "Azuki #9605",
        description: "A unique digital collectible from the Azuki collection, living on the Ethereum blockchain.",
        tokenId: "9605",
        imageUrl: "https://i.seadn.io/gae/sj-cHozdedQCkkyZzlIp9TH_54AMkzGqhcW9b96URxqvPb5BSGr6UB4fHjGdM9iTWOW0SVjQOPYXiKmU3jIJDtEbcyHyQNnZvq-Luw?auto=format&w=1000",
        price: "12.3",
        acquiredAt: new Date().toISOString(),
        ownerId: userId,
        collectionId: collections[2].id,
        metadata: JSON.stringify({
          attributes: [
            { trait_type: "Hair", value: "Pink Long" },
            { trait_type: "Clothing", value: "Kimono" },
            { trait_type: "Eyes", value: "Determined" },
            { trait_type: "Background", value: "Off White A" }
          ]
        })
      }
    ];
    
    // Create each NFT
    for (const nftData of demoNfts) {
      await this.createNft(nftData);
    }
    
    // Create a transaction history for the first NFT
    const nfts = await this.getNftsByOwner(userId);
    if (nfts.length > 0) {
      const acquisitionDate = new Date();
      acquisitionDate.setDate(acquisitionDate.getDate() - 30); // 30 days ago
      
      const demoTransaction: InsertTransaction = {
        type: "Mint",
        fromAddress: "0x0000000000000000000000000000000000000000", // Minting address
        toAddress: nfts[0].collection.name === "CryptoPunks" ? "0x742d35Cc6634C0532925a3b844Bc454e4438f44e" : "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c", // Default user
        nftId: nfts[0].id,
        price: nfts[0].price,
        currencySymbol: "ETH",
        transactionHash: "0x" + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        timestamp: acquisitionDate,
      };
      
      await this.createTransaction(demoTransaction);
    }
  }
  
  // Override createUser to add demo NFTs to all new users if flag is set
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    
    // Add demo NFTs if the flag is set
    if (this.createDemoNftsToAllUsers) {
      await this.addDemoNftsToUser(id);
    }
    
    return user;
  }
  
  // Collection methods
  async getCollection(id: number): Promise<Collection | undefined> {
    return this.collections.get(id);
  }
  
  async getCollectionBySymbol(symbol: string): Promise<Collection | undefined> {
    return Array.from(this.collections.values()).find(
      (collection) => collection.symbol === symbol,
    );
  }
  
  async getCollections(): Promise<Collection[]> {
    return Array.from(this.collections.values());
  }
  
  async createCollection(insertCollection: InsertCollection): Promise<Collection> {
    const id = this.collectionIdCounter++;
    const createdAt = new Date();
    const collection: Collection = { ...insertCollection, id, createdAt };
    this.collections.set(id, collection);
    return collection;
  }
  
  // NFT methods
  async getNft(id: number): Promise<Nft | undefined> {
    return this.nfts.get(id);
  }
  
  async getNftWithCollection(id: number): Promise<NftWithCollection | undefined> {
    const nft = this.nfts.get(id);
    if (!nft) return undefined;
    
    const collection = this.collections.get(nft.collectionId);
    if (!collection) return undefined;
    
    return {
      ...nft,
      collection,
    };
  }
  
  async getNftsByOwner(ownerId: number): Promise<NftWithCollection[]> {
    const ownerNfts = Array.from(this.nfts.values()).filter(
      (nft) => nft.ownerId === ownerId
    );
    
    return ownerNfts.map(nft => {
      const collection = this.collections.get(nft.collectionId)!;
      return {
        ...nft,
        collection,
      };
    });
  }
  
  async getNftsByCollection(collectionId: number): Promise<Nft[]> {
    return Array.from(this.nfts.values()).filter(
      (nft) => nft.collectionId === collectionId
    );
  }
  
  async createNft(insertNft: InsertNft): Promise<Nft> {
    const id = this.nftIdCounter++;
    const createdAt = new Date();
    const nft: Nft = { ...insertNft, id, createdAt };
    this.nfts.set(id, nft);
    return nft;
  }
  
  // Transaction methods
  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }
  
  async getTransactionsByNft(nftId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      (tx) => tx.nftId === nftId
    ).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
  
  async getTransactionsByUser(userId: number): Promise<TransactionWithDetails[]> {
    const user = await this.getUser(userId);
    if (!user) return [];
    
    // Get all transactions involving the user's wallet address
    const userTxs = Array.from(this.transactions.values())
      .filter(tx => 
        tx.fromAddress.toLowerCase() === user.walletAddress.toLowerCase() || 
        tx.toAddress.toLowerCase() === user.walletAddress.toLowerCase()
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    // Enrich with NFT and collection data
    return userTxs.map(tx => {
      const nft = this.nfts.get(tx.nftId)!;
      const collection = this.collections.get(nft.collectionId)!;
      
      return {
        ...tx,
        nft,
        collection,
      };
    });
  }
  
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.transactionIdCounter++;
    const transaction: Transaction = { ...insertTransaction, id };
    this.transactions.set(id, transaction);
    return transaction;
  }
  
  // Dashboard stats
  async getUserStats(userId: number): Promise<{
    totalNfts: number;
    collections: number;
    floorValue: string;
    lastTransaction: string;
  }> {
    const user = await this.getUser(userId);
    if (!user) {
      return {
        totalNfts: 0,
        collections: 0,
        floorValue: "0",
        lastTransaction: "Never",
      };
    }
    
    const userNfts = await this.getNftsByOwner(userId);
    
    // Get unique collection IDs
    const collectionIds = new Set(userNfts.map(nft => nft.collectionId));
    
    // Calculate total floor value
    const totalValue = userNfts.reduce((sum, nft) => {
      const price = parseFloat(nft.price || "0");
      return sum + price;
    }, 0);
    
    // Get most recent transaction
    const transactions = await this.getTransactionsByUser(userId);
    const lastTx = transactions.length > 0 ? transactions[0] : null;
    
    let lastTransactionText = "Never";
    if (lastTx) {
      const daysSince = Math.floor((Date.now() - lastTx.timestamp.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince === 0) {
        lastTransactionText = "Today";
      } else if (daysSince === 1) {
        lastTransactionText = "Yesterday"; 
      } else if (daysSince < 7) {
        lastTransactionText = `${daysSince} days ago`;
      } else if (daysSince < 30) {
        const weeks = Math.floor(daysSince / 7);
        lastTransactionText = `${weeks} week${weeks > 1 ? 's' : ''} ago`;
      } else {
        const months = Math.floor(daysSince / 30);
        lastTransactionText = `${months} month${months > 1 ? 's' : ''} ago`;
      }
    }
    
    return {
      totalNfts: userNfts.length,
      collections: collectionIds.size,
      floorValue: totalValue.toFixed(1),
      lastTransaction: lastTransactionText,
    };
  }
  
  // Initialize with default data for development
  // Flag to indicate whether to add demo NFTs to all users
  private createDemoNftsToAllUsers = false;
  
  private initializeDefaultData() {
    // Create default user
    const defaultUser: InsertUser = {
      username: "demo_user",
      password: "password123",
      walletAddress: "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c",
      avatarColor: "gradient-to-r from-purple-400 to-pink-400",
    };
    const user = this.createUser(defaultUser);
    
    // Create collections
    const collections: InsertCollection[] = [
      {
        name: "CryptoPunks",
        symbol: "PUNK",
        description: "CryptoPunks launched as a fixed set of 10,000 items in mid-2017 and became one of the inspirations for the ERC-721 standard.",
        contractAddress: "0xb47e3cd837ddf8e4c57f05d70ab865de6e193bbb",
      },
      {
        name: "Art Blocks",
        symbol: "BLOCKS",
        description: "Art Blocks is a first of its kind platform focused on genuinely programmable on-demand generative content that is stored immutably on the Ethereum Blockchain.",
        contractAddress: "0xa7d8d9ef8d8ce8992df33d8b8cf4aebabd5bd270",
      },
      {
        name: "Bored Apes",
        symbol: "BAYC",
        description: "The Bored Ape Yacht Club is a collection of 10,000 unique Bored Ape NFTs— unique digital collectibles living on the Ethereum blockchain.",
        contractAddress: "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d",
      },
      {
        name: "CryptoKitties",
        symbol: "KITTY",
        description: "CryptoKitties is a blockchain game on Ethereum developed by Canadian studio Dapper Labs that allows players to purchase, collect, breed and sell virtual cats.",
        contractAddress: "0x06012c8cf97bead5deae237070f9587f8e7a266d",
      }
    ];
    
    const collectionPromises = collections.map(c => this.createCollection(c));
    Promise.all(collectionPromises).then(createdCollections => {
      
      // Create NFTs
      const nfts: InsertNft[] = [
        {
          tokenId: "271",
          name: "Neon Horizon #271",
          description: "A futuristic punk with neon highlights and cybernetic enhancements.",
          imageUrl: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 1,
          ownerId: 1,
          price: "2.4",
          metadata: {
            attributes: [
              { trait_type: "Background", value: "Neon City" },
              { trait_type: "Eyes", value: "Cybernetic" },
              { trait_type: "Mouth", value: "Smirk" },
              { trait_type: "Headwear", value: "Tech Mohawk" }
            ]
          },
          acquiredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
        {
          tokenId: "14",
          name: "Ethereal Dreams #14",
          description: "Abstract generative art piece exploring dimensions and ethereal spaces.",
          imageUrl: "https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 2,
          ownerId: 1,
          price: "1.8",
          metadata: {
            attributes: [
              { trait_type: "Algorithm", value: "Perlin Flow" },
              { trait_type: "Color Palette", value: "Cosmic" },
              { trait_type: "Complexity", value: "High" },
              { trait_type: "Seed", value: "8675309" }
            ]
          },
          acquiredAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        },
        {
          tokenId: "1135",
          name: "Meta Ape #1135",
          description: "The Bored Ape collection has become an iconic symbol in the NFT space. This unique piece features rare traits including laser eyes, golden fur, and a space helmet, making it one of the most sought-after in the collection.",
          imageUrl: "https://images.unsplash.com/photo-1612487528505-d2338264c821?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 3,
          ownerId: 1,
          price: "68.5",
          metadata: {
            attributes: [
              { trait_type: "Background", value: "Space", rarity: "2%" },
              { trait_type: "Fur", value: "Golden", rarity: "1%" },
              { trait_type: "Eyes", value: "Laser", rarity: "3%" },
              { trait_type: "Mouth", value: "Grin", rarity: "8%" },
              { trait_type: "Head", value: "Space Helmet", rarity: "2%" }
            ]
          },
          acquiredAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
        },
        {
          tokenId: "422",
          name: "Digital Landscape #422",
          description: "A procedurally generated landscape with infinite detail and vibrant colors.",
          imageUrl: "https://images.unsplash.com/photo-1618172193763-c511deb635ca?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 2,
          ownerId: 1,
          price: "0.9",
          metadata: {
            attributes: [
              { trait_type: "Terrain", value: "Mountains" },
              { trait_type: "Time", value: "Sunset" },
              { trait_type: "Weather", value: "Clear" },
              { trait_type: "Style", value: "Voxel" }
            ]
          },
          acquiredAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        },
        {
          tokenId: "789",
          name: "Cyber Punk #789",
          description: "A rare punk with unique cyberpunk aesthetics and digital enhancements.",
          imageUrl: "https://images.unsplash.com/photo-1569748130764-3fed0c102c59?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 1,
          ownerId: 1,
          price: "3.2",
          metadata: {
            attributes: [
              { trait_type: "Background", value: "Night City" },
              { trait_type: "Hair", value: "Digital Mohawk" },
              { trait_type: "Face", value: "Circuit Tattoo" },
              { trait_type: "Accessory", value: "VR Visor" }
            ]
          },
          acquiredAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        },
        {
          tokenId: "1024",
          name: "Crypto Kitty #1024",
          description: "A digital collectible kitty with rare traits and cute animation.",
          imageUrl: "https://images.unsplash.com/photo-1629734553521-fd5a67995a23?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
          collectionId: 4,
          ownerId: 1,
          price: "0.4",
          metadata: {
            attributes: [
              { trait_type: "Fur", value: "Calico" },
              { trait_type: "Eyes", value: "Sapphire" },
              { trait_type: "Pattern", value: "Totesbasic" },
              { trait_type: "Cooldown", value: "Fast" }
            ]
          },
          acquiredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        }
      ];

      const nftPromises = nfts.map(n => this.createNft(n));
      Promise.all(nftPromises).then(createdNfts => {
        
        // Create transactions
        const transactions: InsertTransaction[] = [
          {
            type: "Purchase",
            nftId: 1,
            fromAddress: "0x8c693a180084f7c69f1a47cb5d1c8b6",
            toAddress: "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c",
            price: "2.4",
            currencySymbol: "ETH",
            transactionHash: "0xe7fe3e8b1a3e8b1a3e8b1a3e8b1a3e8b1a3e8b1a",
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          },
          {
            type: "Mint",
            nftId: 4,
            fromAddress: "0x0000000000000000000000000000000000000000",
            toAddress: "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c",
            price: "0.8",
            currencySymbol: "ETH",
            transactionHash: "0xe7fe3e8b1a3e8b1a3e8b1a3e8b1a3e8b1a3e8b1b",
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          },
          {
            type: "Sale",
            nftId: 3, // This is just a transaction history record, not a real sale
            fromAddress: "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c",
            toAddress: "0x3f7bbc34a23a456789ccb5f78a21b5",
            price: "1.2",
            currencySymbol: "ETH",
            transactionHash: "0xe7fe3e8b1a3e8b1a3e8b1a3e8b1a3e8b1a3e8b1c",
            timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
          }
        ];
        
        transactions.forEach(tx => this.createTransaction(tx));
      });
    });
  }
}

export const storage = new MemStorage();
