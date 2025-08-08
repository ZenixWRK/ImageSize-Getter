import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const imageRequests = pgTable("image_requests", {
  id: varchar("id").primaryKey(),
  assetId: text("asset_id").notNull(),
  width: integer("width"),
  height: integer("height"),
  error: text("error"),
  requestedAt: timestamp("requested_at").defaultNow(),
});

export const insertImageRequestSchema = createInsertSchema(imageRequests).pick({
  assetId: true,
});

export type InsertImageRequest = z.infer<typeof insertImageRequestSchema>;
export type ImageRequest = typeof imageRequests.$inferSelect;

// Response types for API
export interface ImageSizeResponse {
  width: number;
  height: number;
}

export interface ApiError {
  error: string;
}
