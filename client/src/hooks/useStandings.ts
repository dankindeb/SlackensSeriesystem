import { useQuery } from "@tanstack/react-query";
import type { Division, LeagueStandings } from "../types/standings";

export function useDivisions() {
  return useQuery<Division[]>({
    queryKey: ['/api/divisions'],
    refetchOnWindowFocus: false,
  });
}

// Legacy hook for single league standings
export function useStandings(divisionId: number) {
  return useQuery<LeagueStandings>({
    queryKey: [`/api/standings/${divisionId}`],
    enabled: !!divisionId,
    refetchOnWindowFocus: false,
  });
}

// New hook for multiple league standings
export function useAllStandings(divisionId: number) {
  return useQuery<LeagueStandings[]>({
    queryKey: [`/api/standings/${divisionId}/all`],
    enabled: !!divisionId,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshStandings(divisionId: number) {
  const { refetch: refetchSingle, isRefetching: isRefetchingSingle } = useStandings(divisionId);
  const { refetch: refetchAll, isRefetching: isRefetchingAll } = useAllStandings(divisionId);
  
  const refreshData = async () => {
    if (divisionId) {
      await Promise.all([refetchSingle(), refetchAll()]);
    }
  };

  return { 
    refreshData, 
    isRefetching: isRefetchingSingle || isRefetchingAll 
  };
}
