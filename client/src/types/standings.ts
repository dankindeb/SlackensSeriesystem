export interface Division {
  id: number;
  plId: number;
  name: string;
  level: number;
  promotionSpots: number | null;
  relegationSpots: number | null;
  created?: string | null;
  closed?: boolean | null;
  leagueType?: string | null;
  scoring?: string | null;
  startEvent?: number | null;
  hasCup?: boolean | null;
}

export interface Team {
  id: number;
  plId: number;
  name: string;
  playerName: string;
  division: number;
  position: number;
  lastPosition: number | null;
  eventTotal: number | null;
  total: number;         // This is used as 'points' in Premier League fantasy
  entry: number | null;
  hasPlayed: boolean | null;
  
  // Additional calculated fields
  played: number;
  won: number;
  drawn: number;
  lost: number;
  form: string;          // Replaces formSequence
  isPromotionZone: boolean;
  isRelegationZone: boolean;
}

export interface LeagueStandings {
  division: Division;
  teams: Team[];
  lastUpdated: string;
}

export interface FormIndicator {
  result: 'W' | 'D' | 'L';
  color: string;
}
