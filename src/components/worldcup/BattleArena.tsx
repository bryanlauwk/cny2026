import { useState, useEffect } from "react";
import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { Match, getRoundName } from "@/lib/worldCupUtils";
import { SongCard } from "./SongCard";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface BattleArenaProps {
  match: Match;
  currentRound: number;
  totalRounds: number;
  matchIndex: number;
  matchesInRound: number;
  completedMatches: number;
  totalMatches: number;
  onSelectWinner: (winner: YouTubeVideo) => void;
}

export function BattleArena({
  match,
  currentRound,
  totalRounds,
  matchIndex,
  matchesInRound,
  completedMatches,
  totalMatches,
  onSelectWinner,
}: BattleArenaProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [key, setKey] = useState(0);

  const roundName = getRoundName(currentRound, totalRounds);
  const progress = ((completedMatches) / totalMatches) * 100;

  // Reset animation state when match changes
  useEffect(() => {
    setSelectedId(null);
    setIsAnimating(false);
    setKey((k) => k + 1);
  }, [match.id]);

  const handleSelect = (song: YouTubeVideo) => {
    if (isAnimating || selectedId) return;

    setSelectedId(song.id);
    setIsAnimating(true);

    // Delay before moving to next match
    setTimeout(() => {
      onSelectWinner(song);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="py-4 md:py-8 border-b safe-area-inset-top">
        <div className="container max-w-4xl text-center px-4">
          <div className="inline-flex items-center gap-3 mb-2">
            <span className="w-6 h-px bg-border" />
            <span className="text-xs tracking-[0.3em] uppercase text-muted-foreground font-medium">
              {roundName}
            </span>
            <span className="w-6 h-px bg-border" />
          </div>
          <p className="text-sm text-muted-foreground">
            第 {matchIndex + 1} / {matchesInRound} 场
          </p>
        </div>
      </header>

      {/* Battle area */}
      <main className="flex-1 flex items-center justify-center py-4 md:py-8 px-4">
        <div
          key={key}
          className={cn(
            "w-full max-w-4xl",
            "animate-fade-in"
          )}
        >
          {/* Cards container - stack on mobile, side by side on desktop */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
            {/* Left/Top card */}
            <div className="w-full max-w-[320px] md:w-auto">
              <SongCard
                song={match.song1}
                onSelect={() => handleSelect(match.song1)}
                isSelected={selectedId === match.song1.id}
                isLoser={selectedId !== null && selectedId !== match.song1.id}
                disabled={isAnimating}
                position="left"
              />
            </div>

            {/* VS indicator */}
            <div className="flex-shrink-0 flex items-center justify-center py-2 md:py-0">
              <span className="text-xl md:text-3xl font-light text-muted-foreground/50">
                VS
              </span>
            </div>

            {/* Right/Bottom card */}
            <div className="w-full max-w-[320px] md:w-auto">
              <SongCard
                song={match.song2}
                onSelect={() => handleSelect(match.song2)}
                isSelected={selectedId === match.song2.id}
                isLoser={selectedId !== null && selectedId !== match.song2.id}
                disabled={isAnimating}
                position="right"
              />
            </div>
          </div>

          {/* Prompt - hidden on mobile since touch is intuitive */}
          <p className="mt-6 md:mt-8 text-center text-sm text-muted-foreground hidden md:block">
            点击选择你更喜欢的歌曲
          </p>
        </div>
      </main>

      {/* Progress footer */}
      <footer className="py-4 md:py-6 border-t safe-area-inset-bottom">
        <div className="container max-w-4xl px-4">
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              进度
            </span>
            <Progress value={progress} className="h-2 md:h-1.5 flex-1" />
            <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
              {completedMatches}/{totalMatches}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
