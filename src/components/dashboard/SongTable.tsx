import { ExternalLink, Eye, ThumbsUp, MessageSquare } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { formatNumber } from "@/lib/formatters";
import type { YouTubeVideo } from "@/hooks/useYouTubeVideos";

interface SongTableProps {
  videos: YouTubeVideo[];
}

export function SongTable({ videos }: SongTableProps) {
  const openVideo = (videoId: string) => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, "_blank");
  };

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16 text-center">#</TableHead>
            <TableHead className="w-32">Thumbnail</TableHead>
            <TableHead>Song Title</TableHead>
            <TableHead className="hidden md:table-cell">Channel</TableHead>
            <TableHead className="text-right">
              <div className="flex items-center justify-end gap-1">
                <Eye className="h-4 w-4" />
                Views
              </div>
            </TableHead>
            <TableHead className="hidden text-right sm:table-cell">
              <div className="flex items-center justify-end gap-1">
                <ThumbsUp className="h-4 w-4" />
                Likes
              </div>
            </TableHead>
            <TableHead className="hidden text-right lg:table-cell">
              <div className="flex items-center justify-end gap-1">
                <MessageSquare className="h-4 w-4" />
                Comments
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {videos.map((video, index) => (
            <TableRow
              key={video.id}
              className="cursor-pointer transition-colors hover:bg-muted/50"
              onClick={() => openVideo(video.id)}
            >
              <TableCell className="text-center font-bold text-lg">
                {index + 1}
              </TableCell>
              <TableCell>
                <div className="w-24 overflow-hidden rounded-md">
                  <AspectRatio ratio={16 / 9}>
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </AspectRatio>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium leading-tight">
                      {video.title}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground md:hidden">
                      {video.channelTitle}
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <span className="text-sm text-muted-foreground">
                  {video.channelTitle}
                </span>
              </TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {formatNumber(video.viewCount)}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">
                {formatNumber(video.likeCount)}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums lg:table-cell">
                {formatNumber(video.commentCount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
