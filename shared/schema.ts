import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define the teams table schema (adapted for Premier League API structure)
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),                 // Our database ID
  plId: integer("pl_id").notNull(),              // Premier League API ID
  name: text("name").notNull(),                  // Team/Entry name
  playerName: text("player_name").notNull(),     // Player name
  division: integer("division").notNull(),       // Division/league ID
  position: integer("position").notNull(),       // Rank in the league
  lastPosition: integer("last_position"),        // Last position/rank
  eventTotal: integer("event_total"),            // Points in current gameweek
  total: integer("total").notNull(),             // Total points (used as 'points')
  entry: integer("entry"),                       // Entry ID
  hasPlayed: boolean("has_played").default(true),

  // Status flags
  isPromotionZone: boolean("is_promotion_zone").default(false),
  isRelegationZone: boolean("is_relegation_zone").default(false),
});

// Define the divisions table schema
export const divisions = pgTable("divisions", {
  id: serial("id").primaryKey(),           // Our primary key
  plId: integer("pl_id").notNull(),        // Premier League API league ID
  name: text("name").notNull(),
  leagueName: text("league_name"),         // League name (from Fantasy API)
  level: integer("level").notNull(),
  promotionSpots: integer("promotion_spots").default(0),
  relegationSpots: integer("relegation_spots").default(0),
  qualificationUpSpots: integer("qualification_up_spots").default(0),
  qualificationDownSpots: integer("qualification_down_spots").default(0),
  created: text("created"),
  closed: boolean("closed").default(false),
  leagueType: text("league_type"),
  scoring: text("scoring"),
  startEvent: integer("start_event"),
  hasCup: boolean("has_cup").default(false),
});

export const insertTeamSchema = createInsertSchema(teams)
  .omit({ id: true })
  .extend({
    isPromotionZone: z.boolean().default(false),
    isRelegationZone: z.boolean().default(false)
  });
export const insertDivisionSchema = createInsertSchema(divisions).omit({ id: true });

export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type InsertDivision = z.infer<typeof insertDivisionSchema>;
export type Team = typeof teams.$inferSelect;
export type Division = typeof divisions.$inferSelect;

// Premier League API response interfaces
export interface PremierLeagueStanding {
  id: number;
  event_total: number;
  player_name: string;
  rank: number;
  last_rank: number;
  rank_sort: number;
  total: number;
  entry: number;
  entry_name: string;
  has_played: boolean;
}

export interface PremierLeagueLeague {
  id: number;
  name: string;
  created: string;
  closed: boolean;
  max_entries: number | null;
  league_type: string;
  scoring: string;
  admin_entry: number | null;
  start_event: number;
  code_privacy: string;
  has_cup: boolean;
  cup_league: number;
  rank: number | null;
}

export interface PremierLeagueResponse {
  league: PremierLeagueLeague;
  standings: {
    has_next: boolean;
    page: number;
    results: PremierLeagueStanding[];
  };
}

// Interface for league standings
export interface LeagueStandings {
  division: Division;
  teams: Team[];
  lastUpdated: string;
  league?: PremierLeagueLeague;
}