import { useEffect, useState } from "react";
import {
  AssociationRule,
  FrequentItemset,
  SpotifyTrack,
  UserBehavior,
  parseAssociationRules,
  parseFrequentItemsets,
  parseSpotifyTracks,
  parseUserBehavior,
} from "@/utils/csvParser";

/**
 * Hook untuk fetch dan cache data CSV
 */
function useCSVData<T>(
  filePath: string,
  parser: (content: string) => T[]
): {
  data: T[];
  isLoading: boolean;
  error: Error | null;
} {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(filePath);

        if (!response.ok) {
          throw new Error(`Failed to fetch ${filePath}: ${response.statusText}`);
        }

        const csvContent = await response.text();
        const parsedData = parser(csvContent);
        setData(parsedData);
        setError(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error(`Error fetching CSV data from ${filePath}:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [filePath, parser]);

  return { data, isLoading, error };
}

/**
 * Hook untuk fetch association rules
 */
export function useAssociationRules() {
  return useCSVData<AssociationRule>(
    "/data/association_rules_spotify1 (1).csv",
    parseAssociationRules
  );
}

/**
 * Hook untuk fetch frequent itemsets
 */
export function useFrequentItemsets() {
  return useCSVData<FrequentItemset>(
    "/data/frequent_itemsets_spotify1 (1).csv",
    parseFrequentItemsets
  );
}

/**
 * Hook untuk fetch Spotify tracks
 */
export function useSpotifyTracks() {
  return useCSVData<SpotifyTrack>(
    "/data/spotify_tracks.csv",
    parseSpotifyTracks
  );
}

/**
 * Hook untuk fetch user behavior
 */
export function useUserBehavior() {
  return useCSVData<UserBehavior>(
    "/data/spotify_user_behavior.csv",
    parseUserBehavior
  );
}

/**
 * Combine multiple CSV hooks
 */
export function useSpotifyAnalysisData() {
  const rules = useAssociationRules();
  const itemsets = useFrequentItemsets();
  const tracks = useSpotifyTracks();
  const behaviors = useUserBehavior();

  const isLoading =
    rules.isLoading ||
    itemsets.isLoading ||
    tracks.isLoading ||
    behaviors.isLoading;

  const error = rules.error || itemsets.error || tracks.error || behaviors.error;

  return {
    rules: rules.data,
    itemsets: itemsets.data,
    tracks: tracks.data,
    behaviors: behaviors.data,
    isLoading,
    error,
  };
}
