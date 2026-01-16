
import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  // If offset is provided, we patch at that exact address
  offsetHex: text("offset_hex"), 
  // If signature is provided, we search for this hex string
  signatureHex: text("signature_hex"),
  // The bytes to write (in hex)
  replacementHex: text("replacement_hex").notNull(),
  type: text("type").default("so"),
  isActive: boolean("is_active").default(true),
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({ id: true });

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;

export type RecipeResponse = Recipe;
