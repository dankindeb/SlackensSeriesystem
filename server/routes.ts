import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, apiStorage, memStorage, IStorage } from "./storage";
import { log } from "./vite";

// Helper function to get the appropriate storage implementation
async function getStorage(): Promise<IStorage> {
  try {
    // Check if API is available
    const isAvailable = await apiStorage.isAPIAvailable();
    
    if (isAvailable) {
      log("Using API storage (live data)", "storage");
      return apiStorage;
    } else {
      log("API not available, using memory storage (sample data)", "storage");
      return memStorage;
    }
  } catch (error) {
    log("Error checking API availability, defaulting to memory storage", "storage");
    return memStorage;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // API health check endpoint
  app.get("/api/health", async (_req, res) => {
    try {
      const isApiAvailable = await apiStorage.isAPIAvailable();
      res.json({ 
        status: "ok", 
        api: isApiAvailable ? "connected" : "disconnected",
        message: isApiAvailable ? "Using live data" : "Using sample data"
      });
    } catch (error) {
      res.status(500).json({ 
        status: "error", 
        message: "Failed to check API health"
      });
    }
  });

  // Get all divisions
  app.get("/api/divisions", async (_req, res) => {
    try {
      const activeStorage = await getStorage();
      const divisions = await activeStorage.getAllDivisions();
      res.json(divisions);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  // Get division by ID
  app.get("/api/divisions/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Division ID must be a number" });
      }

      const activeStorage = await getStorage();
      const division = await activeStorage.getDivisionById(id);
      if (!division) {
        return res.status(404).json({ message: `Division with ID ${id} not found` });
      }

      res.json(division);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  // Get teams by division
  app.get("/api/divisions/:id/teams", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Division ID must be a number" });
      }

      const activeStorage = await getStorage();
      const division = await activeStorage.getDivisionById(id);
      if (!division) {
        return res.status(404).json({ message: `Division with ID ${id} not found` });
      }

      const teams = await activeStorage.getTeamsByDivision(id);
      res.json(teams);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  // Get league standings for a division (legacy single league endpoint)
  app.get("/api/standings/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Division ID must be a number" });
      }

      const activeStorage = await getStorage();
      const standings = await activeStorage.getLeagueStandings(id);
      res.json(standings);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });
  
  // Get all league standings for a division (new multi-league endpoint)
  app.get("/api/standings/:id/all", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Division ID must be a number" });
      }

      const activeStorage = await getStorage();
      const allStandings = await activeStorage.getAllLeagueStandings(id);
      res.json(allStandings);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
