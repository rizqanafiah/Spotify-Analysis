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
} from "recharts";
import { useUserBehavior } from "@/hooks/useCSVData";
import { aggregateUserBehavior, convertToChartData } from "@/utils/csvParser";

const MOOD_COLORS = [
  "hsl(45, 90%, 55%)",
  "hsl(25, 95%, 53%)",
  "hsl(180, 70%, 50%)",
  "hsl(217, 91%, 60%)",
  "hsl(280, 80%, 60%)",
  "hsl(330, 80%, 60%)",
];

function getHeatmapColor(value: number): string {
  if (value >= 80) return "hsl(141, 76%, 48%)";
  if (value >= 60) return "hsl(141, 76%, 38%)";
  if (value >= 40) return "hsl(141, 50%, 28%)";
  if (value >= 20) return "hsl(220, 15%, 25%)";
  return "hsl(220, 15%, 18%)";
}

export default function Preferences() {
  const { data: behaviors, isLoading } = useUserBehavior();

  const { genreData, moodData, heatmapData } = useMemo(() => {
    if (!behaviors.length) {
      return { genreData: [], moodData: [], heatmapData: [] };
    }

    const aggregated = aggregateUserBehavior(behaviors);
    
    const genreChartData = convertToChartData(aggregated.genreCount, COLOR_PALETTE)
      .slice(0, 8);
    
    const moodChartData = convertToChartData(aggregated.moodCount, MOOD_COLORS);

    // Build heatmap by counting co-occurrences
    const genreSet = new Set(Object.keys(aggregated.genreCount));
    const moodSet = new Set(Object.keys(aggregated.moodCount));

    const heatmap: Record<string, Record<string, number>> = {};

    behaviors.forEach((behavior) => {
      const genre = behavior.fav_music_genre?.trim();
      if (behavior.music_Influencial_mood && genre) {
        const moods = behavior.music_Influencial_mood.split(",");
        moods.forEach((mood) => {
          const trimmedMood = mood.trim();
          if (!heatmap[genre]) {
            heatmap[genre] = {};
          }
          heatmap[genre][trimmedMood] =
            (heatmap[genre][trimmedMood] || 0) + 1;
        });
      }
    });

    const heatmapDataFormatted = Array.from(genreSet)
      .slice(0, 8)
      .map((genre) => {
        const row: Record<string, number | string> = { genre };
        Array.from(moodSet).forEach((mood) => {
          row[mood] = heatmap[genre]?.[mood] || 0;
        });
        return row;
      });

    return {
      genreData: genreChartData,
      moodData: moodChartData,
      heatmapData: heatmapDataFormatted,
    };
  }, [behaviors]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen gap-3">
        <Loader className="h-6 w-6 animate-spin text-primary" />
        <span className="text-muted-foreground">Memuat data preferensi...</span>
      </div>
    );
  }

  const moodList = moodData.map((item) => item.name);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Analisis <span className="gradient-text">Preferensi Pengguna</span>
        </h1>
        <p className="text-muted-foreground">
          Eksplorasi pola preferensi genre dan mood pengguna Spotify
        </p>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre vs Users Chart */}
        <ChartCard
          title="Genre vs Jumlah Pengguna"
          description="Perbandingan popularitas setiap genre musik"
        >
          {genreData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreData} margin={{ bottom: 40 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(220, 12%, 20%)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "hsl(0, 0%, 98%)", fontSize: 12 }}
                    axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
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
                    formatter={(value: number) => [
                      `${value} pengguna`,
                      "Total",
                    ]}
                  />
                  <Bar
                    dataKey="value"
                    radius={[8, 8, 0, 0]}
                    fill="hsl(141, 76%, 48%)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-muted-foreground">
              Tidak ada data genre tersedia
            </div>
          )}
        </ChartCard>

        {/* Mood Distribution Chart */}
        <ChartCard
          title="Mood Dominan Pengguna"
          description="Distribusi mood saat mendengarkan musik"
        >
          {moodData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodData} layout="vertical" margin={{ left: 150 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(220, 12%, 20%)"
                    horizontal={true}
                    vertical={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }}
                    axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: "hsl(0, 0%, 98%)", fontSize: 12 }}
                    axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                    width={150}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(220, 15%, 11%)",
                      border: "1px solid hsl(220, 12%, 20%)",
                      borderRadius: "12px",
                      color: "hsl(0, 0%, 98%)",
                    }}
                    formatter={(value: number) => [
                      `${value} pengguna`,
                      "Total",
                    ]}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} fill="hsl(280, 80%, 60%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-muted-foreground">
              Tidak ada data mood tersedia
            </div>
          )}
        </ChartCard>
      </div>

      {/* Heatmap */}
      {heatmapData.length > 0 && (
        <ChartCard
          title="Heatmap Genre × Mood"
          description="Intensitas kombinasi genre dan mood pengguna"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr>
                  <th className="p-3 text-left text-sm font-medium text-muted-foreground">
                    Genre
                  </th>
                  {moodList.map((mood) => (
                    <th
                      key={mood}
                      className="p-3 text-center text-sm font-medium text-muted-foreground"
                    >
                      {mood}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((row) => (
                  <tr key={row.genre}>
                    <td className="p-3 text-sm font-medium text-foreground">
                      {row.genre}
                    </td>
                    {moodList.map((mood) => {
                      const value = (row[mood] as number) || 0;
                      return (
                        <td key={mood} className="p-2">
                          <div
                            className="w-full h-12 rounded-lg flex items-center justify-center text-sm font-medium transition-all hover:scale-105"
                            style={{
                              backgroundColor: getHeatmapColor(value * 10),
                              color:
                                value >= 40 ? "hsl(0, 0%, 98%)" : "hsl(220, 10%, 55%)",
                            }}
                          >
                            {value}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Heatmap Legend */}
          <div className="flex items-center justify-end gap-2 mt-4">
            <span className="text-xs text-muted-foreground">Rendah</span>
            <div className="flex gap-1">
              {[10, 30, 50, 70, 90].map((level, i) => (
                <div
                  key={i}
                  className="w-6 h-4 rounded"
                  style={{ backgroundColor: getHeatmapColor(level) }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Tinggi</span>
          </div>
        </ChartCard>
      )}

      {/* Insights */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Insight Preferensi
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-secondary/50">
            <p className="text-sm text-muted-foreground mb-2">Genre Paling Populer</p>
            <p className="text-foreground font-medium">
              {genreData.length > 0 ? genreData[0].name : "N/A"}
            </p>
            <p className="text-xs text-primary mt-1">
              {genreData.length > 0
                ? `${genreData[0].value} pengguna memilih genre ini`
                : "-"}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-secondary/50">
            <p className="text-sm text-muted-foreground mb-2">Mood Paling Dominan</p>
            <p className="text-foreground font-medium">
              {moodData.length > 0 ? moodData[0].name : "N/A"}
            </p>
            <p className="text-xs text-primary mt-1">
              {moodData.length > 0
                ? `${moodData[0].value} pengguna`
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
