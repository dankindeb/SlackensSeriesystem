import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all divisions
  app.get("/api/divisions", async (_req, res) => {
    try {
      const divisions = await storage.getAllDivisions();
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

      const division = await storage.getDivisionById(id);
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

      const division = await storage.getDivisionById(id);
      if (!division) {
        return res.status(404).json({ message: `Division with ID ${id} not found` });
      }

      const teams = await storage.getTeamsByDivision(id);
      res.json(teams);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  // Get league standings for a division
  app.get("/api/standings/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Division ID must be a number" });
      }

      const standings = await storage.getLeagueStandings(id);
      res.json(standings);
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unknown error occurred";
      res.status(500).json({ message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
