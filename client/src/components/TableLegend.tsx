import { Card } from "@/components/ui/card";

export default function TableLegend() {
  return (
    <Card className="bg-white p-4 rounded-lg shadow-sm border border-[#E6E6E6] mb-8">
      <h3 className="font-medium text-lg mb-3">Tabell Förklaring</h3>
      <div className="text-sm grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex flex-col">
          <span className="font-medium">#</span>
          <span>Position</span>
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
          <span className="font-medium">GM</span>
          <span>Gjorda mål</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">IM</span>
          <span>Insläppta mål</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">MS</span>
          <span>Målskillnad</span>
        </div>
        <div className="flex flex-col">
          <span className="font-medium">P</span>
          <span>Poäng</span>
        </div>
      </div>
    </Card>
  );
}
