import { useMemo, useState } from "react";
import { Eye, ThumbsUp, MessageSquare, ChevronUp, ChevronDown, Play, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatNumber } from "@/lib/formatters";
import { useIsMobile } from "@/hooks/use-mobile";
import { TrendIndicator } from "./TrendIndicator";
import type { YouTubeVideo } from "@/hooks/useYouTubeVideos";

interface SongTableProps {
  videos: YouTubeVideo[];
}

type SortField = "views" | "likes" | "comments";
type SortDirection = "asc" | "desc";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function SongTable({ videos }: SongTableProps) {
  const [sortField, setSortField] = useState<SortField>("views");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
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

  const totalPages = Math.ceil(sortedVideos.length / pageSize);
  
  const paginatedVideos = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedVideos.slice(startIndex, startIndex + pageSize);
  }, [sortedVideos, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
    setCurrentPage(1); // Reset to first page on sort change
  };

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setCurrentPage(1);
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

  // Calculate the actual rank based on overall position
  const getRank = (index: number) => (currentPage - 1) * pageSize + index + 1;

  // Pagination controls component
  const PaginationControls = () => {
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, sortedVideos.length);

    return (
      <div className={`flex items-center justify-between gap-4 ${isMobile ? 'flex-col' : ''}`}>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>显示 {startItem}-{endItem} 共 {sortedVideos.length}</span>
          {!isMobile && (
            <>
              <span className="text-border">|</span>
              <span>每页:</span>
              <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map(size => (
                    <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="hidden sm:flex"
          >
            首页
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center gap-1 px-2">
            <span className="text-sm font-medium">{currentPage}</span>
            <span className="text-sm text-muted-foreground">/</span>
            <span className="text-sm font-medium">{totalPages}</span>
          </div>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="hidden sm:flex"
          >
            末页
          </Button>
        </div>

        {isMobile && (
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="h-8 w-full">
              <SelectValue placeholder="每页" />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map(size => (
                <SelectItem key={size} value={String(size)}>每页 {size} 条</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    );
  };

  // Mobile card-based layout
  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Sort controls for mobile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <span className="text-sm text-muted-foreground whitespace-nowrap">排序:</span>
          <SortButton field="views" label="观看" icon={Eye} />
          <SortButton field="likes" label="点赞" icon={ThumbsUp} />
          <SortButton field="comments" label="评论" icon={MessageSquare} />
        </div>

        {/* Card list */}
        <div className="space-y-3">
          {paginatedVideos.map((video, index) => (
            <div
              key={video.id}
              className="overflow-hidden rounded-xl border bg-card shadow-sm"
            >
              <div className="flex gap-3 p-3">
                {/* Rank badge with trend */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {getRank(index)}
                  </div>
                  {video.rankChange !== undefined && (
                    <TrendIndicator rankChange={video.rankChange} compact />
                  )}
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="rounded-xl border bg-card p-4">
            <PaginationControls />
          </div>
        )}
      </div>
    );
  }

  // Desktop/Tablet table layout
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-lg shadow-primary/5">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-16 text-center font-semibold">排名</TableHead>
              <TableHead className="w-16 text-center font-semibold">趋势</TableHead>
              <TableHead className="w-28">缩略图</TableHead>
              <TableHead className="min-w-[200px]">歌曲名称</TableHead>
              <TableHead className="w-48">频道</TableHead>
              <TableHead 
                className={`w-32 text-right ${sortableHeaderClass("views")}`}
                onClick={() => handleSort("views")}
              >
                <div className="flex items-center justify-end gap-1">
                  <Eye className="h-4 w-4" />
                  观看
                  <SortIcon field="views" />
                </div>
              </TableHead>
              <TableHead 
                className={`w-28 text-right ${sortableHeaderClass("likes")}`}
                onClick={() => handleSort("likes")}
              >
                <div className="flex items-center justify-end gap-1">
                  <ThumbsUp className="h-4 w-4" />
                  点赞
                  <SortIcon field="likes" />
                </div>
              </TableHead>
              <TableHead 
                className={`w-28 text-right ${sortableHeaderClass("comments")}`}
                onClick={() => handleSort("comments")}
              >
                <div className="flex items-center justify-end gap-1">
                  <MessageSquare className="h-4 w-4" />
                  评论
                  <SortIcon field="comments" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedVideos.map((video, index) => (
              <TableRow key={video.id} className="group">
                <TableCell className="text-center">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary mx-auto">
                    {getRank(index)}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  {video.rankChange !== undefined ? (
                    <div className="flex justify-center">
                      <TrendIndicator rankChange={video.rankChange} />
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="rounded-xl border bg-card p-4">
          <PaginationControls />
        </div>
      )}
    </div>
  );
}
