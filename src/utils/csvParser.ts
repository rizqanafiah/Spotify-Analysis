/**
 * Utility untuk parsing dan memproses data CSV
 */

export interface AssociationRule {
  antecedents: string[];
  consequents: string[];
  support: number;
  confidence: number;
  lift: number;
  antecedents_str: string;
  consequents_str: string;
}

export interface FrequentItemset {
  itemsets: string[];
  support: number;
  itemsets_str: string;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  genre: string;
  artists: string;
  album: string;
  popularity: number;
  duration_ms: number;
  explicit: boolean;
}

export interface UserBehavior {
  age: string;
  gender: string;
  fav_music_genre: string;
  music_time_slot: string;
  music_Influencial_mood: string;
  music_lis_frequency: string;
  preferred_listening_content: string;
  [key: string]: string;
}

/**
 * Parse CSV string ke array of objects
 */
export function parseCSV<T = Record<string, string>>(
  csvContent: string,
  delimiter: string = ","
): T[] {
  const lines = csvContent.trim().split("\n");
  if (lines.length === 0) return [];

  const headers = parseCSVLine(lines[0], delimiter);
  const data: T[] = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === "") continue;

    const values = parseCSVLine(lines[i], delimiter);
    const row: Record<string, string> = {};

    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] || "";
    }

    data.push(row as T);
  }

  return data;
}

/**
 * Parse satu baris CSV dengan dukungan untuk quoted values
 */
function parseCSVLine(line: string, delimiter: string = ","): string[] {
  const result: string[] = [];
  let current = "";
  let isQuoted = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (isQuoted && nextChar === '"') {
        current += '"';
        i++;
      } else {
        isQuoted = !isQuoted;
      }
    } else if (char === delimiter && !isQuoted) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

/**
 * Parse association rules dari CSV
 */
export function parseAssociationRules(csvContent: string): AssociationRule[] {
  const rows = parseCSV<Record<string, string>>(csvContent);

  return rows.map((row) => {
    const antecedents_str = row.antecedents_str || "";
    const consequents_str = row.consequents_str || "";

    return {
      antecedents: antecedents_str
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s),
      consequents: consequents_str
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s),
      support: parseFloat(row.support) || 0,
      confidence: parseFloat(row.confidence) || 0,
      lift: parseFloat(row.lift) || 0,
      antecedents_str,
      consequents_str,
    };
  });
}

/**
 * Parse frequent itemsets dari CSV
 */
export function parseFrequentItemsets(csvContent: string): FrequentItemset[] {
  const rows = parseCSV<Record<string, string>>(csvContent);

  return rows.map((row) => {
    const itemsets_str = row.itemsets_str || "";

    return {
      itemsets: itemsets_str
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s),
      support: parseFloat(row.support) || 0,
      itemsets_str,
    };
  });
}

/**
 * Parse Spotify tracks dari CSV
 */
export function parseSpotifyTracks(csvContent: string): SpotifyTrack[] {
  const rows = parseCSV<Record<string, string>>(csvContent);

  return rows.map((row) => ({
    id: row.id || "",
    name: row.name || "",
    genre: row.genre || "",
    artists: row.artists || "",
    album: row.album || "",
    popularity: parseInt(row.popularity) || 0,
    duration_ms: parseInt(row.duration_ms) || 0,
    explicit: row.explicit?.toLowerCase() === "true",
  }));
}

/**
 * Parse Spotify user behavior dari CSV
 * Handlel delimiter semicolon (;)
 */
export function parseUserBehavior(csvContent: string): UserBehavior[] {
  // Detect delimiter
  const firstLine = csvContent.split("\n")[0];
  const delimiter = firstLine.includes(";") ? ";" : ",";

  const rows = parseCSV<UserBehavior>(csvContent, delimiter);
  return rows;
}

/**
 * Aggregate user behavior data untuk charts
 */
export function aggregateUserBehavior(behaviors: UserBehavior[]) {
  const genreCount: Record<string, number> = {};
  const moodCount: Record<string, number> = {};
  const timeSlotCount: Record<string, number> = {};
  const frequencyCount: Record<string, number> = {};

  behaviors.forEach((behavior) => {
    // Genre aggregation
    if (behavior.fav_music_genre) {
      genreCount[behavior.fav_music_genre] =
        (genreCount[behavior.fav_music_genre] || 0) + 1;
    }

    // Mood aggregation
    if (behavior.music_Influencial_mood) {
      const moods = behavior.music_Influencial_mood.split(",");
      moods.forEach((mood) => {
        const trimmedMood = mood.trim();
        moodCount[trimmedMood] = (moodCount[trimmedMood] || 0) + 1;
      });
    }

    // Time slot aggregation
    if (behavior.music_time_slot) {
      timeSlotCount[behavior.music_time_slot] =
        (timeSlotCount[behavior.music_time_slot] || 0) + 1;
    }

    // Frequency aggregation
    if (behavior.music_lis_frequency) {
      frequencyCount[behavior.music_lis_frequency] =
        (frequencyCount[behavior.music_lis_frequency] || 0) + 1;
    }
  });

  return {
    genreCount,
    moodCount,
    timeSlotCount,
    frequencyCount,
  };
}

/**
 * Convert aggregated data ke format untuk recharts
 */
export function convertToChartData(
  data: Record<string, number>,
  colors?: string[]
) {
  const sorted = Object.entries(data)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value], index) => ({
      name: key,
      value,
      count: value,
      color: colors?.[index % (colors?.length || 1)] || "hsl(200, 100%, 50%)",
    }));

  return sorted;
}

/**
 * Filter association rules berdasarkan threshold
 */
export function filterRules(
  rules: AssociationRule[],
  minSupport: number = 0,
  minConfidence: number = 0,
  minLift: number = 0
): AssociationRule[] {
  return rules.filter(
    (rule) =>
      rule.support >= minSupport &&
      rule.confidence >= minConfidence &&
      rule.lift >= minLift
  );
}

/**
 * Find tracks yang match dengan criteria
 */
export function findMatchingTracks(
  tracks: SpotifyTrack[],
  genre?: string,
  minPopularity: number = 0
): SpotifyTrack[] {
  return tracks.filter(
    (track) =>
      (!genre || track.genre === genre) &&
      track.popularity >= minPopularity
  );
}
