import { formatTimeAgo } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Database, Youtube } from "lucide-react";

interface DashboardHeaderProps {
  totalVideos: number;
  lastUpdated: string | null;
  fromCache?: boolean;
}

export function DashboardHeader({
  totalVideos,
  lastUpdated,
  fromCache = false,
}: DashboardHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="relative">
              2026新年歌排行榜
              <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-gradient-to-r from-primary/60 to-accent/60" />
            </span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            蛇年 — 即时排名
          </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Youtube className="h-4 w-4 text-destructive" />
            <span>排名依据 YouTube 2026年马来西亚新年歌曲的观看数据</span>
          </div>
        </div>
        <div className="text-right text-sm text-muted-foreground sm:pt-1">
          <div className="flex items-center justify-end gap-2">
            <span className="font-medium">已追踪 {totalVideos} 首歌曲</span>
            {fromCache && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <Database className="h-3 w-3" />
                已缓存
              </Badge>
            )}
          </div>
          {lastUpdated && (
            <div className="mt-1">
              {formatTimeAgo(lastUpdated)}更新
              {fromCache && " (来自缓存)"}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
