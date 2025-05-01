import { useState, useEffect } from "react";
import {
  useStandings,
  useAllStandings,
  useRefreshStandings,
  useDivisions,
} from "../hooks/useStandings";
import { useApiStatus } from "../hooks/useApiStatus";
import Header from "../components/Header";
import Footer from "../components/Footer";
import DivisionTabs from "../components/DivisionTabs";
import MultiLeagueDisplay from "../components/MultiLeagueDisplay";

import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: divisions = [] } = useDivisions();
  const [activeDivision, setActiveDivision] = useState<number>(0);
  const apiStatus = useApiStatus();

  // Set default active division when divisions are loaded
  useEffect(() => {
    if (
      divisions &&
      Array.isArray(divisions) &&
      divisions.length > 0 &&
      activeDivision === 0
    ) {
      setActiveDivision(divisions[0].id);
    }
  }, [divisions, activeDivision]);

  // Get all leagues for the division (new endpoint)
  const {
    data: allLeagues,
    isLoading: isLoadingAllLeagues,
    error: allLeaguesError,
    refetch: refetchAllLeagues,
  } = useAllStandings(activeDivision);

  // Legacy single league endpoint (keep for fallback)
  const { data: singleLeague, isLoading: isLoadingSingleLeague } =
    useStandings(activeDivision);

  const { refreshData, isRefetching } = useRefreshStandings(activeDivision);

  const isLoading = isLoadingAllLeagues || isLoadingSingleLeague;
  const error = allLeaguesError;

  // Fallback to single league data if allLeagues fails or is empty
  const leaguesList =
    allLeagues && allLeagues.length > 0
      ? allLeagues
      : singleLeague
        ? [singleLeague]
        : [];

  const handleDivisionChange = (divisionId: number) => {
    setActiveDivision(divisionId);
  };

  const handleRefreshData = () => {
    refreshData();
  };

  const handleRetry = () => {
    refetchAllLeagues();
  };

  // Get the name of the division to display in heading
  const divisionName =
    activeDivision && divisions.length > 0
      ? divisions.find((div) => div.id === activeDivision)?.name || "Division"
      : isLoading
        ? "Laddar..."
        : "Division";

  // Get the latest update timestamp from the first league
  const lastUpdated = leaguesList.length > 0 ? leaguesList[0].lastUpdated : "-";

  return (
    <div className="bg-white text-[#333333] font-sans min-h-screen flex flex-col">
      <Header />

      <main className="max-w-[1800px] mx-auto px-4 py-8 md:px-8 flex-1">
        <DivisionTabs
          activeDivision={activeDivision}
          onDivisionChange={handleDivisionChange}
        />

        {isLoading ? (
          <MultiLeagueDisplay leaguesList={[]} isLoading={true} />
        ) : error ? (
          <ErrorState
            message={
              error instanceof Error
                ? error.message
                : "Ett fel uppstod vid hämtning av data från API:et."
            }
            onRetry={handleRetry}
          />
        ) : leaguesList.length === 0 ? (
          <div className="text-center p-8 bg-gray-50 rounded-lg border border-gray-200">
            <p>Inga ligor tillgängliga i denna division.</p>
          </div>
        ) : (
          <MultiLeagueDisplay leaguesList={leaguesList} isLoading={false} />
        )}

        <div className="text-sm text-gray-600 mb-6 flex flex-col gap-2">
          <p>
            Senast uppdaterad:{" "}
            <span>
              {lastUpdated
                ? new Date(lastUpdated).toLocaleString("sv-SE", {
                    timeZone: "Europe/Stockholm",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                apiStatus.isConnected
                  ? "bg-green-100 text-green-800 hover:bg-green-100"
                  : "bg-amber-100 text-amber-800 hover:bg-amber-100"
              }
            >
              {apiStatus.isConnected ? (
                <>
                  <Wifi className="h-3 w-3 mr-1" />
                  Live data
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 mr-1" />
                  Sample data
                </>
              )}
            </Badge>
            <span className="text-xs text-gray-500">{apiStatus.message}</span>
          </div>
        </div>
      </main>

      <Footer />

      <LoadingState isVisible={isRefetching || isLoading} />
    </div>
  );
}
