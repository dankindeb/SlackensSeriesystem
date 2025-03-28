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

  return (
    <div className="space-y-8 overflow-auto">
      {leaguesList.map((league) => (
        <div key={league.division.plId} className="bg-white rounded-lg shadow">
          <div className="p-4">
            <h2 className="text-lg font-semibold">{league.division.name}</h2>
            <p className="text-sm text-gray-600 mt-1">{league.league?.name || league.division.leagueName || 'No league name'}</p>
          </div>
          <LeagueTable leagueData={league} isLoading={false} />
        </div>
      ))}
    </div>
  );
}
