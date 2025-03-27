import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  division: integer("division").notNull(),
  position: integer("position").notNull(),
  played: integer("played").notNull(),
  won: integer("won").notNull(),
  drawn: integer("drawn").notNull(),
  lost: integer("lost").notNull(),
  goalsFor: integer("goals_for").notNull(),
  goalsAgainst: integer("goals_against").notNull(),
  goalDifference: integer("goal_difference").notNull(),
  points: integer("points").notNull(),
  formSequence: text("form_sequence").notNull(),
  isPromotionZone: boolean("is_promotion_zone").notNull().default(false),
  isRelegationZone: boolean("is_relegation_zone").notNull().default(false),
});

export const divisions = pgTable("divisions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull(),
  promotionSpots: integer("promotion_spots").notNull(),
  relegationSpots: integer("relegation_spots").notNull(),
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

// Interface for league standings
export interface LeagueStandings {
  division: Division;
  teams: Team[];
  lastUpdated: string;
}
