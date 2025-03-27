export default function Footer() {
  return (
    <footer className="bg-[#004B87] text-white py-6 px-4 md:px-8 mt-8">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-sm">&copy; 2023 Slackens Seriesystem - Allsvenskan Fantasy</p>
          </div>
          <div className="flex space-x-4">
            <a href="#" className="text-white hover:text-[#FFCD00] transition-colors">Om oss</a>
            <a href="#" className="text-white hover:text-[#FFCD00] transition-colors">Regler</a>
            <a href="#" className="text-white hover:text-[#FFCD00] transition-colors">Kontakt</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
