/**
 * Wallet Generator Module
 * 
 * This module provides functionality for generating, importing, and managing
 * Ethereum wallets using BIP-39 mnemonics.
 */

import { 
  HDNodeWallet, Wallet, Mnemonic, randomBytes, 
  hashMessage, encryptKeystoreJson, decryptKeystoreJson,
  computeAddress
} from 'ethers';
import * as CryptoJS from 'crypto-js';
import { FEATURE_FLAGS } from './production-config';
import { trackError } from './monitoring';

// Constants
const ENCRYPTION_ALGORITHM = 'AES';
const KEY_STRETCHING_ITERATIONS = 10000;
const SALT_LENGTH = 16;
const IV_LENGTH = 16;

// Wallet encryption password strength requirements
export const PASSWORD_REQUIREMENTS = {
  minLength: 12,
  requireLowercase: true,
  requireUppercase: true,
  requireNumber: true,
  requireSpecial: true
};

// Storage keys
const STORAGE_KEYS = {
  ENCRYPTED_MNEMONIC: 'moonvault_encrypted_mnemonic',
  ENCRYPTED_PRIVATE_KEY: 'moonvault_encrypted_private_key',
  ENCRYPTED_KEYSTORE: 'moonvault_encrypted_keystore',
  WALLET_TYPE: 'moonvault_wallet_type',
  WALLET_ADDRESS: 'moonvault_wallet_address',
  WALLET_CREATED_AT: 'moonvault_wallet_created_at',
  HAS_BACKED_UP: 'moonvault_has_backed_up'
};

// Wallet types
export enum WalletType {
  MNEMONIC = 'mnemonic',
  PRIVATE_KEY = 'private_key',
  KEYSTORE = 'keystore',
  CONNECTED = 'connected'
}

/**
 * Generate a new BIP-39 mnemonic phrase (12 words by default)
 */
export function generateMnemonic(wordCount: 12 | 15 | 18 | 21 | 24 = 12): string {
  try {
    const strength = wordCount * 8 / 3; // 128 bits for 12 words
    const mnemonic = Mnemonic.fromEntropy(randomBytes(strength));
    return mnemonic.phrase;
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'generateMnemonic'
    });
    throw new Error(`Failed to generate mnemonic: ${(error as Error).message}`);
  }
}

/**
 * Validate a mnemonic phrase
 */
export function validateMnemonic(mnemonic: string): boolean {
  try {
    return Mnemonic.isValidMnemonic(mnemonic);
  } catch (error) {
    return false;
  }
}

/**
 * Create HD wallet from mnemonic phrase
 */
export function createWalletFromMnemonic(
  mnemonic: string,
  path: string = "m/44'/60'/0'/0/0" // Default Ethereum path
): HDNodeWallet {
  try {
    return HDNodeWallet.fromPhrase(mnemonic, undefined, path);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'createWalletFromMnemonic'
    });
    throw new Error(`Failed to create wallet from mnemonic: ${(error as Error).message}`);
  }
}

/**
 * Create wallet from private key
 */
export function createWalletFromPrivateKey(privateKey: string): Wallet {
  try {
    // Ensure private key has 0x prefix
    const formattedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
    return new Wallet(formattedKey);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'createWalletFromPrivateKey'
    });
    throw new Error(`Failed to create wallet from private key: ${(error as Error).message}`);
  }
}

/**
 * Check if a password meets the strength requirements
 */
