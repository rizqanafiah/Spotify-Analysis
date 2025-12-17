import { useMemo } from "react";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { COLOR_PALETTE } from "@/data/mockData";
import { Loader } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useUserBehavior } from "@/hooks/useCSVData";
import { aggregateUserBehavior } from "@/utils/csvParser";

export default function Trends() {
  // RULE: All hooks must be called at the top level BEFORE any conditional returns
  const { data: behaviors, isLoading, error } = useUserBehavior();

  const { trendsData, genreTimeData, timeSlotStats } = useMemo(() => {
    if (!behaviors || behaviors.length === 0) {
      console.log("[Trends] No behaviors data");
      return { trendsData: [], genreTimeData: [], timeSlotStats: [] };
    }

    console.log("[Trends] Processing", behaviors.length, "records");

    // Map all time slots to 3 categories: Morning, Afternoon, Night
    const normalizeTimeSlot = (slot: string): string => {
      const lower = slot.toLowerCase().trim();
      if (lower.includes("morning")) return "Morning";
      if (lower.includes("afternoon")) return "Afternoon";
      if (lower.includes("evening") || lower.includes("night")) return "Night";
      return "Night"; // Default fallback
    };

    // Build genre x time matrix (3 time slots)
    const genreTimeMatrix: Record<string, Record<string, number>> = {};
    const timeSlotCounts: Record<string, number> = { Morning: 0, Afternoon: 0, Night: 0 };

    behaviors.forEach((behavior) => {
      const genre = behavior.fav_music_genre?.trim();
      const originalTimeSlot = behavior.music_time_slot?.trim();
      const timeSlot = normalizeTimeSlot(originalTimeSlot || "");

      if (genre && timeSlot) {
        if (!genreTimeMatrix[timeSlot]) {
          genreTimeMatrix[timeSlot] = {};
        }
        genreTimeMatrix[timeSlot][genre] =
          (genreTimeMatrix[timeSlot][genre] || 0) + 1;
        timeSlotCounts[timeSlot]++;
      }
    });

    console.log("[Trends] genreTimeMatrix:", Object.keys(genreTimeMatrix).length, "time slots");

    // Convert to chart format - ensure order: Morning, Afternoon, Night
    const orderedTimeSlots = ["Morning", "Afternoon", "Night"];
    const genreTimeChartData = orderedTimeSlots
      .map((timeSlot) => ({
        time: timeSlot,
        ...(genreTimeMatrix[timeSlot] || {}),
      }))
      .filter((entry) => Object.keys(entry).length > 1); // Keep only if has genres

    console.log("[Trends] genreTimeChartData:", genreTimeChartData.length, "entries");

    // Get aggregated trends
    const aggregated = aggregateUserBehavior(behaviors);
    const trendsChartData = [
      { name: "Genre", value: Object.keys(aggregated.genreCount).length },
      { name: "Mood", value: Object.keys(aggregated.moodCount).length },
      { name: "Time Slot", value: 3 },
      {
        name: "Frequency Types",
        value: Object.keys(aggregated.frequencyCount).length,
      },
    ];

    // Calculate stats for each time slot
    const totalStreams = Object.values(timeSlotCounts).reduce((a, b) => a + b, 0);
    const timeSlotStats = orderedTimeSlots.map((slot) => ({
      time: slot,
      count: timeSlotCounts[slot] || 0,
      percentage: totalStreams > 0 ? Math.round(((timeSlotCounts[slot] || 0) / totalStreams) * 100) : 0,
    }));

    console.log("[Trends] trendsChartData:", trendsChartData);
    console.log("[Trends] timeSlotStats:", timeSlotStats);

    return {
      trendsData: trendsChartData,
      genreTimeData: genreTimeChartData,
      timeSlotStats,
    };
  }, [behaviors]);

  // Get all genres from genreTimeData for legend
  const allGenres = useMemo(() => {
    const genres = new Set<string>();
    genreTimeData.forEach((entry: any) => {
      Object.keys(entry).forEach((key) => {
        if (key !== "time") {
          genres.add(key);
        }
      });
    });
    const result = Array.from(genres).slice(0, 8);
    console.log("[Trends] allGenres:", result.length, "genres");
    return result;
  }, [genreTimeData]);

  // Calculate dynamic insights
  const insights = useMemo(() => {
    // Peak hour (time slot with highest streams)
    const peakSlot = timeSlotStats && timeSlotStats.length > 0 
      ? timeSlotStats.reduce((prev, current) => 
          (prev.count > current.count) ? prev : current
        )
      : null;

    // Top genres at night
    const nightData = genreTimeData.find((entry: any) => entry.time === "Night");
    const nightGenres = nightData
      ? Object.entries(nightData)
          .filter(([key]) => key !== "time")
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 2)
          .map(([genre]) => genre)
      : [];

    // Most consistent genre (highest total across all time slots)
    const genreTotals: Record<string, number> = {};
    genreTimeData.forEach((entry: any) => {
      Object.entries(entry).forEach(([genre, count]: any) => {
        if (genre !== "time") {
          genreTotals[genre] = (genreTotals[genre] || 0) + count;
        }
      });
    });

    const topGenre = Object.entries(genreTotals)
      .sort(([, a], [, b]) => b - a)[0]
      ?.[0] || "Pop";

    return {
      peakSlot,
      nightGenres: nightGenres.join(" & ") || "Pop & Electronic",
      topGenre,
    };
  }, [genreTimeData, timeSlotStats]);

  // NOW WE CAN DO CONDITIONAL RETURNS AFTER ALL HOOKS ARE CALLED
  console.log("[Trends] State:", { isLoading, behaviorsLength: behaviors?.length || 0, hasError: !!error });

  if (!trendsData || trendsData.length === 0 || !genreTimeData || genreTimeData.length === 0) {
    console.log("[Trends] Empty chart data:", { trendsData: trendsData?.length, genreTimeData: genreTimeData?.length });
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-muted-foreground mb-4">Tidak Ada Data Chart</h2>
          <p className="text-sm text-muted-foreground">Tidak ada data untuk ditampilkan di chart</p>
          <p className="text-xs text-gray-500 mt-2">trendsData: {trendsData?.length || 0}, genreTimeData: {genreTimeData?.length || 0}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Tren <span className="gradient-text">Konsumsi Musik</span>
        </h1>
        <p className="text-muted-foreground">
          Analisis pola konsumsi musik berdasarkan waktu (time slot)
        </p>
      </div>

      {/* Genre x Time Trends */}
      {genreTimeData.length > 0 && (
        <ChartCard
          title="Genre vs Waktu (Grouped)"
          description="Perbandingan jumlah streaming setiap genre di berbagai time slot"
        >
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreTimeData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(220, 12%, 20%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "hsl(0, 0%, 98%)", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                />
                <YAxis
                  tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(220, 15%, 11%)",
                    border: "1px solid hsl(220, 12%, 20%)",
                    borderRadius: "12px",
                    color: "hsl(0, 0%, 98%)",
                  }}
                  formatter={(value: number, name: string) => [`${name} : ${value}`, ""]}
                  labelFormatter={(label) => `${label}`}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: "20px" }}
                  formatter={(value) => (
                    <span style={{ color: "hsl(0, 0%, 85%)" }}>{value}</span>
                  )}
                />
                {allGenres.map((genre, index) => (
                  <Bar
                    key={genre}
                    dataKey={genre}
                    fill={COLOR_PALETTE[index % COLOR_PALETTE.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Insights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {timeSlotStats.map((slot) => {
          const slotEmojis: Record<string, string> = {
            Morning: "🌅",
            Afternoon: "☀️",
            Night: "🌙",
          };
          const slotColors: Record<string, string> = {
            Morning: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30",
            Afternoon: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
            Night: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
          };
          const textColors: Record<string, string> = {
            Morning: "text-yellow-400",
            Afternoon: "text-cyan-400",
            Night: "text-purple-400",
          };

          return (
            <div
              key={slot.time}
              className={`glass-card rounded-2xl p-6 bg-gradient-to-br ${slotColors[slot.time]}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`text-3xl ${textColors[slot.time]}`}>
                  {slotEmojis[slot.time]}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{slot.time}</p>
                  <p className="text-3xl font-bold text-foreground">{slot.percentage}%</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Streams</span>
                  <span className="text-foreground font-medium">{slot.count.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-400"
                    style={{ width: `${slot.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Insights */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Insight Tren Waktu
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-secondary/50">
            <p className="text-sm text-muted-foreground mb-2">Peak Hour</p>
            <p className="text-foreground font-medium">
              {insights.peakSlot?.time} ({insights.peakSlot?.percentage}%)
            </p>
            <p className="text-xs text-primary mt-1">
              Waktu dengan aktivitas streaming tertinggi
            </p>
          </div>
          <div className="p-4 rounded-xl bg-secondary/50">
            <p className="text-sm text-muted-foreground mb-2">Genre Malam Hari</p>
            <p className="text-foreground font-medium">{insights.nightGenres}</p>
            <p className="text-xs text-primary mt-1">
              Mendominasi di waktu Night
            </p>
          </div>
          <div className="p-4 rounded-xl bg-secondary/50">
            <p className="text-sm text-muted-foreground mb-2">Tren Konsisten</p>
            <p className="text-foreground font-medium">{insights.topGenre} selalu #1</p>
            <p className="text-xs text-primary mt-1">
              Genre teratas di semua time slot
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
