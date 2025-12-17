import { useUserBehavior } from "@/hooks/useCSVData";
import { Loader } from "lucide-react";

export default function TrendsDebug() {
  const { data: behaviors, isLoading, error } = useUserBehavior();

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-3xl font-bold">Debug Trends Page</h1>
      
      <div className="border p-4 rounded">
        <p><strong>IsLoading:</strong> {String(isLoading)}</p>
        <p><strong>Data Length:</strong> {behaviors?.length || 0}</p>
        <p><strong>Error:</strong> {error?.message || "None"}</p>
      </div>

      {isLoading && (
        <div className="flex gap-2">
          <Loader className="h-4 w-4 animate-spin" />
          <span>Loading...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-500/20 border border-red-500 p-4 rounded">
          <p className="font-bold">Error: {error.message}</p>
          <pre className="text-xs mt-2">{error.stack}</pre>
        </div>
      )}

      {behaviors && behaviors.length > 0 && (
        <div>
          <h3 className="font-bold mb-2">First 5 Records:</h3>
          <pre className="bg-gray-900 p-4 rounded text-xs overflow-auto max-h-96">
            {JSON.stringify(behaviors.slice(0, 5), null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
