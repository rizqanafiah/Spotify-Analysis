import { ChartCard } from "@/components/dashboard/ChartCard";
import { useState, useMemo } from "react";
import { Loader } from "lucide-react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { useAssociationRules, useFrequentItemsets } from "@/hooks/useCSVData";
import { filterRules } from "@/utils/csvParser";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass-card rounded-xl p-4 border border-border">
        <p className="text-foreground font-medium mb-2 text-sm">
          {data.antecedents_str} → {data.consequents_str}
        </p>
        <div className="space-y-1 text-xs">
          <p className="text-muted-foreground">
            Support:{" "}
            <span className="text-primary">
              {(data.support * 100).toFixed(1)}%
            </span>
          </p>
          <p className="text-muted-foreground">
            Confidence:{" "}
            <span className="text-primary">
              {(data.confidence * 100).toFixed(0)}%
            </span>
          </p>
          <p className="text-muted-foreground">
            Lift: <span className="text-primary">{data.lift.toFixed(2)}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export default function Rules() {
  const { data: rules, isLoading: rulesLoading } = useAssociationRules();
  const { data: itemsets, isLoading: itemsetsLoading } = useFrequentItemsets();

  const [minSupport, setMinSupport] = useState(0.05);
  const [minConfidence, setMinConfidence] = useState(0.5);
  const [minLift, setMinLift] = useState(1.0);
  const [sortBy, setSortBy] = useState<"confidence" | "lift" | "support">(
    "confidence"
  );

  const filteredRules = useMemo(() => {
    return filterRules(rules, minSupport, minConfidence, minLift)
      .sort((a, b) => {
        if (sortBy === "confidence") return b.confidence - a.confidence;
        if (sortBy === "lift") return b.lift - a.lift;
        return b.support - a.support;
      })
      .slice(0, 50);
  }, [rules, minSupport, minConfidence, minLift, sortBy]);

  const stats = useMemo(() => {
    const filtered = filterRules(rules, minSupport, minConfidence, minLift);
    return {
      totalRules: rules.length,
      filteredRules: filtered.length,
      avgSupport:
        rules.length > 0
          ? rules.reduce((sum, r) => sum + r.support, 0) / rules.length
          : 0,
      avgConfidence:
        rules.length > 0
          ? rules.reduce((sum, r) => sum + r.confidence, 0) / rules.length
          : 0,
      avgLift:
        rules.length > 0
          ? rules.reduce((sum, r) => sum + r.lift, 0) / rules.length
          : 0,
      topItemsets: itemsets.slice(0, 5),
    };
  }, [rules, itemsets, minSupport, minConfidence, minLift]);

  const isLoading = rulesLoading || itemsetsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen gap-3">
        <Loader className="h-6 w-6 animate-spin text-primary" />
        <span className="text-muted-foreground">Memuat association rules...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Association <span className="gradient-text">Rules</span>
        </h1>
        <p className="text-muted-foreground">
          Analisis pola hubungan antar item menggunakan algoritma Apriori
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-6">
          <p className="text-muted-foreground text-sm mb-2">Total Rules</p>
          <p className="text-3xl font-bold text-foreground">{stats.totalRules}</p>
          <p className="text-xs text-primary mt-2">Dari CSV</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-muted-foreground text-sm mb-2">Filtered Rules</p>
          <p className="text-3xl font-bold text-foreground">{stats.filteredRules}</p>
          <p className="text-xs text-primary mt-2">Sesuai threshold</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-muted-foreground text-sm mb-2">Avg Support</p>
          <p className="text-3xl font-bold text-foreground">
            {(stats.avgSupport * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-primary mt-2">Semua rules</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-muted-foreground text-sm mb-2">Avg Lift</p>
          <p className="text-3xl font-bold text-foreground">
            {stats.avgLift.toFixed(2)}
          </p>
          <p className="text-xs text-primary mt-2">Kekuatan asosiasi</p>
        </div>
      </div>

      {/* Filter Controls */}
      <ChartCard
        title="Filter & Kontrol"
        description="Sesuaikan parameter untuk visualisasi rules"
      >
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-foreground">
                Support Threshold
              </label>
              <span className="text-sm text-primary">
                {(minSupport * 100).toFixed(1)}%
              </span>
            </div>
            <Slider
              value={[minSupport]}
              onValueChange={(value) => setMinSupport(value[0])}
              min={0}
              max={0.5}
              step={0.01}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-foreground">
                Confidence Threshold
              </label>
              <span className="text-sm text-primary">
                {(minConfidence * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[minConfidence]}
              onValueChange={(value) => setMinConfidence(value[0])}
              min={0}
              max={1}
              step={0.05}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-foreground">
                Lift Threshold
              </label>
              <span className="text-sm text-primary">{minLift.toFixed(1)}</span>
            </div>
            <Slider
              value={[minLift]}
              onValueChange={(value) => setMinLift(value[0])}
              min={1}
              max={5}
              step={0.1}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">
              Sort By
            </label>
            <div className="flex gap-2">
              {["confidence", "lift", "support"].map((option) => (
                <Button
                  key={option}
                  variant={sortBy === option ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    setSortBy(option as "confidence" | "lift" | "support")
                  }
                  className="capitalize"
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ChartCard>

      {/* Scatter Plot */}
      {filteredRules.length > 0 && (
        <ChartCard
          title="Support vs Confidence vs Lift"
          description="Visualisasi 3D dimensi association rules"
        >
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(220, 12%, 20%)"
                />
                <XAxis
                  type="number"
                  dataKey="support"
                  name="Support"
                  tick={{ fill: "hsl(0, 0%, 98%)", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                  label={{
                    value: "Support",
                    position: "insideBottomRight",
                    offset: -10,
                    fill: "hsl(0, 0%, 98%)",
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="confidence"
                  name="Confidence"
                  tick={{ fill: "hsl(0, 0%, 98%)", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(220, 12%, 20%)" }}
                  label={{
                    value: "Confidence",
                    angle: -90,
                    position: "insideLeft",
                    fill: "hsl(0, 0%, 98%)",
                  }}
                />
                <ZAxis
                  type="number"
                  dataKey="lift"
                  range={[100, 500]}
                  name="Lift"
                />
                <Tooltip content={<CustomTooltip />} />
                <Scatter
                  name="Association Rules"
                  data={filteredRules}
                  fill="hsl(141, 76%, 48%)"
                  fillOpacity={0.6}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Rules Table */}
      {filteredRules.length > 0 && (
        <ChartCard
          title={`Association Rules (${filteredRules.length} dari ${stats.filteredRules})`}
          description="Daftar rules dengan parameter terukur"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/50">
                  <TableHead className="text-left text-foreground">
                    Antecedents
                  </TableHead>
                  <TableHead className="text-left text-foreground">
                    Consequents
                  </TableHead>
                  <TableHead className="text-right text-foreground">
                    Support
                  </TableHead>
                  <TableHead className="text-right text-foreground">
                    Confidence
                  </TableHead>
                  <TableHead className="text-right text-foreground">
                    Lift
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRules.map((rule, index) => (
                  <TableRow
                    key={index}
                    className="border-b border-border/30 hover:bg-secondary/50"
                  >
                    <TableCell className="text-sm">
                      <div className="flex flex-wrap gap-1">
                        {rule.antecedents.map((ant, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="text-xs"
                          >
                            {ant}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex flex-wrap gap-1">
                        {rule.consequents.map((cons, i) => (
                          <Badge
                            key={i}
                            className="text-xs bg-primary/20 text-primary hover:bg-primary/30"
                          >
                            {cons}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      <span className="text-muted-foreground">
                        {(rule.support * 100).toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      <span
                        className={cn(
                          rule.confidence >= 0.8
                            ? "text-green-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {(rule.confidence * 100).toFixed(0)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      <span
                        className={cn(
                          rule.lift >= 2
                            ? "text-blue-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {rule.lift.toFixed(2)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </ChartCard>
      )}

      {/* Top Itemsets */}
      {stats.topItemsets.length > 0 && (
        <ChartCard
          title="Top Frequent Itemsets"
          description="Kombinasi items yang sering muncul bersama"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.topItemsets.map((itemset, index) => (
              <div
                key={index}
                className="p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-medium text-foreground">
                    Itemset {index + 1}
                  </h4>
                  <Badge variant="outline">
                    {(itemset.support * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {itemset.itemsets.map((item, i) => (
                    <Badge key={i} className="text-xs">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      )}
    </div>
  );
}
