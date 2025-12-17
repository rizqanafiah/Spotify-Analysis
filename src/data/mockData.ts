/**
 * Mock data untuk dashboard analisis Spotify
 * Data ini akan di-override oleh data CSV di component menggunakan hooks
 */

// Default color palettes
export const COLOR_PALETTE = [
  "hsl(141, 76%, 48%)",
  "hsl(280, 80%, 60%)",
  "hsl(217, 91%, 60%)",
  "hsl(25, 95%, 53%)",
  "hsl(330, 80%, 60%)",
  "hsl(180, 70%, 50%)",
  "hsl(45, 90%, 55%)",
  "hsl(200, 80%, 55%)",
];

export const GENRE_COLORS: Record<string, string> = {
  Pop: COLOR_PALETTE[0],
  "Hip-Hop": COLOR_PALETTE[1],
  Rap: COLOR_PALETTE[1],
  Rock: COLOR_PALETTE[2],
  "R&B": COLOR_PALETTE[3],
  Electronic: COLOR_PALETTE[4],
  Jazz: COLOR_PALETTE[5],
  Classical: COLOR_PALETTE[6],
  Indie: COLOR_PALETTE[7],
  acoustic: COLOR_PALETTE[7],
  Melody: "hsl(290, 70%, 55%)",
};

export const MOOD_COLORS: Record<string, string> = {
  Happy: "hsl(45, 90%, 55%)",
  Energetic: "hsl(25, 95%, 53%)",
  Chill: "hsl(180, 70%, 50%)",
  Sad: "hsl(217, 91%, 60%)",
  Focused: "hsl(280, 80%, 60%)",
  Romantic: "hsl(330, 80%, 60%)",
  "Relaxation and stress relief": "hsl(120, 60%, 50%)",
  "Social gatherings or parties": "hsl(25, 95%, 53%)",
  "Uplifting and motivational": "hsl(45, 90%, 55%)",
  "Sadness or melancholy": "hsl(217, 91%, 60%)",
};

export const TIME_COLORS: Record<string, string> = {
  Morning: "hsl(45, 90%, 55%)",
  Afternoon: "hsl(25, 95%, 53%)",
  Evening: "hsl(217, 91%, 60%)",
  Night: "hsl(280, 80%, 60%)",
};

// Fallback data for initial loading
export const genreData = [
  { genre: "Pop", users: 2450, color: "hsl(141, 76%, 48%)" },
  { genre: "Hip-Hop", users: 1890, color: "hsl(280, 80%, 60%)" },
  { genre: "Rock", users: 1560, color: "hsl(217, 91%, 60%)" },
  { genre: "R&B", users: 1340, color: "hsl(25, 95%, 53%)" },
  { genre: "Electronic", users: 1120, color: "hsl(330, 80%, 60%)" },
  { genre: "Jazz", users: 780, color: "hsl(180, 70%, 50%)" },
  { genre: "Classical", users: 560, color: "hsl(45, 90%, 55%)" },
  { genre: "Indie", users: 920, color: "hsl(200, 80%, 55%)" },
];

export const moodData = [
  { mood: "Happy", count: 3240, color: "hsl(45, 90%, 55%)" },
  { mood: "Energetic", count: 2890, color: "hsl(25, 95%, 53%)" },
  { mood: "Chill", count: 2560, color: "hsl(180, 70%, 50%)" },
  { mood: "Sad", count: 1780, color: "hsl(217, 91%, 60%)" },
  { mood: "Focused", count: 1450, color: "hsl(280, 80%, 60%)" },
  { mood: "Romantic", count: 1120, color: "hsl(330, 80%, 60%)" },
];

export const timeSlotData = [
  { time: "Morning (6-12)", count: 2340, percentage: 18 },
  { time: "Afternoon (12-17)", count: 3120, percentage: 24 },
  { time: "Evening (17-21)", count: 4560, percentage: 35 },
  { time: "Night (21-6)", count: 2980, percentage: 23 },
];

// Removed - data will be loaded from CSV files

export const overviewStats = {
  totalRules: 0,
  avgSupport: 0,
  avgConfidence: 0,
  avgLift: 0,
  totalTransactions: 0,
  uniquePatterns: 0,
};
