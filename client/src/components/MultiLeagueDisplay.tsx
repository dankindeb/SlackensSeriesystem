import { useState, useEffect } from "react";
import { LeagueStandings } from "../types/standings";
import LeagueTable from "./LeagueTable";

interface MultiLeagueDisplayProps {
  leaguesList: LeagueStandings[];
  isLoading: boolean;
}

export default function MultiLeagueDisplay({
  leaguesList,
  isLoading,
}: MultiLeagueDisplayProps) {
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

  // Special layout for Division 1 which only has one league
  if (leaguesList[0]?.division.level === 1) {
    return (
      <div className="w-full max-w-[1400px] mx-auto">
        <div key={leaguesList[0].division.plId} className="bg-white">
          <div className="p-4">
            <h2 className="text-lg font-semibold">
              {leaguesList[0].league?.name || "No league name"}
            </h2>
          </div>
          <LeagueTable leagueData={leaguesList[0]} isLoading={false} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 overflow-auto w-full">
      {leaguesList.map((league) => (
        <div key={league.division.plId} className="bg-white">
          <div className="p-4">
            <h2 className="text-lg font-semibold">
              {league.league?.name || "No league name"}
            </h2>
          </div>
          <LeagueTable leagueData={league} isLoading={false} />
        </div>
      ))}
    </div>
  );
}
