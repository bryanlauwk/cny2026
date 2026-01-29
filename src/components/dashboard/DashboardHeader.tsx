import { formatTimeAgo } from "@/lib/formatters";
import horseIllustration from "@/assets/horse-illustration.png";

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
    <header className="relative mb-12 text-center">
      {/* Whimsical horse illustration */}
      <div className="flex justify-center mb-6">
        <img 
          src={horseIllustration} 
          alt="" 
          className="w-32 h-32 sm:w-40 sm:h-40 animate-fade-in drop-shadow-lg hover:scale-105 transition-transform duration-300"
        />
      </div>
      
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl bg-gradient-to-r from-primary via-destructive to-destructive/80 bg-clip-text text-transparent">
        马年新年歌
      </h1>
      <p className="mt-4 text-lg text-muted-foreground sm:text-xl font-medium">
        谁是 2026 最火新年歌？
      </p>
      <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 text-sm text-muted-foreground backdrop-blur-sm">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        共 {totalVideos} 首
        {lastUpdated && <span> · {formatTimeAgo(lastUpdated)}</span>}
      </div>
    </header>
  );
}
