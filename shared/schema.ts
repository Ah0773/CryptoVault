import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Base user schema remains the same
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// NFT schema for storing NFT data
export const nfts = pgTable("nfts", {
  id: serial("id").primaryKey(),
  tokenId: text("token_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  collection: text("collection"),
  creatorName: text("creator_name"),
  creatorAddress: text("creator_address"),
  imageUrl: text("image_url"),
  price: text("price"),
  priceUsd: text("price_usd"),
  contractAddress: text("contract_address"),
  tokenStandard: text("token_standard"),
  blockchain: text("blockchain"),
  properties: jsonb("properties"),
  ownerId: integer("owner_id").references(() => users.id),
  favorite: boolean("favorite").default(false),
  mediaType: text("media_type").default("image"),
});

// Transaction schema for storing transaction history
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // purchase, transfer, mint, etc.
  nftId: integer("nft_id").references(() => nfts.id),
  fromAddress: text("from_address"),
  toAddress: text("to_address"),
  price: text("price"),
  priceUsd: text("price_usd"),
  timestamp: timestamp("timestamp").defaultNow(),
  userId: integer("user_id").references(() => users.id),
});

// Wallet schema for storing wallet information
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  address: text("address").notNull(),
  balance: text("balance").default("0"),
  balanceUsd: text("balance_usd").default("0"),
  userId: integer("user_id").references(() => users.id),
  isConnected: boolean("is_connected").default(false),
});

// Define insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertNftSchema = createInsertSchema(nfts).omit({
  id: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
});

export const insertWalletSchema = createInsertSchema(wallets).omit({
  id: true,
});

// Define types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertNft = z.infer<typeof insertNftSchema>;
export type Nft = typeof nfts.$inferSelect;

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof wallets.$inferSelect;

// NFT Filter type
export const NFTFilterEnum = z.enum(['all', 'image', 'video', '3d']);
export type NFTFilter = z.infer<typeof NFTFilterEnum>;

// NFT Sort type
export const NFTSortEnum = z.enum(['recent', 'oldest', 'highToLow', 'lowToHigh']);
export type NFTSort = z.infer<typeof NFTSortEnum>;
