import { useNavigate } from "react-router-dom";
import { useYouTubeVideos } from "@/hooks/useYouTubeVideos";
import { useWorldCupGame } from "@/hooks/useWorldCupGame";
import { BracketSize } from "@/lib/worldCupUtils";
import { WorldCupIntro } from "@/components/worldcup/WorldCupIntro";
import { BattleArena } from "@/components/worldcup/BattleArena";
import { WorldCupResult } from "@/components/worldcup/WorldCupResult";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";

export default function WorldCup() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useYouTubeVideos();
  const game = useWorldCupGame();

  const videos = data?.videos || [];
  const hasEnoughSongs = videos.length >= 16;

  const handleStart = (size: BracketSize) => {
    if (videos.length >= size) {
      game.startGame(videos, size);
    }
  };

  const handleGoHome = () => {
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </div>
    );
  }

  // Phase: Intro
  if (game.phase === "intro") {
    return (
      <WorldCupIntro
        onStart={handleStart}
        hasEnoughSongs={hasEnoughSongs}
        availableSongs={videos.length}
      />
    );
  }

  // Phase: Battle
  if (game.phase === "battle" && game.currentMatch) {
    return (
      <BattleArena
        match={game.currentMatch}
        currentRound={game.currentRound}
        totalRounds={game.totalRounds}
        matchIndex={game.currentMatchIndex}
        matchesInRound={game.matchesInCurrentRound}
        completedMatches={game.completedMatchesCount}
        totalMatches={game.totalMatchesCount}
        onSelectWinner={game.selectWinner}
      />
    );
  }

  // Phase: Result
  if (game.phase === "result" && game.champion) {
    return (
      <WorldCupResult
        champion={game.champion}
        runnerUp={game.runnerUp}
        semiFinalLosers={game.semiFinalLosers}
        onPlayAgain={game.resetGame}
        onGoHome={handleGoHome}
      />
    );
  }

  // Fallback
  return null;
}
