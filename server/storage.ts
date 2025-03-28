import { 
  teams, 
  divisions, 
  type Team, 
  type Division, 
  type InsertTeam, 
  type InsertDivision,
  type LeagueStandings
} from "@shared/schema";
import { PremierLeagueAPI } from "./api";

export interface IStorage {
  // Team operations
  getTeamsByDivision(divisionId: number): Promise<Team[]>;
  
  // Division operations
  getAllDivisions(): Promise<Division[]>;
  getDivisionById(id: number): Promise<Division | undefined>;
  
  // League standings operations
  getLeagueStandings(divisionId: number): Promise<LeagueStandings>;
  getAllLeagueStandings(divisionId: number): Promise<LeagueStandings[]>;

  // Initialize data
  initializeData(): Promise<void>;
  
  // Check if API is available
  isAPIAvailable(): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private teams: Map<number, Team>;
  private divisions: Map<number, Division>;
  private lastUpdated: string;
  private teamsCurrentId: number;
  private divisionsCurrentId: number;

  constructor() {
    this.teams = new Map();
    this.divisions = new Map();
    this.lastUpdated = new Date().toISOString();
    this.teamsCurrentId = 1;
    this.divisionsCurrentId = 1;
  }
  
  async isAPIAvailable(): Promise<boolean> {
    return false; // This is a memory implementation, so API is not available
  }

  async getTeamsByDivision(divisionId: number): Promise<Team[]> {
    const divisionTeams = Array.from(this.teams.values())
      .filter(team => team.division === divisionId)
      .sort((a, b) => a.position - b.position);
    
    return divisionTeams;
  }

  async getAllDivisions(): Promise<Division[]> {
    return Array.from(this.divisions.values())
      .sort((a, b) => a.level - b.level);
  }

  async getDivisionById(id: number): Promise<Division | undefined> {
    return this.divisions.get(id);
  }

  async getLeagueStandings(divisionId: number): Promise<LeagueStandings> {
    const division = await this.getDivisionById(divisionId);
    if (!division) {
      throw new Error(`Division with ID ${divisionId} not found`);
    }

    const teams = await this.getTeamsByDivision(divisionId);
    
    return {
      division,
      teams,
      lastUpdated: this.lastUpdated
    };
  }
  
  async getAllLeagueStandings(divisionId: number): Promise<LeagueStandings[]> {
    // For the memory storage, we'll just return a single league per division
    // In a real implementation, we might have multiple leagues per division
    const standings = await this.getLeagueStandings(divisionId);
    return [standings];
  }

  private addTeam(teamData: InsertTeam): Team {
    const id = this.teamsCurrentId++;
    // Ensure isPromotionZone and isRelegationZone are boolean values
    const team: Team = { 
      ...teamData, 
      id,
      isPromotionZone: teamData.isPromotionZone === true,
      isRelegationZone: teamData.isRelegationZone === true 
    };
    this.teams.set(id, team);
    return team;
  }

  private addDivision(divisionData: InsertDivision): Division {
    const id = this.divisionsCurrentId++;
    const division: Division = { ...divisionData, id };
    this.divisions.set(id, division);
    return division;
  }

