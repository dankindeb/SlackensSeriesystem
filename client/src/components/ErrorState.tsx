import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Alert variant="destructive" className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
      <div className="flex items-center">
        <AlertCircle className="h-5 w-5 mr-2" />
        <div>
          <AlertTitle className="font-medium">Kunde inte ladda data</AlertTitle>
          <AlertDescription className="text-sm">{message}</AlertDescription>
        </div>
      </div>
      <Button 
        onClick={onRetry} 
        className="mt-2 bg-red-200 hover:bg-red-300 text-red-800 font-medium py-1 px-3 rounded text-sm"
      >
        Försök igen
      </Button>
    </Alert>
  );
}
