import { ethers } from "ethers";
import CryptoJS from "crypto-js";

/**
 * Wallet storage structure in localStorage
 */
interface StoredWallet {
  encryptedMnemonic: string;
  encryptedPrivateKey: string;
  publicAddress: string;
  encryptionSalt: string;
  walletName?: string;
  createdAt: string;
}

/**
 * Structure for a decrypted wallet in memory
 */
export interface DecryptedWallet {
  mnemonic: string;
  privateKey: string;
  publicAddress: string;
  walletName?: string;
  createdAt: string;
}

/**
 * Wallet generation options
 */
export interface WalletGenerationOptions {
  walletName?: string;
  password: string;
}

/**
 * Utility for generating and managing Ethereum wallets
 */
export class WalletGenerator {
  private static readonly STORAGE_KEY = 'nft_vault_wallets';
  
  /**
   * Generate a new random Ethereum wallet using BIP-39 mnemonic
   * 
   * @param options Wallet generation options including password for encryption
   * @returns Information about the newly created wallet
   */
  public static generateWallet(options: WalletGenerationOptions): DecryptedWallet {
    // Generate a random mnemonic (uses BIP-39 internally)
    const wallet = ethers.Wallet.createRandom();
    
    // Get the mnemonic, private key, and address
    const mnemonic = wallet.mnemonic?.phrase || '';
    if (!mnemonic) {
      throw new Error("Failed to generate mnemonic phrase");
    }
    
    const privateKey = wallet.privateKey;
    const publicAddress = wallet.address;
    
    // Create wallet data object
    const walletData: DecryptedWallet = {
      mnemonic,
      privateKey,
      publicAddress,
      walletName: options.walletName || `Wallet ${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    // Encrypt and store the wallet data
    this.storeWallet(walletData, options.password);
    
    return walletData;
  }
  
  /**
   * Import a wallet from a mnemonic phrase
   * 
   * @param mnemonic The mnemonic phrase (12+ words)
   * @param options Wallet import options including password for encryption
   * @returns Information about the imported wallet
   */
  public static importWalletFromMnemonic(
    mnemonic: string, 
    options: WalletGenerationOptions
  ): DecryptedWallet {
    try {
      // Create wallet from mnemonic
      const wallet = ethers.Wallet.fromPhrase(mnemonic);
      
      // Get wallet details
      const privateKey = wallet.privateKey;
      const publicAddress = wallet.address;
      
      // Create wallet data object
      const walletData: DecryptedWallet = {
        mnemonic,
        privateKey,
        publicAddress,
        walletName: options.walletName || `Imported ${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      
      // Encrypt and store the wallet data
      this.storeWallet(walletData, options.password);
      
      return walletData;
    } catch (error) {
      throw new Error(`Invalid mnemonic phrase: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Import a wallet from a private key
   * 
   * @param privateKey The private key (hex string)
   * @param options Wallet import options including password for encryption
   * @returns Information about the imported wallet
   */
  public static importWalletFromPrivateKey(
    privateKey: string, 
    options: WalletGenerationOptions
  ): DecryptedWallet {
    try {
      // Create wallet from private key
      const wallet = new ethers.Wallet(privateKey);
      
      // Get wallet details (no mnemonic available when importing from private key)
      const publicAddress = wallet.address;
      
      // Create wallet data object
      const walletData: DecryptedWallet = {
        mnemonic: "", // No mnemonic when importing from private key
        privateKey,
        publicAddress,
        walletName: options.walletName || `Imported ${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      
      // Encrypt and store the wallet data
      this.storeWallet(walletData, options.password);
      
      return walletData;
    } catch (error) {
      throw new Error(`Invalid private key: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Encrypt and store wallet information securely
   * 
   * @param wallet The wallet information to store
   * @param password User password to encrypt the data
   */
  private static storeWallet(wallet: DecryptedWallet, password: string): void {
    try {
      // Generate a random salt for encryption
      const salt = CryptoJS.lib.WordArray.random(128/8).toString();
      
      // Create a key from the password and salt
      const key = this.deriveKey(password, salt);
      
      // Encrypt the sensitive wallet data
      const encryptedMnemonic = this.encrypt(wallet.mnemonic, key);
      const encryptedPrivateKey = this.encrypt(wallet.privateKey, key);
      
      // Create the storage object
      const storedWallet: StoredWallet = {
        encryptedMnemonic,
        encryptedPrivateKey,
        publicAddress: wallet.publicAddress,
        encryptionSalt: salt,
        walletName: wallet.walletName,
        createdAt: wallet.createdAt
      };
      
      // Get existing wallets from storage
      const existingWallets = this.getStoredWallets();
      
      // Check if a wallet with the same address already exists
      const walletIndex = existingWallets.findIndex(w => 
        w.publicAddress.toLowerCase() === wallet.publicAddress.toLowerCase()
      );
      
      if (walletIndex >= 0) {
        // Replace the existing wallet
        existingWallets[walletIndex] = storedWallet;
      } else {
        // Add the new wallet
        existingWallets.push(storedWallet);
      }
      
      // Save back to localStorage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existingWallets));
      
    } catch (error) {
      throw new Error(`Failed to store wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Retrieve and decrypt a stored wallet
   * 
   * @param address The wallet address to retrieve
   * @param password User password to decrypt the data
   * @returns Decrypted wallet information
   */
  public static getWallet(address: string, password: string): DecryptedWallet {
    const wallets = this.getStoredWallets();
    const storedWallet = wallets.find(w => w.publicAddress.toLowerCase() === address.toLowerCase());
    
    if (!storedWallet) {
      throw new Error(`Wallet with address ${address} not found`);
    }
    
    try {
      // Derive the key from the password and stored salt
      const key = this.deriveKey(password, storedWallet.encryptionSalt);
      
      // Decrypt the wallet data
      const mnemonic = this.decrypt(storedWallet.encryptedMnemonic, key);
      const privateKey = this.decrypt(storedWallet.encryptedPrivateKey, key);
      
      return {
        mnemonic,
        privateKey,
        publicAddress: storedWallet.publicAddress,
        walletName: storedWallet.walletName,
        createdAt: storedWallet.createdAt
      };
    } catch (error) {
      throw new Error('Incorrect password or corrupted wallet data');
    }
  }
  
  /**
   * Get a list of all stored wallet addresses and metadata (without sensitive information)
   * 
   * @returns List of stored wallet addresses and metadata
   */
  public static getWalletList(): Array<{
    address: string;
    name?: string;
    createdAt: string;
  }> {
    return this.getStoredWallets().map(wallet => ({
      address: wallet.publicAddress,
      name: wallet.walletName,
      createdAt: wallet.createdAt
    }));
  }
  
  /**
   * Delete a stored wallet
   * 
   * @param address The wallet address to delete
   */
  public static deleteWallet(address: string): void {
    const wallets = this.getStoredWallets();
    const filteredWallets = wallets.filter(
      w => w.publicAddress.toLowerCase() !== address.toLowerCase()
    );
    
    if (filteredWallets.length === wallets.length) {
      throw new Error(`Wallet with address ${address} not found`);
    }
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredWallets));
  }
  
  /**
   * Get all stored wallet data from localStorage
   * 
   * @returns Array of stored wallets
   */
  private static getStoredWallets(): StoredWallet[] {
    const storedData = localStorage.getItem(this.STORAGE_KEY);
    if (!storedData) {
      return [];
    }
    
    try {
      return JSON.parse(storedData) as StoredWallet[];
    } catch {
      return [];
    }
  }
  
  /**
   * Derive an encryption key from a password and salt
   * 
   * @param password The user password
   * @param salt A random salt
   * @returns Encryption key
   */
  private static deriveKey(password: string, salt: string): string {
    // Use PBKDF2 to derive a key from the password
    return CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: 10000
    }).toString();
  }
  
  /**
   * Encrypt a string with the derived key
   * 
   * @param text Text to encrypt
   * @param key Encryption key
   * @returns Encrypted string
   */
  private static encrypt(text: string, key: string): string {
    return CryptoJS.AES.encrypt(text, key).toString();
  }
  
  /**
   * Decrypt a string with the derived key
   * 
   * @param encryptedText Encrypted text
   * @param key Encryption key
   * @returns Decrypted string
   */
  private static decrypt(encryptedText: string, key: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedText, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  }
}

/**
 * Check if the browser supports secure storage
 */
export function isSecureStorageAvailable(): boolean {
  try {
    const test = 'test';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}