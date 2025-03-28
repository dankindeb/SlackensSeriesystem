
import { useQuery } from "@tanstack/react-query";

interface Event {
  id: number;
  name: string;
  finished: boolean;
  is_current: boolean;
  is_next: boolean;
  deadline_time: string;
}

interface BootstrapStatic {
  events: Event[];
}

export function useGameweek() {
  return useQuery<number>({
    queryKey: ["gameweek"],
    queryFn: async () => {
      const response = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/", {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch gameweek data');
      }

      const data: BootstrapStatic = await response.json();
      
      // Find the current gameweek
      const currentEvent = data.events.find(event => event.is_current);
      if (currentEvent) {
        return currentEvent.id;
      }
      
      // If no current gameweek, find the most recently finished one
      const finishedEvents = data.events.filter(event => event.finished)
        .sort((a, b) => b.id - a.id);
      
      if (finishedEvents.length > 0) {
        return finishedEvents[0].id;
      }
      
      // If no gameweek is found, return the first one
      const firstEvent = data.events[0];
      return firstEvent?.id || 1;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 2
  });
}
