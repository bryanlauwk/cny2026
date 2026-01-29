import { BracketSize } from "@/lib/worldCupUtils";
import { Button } from "@/components/ui/button";
import { Trophy } from "lucide-react";
import horseInk from "@/assets/horse-ink.png";

interface WorldCupIntroProps {
  onStart: (size: BracketSize) => void;
  hasEnoughSongs: boolean;
  availableSongs: number;
}

export function WorldCupIntro({
  onStart,
  hasEnoughSongs,
  availableSongs,
}: WorldCupIntroProps) {
  const can16 = availableSongs >= 16;
  const can32 = availableSongs >= 32;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4">
      {/* Background illustration */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <img
          src={horseInk}
          alt=""
          className="w-[400px] md:w-[500px] opacity-[0.06] select-none"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-md mx-auto">
        {/* Trophy icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-8">
          <Trophy className="w-8 h-8 text-primary" />
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-foreground font-editorial">
          理想型世界杯
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-muted-foreground">
          从 2026 马年新年歌中，选出你心目中的「理想型新年歌」
        </p>

        {/* Rules */}
        <div className="mt-8 p-6 rounded-lg bg-muted/50 text-left">
          <h3 className="text-sm font-medium text-foreground mb-3">玩法说明</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">1.</span>
              <span>选择比赛规模：16强 或 32强</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">2.</span>
              <span>每轮从两首歌中，选择你更喜欢的一首</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">3.</span>
              <span>淘汰赛层层晋级，直到决出冠军</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">4.</span>
              <span>生成专属结果卡片，分享给朋友</span>
            </li>
          </ul>
        </div>

        {/* Size selection */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            variant="outline"
            onClick={() => onStart(16)}
            disabled={!can16}
            className="w-full sm:w-auto min-w-[140px]"
          >
            16 强
            <span className="ml-2 text-xs text-muted-foreground">(4 轮)</span>
          </Button>
          <Button
            size="lg"
            onClick={() => onStart(32)}
            disabled={!can32}
            className="w-full sm:w-auto min-w-[140px]"
          >
            32 强
            <span className="ml-2 text-xs text-muted-foreground/70">(5 轮)</span>
          </Button>
        </div>

        {!hasEnoughSongs && (
          <p className="mt-4 text-sm text-destructive">
            歌曲数量不足（目前 {availableSongs} 首，至少需要 16 首）
          </p>
        )}

        {/* Back link */}
        <div className="mt-12">
          <a
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← 返回排行榜
          </a>
        </div>
      </div>
    </div>
  );
}
