import { useQuery } from "@tanstack/react-query";
import type { Division, LeagueStandings } from "../types/standings";

export function useDivisions() {
  return useQuery<Division[]>({
    queryKey: ['/api/divisions'],
    refetchOnWindowFocus: false,
  });
}

export function useStandings(divisionId: number) {
  return useQuery<LeagueStandings>({
    queryKey: [`/api/standings/${divisionId}`],
    enabled: !!divisionId,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshStandings(divisionId: number) {
  const { refetch, isRefetching } = useStandings(divisionId);
  
  const refreshData = async () => {
    if (divisionId) {
      await refetch();
    }
  };

  return { refreshData, isRefetching };
}
