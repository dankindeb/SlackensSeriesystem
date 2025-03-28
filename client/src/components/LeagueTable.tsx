import { Team, FormIndicator } from "../types/standings";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface LeagueTableProps {
  teams: Team[];
  isLoading: boolean;
}

export default function LeagueTable({ teams, isLoading }: LeagueTableProps) {
  // Parse form string (e.g., "WDLWW" into array of FormIndicator objects)
  const parseFormSequence = (formSequence: string): FormIndicator[] => {
    if (!formSequence) return [];
    
    return formSequence.split('').map(result => {
      let color = '';
      switch (result) {
        case 'W':
          color = 'bg-green-500';
          break;
        case 'D':
          color = 'bg-yellow-500';
          break;
        case 'L':
          color = 'bg-red-500';
          break;
        default:
          color = 'bg-gray-300';
      }
      return { result: result as 'W' | 'D' | 'L', color };
    });
  };
  
  // Helper to render position change
  const renderPositionChange = (current: number, previous: number | null) => {
    if (previous === null || current === previous) {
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

  // Calculate goal difference for display (PL API doesn't provide this directly)
  const calculateGoalDifference = (won: number, drawn: number, lost: number) => {
    // This is just an estimate since we don't have goals data
    return won * 2 - lost;
  };

  return (
    <div className="mb-8 overflow-x-auto">
      <div className="flex mb-4">
        <div className="flex items-center mr-6">
          <div className="w-4 h-4 bg-[#a3e635] mr-2"></div>
          <span className="text-sm">Uppflyttning</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-[#f87171] mr-2"></div>
          <span className="text-sm">Nedflyttning</span>
        </div>
      </div>
      <table className="min-w-full bg-white border border-[#E6E6E6]">
        <thead>
          <tr className="bg-[#E6E6E6] text-[#333333] text-left">
            <th className="py-3 px-4 font-medium text-sm border-b w-14">#</th>
            <th className="py-3 px-4 font-medium text-sm border-b">Lag</th>
            <th className="py-3 px-4 font-medium text-sm border-b hidden md:table-cell">Manager</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 hidden sm:table-cell">S</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 hidden sm:table-cell">V</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 hidden sm:table-cell">O</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 hidden sm:table-cell">F</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 hidden md:table-cell">GW</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-14 font-semibold">P</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-10 hidden lg:table-cell">Form</th>
            <th className="py-3 px-4 font-medium text-sm border-b text-center w-10 hidden md:table-cell">+/-</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => {
            const formIndicators = parseFormSequence(team.form || '');
            const goalDiff = calculateGoalDifference(team.won, team.drawn, team.lost);
            
            return (
              <tr key={team.id} className="hover:bg-[#E6E6E6] hover:bg-opacity-30 border-b border-[#E6E6E6]">
                <td className="py-3 px-4 align-middle">
                  <div className="flex items-center">
                    <span 
                      className={`${
                        team.isPromotionZone 
                          ? 'bg-[#a3e635]' 
                          : team.isRelegationZone 
                            ? 'bg-[#f87171]' 
                            : ''
                      } w-1 h-6 mr-2`}
                    ></span>
                    <span>{team.position}</span>
                    <span className="ml-1">
                      {renderPositionChange(team.position, team.lastPosition)}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 font-medium align-middle">{team.name}</td>
                <td className="py-3 px-4 align-middle hidden md:table-cell">{team.playerName}</td>
                <td className="py-3 px-4 text-center align-middle hidden sm:table-cell">{team.played}</td>
                <td className="py-3 px-4 text-center align-middle hidden sm:table-cell">{team.won}</td>
                <td className="py-3 px-4 text-center align-middle hidden sm:table-cell">{team.drawn}</td>
                <td className="py-3 px-4 text-center align-middle hidden sm:table-cell">{team.lost}</td>
                <td className="py-3 px-4 text-center align-middle hidden md:table-cell">{team.eventTotal || '-'}</td>
                <td className="py-3 px-4 text-center align-middle font-semibold">{team.total}</td>
                <td className="py-3 px-4 text-center align-middle hidden lg:table-cell">
                  <div className="flex justify-center space-x-1">
                    {formIndicators.map((indicator, index) => (
                      <span key={index} className={`w-2 h-2 rounded-full ${indicator.color}`}></span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4 text-center align-middle hidden md:table-cell">
                  {goalDiff > 0 ? `+${goalDiff}` : goalDiff}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
