import { Team, FormIndicator, LeagueStandings } from "../types/standings";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import DivisionLegend from "./DivisionLegend";

interface LeagueTableProps {
  leagueData: LeagueStandings | undefined;
  isLoading: boolean;
}

export default function LeagueTable({
  leagueData,
  isLoading,
}: LeagueTableProps) {
  const teams = leagueData?.teams || [];

  // Parse form string (e.g., "WDLWW" into array of FormIndicator objects)
  const parseFormSequence = (
    currentPos: number,
    lastPos: number | null,
  ): FormIndicator[] => {
    if (lastPos === null) return [];

    // Win if moved up, Loss if moved down, Draw if stayed same
    const result =
      currentPos < lastPos ? "W" : currentPos > lastPos ? "L" : "D";
    const color =
      result === "W"
        ? "bg-green-500"
        : result === "L"
          ? "bg-red-500"
          : "bg-yellow-500";

    return [{ result, color }];
  };

  // Helper to render position change
  const renderPositionChange = (current: number, previous: number | null) => {
    if (previous == 0 || previous === null || current === previous) {
      return <Minus className="h-3 w-3 text-gray-400" />;
    }

    if (current < previous) {
      return <TrendingUp className="h-3 w-3 text-green-500" />;
    }

    return <TrendingDown className="h-3 w-3 text-red-500" />;
  };

  if (isLoading) {
    return (
      <div className="mb-8 overflow-x-auto">
        <Card className="p-4 animate-pulse">
          <div className="h-64 bg-gray-200 w-full rounded"></div>
        </Card>
      </div>
    );
  }

  if (!leagueData || teams.length === 0) {
    return (
      <div className="mb-8">
        <Card className="p-4 text-center">
          <p>Ingen data tillgänglig för denna liga.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mb-8 overflow-x-auto max-w-[1400px] mx-auto">
      <table className="min-w-full bg-white border border-[#E6E6E6] text-xs">
        <thead>
          <tr className="bg-[#E6E6E6] text-[#333333] text-left">
            <th className="py-2 px-3 font-medium border-b w-12">#</th>
            <th className="py-2 px-3 font-medium border-b">Lag</th>
            <th className="py-2 px-3 font-medium border-b hidden md:table-cell">
              Manager
            </th>
            <th className="py-2 px-3 font-medium border-b text-center w-12 hidden md:table-cell">
              GW
            </th>
            <th className="py-2 px-3 font-medium border-b text-center w-12 font-semibold">
              P
            </th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => {
            const formIndicators = parseFormSequence(
              team.position,
              team.lastPosition,
            );
            return (
              <tr
                key={team.id}
                className="hover:bg-[#E6E6E6] hover:bg-opacity-30 border-b border-[#E6E6E6] cursor-pointer"
                onClick={() => {
                  if (team.entry) {
                    window.open(
                      `https://fantasy.allsvenskan.se/entry/${team.entry}/history`,
                      "_blank",
                    );
                  }
                }}
              >
                <td className="py-2 px-3 align-middle">
                  <div className="flex items-center">
                    <span
                      className={`${
                        team.isPromotionZone
                          ? "bg-[#a3e635]"
                          : team.isRelegationZone
                            ? "bg-[#f87171]"
                            : (team.position <= teams.length - leagueData.division.qualificationDownSpots && team.position > teams.length - leagueData.division.qualificationDownSpots - leagueData.division.relegationSpots) ||
                              (team.position > leagueData.division.promotionSpots && team.position <= leagueData.division.promotionSpots + leagueData.division.qualificationUpSpots)
                              ? "bg-[#facc15]"
                            : ""
                      } w-1 h-6 mr-2`}
                    ></span>
                    <span>{team.position}</span>
                    <span className="ml-1">
                      {renderPositionChange(team.position, team.lastPosition)}
                    </span>
                  </div>
                </td>
                <td className="py-2 px-3 font-medium align-middle text-xs">
                  {team.position === 1 &&
                    leagueData?.division.level === 1 &&
                    "👑 "}
                  {team.name}
                </td>
                <td className="py-3 px-4 align-middle hidden md:table-cell">
                  {team.playerName}
                </td>
                <td className="py-3 px-4 text-center align-middle hidden md:table-cell">
                  {team.eventTotal || "-"}
                </td>
                <td className="py-3 px-4 text-center align-middle font-semibold">
                  {team.total}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!isLoading && leagueData && (
        <DivisionLegend 
          showPromotion={leagueData.division.level > 1}
          showRelegation={leagueData.division.level < 4}
          showQualification={leagueData.division.level > 1 || leagueData.division.level < 4}
        />
      )}
    </div>
  );
}
