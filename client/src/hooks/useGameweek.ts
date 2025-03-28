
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
      const currentGameweek = data.events.findIndex(event => event.current);
      if (currentGameweek === -1) {
        // If no current gameweek, get the last finished one
        const lastFinished = data.events.filter(event => event.finished).length;
        return lastFinished;
      }
      return currentGameweek;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
}
