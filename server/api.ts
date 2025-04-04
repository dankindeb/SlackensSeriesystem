import axios from "axios";
import {
  Division,
  Team,
  LeagueStandings,
  PremierLeagueResponse,
  PremierLeagueStanding,
  PremierLeagueLeague,
} from "@shared/schema";

// Base URL for Premier League Fantasy API
const PL_API_BASE_URL = "https://fantasy.allsvenskan.se/api";

// Hardcoded division names
const DIVISION_NAMES = {
  1: "Slacksvenskan",
  2: "Slackettan",
  3: "Slacktvåan",
  4: "Slacktrean", // Added a fourth division for completeness
};

// League IDs for different divisions (using Premier League fantasy leagues)
// These are placeholders and should be replaced with actual league IDs if available.
const DIVISION_LEAGUE_IDS: Record<number, number[]> = {
  1: [3201], // Premier League Overall leagues (Division 1)
  2: [3370, 2805], // Reddit r/FantasyPL leagues (Division 2)
  3: [3974, 717, 622, 3828], // Official FPL Podcast leagues (Division 3)
  4: [3896, 3650, 3212, 3793, 4502, 3716, 3206, 3386, 3327, 3839], // Placeholder for Slacktrean
};

/**
 * Service to interact with Premier League Fantasy API
 */
export class PremierLeagueAPI {
  /**
   * Fetches all divisions from the API
   */
  static async fetchDivisions(): Promise<Division[]> {
    try {
      // We'll manually create divisions based on our known league IDs
      const divisions: Division[] = [];

      for (const [levelStr, leagueIds] of Object.entries(DIVISION_LEAGUE_IDS)) {
        const level = parseInt(levelStr, 10);

        // Use the first league ID for the division name
        try {
          const primaryLeagueId = leagueIds[0];
          const leagueInfo = await this.fetchLeagueInfo(primaryLeagueId);

          divisions.push({
            id: level, // Use the level as our internal ID
            plId: primaryLeagueId, // Use the first league as the primary one
            name:
              DIVISION_NAMES[level] || `Division ${level}: ${leagueInfo.name}`,
            level,
            promotionSpots: level > 1 ? 2 : 0,
            relegationSpots: level < 4 ? 4 : 0,
            qualificationUpSpots: level > 1 ? 2 : 0,
            qualificationDownSpots: level < 4 ? 2 : 0,
            created: leagueInfo.created,
            closed: leagueInfo.closed,
            leagueType: leagueInfo.league_type,
            scoring: leagueInfo.scoring,
            startEvent: leagueInfo.start_event,
            hasCup: leagueInfo.has_cup,
          });
        } catch (error) {
          console.error(
            `Error fetching league info for division ${level}:`,
            error,
          );
          // Still add a fallback division even if league info fetch fails
          divisions.push({
            id: level,
            plId: leagueIds[0],
            name: DIVISION_NAMES[level] || `Division ${level}`,
            level,
            promotionSpots: level > 1 ? 2 : 0,
            relegationSpots: level < 4 ? 4 : 0,
            qualificationUpSpots: level > 1 ? 2 : 0,
            qualificationDownSpots: level < 4 ? 2 : 0,
            created: "",
            closed: false,
            leagueType: "",
            scoring: "",
            startEvent: 1,
            hasCup: false,
          });
        }
      }

      return divisions;
    } catch (error) {
      console.error("Error creating divisions:", error);
      throw new Error(
        "Failed to create divisions based on Premier League leagues",
      );
    }
  }

  /**
   * Fetches league info for a specific Premier League league ID
   */
  private static async fetchLeagueInfo(
    leagueId: number,
  ): Promise<PremierLeagueLeague> {
    try {
      const response = await axios.get<PremierLeagueResponse>(
        `${PL_API_BASE_URL}/leagues-classic/${leagueId}/standings/`,
      );
      return response.data.league;
    } catch (error) {
      console.error(`Error fetching league info for ${leagueId}:`, error);
      throw error;
    }
  }

