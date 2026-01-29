import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { cn } from "@/lib/utils";
import { AspectRatio } from "@/components/ui/aspect-ratio";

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
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "group relative flex flex-col w-full max-w-[280px] rounded-lg overflow-hidden",
        "bg-card border border-border shadow-sm",
        "transition-all duration-300 ease-out",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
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
        
        {/* Winner badge */}
        {isSelected && (
          <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
            <span className="text-4xl animate-scale-in">👑</span>
          </div>
        )}
      </div>

      {/* Song info */}
      <div className="p-4 text-left">
        <h3 className={cn(
          "font-medium text-foreground line-clamp-2 text-sm md:text-base",
          "transition-colors duration-300",
          isSelected && "text-primary",
        )}>
          {song.title}
        </h3>
        <p className="mt-1 text-xs md:text-sm text-muted-foreground truncate">
          {song.channelTitle}
        </p>
      </div>
    </button>
  );
}
