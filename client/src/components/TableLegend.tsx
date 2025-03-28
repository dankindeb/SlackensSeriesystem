import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

export default function TableLegend() {
  return (
    <Card className="bg-white p-4 rounded-lg shadow-sm border border-[#E6E6E6] mb-8">
      <div className="flex items-center mb-3">
        <h3 className="font-medium text-lg">Tabell Förklaring</h3>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="ml-2 cursor-help">
                <Info className="h-4 w-4 text-gray-400" />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs text-sm">
                Data hämtas från Premier League Fantasy API som tillfälligt lösning. 
                Vissa statistik är uppskattningar baserade på tillgängliga data.
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="text-sm grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex flex-col">
          <span className="font-medium">#</span>
          <span>Position</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">Manager</span>
          <span>Spelarens namn</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">S</span>
          <span>Spelade matcher</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">V</span>
          <span>Vinster</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">O</span>
          <span>Oavgjorda</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">F</span>
          <span>Förluster</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">GW</span>
          <span>Poäng denna vecka</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">P</span>
          <span>Totala poäng</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">Form</span>
          <span>Senaste resultaten</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">+/-</span>
          <span>Uppskattad formskillnad</span>
        </div>
      </div>
    </Card>
  );
}
