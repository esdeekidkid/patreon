
import { db } from "./db";
import { recipes, type Recipe } from "@shared/schema";

export interface IStorage {
  getRecipes(): Promise<Recipe[]>;
}

export class DatabaseStorage implements IStorage {
  async getRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes);
  }
}

export const storage = new DatabaseStorage();
