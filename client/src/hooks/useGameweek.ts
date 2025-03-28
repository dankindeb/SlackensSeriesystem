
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
      const response = await fetch("https://fantasy.premierleague.com/api/bootstrap-static/");
      const data: BootstrapStatic = await response.json();
      
      // Find current gameweek or get the last finished gameweek
      const currentEvent = data.events.find(event => event.current);
      if (currentEvent) {
        return currentEvent.id;
      }
      
      // If no current gameweek, get the last finished one
      const lastFinished = data.events.reverse().find(event => event.finished);
      return lastFinished?.id || 1;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
}
