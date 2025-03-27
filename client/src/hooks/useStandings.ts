import { useQuery } from "@tanstack/react-query";
import type { LeagueStandings } from "../types/standings";

export function useDivisions() {
  return useQuery({
    queryKey: ['/api/divisions'],
    suspense: false,
  });
}

export function useStandings(divisionId: number) {
  return useQuery<LeagueStandings>({
    queryKey: ['/api/standings', divisionId],
    enabled: !!divisionId,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshStandings(divisionId: number) {
  const { refetch, isRefetching } = useStandings(divisionId);
  
  const refreshData = async () => {
    await refetch();
  };

  return { refreshData, isRefetching };
}
