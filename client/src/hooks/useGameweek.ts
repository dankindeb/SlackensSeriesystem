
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
      const currentGameweek = data.events.find(event => event.current)?.id || 
                            data.events.filter(event => event.finished).length;
      return currentGameweek;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
}
