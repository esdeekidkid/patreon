
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { db } from "./db";
import { recipes } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.recipes.list.path, async (req, res) => {
    const items = await storage.getRecipes();
    res.json(items);
  });

  // Seed the recipes if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getRecipes();
  if (existing.length === 0) {
    console.log("Seeding patch recipes...");
    const patches = [
      {
        name: "Signature Patch: IsPatreon/IsGold",
        description: "Searches for the function prologue signature and patches it to return true. Recommended.",
        signatureHex: "F44FBEA9FD7B01A9FD830091",
        replacementHex: "20008052C0035FD6",
      },
      {
        name: "Offset Patch: IsPatreon (0x841A60)",
        description: "Hardcoded offset for IsPatreon.",
        offsetHex: "841A60",
        replacementHex: "20008052C0035FD6",
      },
      {
        name: "Offset Patch: IsGold (0x841A70)",
        description: "Hardcoded offset for IsGold.",
        offsetHex: "841A70",
        replacementHex: "20008052C0035FD6",
      },
      {
        name: "Offset Patch: VIP (0x833E00)",
        description: "Hardcoded offset for VIP status.",
        offsetHex: "833E00",
        replacementHex: "20008052C0035FD6",
      },
       {
        name: "Offset Patch: Gallery (0x84B1F4)",
        description: "Hardcoded offset for Gallery unlock.",
        offsetHex: "84B1F4",
        replacementHex: "20008052C0035FD6",
      },
    ];

    await db.insert(recipes).values(patches);
  }
}
