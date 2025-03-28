
import { useQuery } from "@tanstack/react-query";

interface BootstrapStatic {
  events: {
    id: number;
    finished: boolean;
    current: boolean;
  }[];
}

export function useGameweek() {
  return useQuery<number>({
    queryKey: ["gameweek"],
    queryFn: async () => {
      try {
        const response = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/");
        if (!response.ok) {
          throw new Error('Failed to fetch gameweek data');
        }
        
        const data: BootstrapStatic = await response.json();
        
        // First try to find current gameweek
        const currentEvent = data.events.find(event => event.current);
        if (currentEvent) {
          return currentEvent.id;
        }
        
        // If no current gameweek, find the last finished one
        const lastFinished = [...data.events]
          .reverse()
          .find(event => event.finished);
          
        if (lastFinished) {
          return lastFinished.id;
        }
        
        // If no finished or current gameweek, return the first one
        return data.events[0]?.id || 1;
      } catch (error) {
        console.error('Error fetching gameweek:', error);
        return 1; // Fallback to gameweek 1
      }
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
}
