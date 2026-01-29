import { formatTimeAgo } from "@/lib/formatters";

interface DashboardHeaderProps {
  totalVideos: number;
  lastUpdated: string | null;
  fromCache?: boolean;
}

export function DashboardHeader({
  totalVideos,
  lastUpdated,
}: DashboardHeaderProps) {
  return (
    <header className="mb-12 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
        马年新年歌
      </h1>
      <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
        谁是 2026 最火新年歌？
      </p>
      <div className="mt-6 text-sm text-muted-foreground">
        共 {totalVideos} 首
        {lastUpdated && <span> · {formatTimeAgo(lastUpdated)}</span>}
      </div>
    </header>
  );
}
