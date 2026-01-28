import { useMemo, useState } from "react";
import { Eye, ThumbsUp, MessageSquare, ChevronUp, ChevronDown, Play } from "lucide-react";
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

type SortField = "views" | "likes" | "comments";
type SortDirection = "asc" | "desc";

export function SongTable({ videos }: SongTableProps) {
  const [sortField, setSortField] = useState<SortField>("views");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedVideos = useMemo(() => {
    return [...videos].sort((a, b) => {
      let aValue: number, bValue: number;
      
      switch (sortField) {
        case "views":
          aValue = a.viewCount;
          bValue = b.viewCount;
          break;
        case "likes":
          aValue = a.likeCount;
          bValue = b.likeCount;
          break;
        case "comments":
          aValue = a.commentCount;
          bValue = b.commentCount;
          break;
      }
      
      return sortDirection === "desc" ? bValue - aValue : aValue - bValue;
    });
  }, [videos, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getVideoUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "desc" 
      ? <ChevronDown className="h-4 w-4" />
      : <ChevronUp className="h-4 w-4" />;
  };

  const sortableHeaderClass = (field: SortField) =>
    `cursor-pointer select-none transition-colors hover:text-foreground ${
      sortField === field ? "text-foreground font-semibold" : ""
    }`;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-lg shadow-primary/5">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16 text-center">#</TableHead>
            <TableHead className="w-32">Thumbnail</TableHead>
            <TableHead>Song Title</TableHead>
            <TableHead className="hidden md:table-cell">Channel</TableHead>
            <TableHead 
              className={`text-right ${sortableHeaderClass("views")}`}
              onClick={() => handleSort("views")}
            >
              <div className="flex items-center justify-end gap-1">
                <Eye className="h-4 w-4" />
                Views
                <SortIcon field="views" />
              </div>
            </TableHead>
            <TableHead 
              className={`hidden text-right sm:table-cell ${sortableHeaderClass("likes")}`}
              onClick={() => handleSort("likes")}
            >
              <div className="flex items-center justify-end gap-1">
                <ThumbsUp className="h-4 w-4" />
                Likes
                <SortIcon field="likes" />
              </div>
            </TableHead>
            <TableHead 
              className={`hidden text-right lg:table-cell ${sortableHeaderClass("comments")}`}
              onClick={() => handleSort("comments")}
            >
              <div className="flex items-center justify-end gap-1">
                <MessageSquare className="h-4 w-4" />
                Comments
                <SortIcon field="comments" />
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedVideos.map((video, index) => (
            <TableRow key={video.id} className="group">
              <TableCell className="text-center font-bold text-lg">
                {index + 1}
              </TableCell>
              <TableCell>
                <div className="w-24 overflow-hidden rounded-xl">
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
                  <a
                    href={getVideoUrl(video.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Play className="h-4 w-4" />
                  </a>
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