  /**
   * Fetches a specific division by ID
   */
  static async fetchDivision(divisionId: number): Promise<Division> {
    try {
      const leagueIds =
        DIVISION_LEAGUE_IDS[divisionId as keyof typeof DIVISION_LEAGUE_IDS];
      if (!leagueIds || leagueIds.length === 0) {
        throw new Error(
          `No Premier League league IDs found for division ${divisionId}`,
        );
      }

      // Get information from the first league ID for the division
      const primaryLeagueId = leagueIds[0];
      const leagueInfo = await this.fetchLeagueInfo(primaryLeagueId);

      return {
        id: divisionId,
        plId: primaryLeagueId,
        name: DIVISION_NAMES[divisionId] || `Division ${divisionId}`,
        leagueName: leagueInfo.name,
        level: divisionId,
        promotionSpots: divisionId > 1 ? 2 : 0,
        relegationSpots: divisionId < 4 ? 4 : 0,
        qualificationUpSpots: divisionId > 1 ? 2 : 0,
        qualificationDownSpots: divisionId < 4 ? 2 : 0,
        created: leagueInfo.created,
        closed: leagueInfo.closed,
        leagueType: leagueInfo.league_type,
        scoring: leagueInfo.scoring,
        startEvent: leagueInfo.start_event,
        hasCup: leagueInfo.has_cup,
      };
    } catch (error) {
      console.error(`Error fetching division ${divisionId}:`, error);
      throw new Error(`Failed to fetch division ${divisionId}`);
    }
  }

  /**
   * Fetches teams for a specific division
   */
  static async fetchTeamsByDivision(divisionId: number): Promise<Team[]> {
    try {
      // Get teams from all leagues in this division
      const allStandings = await this.fetchAllLeagueStandings(divisionId);
      // Flatten all teams
      return allStandings.flatMap((standing) => standing.teams);
    } catch (error) {
      console.error(`Error fetching teams for division ${divisionId}:`, error);
      throw new Error(`Failed to fetch teams for division ${divisionId}`);
    }
  }

  /**
   * Fetches standings for all leagues in a division
   */
  static async fetchAllLeagueStandings(
    divisionId: number,
  ): Promise<LeagueStandings[]> {
    try {
      const leagueIds =
        DIVISION_LEAGUE_IDS[divisionId as keyof typeof DIVISION_LEAGUE_IDS];
      if (!leagueIds || leagueIds.length === 0) {
        throw new Error(
          `No Premier League league IDs found for division ${divisionId}`,
        );
      }

      // Fetch standings for each league in parallel
      const leagueStandingsPromises = leagueIds.map(async (leagueId) => {
        try {
          return await this.fetchSingleLeagueStandings(divisionId, leagueId);
        } catch (error) {
          console.error(
            `Error fetching standings for league ${leagueId} in division ${divisionId}:`,
            error,
          );
          return null;
        }
      });

      const results = await Promise.all(leagueStandingsPromises);

      // Filter out any null results from failed fetches
      return results.filter(
        (result): result is LeagueStandings => result !== null,
      );
    } catch (error) {
      console.error(
        `Error fetching all standings for division ${divisionId}:`,
        error,
      );
      throw new Error(
        `Failed to fetch all standings for division ${divisionId}`,
      );
    }
  }