export function checkPasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors = [];
  
  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    errors.push(`Password must be at least ${PASSWORD_REQUIREMENTS.minLength} characters long`);
  }
  
  if (PASSWORD_REQUIREMENTS.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (PASSWORD_REQUIREMENTS.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (PASSWORD_REQUIREMENTS.requireNumber && !/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (PASSWORD_REQUIREMENTS.requireSpecial && !/[^a-zA-Z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Encrypt a mnemonic phrase with a password
 */
export function encryptMnemonic(mnemonic: string, password: string): string {
  try {
    // Generate a random salt
    const salt = CryptoJS.lib.WordArray.random(SALT_LENGTH);
    // Generate a random IV
    const iv = CryptoJS.lib.WordArray.random(IV_LENGTH);
    
    // Derive key from password and salt
    const key = CryptoJS.PBKDF2(
      password,
      salt,
      {
        keySize: 256 / 32,
        iterations: KEY_STRETCHING_ITERATIONS
      }
    );
    
    // Encrypt the mnemonic
    const encrypted = CryptoJS.AES.encrypt(mnemonic, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    // Combine salt, IV, and ciphertext
    const payload = {
      salt: salt.toString(),
      iv: iv.toString(),
      encrypted: encrypted.toString(),
      iterations: KEY_STRETCHING_ITERATIONS
    };
    
    return JSON.stringify(payload);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'encryptMnemonic'
    });
    throw new Error(`Failed to encrypt mnemonic: ${(error as Error).message}`);
  }
}

/**
 * Decrypt a mnemonic phrase with a password
 */
export function decryptMnemonic(encryptedData: string, password: string): string {
  try {
    const payload = JSON.parse(encryptedData);
    
    // Extract salt, IV, and ciphertext
    const salt = CryptoJS.enc.Hex.parse(payload.salt);
    const iv = CryptoJS.enc.Hex.parse(payload.iv);
    const encrypted = payload.encrypted;
    const iterations = payload.iterations || KEY_STRETCHING_ITERATIONS;
    
    // Derive key from password and salt
    const key = CryptoJS.PBKDF2(
      password,
      salt,
      {
        keySize: 256 / 32,
        iterations
      }
    );
    
    // Decrypt the mnemonic
    const decrypted = CryptoJS.AES.decrypt(encrypted, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!decryptedText) {
      throw new Error('Invalid password or corrupted data');
    }
    
    return decryptedText;
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'wallet-generator',
      action: 'decryptMnemonic'
    });
    throw new Error(`Failed to decrypt mnemonic: ${(error as Error).message}`);
  }
}

/**
 * Encrypt a private key with a password
 */
export function encryptPrivateKey(privateKey: string, password: string): string {
  // Uses the same encryption method as mnemonic
  return encryptMnemonic(privateKey, password);
}

/**
 * Decrypt a private key with a password
 */
export function decryptPrivateKey(encryptedData: string, password: string): string {
  // Uses the same decryption method as mnemonic
  return decryptMnemonic(encryptedData, password);
}

/**
 * Create keystore JSON from wallet
 */
export async function createKeystore(
  wallet: Wallet, 
  password: string, 
  options: { scrypt?: { N?: number } } = {}
): Promise<string> {
  try {
    const defaultOptions = { scrypt: { N: 131072 } }; // More secure default
    const mergedOptions = { ...defaultOptions, ...options };
    
    return await encryptKeystoreJson(wallet, password, mergedOptions);
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'createKeystore'
    });
    throw new Error(`Failed to create keystore: ${(error as Error).message}`);
  }
}

/**
 * Import wallet from keystore JSON
 */
export async function importFromKeystore(
  keystoreJson: string, 
  password: string
): Promise<Wallet> {
  try {
    // Parse keystore if it's a string
    const keystoreData = typeof keystoreJson === 'string' 
      ? JSON.parse(keystoreJson) 
      : keystoreJson;
    
    // Decrypt the keystore
    const wallet = await decryptKeystoreJson(keystoreData, password);
    return wallet;
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'importFromKeystore'
    });
    throw new Error(`Failed to import from keystore: ${(error as Error).message}`);
  }
}

/**
 * Store wallet securely in localStorage
 */
export async function storeWallet(
  wallet: Wallet,
  password: string,
  walletType: WalletType,
  backupCompleted: boolean = false
): Promise<void> {
  try {
    const address = await wallet.getAddress();
    
    // Store information about this wallet
    localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, address);
    localStorage.setItem(STORAGE_KEYS.WALLET_TYPE, walletType);
    localStorage.setItem(STORAGE_KEYS.WALLET_CREATED_AT, Date.now().toString());
    localStorage.setItem(STORAGE_KEYS.HAS_BACKED_UP, backupCompleted.toString());
    
    // Store the appropriate encrypted wallet data based on type
    switch (walletType) {
      case WalletType.MNEMONIC:
        if (wallet instanceof HDNodeWallet) {
          const mnemonic = wallet.mnemonic?.phrase;
          if (mnemonic) {
            const encryptedMnemonic = encryptMnemonic(mnemonic, password);
            localStorage.setItem(STORAGE_KEYS.ENCRYPTED_MNEMONIC, encryptedMnemonic);
          } else {
            throw new Error('Wallet does not contain a mnemonic phrase');
          }
        } else {
          throw new Error('Wallet is not an HD wallet');
        }
        break;
        
      case WalletType.PRIVATE_KEY:
        const privateKey = wallet.privateKey;
        const encryptedPrivateKey = encryptPrivateKey(privateKey, password);
        localStorage.setItem(STORAGE_KEYS.ENCRYPTED_PRIVATE_KEY, encryptedPrivateKey);
        break;
        
      case WalletType.KEYSTORE:
        const keystore = await createKeystore(wallet, password);
        localStorage.setItem(STORAGE_KEYS.ENCRYPTED_KEYSTORE, keystore);
        break;
        
      default:
        throw new Error(`Unsupported wallet type: ${walletType}`);
    }
    
    console.log('Wallet stored successfully:', { address, type: walletType });
  } catch (error) {
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'storeWallet',
      additionalData: { walletType }
    });
    throw new Error(`Failed to store wallet: ${(error as Error).message}`);
  }
}

/**
 * Load wallet from localStorage
 */
