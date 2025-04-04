import { useState } from "react";
import { useDivisions } from "../hooks/useStandings";
import { Division } from "../types/standings";

interface DivisionTabsProps {
  activeDivision: number;
  onDivisionChange: (divisionId: number) => void;
}

export default function DivisionTabs({ activeDivision, onDivisionChange }: DivisionTabsProps) {
  const { data: divisions, isLoading, error } = useDivisions();

  if (isLoading) {
    return (
      <div className="mb-8 animate-pulse">
        <div className="border-b border-[#E6E6E6]">
          <ul className="flex flex-wrap -mb-px text-sm font-medium text-center">
            {[1, 2, 3, 4].map((num) => (
              <li key={num} className="mr-2">
                <div className="inline-block p-4 w-24 h-10 bg-gray-200 rounded"></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-8 text-red-500">
        Error loading divisions: {error instanceof Error ? error.message : "Unknown error"}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="border-b border-[#E6E6E6]">
        <ul className="flex flex-wrap -mb-px text-sm font-medium text-center justify-center">
          {divisions?.map((division: Division) => (
            <li key={division.id} className="mr-2">
              <button
                className={`inline-block p-4 border-b-2 rounded-t-lg ${
                  activeDivision === division.id
                    ? "border-[#004B87] text-[#004B87] active"
                    : "border-transparent hover:text-[#004B87] hover:border-[#004B87]"
                }`}
                onClick={() => onDivisionChange(division.id)}
              >
                {division.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
