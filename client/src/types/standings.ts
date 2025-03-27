export interface Division {
  id: number;
  name: string;
  level: number;
  promotionSpots: number;
  relegationSpots: number;
}

export interface Team {
  id: number;
  name: string;
  division: number;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  formSequence: string;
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
