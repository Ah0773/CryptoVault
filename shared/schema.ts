import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  walletAddress: text("wallet_address").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

// NFT schema
export const nfts = pgTable("nfts", {
  id: serial("id").primaryKey(),
  tokenId: text("token_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  collection: text("collection"),
  imageUrl: text("image_url").notNull(),
  currentValue: text("current_value").notNull(),
  lastSaleValue: text("last_sale_value"),
  acquiredDate: timestamp("acquired_date"),
  category: text("category"),
  userId: integer("user_id").notNull().references(() => users.id),
  metadata: jsonb("metadata"),
  properties: jsonb("properties"),
  verified: boolean("verified").default(false)
});

// Transaction schema
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'purchase', 'sale', 'mint', 'list', etc.
  value: text("value").notNull(), // ETH value
  fromAddress: text("from_address"),
  toAddress: text("to_address"),
  transactionDate: timestamp("transaction_date").defaultNow(),
  nftId: integer("nft_id").references(() => nfts.id),
  userId: integer("user_id").notNull().references(() => users.id),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  walletAddress: true
});

export const insertNftSchema = createInsertSchema(nfts).omit({
  id: true
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertNft = z.infer<typeof insertNftSchema>;
export type Nft = typeof nfts.$inferSelect;

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;
