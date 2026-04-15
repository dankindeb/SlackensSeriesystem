import { FaFutbol } from "react-icons/fa";

export default function Header() {
  return (
    <header className="bg-[#004B87] text-white py-4 px-4 md:px-8 shadow-md">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center mb-4 md:mb-0">
          <FaFutbol className="w-8 h-8 mr-4 text-[#FFCD00]" />
          <h1 className="text-2xl md:text-3xl font-semibold">
            Slackens Seriesystem
          </h1>
        </div>
        <div className="flex items-center">
          <p className="text-sm md:text-base">Allsvenskan Fantasy 2026</p>
        </div>
      </div>
    </header>
  );
}
