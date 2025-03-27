import { useState, useEffect } from "react";
import { useStandings, useRefreshStandings, useDivisions } from "../hooks/useStandings";
import Header from "../components/Header";
import Footer from "../components/Footer";
import DivisionTabs from "../components/DivisionTabs";
import LeagueTable from "../components/LeagueTable";
import TableLegend from "../components/TableLegend";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: divisions } = useDivisions();
  const [activeDivision, setActiveDivision] = useState<number>(0);
  
  // Set default active division when divisions are loaded
  useEffect(() => {
    if (divisions && divisions.length > 0 && activeDivision === 0) {
      setActiveDivision(divisions[0].id);
    }
  }, [divisions, activeDivision]);
  
  const { 
    data: standings, 
    isLoading: isLoadingStandings, 
    error: standingsError,
    refetch: refetchStandings
  } = useStandings(activeDivision);
  
  const { refreshData, isRefetching } = useRefreshStandings(activeDivision);
  
  const handleDivisionChange = (divisionId: number) => {
    setActiveDivision(divisionId);
  };
  
  const handleRefreshData = () => {
    refreshData();
  };
  
  const handleRetry = () => {
    refetchStandings();
  };

  return (
    <div className="bg-white text-[#333333] font-sans min-h-screen flex flex-col">
      <Header />
      
      <main className="container mx-auto px-4 py-8 md:px-8 flex-1">
        <DivisionTabs 
          activeDivision={activeDivision} 
          onDivisionChange={handleDivisionChange} 
        />
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">
            {standings?.division.name || (isLoadingStandings ? "Laddar..." : "Division")}
          </h2>
          <div className="flex items-center">
            <Button
              variant="ghost"
              className="text-[#004B87] hover:text-opacity-80 flex items-center"
              onClick={handleRefreshData}
              disabled={isRefetching}
            >
              <RefreshCw className="h-5 w-5 mr-1" />
              <span className="text-sm">Uppdatera</span>
            </Button>
          </div>
        </div>
        
        {standingsError ? (
          <ErrorState 
            message={standingsError instanceof Error ? standingsError.message : "Ett fel uppstod vid hämtning av data från API:et."} 
            onRetry={handleRetry} 
          />
        ) : (
          <LeagueTable 
            teams={standings?.teams || []} 
            isLoading={isLoadingStandings}
          />
        )}
        
        <TableLegend />
        
        <div className="text-sm text-gray-600 mb-6">
          <p>Senast uppdaterad: <span>{standings?.lastUpdated || "-"}</span></p>
        </div>
      </main>
      
      <Footer />
      
      <LoadingState isVisible={isRefetching} />
    </div>
  );
}
