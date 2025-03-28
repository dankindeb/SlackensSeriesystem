
import { useQuery } from "@tanstack/react-query";

interface BootstrapStatic {
  events: Array<{
    id: number;
    name: string;
    finished: boolean;
    is_current?: boolean;
    is_next?: boolean;
  }>;
}

export function useGameweek() {
  return useQuery<number>({
    queryKey: ["gameweek"],
    queryFn: async () => {
      try {
        const response = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/", {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch gameweek data');
        }

        const data: BootstrapStatic = await response.json();
        
        // First try to find current gameweek
        const currentEvent = data.events.find(event => event.is_current);
        if (currentEvent) {
          return currentEvent.id;
        }
        
        // If no current gameweek, find the last finished one
        const finishedEvents = data.events.filter(event => event.finished);
        if (finishedEvents.length > 0) {
          return finishedEvents[finishedEvents.length - 1].id;
        }
        
        // If no finished events, return first gameweek
        return data.events[0]?.id || 1;
      } catch (error) {
        console.error('Error fetching gameweek:', error);
        return 1; // Fallback to gameweek 1 if there's an error
      }
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
    retry: 3
  });
}
