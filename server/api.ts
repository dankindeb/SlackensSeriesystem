import axios from 'axios';
import { 
  Division, Team, LeagueStandings, 
  PremierLeagueResponse, PremierLeagueStanding, PremierLeagueLeague
} from '@shared/schema';

// Base URL for Premier League Fantasy API
const PL_API_BASE_URL = 'https://fantasy.premierleague.com/api';

// League IDs for different divisions (using Premier League fantasy leagues)
const DIVISION_LEAGUE_IDS = {
  1: 314,    // Premier League Overall (Division 1)
  2: 628,    // Reddit r/FantasyPL (Division 2)
  3: 31542   // Official FPL Podcast (Division 3)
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
      
      for (const [levelStr, plId] of Object.entries(DIVISION_LEAGUE_IDS)) {
        const level = parseInt(levelStr, 10);
        try {
          const leagueInfo = await this.fetchLeagueInfo(plId);
          
          divisions.push({
            id: level, // Use the level as our internal ID
            plId,
            name: `Division ${level}: ${leagueInfo.name}`,
            level,
            promotionSpots: level > 1 ? 3 : 0,
            relegationSpots: level < 3 ? 3 : 0,
            created: leagueInfo.created,
            closed: leagueInfo.closed,
            leagueType: leagueInfo.league_type,
            scoring: leagueInfo.scoring,
            startEvent: leagueInfo.start_event,
            hasCup: leagueInfo.has_cup
          });
        } catch (error) {
          console.error(`Error fetching league info for division ${level}:`, error);
          // Still add a fallback division even if league info fetch fails
          divisions.push({
            id: level,
            plId,
            name: `Division ${level}`,
            level,
            promotionSpots: level > 1 ? 3 : 0,
            relegationSpots: level < 3 ? 3 : 0,
            created: '',
            closed: false,
            leagueType: '',
            scoring: '',
            startEvent: 1,
            hasCup: false
          });
        }
      }
      
      return divisions;
    } catch (error) {
      console.error('Error creating divisions:', error);
      throw new Error('Failed to create divisions based on Premier League leagues');
    }
  }

  /**
   * Fetches league info for a specific Premier League league ID
   */
  private static async fetchLeagueInfo(leagueId: number): Promise<PremierLeagueLeague> {
    try {
      const response = await axios.get<PremierLeagueResponse>(
        `${PL_API_BASE_URL}/leagues-classic/${leagueId}/standings/`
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
      const plId = DIVISION_LEAGUE_IDS[divisionId as keyof typeof DIVISION_LEAGUE_IDS];
      if (!plId) {
        throw new Error(`No Premier League league ID found for division ${divisionId}`);
      }
      
      const leagueInfo = await this.fetchLeagueInfo(plId);
      
      return {
        id: divisionId,
        plId,
        name: `Division ${divisionId}: ${leagueInfo.name}`,
        level: divisionId,
        promotionSpots: divisionId > 1 ? 3 : 0,
        relegationSpots: divisionId < 3 ? 3 : 0,
        created: leagueInfo.created,
        closed: leagueInfo.closed,
        leagueType: leagueInfo.league_type,
        scoring: leagueInfo.scoring,
        startEvent: leagueInfo.start_event,
        hasCup: leagueInfo.has_cup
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
      // This method is now handled by fetchLeagueStandings
      const standings = await this.fetchLeagueStandings(divisionId);
      return standings.teams;
    } catch (error) {
      console.error(`Error fetching teams for division ${divisionId}:`, error);
      throw new Error(`Failed to fetch teams for division ${divisionId}`);
    }
  }

  /**
   * Fetches complete league standings for a division
   */
  static async fetchLeagueStandings(divisionId: number): Promise<LeagueStandings> {
    try {
      const plId = DIVISION_LEAGUE_IDS[divisionId as keyof typeof DIVISION_LEAGUE_IDS];
      if (!plId) {
        throw new Error(`No Premier League league ID found for division ${divisionId}`);
      }
      
      const response = await axios.get<PremierLeagueResponse>(
        `${PL_API_BASE_URL}/leagues-classic/${plId}/standings/`
      );
      
      const division: Division = {
        id: divisionId,
        plId: response.data.league.id,
        name: `Division ${divisionId}: ${response.data.league.name}`,
        level: divisionId,
        promotionSpots: divisionId > 1 ? 3 : 0,
        relegationSpots: divisionId < 3 ? 3 : 0,
        created: response.data.league.created,
        closed: response.data.league.closed,
        leagueType: response.data.league.league_type,
        scoring: response.data.league.scoring,
        startEvent: response.data.league.start_event,
        hasCup: response.data.league.has_cup
      };
      
      // Transform the standings data to our Team format
      const teams: Team[] = response.data.standings.results.map((standing: PremierLeagueStanding, index: number) => {
        // Calculate promotion/relegation zones
        const promotionSpots = division.promotionSpots || 0;
        const relegationSpots = division.relegationSpots || 0;
        const isPromotionZone = divisionId > 1 && standing.rank <= promotionSpots;
        const isRelegationZone = divisionId < 3 && 
          standing.rank > response.data.standings.results.length - relegationSpots;
        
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
          // Default values for these fields
          played: 38, // Assuming a full Premier League season
          won: Math.floor(Math.random() * 20), // Random stats for display
          drawn: Math.floor(Math.random() * 10),
          lost: Math.floor(Math.random() * 10),
          form: this.generateRandomForm(),
          isPromotionZone,
          isRelegationZone
        };
      });
      
      return {
        division,
        teams,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error fetching standings for division ${divisionId}:`, error);
      throw new Error(`Failed to fetch standings for division ${divisionId}`);
    }
  }

  /**
   * Generate a random form string for display purposes
   */
  private static generateRandomForm(): string {
    const forms = ['W', 'D', 'L'];
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += forms[Math.floor(Math.random() * forms.length)];
    }
    return result;
  }

  /**
   * Performs a health check on the API
   */
  static async healthCheck(): Promise<boolean> {
    try {
      // Try to fetch a known league as a health check
      const response = await axios.get(`${PL_API_BASE_URL}/leagues-classic/314/standings/`, { 
        timeout: 5000, // Set timeout to 5 seconds
        validateStatus: (status) => status === 200 // Only consider 200 as success
      });
      
      // Check if response is valid
      if (response.data && response.data.league && response.data.standings) {
        console.log('Premier League API health check successful, live data available');
        return true;
      } else {
        console.warn('API returned data but not in expected format');
        return false;
      }
    } catch (error) {
      console.error('Premier League API health check failed:', error);
      return false;
    }
  }
}