  async initializeData(): Promise<void> {
    // Add divisions
    const division1 = this.addDivision({
      name: "Slacksvenskan",
      level: 1,
      promotionSpots: 3,
      relegationSpots: 3
    });

    const division2 = this.addDivision({
      name: "Slackettan",
      level: 2,
      promotionSpots: 3,
      relegationSpots: 3
    });

    const division3 = this.addDivision({
      name: "Slacktvåan",
      level: 3,
      promotionSpots: 3,
      relegationSpots: 3
    });

    const division4 = this.addDivision({
      name: "Slacktrean",
      level: 4,
      promotionSpots: 3,
      relegationSpots: 0
    });

    // Sample teams for Division 1
    const division1Teams = [
      { name: "IFK Göteborg Fans", position: 1, played: 14, won: 10, drawn: 3, lost: 1, goalsFor: 37, goalsAgainst: 12, goalDifference: 25, points: 33, formSequence: "WWYWY", isPromotionZone: true, isRelegationZone: false },
      { name: "Malmö FF United", position: 2, played: 14, won: 9, drawn: 2, lost: 3, goalsFor: 28, goalsAgainst: 14, goalDifference: 14, points: 29, formSequence: "WWWLD", isPromotionZone: true, isRelegationZone: false },
      { name: "AIK Stars", position: 3, played: 14, won: 8, drawn: 3, lost: 3, goalsFor: 24, goalsAgainst: 15, goalDifference: 9, points: 27, formSequence: "WDWDW", isPromotionZone: true, isRelegationZone: false },
      { name: "Djurgården Tigers", position: 4, played: 14, won: 7, drawn: 4, lost: 3, goalsFor: 22, goalsAgainst: 16, goalDifference: 6, points: 25, formSequence: "DWDWL", isPromotionZone: false, isRelegationZone: false },
      { name: "Hammarby Fighters", position: 5, played: 14, won: 7, drawn: 2, lost: 5, goalsFor: 25, goalsAgainst: 20, goalDifference: 5, points: 23, formSequence: "LWWLW", isPromotionZone: false, isRelegationZone: false },
      { name: "Elfsborg Eagles", position: 6, played: 14, won: 6, drawn: 3, lost: 5, goalsFor: 18, goalsAgainst: 16, goalDifference: 2, points: 21, formSequence: "WDLLW", isPromotionZone: false, isRelegationZone: false },
      { name: "Norrköping Knights", position: 7, played: 14, won: 5, drawn: 4, lost: 5, goalsFor: 20, goalsAgainst: 21, goalDifference: -1, points: 19, formSequence: "DWLDD", isPromotionZone: false, isRelegationZone: false },
      { name: "Helsingborg Heroes", position: 8, played: 14, won: 4, drawn: 5, lost: 5, goalsFor: 17, goalsAgainst: 19, goalDifference: -2, points: 17, formSequence: "DDWLD", isPromotionZone: false, isRelegationZone: false },
      { name: "Häcken Hunters", position: 9, played: 14, won: 4, drawn: 4, lost: 6, goalsFor: 16, goalsAgainst: 20, goalDifference: -4, points: 16, formSequence: "LDLWW", isPromotionZone: false, isRelegationZone: false },
      { name: "Kalmar FF Lions", position: 10, played: 14, won: 3, drawn: 4, lost: 7, goalsFor: 14, goalsAgainst: 22, goalDifference: -8, points: 13, formSequence: "LLDLD", isPromotionZone: false, isRelegationZone: true },
      { name: "Örebro Owls", position: 11, played: 14, won: 3, drawn: 3, lost: 8, goalsFor: 12, goalsAgainst: 24, goalDifference: -12, points: 12, formSequence: "LDLLL", isPromotionZone: false, isRelegationZone: true },
      { name: "Sirius Wolves", position: 12, played: 14, won: 1, drawn: 5, lost: 8, goalsFor: 11, goalsAgainst: 28, goalDifference: -17, points: 8, formSequence: "DLLDL", isPromotionZone: false, isRelegationZone: true }
    ];

    // Sample teams for Division 2
    const division2Teams = [
      { name: "Mjällby AIF Lions", position: 1, played: 14, won: 9, drawn: 3, lost: 2, goalsFor: 31, goalsAgainst: 15, goalDifference: 16, points: 30, formSequence: "WWDLW", isPromotionZone: true, isRelegationZone: false },
      { name: "Degerfors United", position: 2, played: 14, won: 8, drawn: 4, lost: 2, goalsFor: 27, goalsAgainst: 16, goalDifference: 11, points: 28, formSequence: "DWWWD", isPromotionZone: true, isRelegationZone: false },
      { name: "GAIS Mavericks", position: 3, played: 14, won: 7, drawn: 5, lost: 2, goalsFor: 24, goalsAgainst: 14, goalDifference: 10, points: 26, formSequence: "DWWDD", isPromotionZone: true, isRelegationZone: false },
      // Additional teams would be added here for Division 2
      { name: "Västerås SK", position: 10, played: 14, won: 3, drawn: 3, lost: 8, goalsFor: 13, goalsAgainst: 23, goalDifference: -10, points: 12, formSequence: "LLWDL", isPromotionZone: false, isRelegationZone: true }
    ];

    // Sample teams for Division 3
    const division3Teams = [
      { name: "Örgryte IS", position: 1, played: 14, won: 10, drawn: 2, lost: 2, goalsFor: 32, goalsAgainst: 14, goalDifference: 18, points: 32, formSequence: "WWDWW", isPromotionZone: true, isRelegationZone: false },
      { name: "Trelleborgs FF", position: 2, played: 14, won: 9, drawn: 2, lost: 3, goalsFor: 28, goalsAgainst: 15, goalDifference: 13, points: 29, formSequence: "WLWWW", isPromotionZone: true, isRelegationZone: false },
      // Additional teams would be added here for Division 3
      { name: "Jönköpings Södra", position: 10, played: 14, won: 2, drawn: 5, lost: 7, goalsFor: 12, goalsAgainst: 24, goalDifference: -12, points: 11, formSequence: "DLDLL", isPromotionZone: false, isRelegationZone: true }
    ];

    // Sample teams for Division 4
    const division4Teams = [
      { name: "Varbergs BoIS", position: 1, played: 14, won: 11, drawn: 1, lost: 2, goalsFor: 35, goalsAgainst: 12, goalDifference: 23, points: 34, formSequence: "WWWLW", isPromotionZone: true, isRelegationZone: false },
      { name: "Umeå FC", position: 2, played: 14, won: 9, drawn: 3, lost: 2, goalsFor: 29, goalsAgainst: 15, goalDifference: 14, points: 30, formSequence: "DWWWD", isPromotionZone: true, isRelegationZone: false },
      // Additional teams would be added here for Division 4
      { name: "Dalkurd FF", position: 10, played: 14, won: 3, drawn: 2, lost: 9, goalsFor: 13, goalsAgainst: 26, goalDifference: -13, points: 11, formSequence: "LLLDW", isPromotionZone: false, isRelegationZone: false }
    ];

    // Add all teams to the storage
    for (const teamData of division1Teams) {
      this.addTeam({ ...teamData, division: division1.id });
    }

    for (const teamData of division2Teams) {
      this.addTeam({ ...teamData, division: division2.id });
    }

    for (const teamData of division3Teams) {
      this.addTeam({ ...teamData, division: division3.id });
    }

    for (const teamData of division4Teams) {
      this.addTeam({ ...teamData, division: division4.id });
    }

    // Set last updated time
    this.lastUpdated = new Date().toLocaleString('sv-SE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

export class APIStorage implements IStorage {
  private cache: {
    divisions: Map<number, Division>;
    teams: Map<number, Team[]>;
    lastUpdated: string;
  };

  constructor() {
    this.cache = {
      divisions: new Map(),
      teams: new Map(),
      lastUpdated: new Date().toISOString()
    };
  }

  async isAPIAvailable(): Promise<boolean> {
    return await PremierLeagueAPI.healthCheck();
  }

  async getAllDivisions(): Promise<Division[]> {
    try {
      const divisions = await PremierLeagueAPI.fetchDivisions();
      
      // Update cache
      for (const division of divisions) {
        this.cache.divisions.set(division.id, division);
      }
      
      return divisions;
    } catch (error) {
      console.error('Error fetching divisions from Premier League API:', error);
      throw new Error('Failed to fetch divisions');
    }
  }

  async getDivisionById(id: number): Promise<Division | undefined> {
    // Check cache first
    if (this.cache.divisions.has(id)) {
      return this.cache.divisions.get(id);
    }
    
    try {
      const division = await PremierLeagueAPI.fetchDivision(id);
      
      // Update cache
      this.cache.divisions.set(division.id, division);
      
      return division;
    } catch (error) {
      console.error(`Error fetching division ${id} from Premier League API:`, error);
      throw new Error(`Failed to fetch division ${id}`);
    }
  }

  async getTeamsByDivision(divisionId: number): Promise<Team[]> {
    // Check cache first
    if (this.cache.teams.has(divisionId)) {
      return this.cache.teams.get(divisionId) || [];
    }
    
    try {
      const teams = await PremierLeagueAPI.fetchTeamsByDivision(divisionId);
      
      // Update cache
      this.cache.teams.set(divisionId, teams);
      
      return teams;
    } catch (error) {
      console.error(`Error fetching teams for division ${divisionId} from Premier League API:`, error);
      throw new Error(`Failed to fetch teams for division ${divisionId}`);
    }
  }

  async getLeagueStandings(divisionId: number): Promise<LeagueStandings> {
    try {
      const standings = await PremierLeagueAPI.fetchLeagueStandings(divisionId);
      
      // Update caches
      this.cache.divisions.set(standings.division.id, standings.division);
      this.cache.teams.set(divisionId, standings.teams);
      this.cache.lastUpdated = standings.lastUpdated;
      
      return standings;
    } catch (error) {
      console.error(`Error fetching standings for division ${divisionId} from Premier League API:`, error);
      throw new Error(`Failed to fetch standings for division ${divisionId}`);
    }
  }
  
  async getAllLeagueStandings(divisionId: number): Promise<LeagueStandings[]> {
    try {
      const allStandings = await PremierLeagueAPI.fetchAllLeagueStandings(divisionId);
      
      // Update cache with first league info (for backward compatibility)
      if (allStandings.length > 0) {
        const firstStandings = allStandings[0];
        this.cache.divisions.set(firstStandings.division.id, firstStandings.division);
        
        // Combine all teams from all leagues for this division
        const allTeams = allStandings.flatMap(standings => standings.teams);
        this.cache.teams.set(divisionId, allTeams);
        
        // Use the last updated time from the most recent league
        this.cache.lastUpdated = allStandings[0].lastUpdated;
      }
      
      return allStandings;
    } catch (error) {
      console.error(`Error fetching all standings for division ${divisionId} from Premier League API:`, error);
      throw new Error(`Failed to fetch all standings for division ${divisionId}`);
    }
  }

  async initializeData(): Promise<void> {
    // No initialization needed for API storage as data is fetched on demand
    return;
  }
}

// Create memory storage instance
export const memStorage = new MemStorage();

// Create API storage instance
export const apiStorage = new APIStorage();

// Default to memory storage for safety
export const storage = memStorage;

// Initialize memory storage in case it's needed as a fallback
memStorage.initializeData();
