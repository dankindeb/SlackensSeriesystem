import axios from 'axios';
import { Division, Team, LeagueStandings } from '@shared/schema';

// Base URL for Allsvenskan Fantasy API
// Note: We're trying different possible API endpoints
const API_BASE_URL = 'https://allsvenskan.se/fantasy/api';

/**
 * Service to interact with Allsvenskan Fantasy API
 */
export class AllsvenskanFantasyAPI {
  /**
   * Fetches all divisions from the API
   */
  static async fetchDivisions(): Promise<Division[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/divisions`);
      return response.data;
    } catch (error) {
      console.error('Error fetching divisions:', error);
      throw new Error('Failed to fetch divisions from Allsvenskan Fantasy API');
    }
  }

  /**
   * Fetches a specific division by ID
   */
  static async fetchDivision(divisionId: number): Promise<Division> {
    try {
      const response = await axios.get(`${API_BASE_URL}/divisions/${divisionId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching division ${divisionId}:`, error);
      throw new Error(`Failed to fetch division ${divisionId} from Allsvenskan Fantasy API`);
    }
  }

  /**
   * Fetches teams for a specific division
   */
  static async fetchTeamsByDivision(divisionId: number): Promise<Team[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/divisions/${divisionId}/teams`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching teams for division ${divisionId}:`, error);
      throw new Error(`Failed to fetch teams for division ${divisionId} from Allsvenskan Fantasy API`);
    }
  }

  /**
   * Fetches complete league standings for a division
   */
  static async fetchLeagueStandings(divisionId: number): Promise<LeagueStandings> {
    try {
      const response = await axios.get(`${API_BASE_URL}/standings/${divisionId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching standings for division ${divisionId}:`, error);
      
      // If the API fails, throw an error to be handled by the caller
      throw new Error(`Failed to fetch standings for division ${divisionId} from Allsvenskan Fantasy API`);
    }
  }

  /**
   * Performs a health check on the API
   */
  static async healthCheck(): Promise<boolean> {
    try {
      // Try to fetch divisions as a health check since /health endpoint might not exist
      const response = await axios.get(`${API_BASE_URL}/divisions`, { 
        timeout: 5000, // Set timeout to 5 seconds
        validateStatus: (status) => status === 200 // Only consider 200 as success
      });
      
      // Check if response is valid by verifying it's an array
      if (Array.isArray(response.data)) {
        console.log('API health check successful, live data available');
        return true;
      } else {
        console.warn('API returned data but not in expected format');
        return false;
      }
    } catch (error) {
      console.error('API health check failed:', error);
      return false;
    }
  }
}