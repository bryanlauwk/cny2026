import { formatDateFull } from "@/lib/formatters";
import horseInk from "@/assets/horse-ink.png";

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
    <header className="relative py-16 md:py-24">
      {/* Background illustration - subtle watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <img 
          src={horseInk} 
          alt="" 
          className="w-[500px] md:w-[600px] opacity-[0.08] select-none"
        />
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto px-4">
        {/* Year indicator - subtle, refined */}
        <div className="inline-flex items-center gap-3 mb-8">
          <span className="w-8 h-px bg-border" />
          <span className="text-xs tracking-[0.3em] uppercase text-muted-foreground font-medium">
            2026 · 丙午年
          </span>
          <span className="w-8 h-px bg-border" />
        </div>
        
        {/* Main title - editorial style */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-foreground font-editorial">
          马年新年歌
        </h1>
        
        {/* Subtitle */}
        <p className="mt-6 text-base md:text-lg text-muted-foreground font-light max-w-xl mx-auto leading-relaxed">
          唐诗只有300首，但今年马来西亚的新年歌竟然有400首。谁是 2026 最火新年歌？
        </p>
        
        {/* Meta info - minimal, elegant */}
        <div className="mt-10 flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span className="font-medium tabular-nums">{totalVideos} 首歌曲</span>
          {lastUpdated && (
            <>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span>最后更新：{formatDateFull(lastUpdated)}</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
