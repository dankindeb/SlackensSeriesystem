
import { Skeleton } from "@/components/ui/skeleton";

interface LoadingStateProps {
  isVisible: boolean;
}

export default function LoadingState({ isVisible }: LoadingStateProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-xl flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-16 w-16 border-4 border-[#004B87] border-t-transparent rounded-full animate-spin"></div>
          </div>
          <svg className="h-16 w-16 text-[#004B87] animate-pulse" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
            />
          </svg>
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="text-[#333333] font-medium">Laddar data...</p>
          <p className="text-sm text-gray-500">Var god vänta</p>
        </div>
      </div>
    </div>
  );
}
