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
import { useIsMobile } from "@/hooks/use-mobile";
import type { YouTubeVideo } from "@/hooks/useYouTubeVideos";

interface SongTableProps {
  videos: YouTubeVideo[];
}

type SortField = "views" | "likes" | "comments";
type SortDirection = "asc" | "desc";

export function SongTable({ videos }: SongTableProps) {
  const [sortField, setSortField] = useState<SortField>("views");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const isMobile = useIsMobile();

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

  const SortButton = ({ field, label, icon: Icon }: { field: SortField; label: string; icon: typeof Eye }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm transition-colors ${
        sortField === field
          ? "bg-primary text-primary-foreground"
          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
      <SortIcon field={field} />
    </button>
  );

  const sortableHeaderClass = (field: SortField) =>
    `cursor-pointer select-none transition-colors hover:text-foreground ${
      sortField === field ? "text-foreground font-semibold" : ""
    }`;

  // Mobile card-based layout
  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Sort controls for mobile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
          <SortButton field="views" label="Views" icon={Eye} />
          <SortButton field="likes" label="Likes" icon={ThumbsUp} />
          <SortButton field="comments" label="Comments" icon={MessageSquare} />
        </div>

        {/* Card list */}
        <div className="space-y-3">
          {sortedVideos.map((video, index) => (
            <div
              key={video.id}
              className="overflow-hidden rounded-xl border bg-card shadow-sm"
            >
              <div className="flex gap-3 p-3">
                {/* Rank badge */}
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {index + 1}
                </div>

                {/* Thumbnail */}
                <div className="w-24 flex-shrink-0 overflow-hidden rounded-lg">
                  <AspectRatio ratio={16 / 9}>
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </AspectRatio>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-sm font-medium leading-tight">
                    {video.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                    {video.channelTitle}
                  </p>
                </div>

                {/* Play button */}
                <a
                  href={getVideoUrl(video.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  <Play className="h-4 w-4" />
                </a>
              </div>

              {/* Stats row */}
              <div className="flex items-center justify-around border-t bg-muted/30 px-3 py-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium tabular-nums">{formatNumber(video.viewCount)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <ThumbsUp className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium tabular-nums">{formatNumber(video.likeCount)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium tabular-nums">{formatNumber(video.commentCount)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Desktop/Tablet table layout
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-lg shadow-primary/5">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-16 text-center font-semibold">#</TableHead>
            <TableHead className="w-28">Thumbnail</TableHead>
            <TableHead className="min-w-[200px]">Song Title</TableHead>
            <TableHead className="w-48">Channel</TableHead>
            <TableHead 
              className={`w-32 text-right ${sortableHeaderClass("views")}`}
              onClick={() => handleSort("views")}
            >
              <div className="flex items-center justify-end gap-1">
                <Eye className="h-4 w-4" />
                Views
                <SortIcon field="views" />
              </div>
            </TableHead>
            <TableHead 
              className={`w-28 text-right ${sortableHeaderClass("likes")}`}
              onClick={() => handleSort("likes")}
            >
              <div className="flex items-center justify-end gap-1">
                <ThumbsUp className="h-4 w-4" />
                Likes
                <SortIcon field="likes" />
              </div>
            </TableHead>
            <TableHead 
              className={`w-28 text-right ${sortableHeaderClass("comments")}`}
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
              <TableCell className="text-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary mx-auto">
                  {index + 1}
                </span>
              </TableCell>
              <TableCell>
                <div className="w-24 overflow-hidden rounded-lg shadow-sm">
                  <AspectRatio ratio={16 / 9}>
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </AspectRatio>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium leading-tight">
                      {video.title}
                    </p>
                  </div>
                  <a
                    href={getVideoUrl(video.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 transition-all hover:bg-primary hover:text-primary-foreground group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Play className="h-4 w-4" />
                  </a>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {video.channelTitle}
                </span>
              </TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {formatNumber(video.viewCount)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(video.likeCount)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(video.commentCount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
