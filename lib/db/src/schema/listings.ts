import { pgTable, serial, text, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(),
  listingType: text("listing_type").notNull(),
  status: text("status").notNull().default("available"),
  price: numeric("price", { precision: 15, scale: 2 }).notNull(),
  size: numeric("size", { precision: 10, scale: 2 }).notNull(),
  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  emirate: text("emirate").notNull(),
  community: text("community").notNull(),
  address: text("address"),
  agentName: text("agent_name").notNull(),
  agentPhone: text("agent_phone"),
  agentEmail: text("agent_email"),
  imageUrl: text("image_url"),
  features: text("features"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
