import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTimeAgo } from "@/lib/formatters";

interface DashboardHeaderProps {
  totalVideos: number;
  lastUpdated: string | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function DashboardHeader({
  totalVideos,
  lastUpdated,
  isLoading,
  onRefresh,
}: DashboardHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            🐴 CNY 2026 Song Tracker
          </h1>
          <p className="mt-1 text-muted-foreground">
            Year of the Horse - Live Rankings
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right text-sm text-muted-foreground">
            <div className="font-medium">{totalVideos} videos tracked</div>
            {lastUpdated && (
              <div>Updated {formatTimeAgo(lastUpdated)}</div>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