  /**
   * Fetches standings for a specific league (implementation detail)
   */
  private static async fetchSingleLeagueStandings(
    divisionId: number,
    leagueId: number,
  ): Promise<LeagueStandings> {
    try {
      const response = await axios.get<PremierLeagueResponse>(
        `${PL_API_BASE_URL}/leagues-classic/${leagueId}/standings/`,
      );

      const division: Division = {
        id: divisionId,
        plId: leagueId,
        name: DIVISION_NAMES[divisionId] || `Division ${divisionId}`,
        leagueName: response.data.league.name,
        level: divisionId,
        promotionSpots: divisionId > 1 ? 2 : 0,
        relegationSpots: divisionId < 4 ? 4 : 0,
        qualificationUpSpots: divisionId > 1 ? 2 : 0,
        qualificationDownSpots: divisionId < 4 ? 2 : 0,
        created: response.data.league.created,
        closed: response.data.league.closed,
        leagueType: response.data.league.league_type,
        scoring: response.data.league.scoring,
        startEvent: response.data.league.start_event,
        hasCup: response.data.league.has_cup,
      };

      // Transform the standings data to our Team format
      // First, count how many teams are tied at each position
      const positionCounts = new Map<number, number>();
      response.data.standings.results.forEach((standing) => {
        const count = positionCounts.get(standing.total) || 0;
        positionCounts.set(standing.total, count + 1);
      });

      const teams: Team[] = response.data.standings.results.map(
        (standing: PremierLeagueStanding, index: number) => {
          // Calculate promotion/relegation/qualification zones
          const promotionSpots = division.promotionSpots || 0;
          const relegationSpots = division.relegationSpots || 0;
          const qualificationUpSpots = division.qualificationUpSpots || 0;
          const qualificationDownSpots = division.qualificationDownSpots || 0;
          
          // Get number of teams tied at this position
          const tiedTeams = positionCounts.get(standing.total) || 1;
          
          // Only mark for promotion if we haven't exceeded spots even with ties
          const isPromotionZone =
            divisionId > 1 && 
            standing.rank <= promotionSpots &&
            (standing.rank + tiedTeams - 1) <= promotionSpots;

          // Calculate actual position range for relegation
          const totalTeams = response.data.standings.results.length;
          const relegationThreshold = totalTeams - relegationSpots;
          
          // Only mark for relegation if definitely in relegation zone even with ties
          const isRelegationZone =
            divisionId < 4 &&
            standing.rank > relegationThreshold &&
            (standing.rank - tiedTeams + 1) > relegationThreshold;

          return {
            id: index + 1, // Create a sequential ID
            plId: standing.id,
            name: standing.entry_name,
            playerName: standing.player_name,
            division: divisionId,
            position: standing.rank,
            lastPosition: standing.last_rank,
            eventTotal: standing.event_total,
            total: standing.total,
            entry: standing.entry,
            hasPlayed: standing.has_played,
            isPromotionZone,
            isRelegationZone,
          };
        },
      );

      return {
        division,
        teams,
        lastUpdated: new Date().toISOString(),
        league: response.data.league,
      };
    } catch (error) {
      console.error(
        `Error fetching standings for league ${leagueId} in division ${divisionId}:`,
        error,
      );
      throw new Error(
        `Failed to fetch standings for league ${leagueId} in division ${divisionId}`,
      );
    }
  }

  /**
   * Legacy method for backwards compatibility - gets the first league in the division
   */
  static async fetchLeagueStandings(
    divisionId: number,
  ): Promise<LeagueStandings> {
    try {
      const allStandings = await this.fetchAllLeagueStandings(divisionId);
      if (allStandings.length === 0) {
        throw new Error(`No standings found for division ${divisionId}`);
      }
      return allStandings[0];
    } catch (error) {
      console.error(
        `Error fetching standings for division ${divisionId}:`,
        error,
      );
      throw new Error(`Failed to fetch standings for division ${divisionId}`);
    }
  }

  /**
   * Performs a health check on the API
   */
  static async healthCheck(): Promise<boolean> {
    try {
      // Try to fetch a known league as a health check
      const response = await axios.get(
        `${PL_API_BASE_URL}/leagues-classic/314/standings/`,
        {
          timeout: 5000, // Set timeout to 5 seconds
          validateStatus: (status) => status === 200, // Only consider 200 as success
        },
      );

      // Check if response is valid
      if (response.data && response.data.league && response.data.standings) {
        console.log(
          "Premier League API health check successful, live data available",
        );
        return true;
      } else {
        console.warn("API returned data but not in expected format");
        return false;
      }
    } catch (error) {
      console.error("Premier League API health check failed:", error);
      return false;
    }
  }
}
