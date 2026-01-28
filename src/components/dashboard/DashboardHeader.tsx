import { formatTimeAgo } from "@/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { Database } from "lucide-react";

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="relative">
              CNY 2026 Song Tracker
              <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-gradient-to-r from-primary/60 to-accent/60" />
            </span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Year of the Horse — Live Rankings
          </p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <div className="flex items-center justify-end gap-2">
            <span className="font-medium">{totalVideos} videos tracked</span>
            {fromCache && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <Database className="h-3 w-3" />
                Cached
              </Badge>
            )}
          </div>
          {lastUpdated && (
            <div>
              Updated {formatTimeAgo(lastUpdated)}
              {fromCache && " (from cache)"}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
