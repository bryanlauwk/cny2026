import { useNavigate } from "react-router-dom";
import { useYouTubeVideos, YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { useWorldCupGame } from "@/hooks/useWorldCupGame";
import { BracketSize } from "@/lib/worldCupUtils";
import { WorldCupIntro } from "@/components/worldcup/WorldCupIntro";
import { BattleArena } from "@/components/worldcup/BattleArena";
import { WorldCupResult } from "@/components/worldcup/WorldCupResult";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";

/**
 * Filter out non-Malaysian 2026 CNY songs
 */
function filterValidSongs(videos: YouTubeVideo[]): YouTubeVideo[] {
  const excludePatterns = [
    // 台湾/台北相关
    /台北/i, /台湾/i, /taiwan/i, /taipei/i,
    /最high/i, /新年城/i,
    
    // 跨年晚会/演唱会
    /跨年/i, /晚会/i, /演唱会/i, /countdown/i, /gala/i,
    
    // 中国电视台
    /春晚/i, /cctv/i, /央视/i,
    /浙江卫视/i, /北京广播/i, /北京卫视/i,
    /湖南卫视/i, /东方卫视/i, /江苏卫视/i,
    /卫视/i,
    
    // 新闻片段
    /新闻/i, /斋戒月/i, /开销/i, /news/i, /报道/i, /採访/i,
    
    // 合集/精选
    /贺岁歌合集/i, /精选/i, /合辑/i, /经典/i,
    /collection/i, /compilation/i, /best of/i, /greatest hits/i,
    
    // 非原创内容
    /串烧/i, /medley/i, /mix\b/i, /remix/i,
  ];

  return videos.filter(video => {
    const title = video.title;
    const channel = video.channelTitle;
    
    return !excludePatterns.some(pattern => 
      pattern.test(title) || pattern.test(channel)
    );
  });
}

export default function WorldCup() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useYouTubeVideos();
  const game = useWorldCupGame();

  const videos = data?.videos || [];
  const validVideos = filterValidSongs(videos);
  const hasEnoughSongs = validVideos.length >= 16;

  const handleStart = (size: BracketSize) => {
    if (validVideos.length >= size) {
      game.startGame(validVideos, size);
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
        availableSongs={validVideos.length}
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
        history={game.history}
        totalRounds={game.totalRounds}
        onPlayAgain={game.resetGame}
        onGoHome={handleGoHome}
      />
    );
  }

  // Fallback
  return null;
}
