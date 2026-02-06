import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/formatters";
import type { YouTubeVideo } from "@/hooks/useYouTubeVideos";

interface VideoPreviewDialogProps {
  video: YouTubeVideo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VideoPreviewDialog({ video, open, onOpenChange }: VideoPreviewDialogProps) {
  if (!video) return null;

  const embedUrl = `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
        
        <div className="p-4 space-y-3">
          <DialogHeader>
            <DialogTitle className="text-lg leading-snug line-clamp-2">
              {video.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              <span>{video.channelTitle}</span>
              <span className="mx-2">·</span>
              <span className="tabular-nums">{formatNumber(video.viewCount)} 观看</span>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              asChild
            >
              <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                在 YouTube 打开
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