export async function loadWallet(password: string): Promise<{
  wallet: Wallet;
  type: WalletType;
  address: string;
  hasBackedUp: boolean;
}> {
  try {
    // Check if we have a wallet stored
    const storedAddress = localStorage.getItem(STORAGE_KEYS.WALLET_ADDRESS);
    const storedType = localStorage.getItem(STORAGE_KEYS.WALLET_TYPE) as WalletType;
    
    if (!storedAddress || !storedType) {
      throw new Error('No wallet found in storage');
    }
    
    const hasBackedUp = localStorage.getItem(STORAGE_KEYS.HAS_BACKED_UP) === 'true';
    
    let wallet: Wallet;
    
    // Load the appropriate wallet data based on type
    switch (storedType) {
      case WalletType.MNEMONIC:
        const encryptedMnemonic = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_MNEMONIC);
        if (!encryptedMnemonic) {
          throw new Error('Encrypted mnemonic not found');
        }
        
        const mnemonic = decryptMnemonic(encryptedMnemonic, password);
        wallet = createWalletFromMnemonic(mnemonic);
        break;
        
      case WalletType.PRIVATE_KEY:
        const encryptedPrivateKey = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_PRIVATE_KEY);
        if (!encryptedPrivateKey) {
          throw new Error('Encrypted private key not found');
        }
        
        const privateKey = decryptPrivateKey(encryptedPrivateKey, password);
        wallet = createWalletFromPrivateKey(privateKey);
        break;
        
      case WalletType.KEYSTORE:
        const encryptedKeystore = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_KEYSTORE);
        if (!encryptedKeystore) {
          throw new Error('Encrypted keystore not found');
        }
        
        wallet = await importFromKeystore(encryptedKeystore, password);
        break;
        
      default:
        throw new Error(`Unsupported wallet type: ${storedType}`);
    }
    
    // Verify the loaded wallet has the correct address
    const loadedAddress = await wallet.getAddress();
    if (loadedAddress.toLowerCase() !== storedAddress.toLowerCase()) {
      throw new Error('Wallet address mismatch: possible tampering detected');
    }
    
    return {
      wallet,
      type: storedType,
      address: storedAddress,
      hasBackedUp
    };
  } catch (error) {
    if ((error as Error).message.includes('password')) {
      throw new Error('Invalid password');
    }
    
    trackError(error as Error, 'high', {
      component: 'wallet-generator',
      action: 'loadWallet'
    });
    throw new Error(`Failed to load wallet: ${(error as Error).message}`);
  }
}

/**
 * Delete wallet from localStorage
 */
export function deleteWallet(): void {
  try {
    // Clear all wallet-related data
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    
    console.log('Wallet deleted successfully');
  } catch (error) {
    trackError(error as Error, 'medium', {
      component: 'wallet-generator',
      action: 'deleteWallet'
    });
    throw new Error(`Failed to delete wallet: ${(error as Error).message}`);
  }
}

/**
 * Check if user has a stored wallet
 */
export function hasStoredWallet(): boolean {
  try {
    const address = localStorage.getItem(STORAGE_KEYS.WALLET_ADDRESS);
    const type = localStorage.getItem(STORAGE_KEYS.WALLET_TYPE);
    
    return !!(address && type);
  } catch (error) {
    console.error('Error checking for stored wallet:', error);
    return false;
  }
}

/**
 * Update backup status
 */
export function setBackupCompleted(completed: boolean): void {
  localStorage.setItem(STORAGE_KEYS.HAS_BACKED_UP, completed.toString());
}

/**
 * Get wallet info without decrypting
 */
export function getWalletInfo(): {
  address: string | null;
  type: WalletType | null;
  createdAt: number | null;
  hasBackedUp: boolean;
} {
  try {
    const address = localStorage.getItem(STORAGE_KEYS.WALLET_ADDRESS);
    const type = localStorage.getItem(STORAGE_KEYS.WALLET_TYPE) as WalletType;
    const createdAtStr = localStorage.getItem(STORAGE_KEYS.WALLET_CREATED_AT);
    const hasBackedUp = localStorage.getItem(STORAGE_KEYS.HAS_BACKED_UP) === 'true';
    
    const createdAt = createdAtStr ? parseInt(createdAtStr) : null;
    
    return {
      address,
      type,
      createdAt,
      hasBackedUp
    };
  } catch (error) {
    console.error('Error getting wallet info:', error);
    return {
      address: null,
      type: null,
      createdAt: null,
      hasBackedUp: false
    };
  }
}

export default {
  generateMnemonic,
  validateMnemonic,
  createWalletFromMnemonic,
  createWalletFromPrivateKey,
  checkPasswordStrength,
  encryptMnemonic,
  decryptMnemonic,
  encryptPrivateKey,
  decryptPrivateKey,
  createKeystore,
  importFromKeystore,
  storeWallet,
  loadWallet,
  deleteWallet,
  hasStoredWallet,
  setBackupCompleted,
  getWalletInfo,
  WalletType,
  PASSWORD_REQUIREMENTS
};