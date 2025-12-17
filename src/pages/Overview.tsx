import { useState, useMemo } from "react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { COLOR_PALETTE } from "@/data/mockData";
import { FileText, TrendingUp, Target, Sparkles, Loader } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useAssociationRules, useUserBehavior } from "@/hooks/useCSVData";
import {
  aggregateUserBehavior,
  convertToChartData,
  filterRules,
} from "@/utils/csvParser";

export default function Overview() {
  const { data: rules, isLoading: rulesLoading } = useAssociationRules();
  const { data: behaviors, isLoading: behaviorsLoading } = useUserBehavior();
  const [minSupport] = useState(0.05);
  const [minConfidence] = useState(0.7); // 70% minimum confidence

  // Custom Tooltip Component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: "hsl(220, 15%, 11%)",
            border: "1px solid hsl(220, 12%, 20%)",
            borderRadius: "12px",
            padding: "8px 12px",
          }}
        >
          <p style={{ color: "hsl(0, 0%, 98%)", margin: 0, fontSize: "12px" }}>
            Total: {payload[0].value} pengguna
          </p>
        </div>
      );
    }
    return null;
  };

  // Format rule untuk tampilan yang lebih rapi
  const formatRule = (antecedentsStr: string, consequentsStr: string) => {
    const parseItems = (str: string) => {
      return str
        .split(",")
        .map((item) => item.trim())
        .map((item) => {
          // Extract value after underscore or equals
          const match = item.match(/[_=](.+)/);
          return match ? match[1].trim() : item;
        })
        .filter((item) => item && !item.includes("and"))
        .slice(0, 2) // Ambil max 2 items
        .join(" + ");
    };

    const antecedents = parseItems(antecedentsStr);
    const consequents = parseItems(consequentsStr);
    return `${antecedents} → ${consequents}`;
  };

  const { genreData, moodData, timeSlotData, stats } = useMemo(() => {
    if (!behaviors.length) {
      return {
        genreData: [],
        moodData: [],
        timeSlotData: [],
        stats: { totalRules: 0, avgSupport: 0, avgConfidence: 0, avgLift: 0 },
      };
    }

    const aggregated = aggregateUserBehavior(behaviors);

    // Convert to chart data
    const genreChartData = convertToChartData(aggregated.genreCount, COLOR_PALETTE);
    const moodChartData = convertToChartData(aggregated.moodCount, COLOR_PALETTE);
    const timeChartData = convertToChartData(aggregated.timeSlotCount, COLOR_PALETTE);

    // Calculate stats
    const filteredRules = filterRules(rules, minSupport, minConfidence);
    const totalRules = filteredRules.length;
    const avgSupport = totalRules > 0 
      ? filteredRules.reduce((sum, r) => sum + r.support, 0) / totalRules 
      : 0;
    const avgConfidence = totalRules > 0 
      ? filteredRules.reduce((sum, r) => sum + r.confidence, 0) / totalRules 
      : 0;
    const avgLift = totalRules > 0 
      ? filteredRules.reduce((sum, r) => sum + r.lift, 0) / totalRules 
      : 0;

    // Get top rule (highest confidence)
    const topRule = filteredRules.length > 0
      ? filteredRules.reduce((prev, current) => 
          (current.confidence > prev.confidence) ? current : prev
        )
      : null;

    // Get dominant genre
    const topGenre = genreChartData.length > 0 
      ? genreChartData[0]
      : null;

    // Get peak time slot
    const peakTimeSlot = timeChartData.length > 0
      ? timeChartData.reduce((prev, current) =>
          (current.value > prev.value) ? current : prev
        )
      : null;

    // Calculate total users
    const totalUsers = behaviors.length;

    return {
      genreData: genreChartData,
      moodData: moodChartData,
      timeSlotData: timeChartData,
      stats: {
        totalRules,
        avgSupport,
        avgConfidence,
        avgLift,
        topRule,
        topGenre,
        peakTimeSlot,
        totalUsers,
      },
    };
  }, [behaviors, rules, minSupport]);

  const isLoading = rulesLoading || behaviorsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen gap-3">
        <Loader className="h-6 w-6 animate-spin text-primary" />
        <span className="text-muted-foreground">Memuat data dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Dashboard <span className="gradient-text">Overview</span>
        </h1>
        <p className="text-muted-foreground">
          Analisis pola konsumsi musik Spotify menggunakan algoritma Apriori
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Rules"
          value={stats.totalRules}
          subtitle="Association rules ditemukan"
          icon={FileText}
        />
        <StatCard
          title="Rata-rata Support"
          value={`${(stats.avgSupport * 100).toFixed(1)}%`}
          subtitle="Minimum threshold: 5%"
          icon={TrendingUp}
        />
        <StatCard
          title="Rata-rata Confidence"
          value={`${(stats.avgConfidence * 100).toFixed(0)}%`}
          subtitle="Tingkat kepercayaan rules"
          icon={Target}
        />
        <StatCard
          title="Rata-rata Lift"
          value={stats.avgLift.toFixed(2)}
          subtitle="Kekuatan asosiasi"
          icon={Sparkles}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre Chart */}
        <ChartCard
          title="Genre Musik Favorit"
          description="Distribusi preferensi genre berdasarkan pengguna"
        >
          {genreData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreData} layout="vertical" margin={{ left: 100 }}>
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
                    width={100}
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
                    radius={[0, 8, 8, 0]}
                    fill="url(#greenGradient)"
                  />
                  <defs>
                    <linearGradient id="greenGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(141, 76%, 48%)" />
                      <stop
                        offset="100%"
                        stopColor="hsl(180, 70%, 50%)"
                      />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-muted-foreground">
              Tidak ada data genre tersedia
            </div>
          )}
        </ChartCard>

        {/* Time Distribution Chart */}
        <ChartCard
          title="Waktu Favorit Mendengarkan"
          description="Distribusi waktu konsumsi musik pengguna"
        >
          {timeSlotData.length > 0 ? (
            <>
              <div className="h-80 flex items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={timeSlotData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                      label={({ value, name, index }) => {
                        const total = timeSlotData.reduce((sum, d) => sum + d.value, 0);
                        const percentage = ((value / total) * 100).toFixed(0);
                        return `${percentage}%`;
                      }}
                      labelLine={false}
                      labelProps={{ fill: "hsl(0, 0%, 98%)", fontSize: 14, fontWeight: "bold" }}
                    >
                      {timeSlotData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLOR_PALETTE[index % COLOR_PALETTE.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                {timeSlotData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: COLOR_PALETTE[index % COLOR_PALETTE.length],
                      }}
                    />
                    <span className="text-sm text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-80 flex items-center justify-center text-muted-foreground">
              Tidak ada data waktu tersedia
            </div>
          )}
        </ChartCard>
      </div>

      {/* Mood Distribution */}
      {moodData.length > 0 && (
        <ChartCard
          title="Distribusi Mood saat Mendengarkan"
          description="Mood pengguna berdasarkan data preferensi"
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moodData} margin={{ left: 40, right: 20 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(220, 12%, 20%)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }}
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
                  formatter={(value: number) => [`${value} pengguna`, "Total"]}
                />
                <Bar
                  dataKey="value"
                  radius={[8, 8, 0, 0]}
                  fill="hsl(280, 80%, 60%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Key Insights - Bottom Section */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Key Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Top Rule */}
          <div className="p-4 rounded-xl bg-secondary/50 border border-primary/30">
            <p className="text-sm text-muted-foreground mb-2">Pola Terkuat</p>
            <p className="text-lg font-bold text-foreground mb-2">
              {stats.totalRules}
            </p>
            <p className="text-sm text-primary font-medium">
              Total rules dengan confidence ≥ 70%
            </p>
          </div>

          {/* Top Genre */}
          <div className="p-4 rounded-xl bg-secondary/50 border border-primary/30">
            <p className="text-sm text-muted-foreground mb-2">Genre Dominan</p>
            <p className="text-lg font-bold text-foreground mb-2">
              {stats.topGenre ? `${stats.topGenre.name}` : "N/A"}
            </p>
            <p className="text-sm text-primary font-medium">
              {stats.topGenre && stats.totalUsers
                ? `${stats.topGenre.value} users (${((stats.topGenre.value / stats.totalUsers) * 100).toFixed(0)}%)`
                : "N/A"
              }
            </p>
          </div>

          {/* Peak Time */}
          <div className="p-4 rounded-xl bg-secondary/50 border border-primary/30">
            <p className="text-sm text-muted-foreground mb-2">Waktu Puncak</p>
            <p className="text-lg font-bold text-foreground mb-2">
              {stats.peakTimeSlot ? stats.peakTimeSlot.name : "N/A"}
            </p>
            <p className="text-sm text-primary font-medium">
              {stats.peakTimeSlot && stats.totalUsers
                ? `${stats.peakTimeSlot.value} users (${((stats.peakTimeSlot.value / stats.totalUsers) * 100).toFixed(0)}%)`
                : "N/A"
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
