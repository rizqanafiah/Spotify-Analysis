import { useState, useMemo } from "react";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Music, Star, TrendingUp, Sparkles, Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useAssociationRules,
  useSpotifyTracks,
  useUserBehavior,
} from "@/hooks/useCSVData";
import {
  aggregateUserBehavior,
  findMatchingTracks,
  filterRules,
} from "@/utils/csvParser";

interface RecommendedTrack {
  id: string;
  name: string;
  artists: string;
  genre: string;
  popularity: number;
  matchScore: number;
  matchedRules: number;
}

export default function Recommendations() {
  const { data: rules, isLoading: rulesLoading } = useAssociationRules();
  const { data: tracks, isLoading: tracksLoading } = useSpotifyTracks();
  const { data: behaviors, isLoading: behaviorsLoading } = useUserBehavior();

  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [showResults, setShowResults] = useState(false);

  const { genres, moods, times } = useMemo(() => {
    if (!behaviors.length) return { genres: [], moods: [], times: [] };

    const aggregated = aggregateUserBehavior(behaviors);
    return {
      genres: Object.keys(aggregated.genreCount).sort(),
      moods: Object.keys(aggregated.moodCount).sort(),
      times: Object.keys(aggregated.timeSlotCount).sort(),
    };
  }, [behaviors]);

  const recommendations = useMemo(() => {
    if (!selectedGenre && !selectedMood && !selectedTime) return [];

    // Filter rules based on selections
    const matchingRules = filterRules(rules, 0.01, 0.1, 0.5).filter((rule) => {
      const antecedents_consequents = [
        ...rule.antecedents,
        ...rule.consequents,
      ];
      return (
        (!selectedGenre || antecedents_consequents.some((item) => item.includes(selectedGenre))) ||
        (!selectedMood || antecedents_consequents.some((item) => item.includes(selectedMood))) ||
        (!selectedTime || antecedents_consequents.some((item) => item.includes(selectedTime)))
      );
    });

    // Find matching tracks
    const matchedTracks: RecommendedTrack[] = tracks
      .map((track) => {
        let matchScore = 0;
        let ruleMatches = 0;

        // Direct matches
        if (selectedGenre && track.genre === selectedGenre) matchScore += 40;
        if (selectedMood) matchScore += 15; // Mood matching would need mapping
        if (selectedTime) matchScore += 10; // Time matching would need mapping

        // Rule-based scoring
        matchingRules.forEach((rule) => {
          const allTerms = [...rule.antecedents, ...rule.consequents];

          // Check if track genre matches any term
          if (allTerms.some((term) => term.includes(track.genre))) {
            matchScore += rule.confidence * 30 + rule.lift * 5;
            ruleMatches++;
          }
        });

        // Popularity bonus
        matchScore += (track.popularity / 100) * 20;

        return {
          id: track.id,
          name: track.name,
          artists: track.artists,
          genre: track.genre,
          popularity: track.popularity,
          matchScore,
          matchedRules: ruleMatches,
        };
      })
      .filter((track) => track.matchScore > 15 || track.matchedRules > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    return matchedTracks;
  }, [selectedGenre, selectedMood, selectedTime, rules, tracks]);

  const handleSearch = () => {
    setShowResults(true);
  };

  const handleReset = () => {
    setSelectedGenre("");
    setSelectedMood("");
    setSelectedTime("");
    setShowResults(false);
  };

  const isLoading = rulesLoading || tracksLoading || behaviorsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen gap-3">
        <Loader className="h-6 w-6 animate-spin text-primary" />
        <span className="text-muted-foreground">
          Memuat data rekomendasi...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Sistem <span className="gradient-text">Rekomendasi Lagu</span>
        </h1>
        <p className="text-muted-foreground">
          Dapatkan rekomendasi lagu berdasarkan preferensi Anda menggunakan association
          rules dari data Spotify
        </p>
      </div>

      {/* Input Form */}
      <ChartCard
        title="Preferensi Anda"
        description="Pilih genre, mood, dan waktu mendengarkan untuk mendapatkan rekomendasi"
      >
        <div className="space-y-6">
          {/* Genre Selection */}
          <div className="space-y-3">
            <Label className="text-foreground font-medium flex items-center gap-2">
              <Music className="h-4 w-4 text-primary" />
              Genre Favorit
            </Label>
            {genres.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {genres.slice(0, 10).map((genre) => (
                  <button
                    key={genre}
                    onClick={() =>
                      setSelectedGenre(selectedGenre === genre ? "" : genre)
                    }
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      selectedGenre === genre
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Tidak ada genre yang tersedia
              </p>
            )}
          </div>

          {/* Mood Selection */}
          <div className="space-y-3">
            <Label className="text-foreground font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              Mood
            </Label>
            {moods.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {moods.slice(0, 10).map((mood) => (
                  <button
                    key={mood}
                    onClick={() =>
                      setSelectedMood(selectedMood === mood ? "" : mood)
                    }
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      selectedMood === mood
                        ? "bg-purple-500 text-white"
                        : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {mood.substring(0, 20)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Tidak ada mood yang tersedia
              </p>
            )}
          </div>

          {/* Time Selection */}
          <div className="space-y-3">
            <Label className="text-foreground font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-400" />
              Waktu Mendengarkan
            </Label>
            {times.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {times.map((time) => (
                  <button
                    key={time}
                    onClick={() =>
                      setSelectedTime(selectedTime === time ? "" : time)
                    }
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      selectedTime === time
                        ? "bg-blue-500 text-white"
                        : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {time}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Tidak ada waktu yang tersedia
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSearch}
              disabled={!selectedGenre && !selectedMood && !selectedTime}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
            >
              Dapatkan Rekomendasi
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              className="border-border hover:bg-secondary"
            >
              Reset
            </Button>
          </div>
        </div>
      </ChartCard>

      {/* Results */}
      {showResults && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">
              Rekomendasi untuk Anda
            </h2>
            <Badge variant="outline" className="text-primary border-primary/30">
              {recommendations.length} lagu ditemukan
            </Badge>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((song, index) => (
                <div
                  key={song.id}
                  className="glass-card rounded-2xl p-5 hover:border-primary/30 transition-all animate-slide-up group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start gap-4">
                    {/* Album Art Placeholder */}
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Music className="h-8 w-8 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {song.name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {song.artists}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <Badge
                          variant="outline"
                          className="bg-primary/10 text-primary border-primary/20 text-xs"
                        >
                          {song.genre}
                        </Badge>
                        {song.matchedRules > 0 && (
                          <Badge
                            variant="outline"
                            className="bg-green-500/10 text-green-400 border-green-500/20 text-xs"
                          >
                            {song.matchedRules} rules
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm font-medium">
                          {song.popularity}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Score:{" "}
                        <span className="text-primary">
                          {song.matchScore.toFixed(0)}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-8 text-center">
              <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Tidak ada rekomendasi yang cocok. Coba ubah preferensi Anda.
              </p>
            </div>
          )}

          {/* Explanation */}
          {recommendations.length > 0 && (
            <div className="glass-card rounded-2xl p-6 mt-6">
              <h3 className="text-lg font-semibold text-foreground mb-3">
                Bagaimana Rekomendasi Dibuat?
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sistem menggunakan{" "}
                <span className="text-primary">association rules</span> dari
                algoritma Apriori untuk menemukan pola kombinasi genre, mood, dan
                waktu yang sering muncul bersamaan. Lagu dengan kombinasi yang
                memiliki{" "}
                <span className="text-primary">confidence</span> dan
                <span className="text-primary"> lift</span> tinggi akan mendapat
                prioritas lebih tinggi dalam rekomendasi.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
