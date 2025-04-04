
import { Card } from "./ui/card";

interface DivisionLegendProps {
  showPromotion: boolean;
  showRelegation: boolean;
  showQualification: boolean;
}

export default function DivisionLegend({ showPromotion, showRelegation, showQualification }: DivisionLegendProps) {
  return (
    <Card className="p-4 mt-4">
      <div className="flex flex-wrap gap-4 text-sm">
        {showPromotion && (
          <div className="flex items-center">
            <span className="w-4 h-4 bg-[#a3e635] mr-2"></span>
            <span>Direktuppflyttning</span>
          </div>
        )}
        {showRelegation && (
          <div className="flex items-center">
            <span className="w-4 h-4 bg-[#f87171] mr-2"></span>
            <span>Nedflyttning</span>
          </div>
        )}
        {showQualification && (
          <div className="flex items-center">
            <span className="w-4 h-4 bg-[#facc15] mr-2"></span>
            <span>Kvalificering</span>
          </div>
        )}
      </div>
    </Card>
  );
}
