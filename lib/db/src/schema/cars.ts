import { pgTable, serial, text, integer, doublePrecision, timestamp } from "drizzle-orm/pg-core";

export const carsTable = pgTable("cars", {
  id: serial("id").primaryKey(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  kmsDriven: integer("kms_driven").notNull(),
  fuelType: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  ownerType: text("owner_type").notNull(),
  price: doublePrecision("price").notNull(),
  mileageKmpl: doublePrecision("mileage_kmpl").notNull(),
  resaleScore: doublePrecision("resale_score").notNull(),
});

export type Car = typeof carsTable.$inferSelect;
export type InsertCar = typeof carsTable.$inferInsert;

export const searchHistoryTable = pgTable("search_history", {
  id: serial("id").primaryKey(),
  deviceId: text("device_id").notNull(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  kmsDriven: integer("kms_driven").notNull(),
  fuelType: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  ownerType: text("owner_type").notNull(),
  predictedPrice: doublePrecision("predicted_price").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SearchHistory = typeof searchHistoryTable.$inferSelect;
export type InsertSearchHistory = typeof searchHistoryTable.$inferInsert;
