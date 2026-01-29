import { useRef } from "react";
import { toPng } from "html-to-image";
import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { Match } from "@/lib/worldCupUtils";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Download, RotateCcw, Home, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BracketJourney } from "./BracketJourney";

interface MatchHistory {
  match: Match;
  winner: YouTubeVideo;
}

interface WorldCupResultProps {
  champion: YouTubeVideo;
  runnerUp: YouTubeVideo | null;
  semiFinalLosers: YouTubeVideo[];
  history: MatchHistory[];
  totalRounds: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function WorldCupResult({
  champion,
  runnerUp,
  semiFinalLosers,
  history,
  totalRounds,
  onPlayAgain,
  onGoHome,
}: WorldCupResultProps) {
  const shareCardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!shareCardRef.current) return;

    try {
      const dataUrl = await toPng(shareCardRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: "#faf8f5",
      });

      const link = document.createElement("a");
      link.download = `我的新年歌冠军-${champion.title.slice(0, 20)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Failed to generate image:", error);
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      handleDownload();
      return;
    }

    try {
      if (!shareCardRef.current) return;

      const dataUrl = await toPng(shareCardRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: "#faf8f5",
      });

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "我的新年歌冠军.png", { type: "image/png" });

      await navigator.share({
        title: "我的新年歌理想型世界杯",
        text: `我的 2026 新年歌冠军是《${champion.title}》！`,
        files: [file],
      });
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        handleDownload();
      }
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 md:py-12 px-4">
      <div className="container max-w-2xl mx-auto">
        {/* Celebration header */}
        <div className="text-center mb-6 md:mb-8">
          <span className="text-4xl md:text-5xl mb-4 block animate-bounce">🎉</span>
          <h1 className="text-xl md:text-3xl font-light tracking-tight text-foreground font-editorial">
            恭喜！你的冠军诞生了
          </h1>
        </div>

        {/* Share card - this will be captured as image */}
        <div
          ref={shareCardRef}
          className="bg-card rounded-xl p-5 md:p-8 shadow-lg border border-border"
        >
          {/* Card header */}
          <div className="text-center mb-5 md:mb-6">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">
              2026 马年 · 理想型世界杯
            </p>
            <div className="inline-flex items-center gap-2">
              <span className="w-8 h-px bg-border" />
              <span className="text-xs text-muted-foreground">我的冠军</span>
              <span className="w-8 h-px bg-border" />
            </div>
          </div>

          {/* Champion */}
          <div className="text-center">
            <div className="inline-block relative">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-3xl z-10">
                👑
              </span>
              <div className="w-40 md:w-64 mx-auto rounded-lg overflow-hidden shadow-md border-2 border-primary">
                <AspectRatio ratio={16 / 9}>
                  <img
                    src={champion.thumbnail}
                    alt={champion.title}
                    className="w-full h-full object-cover"
                  />
                </AspectRatio>
              </div>
            </div>
            <h2 className="mt-4 text-lg md:text-2xl font-medium text-foreground line-clamp-2">
              {champion.title}
            </h2>
            <p className="mt-1 text-muted-foreground text-sm md:text-base">{champion.channelTitle}</p>
          </div>

          {/* Runner up & Semi-finalists */}
          <div className="mt-6 md:mt-8 pt-5 md:pt-6 border-t border-border">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 text-sm">
              {runnerUp && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <span className="text-lg">🥈</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate">
                      {runnerUp.title}
                    </p>
                    <p className="text-xs text-muted-foreground">亚军</p>
                  </div>
                </div>
              )}
              {semiFinalLosers.length > 0 && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <span className="text-lg">🏅</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate">
                      {semiFinalLosers.map((s) => s.title).join("、")}
                    </p>
                    <p className="text-xs text-muted-foreground">四强</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-5 md:mt-6 pt-4 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">
              cny2026.lovable.app · 马年新年歌排行榜
            </p>
          </div>
        </div>

        {/* Bracket Journey - outside share card */}
        {history.length > 0 && (
          <div className="mt-6">
            <BracketJourney
              history={history}
              totalRounds={totalRounds}
              champion={champion}
            />
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-6 md:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4">
          <Button onClick={handleShare} className="gap-2 w-full sm:w-auto h-12 md:h-10">
            {navigator.share ? (
              <>
                <Share2 className="w-4 h-4" />
                分享结果
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                下载图片
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={onPlayAgain}
            className="gap-2 w-full sm:w-auto h-12 md:h-10"
          >
            <RotateCcw className="w-4 h-4" />
            再玩一次
          </Button>
          <Button
            variant="ghost"
            onClick={onGoHome}
            className="gap-2 w-full sm:w-auto h-12 md:h-10"
          >
            <Home className="w-4 h-4" />
            返回首页
          </Button>
        </div>
      </div>
    </div>
  );
}
