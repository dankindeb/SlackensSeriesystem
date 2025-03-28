import { useState, useEffect } from "react";
import { LeagueStandings } from "../types/standings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LeagueTable from "./LeagueTable";

interface MultiLeagueDisplayProps {
  leaguesList: LeagueStandings[];
  isLoading: boolean;
}

export default function MultiLeagueDisplay({ leaguesList, isLoading }: MultiLeagueDisplayProps) {
  // Initialize state with a default value
  const [activeLeague, setActiveLeague] = useState<string>("0");
  
  // Update the active league when the leagues list changes
  useEffect(() => {
    if (leaguesList && leaguesList.length > 0) {
      setActiveLeague(String(leaguesList[0].division.plId));
    }
  }, [leaguesList]);

  if (isLoading) {
    return <LeagueTable leagueData={undefined} isLoading={true} />;
  }

  if (!leaguesList || leaguesList.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-50 rounded-lg border border-gray-200">
        <p>Inga ligor tillgängliga i denna division.</p>
      </div>
    );
  }

  // If there's only one league, just display it directly
  if (leaguesList.length === 1) {
    return <LeagueTable leagueData={leaguesList[0]} isLoading={false} />;
  }

  // For multiple leagues, create tabs
  return (
    <Tabs defaultValue={activeLeague} onValueChange={setActiveLeague} className="w-full">
      <TabsList className="mb-4 flex overflow-x-auto pb-1 scrollbar-none">
        {leaguesList.map((league) => (
          <TabsTrigger 
            key={league.division.plId} 
            value={String(league.division.plId)}
            className="data-[state=active]:bg-[#004B87] data-[state=active]:text-white"
          >
            {league.division.name.includes(":") 
              ? league.division.name.split(":")[1].trim() 
              : league.division.name}
          </TabsTrigger>
        ))}
      </TabsList>

      {leaguesList.map((league) => (
        <TabsContent key={league.division.plId} value={String(league.division.plId)}>
          <LeagueTable leagueData={league} isLoading={false} />
        </TabsContent>
      ))}
    </Tabs>
  );
}