import { useState } from "react";
import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/formatters";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Play, X, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface SongCardProps {
  song: YouTubeVideo;
  onSelect: () => void;
  isSelected?: boolean;
  isLoser?: boolean;
  disabled?: boolean;
  position: "left" | "right";
}

export function SongCard({
  song,
  onSelect,
  isSelected = false,
  isLoser = false,
  disabled = false,
  position,
}: SongCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  const handlePreviewClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowPreview(true);
  };

  const handleCardClick = () => {
    if (!showPreview) {
      onSelect();
    }
  };

  return (
    <>
      <button
        onClick={handleCardClick}
        disabled={disabled}
        className={cn(
          "group relative flex flex-col w-full max-w-[320px] rounded-xl overflow-hidden",
          "bg-card border border-border shadow-sm",
          "transition-all duration-300 ease-out",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          // Mobile touch optimization
          "min-h-[180px] md:min-h-0",
          "active:scale-[0.98] md:active:scale-100",
          !disabled && !isSelected && !isLoser && [
            "hover:scale-[1.03] hover:shadow-lg hover:border-primary/30",
            "cursor-pointer",
          ],
          isSelected && [
            "scale-[1.05] shadow-xl border-primary",
            "ring-2 ring-primary ring-offset-2",
          ],
          isLoser && [
            "opacity-30 scale-[0.97] grayscale",
          ],
          disabled && !isSelected && !isLoser && "cursor-default",
        )}
      >
        {/* Thumbnail */}
        <div className="relative w-full overflow-hidden">
          <AspectRatio ratio={16 / 9}>
            <img
              src={song.thumbnail}
              alt={song.title}
              className={cn(
                "w-full h-full object-cover",
                "transition-transform duration-300",
                !disabled && !isSelected && !isLoser && "group-hover:scale-105",
              )}
            />
          </AspectRatio>
          
          {/* Play preview button */}
          {!isSelected && !isLoser && (
            <button
              onClick={handlePreviewClick}
              className={cn(
                "absolute bottom-2 right-2 z-10",
                "flex items-center justify-center",
                "w-10 h-10 md:w-9 md:h-9 rounded-full",
                "bg-background/90 backdrop-blur-sm",
                "border border-border shadow-md",
                "transition-all duration-200",
                "hover:bg-primary hover:text-primary-foreground hover:scale-110",
                "active:scale-95",
                // Better touch target for mobile
                "touch-manipulation"
              )}
              aria-label="预览歌曲"
            >
              <Play className="w-4 h-4 ml-0.5" />
            </button>
          )}
          
          {/* Winner badge */}
          {isSelected && (
            <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
              <span className="text-4xl animate-scale-in">👑</span>
            </div>
          )}
        </div>

        {/* Song info */}
        <div className="p-4 md:p-4 text-left">
          <h3 className={cn(
            "font-medium text-foreground line-clamp-2 text-base md:text-base",
            "transition-colors duration-300",
            isSelected && "text-primary",
          )}>
            {song.title}
          </h3>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground truncate flex-1">
              {song.channelTitle}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
              <Eye className="w-3 h-3" />
              <span className="tabular-nums">{formatNumber(song.viewCount)}</span>
            </div>
          </div>
        </div>
      </button>

      {/* YouTube Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black border-0">
          <DialogTitle className="sr-only">预览: {song.title}</DialogTitle>
          
          {/* Close button */}
          <button
            onClick={() => setShowPreview(false)}
            className={cn(
              "absolute top-3 right-3 z-50",
              "w-8 h-8 rounded-full",
              "bg-black/50 backdrop-blur-sm",
              "flex items-center justify-center",
              "text-white hover:bg-black/70",
              "transition-colors"
            )}
            aria-label="关闭预览"
          >
            <X className="w-4 h-4" />
          </button>
          
          {/* YouTube Embed */}
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube.com/embed/${song.id}?autoplay=1&start=30`}
              title={song.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
          
          {/* Song info below video */}
          <div className="p-4 bg-card">
            <h3 className="font-medium text-foreground line-clamp-2">
              {song.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {song.channelTitle}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
