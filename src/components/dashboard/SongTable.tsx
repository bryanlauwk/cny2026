import { useMemo, useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Play } from "lucide-react";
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
import { VideoPreviewDialog } from "./VideoPreviewDialog";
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
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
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
    setCurrentPage(1);
  };

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setCurrentPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "desc" 
      ? <ChevronDown className="h-3.5 w-3.5" />
      : <ChevronUp className="h-3.5 w-3.5" />;
  };

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-1.5 text-sm transition-colors ${
        sortField === field
          ? "text-foreground font-medium"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
      <SortIcon field={field} />
    </button>
  );

  const sortableHeaderClass = (field: SortField) =>
    `cursor-pointer select-none transition-colors hover:text-foreground ${
      sortField === field ? "text-foreground" : ""
    }`;

  const getRank = (index: number) => (currentPage - 1) * pageSize + index + 1;

  // Pagination controls
  const PaginationControls = () => {
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, sortedVideos.length);

    return (
      <div className={`flex items-center justify-between gap-4 ${isMobile ? 'flex-col' : ''}`}>
        <p className="text-sm text-muted-foreground tabular-nums">
          {startItem}–{endItem} / {sortedVideos.length}
        </p>

        <div className="flex items-center gap-2">
          {!isMobile && (
            <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
              <SelectTrigger className="h-8 w-[72px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map(size => (
                  <SelectItem key={size} value={String(size)}>{size} 条</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <span className="min-w-[4rem] text-center text-sm tabular-nums text-muted-foreground">
              {currentPage} / {totalPages}
            </span>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {isMobile && (
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="h-8 w-full text-xs">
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

  // Mobile card layout
  if (isMobile) {
    return (
      <div className="space-y-6">
        {/* Sort controls */}
        <div className="flex items-center justify-between border-b pb-4">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">排序</span>
          <div className="flex items-center gap-4">
            <SortButton field="views" label="观看" />
            <SortButton field="likes" label="点赞" />
            <SortButton field="comments" label="评论" />
          </div>
        </div>

        {/* Card list */}
        <div className="space-y-4">
          {paginatedVideos.map((video, index) => (
            <article
              key={video.id}
              className="group cursor-pointer active:bg-accent/50 rounded-lg p-2 -mx-2 transition-colors"
              onClick={() => setSelectedVideo(video)}
            >
              <div className="flex gap-4">
                {/* Rank */}
                <div className="flex flex-col items-center gap-1 pt-1">
                  <span className="text-2xl font-light tabular-nums text-muted-foreground">
                    {getRank(index)}
                  </span>
                  {video.rankChange !== undefined && (
                    <TrendIndicator rankChange={video.rankChange} compact />
                  )}
                </div>

                {/* Thumbnail with play overlay */}
                <div className="w-28 flex-shrink-0 overflow-hidden rounded relative">
                  <AspectRatio ratio={16 / 9}>
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </AspectRatio>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <Play className="h-6 w-6 text-white fill-white" />
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-sm font-medium leading-snug">
                    {video.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {video.channelTitle}
                  </p>
                  {video.sponsors && video.sponsors.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {video.sponsors.map(brand => (
                        <span 
                          key={brand}
                          className="inline-block px-1.5 py-0.5 text-[10px] bg-accent rounded text-muted-foreground"
                        >
                          {brand}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="tabular-nums">{formatNumber(video.viewCount)} 观看</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pt-4 border-t">
            <PaginationControls />
          </div>
        )}

        {/* Video Preview Dialog */}
        <VideoPreviewDialog
          video={selectedVideo}
          open={!!selectedVideo}
          onOpenChange={(open) => !open && setSelectedVideo(null)}
        />
      </div>
    );
  }

  // Desktop table layout
  return (
    <div className="space-y-6">
      <Table>
        <TableHeader>
          <TableRow className="border-b-0 hover:bg-transparent">
            <TableHead className="w-16 text-center text-xs uppercase tracking-wider font-normal text-muted-foreground">#</TableHead>
            <TableHead className="w-12"></TableHead>
            <TableHead className="w-32"></TableHead>
            <TableHead className="text-xs uppercase tracking-wider font-normal text-muted-foreground">歌曲</TableHead>
            <TableHead className="w-28 text-xs uppercase tracking-wider font-normal text-muted-foreground">品牌</TableHead>
            <TableHead 
              className={`w-28 text-right text-xs uppercase tracking-wider font-normal ${sortableHeaderClass("views")}`}
              onClick={() => handleSort("views")}
            >
              <div className="flex items-center justify-end gap-1">
                观看
                <SortIcon field="views" />
              </div>
            </TableHead>
            <TableHead 
              className={`w-24 text-right text-xs uppercase tracking-wider font-normal ${sortableHeaderClass("likes")}`}
              onClick={() => handleSort("likes")}
            >
              <div className="flex items-center justify-end gap-1">
                点赞
                <SortIcon field="likes" />
              </div>
            </TableHead>
            <TableHead 
              className={`w-24 text-right text-xs uppercase tracking-wider font-normal ${sortableHeaderClass("comments")}`}
              onClick={() => handleSort("comments")}
            >
              <div className="flex items-center justify-end gap-1">
                评论
                <SortIcon field="comments" />
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedVideos.map((video, index) => (
            <TableRow 
              key={video.id} 
              className="group border-b border-border/50 hover:bg-accent/30 transition-colors cursor-pointer"
              onClick={() => setSelectedVideo(video)}
            >
              <TableCell className="text-center">
                <span className="text-xl font-light tabular-nums text-muted-foreground group-hover:text-foreground transition-colors">
                  {getRank(index)}
                </span>
              </TableCell>
              <TableCell>
                {video.rankChange !== undefined ? (
                  <TrendIndicator rankChange={video.rankChange} />
                ) : (
                  <span className="text-muted-foreground/50">·</span>
                )}
              </TableCell>
              <TableCell>
                <div className="w-28 overflow-hidden rounded relative">
                  <AspectRatio ratio={16 / 9}>
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </AspectRatio>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="h-8 w-8 text-white fill-white" />
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="line-clamp-1 font-medium leading-tight group-hover:text-primary transition-colors">
                    {video.title}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {video.channelTitle}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                {video.sponsors && video.sponsors.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {video.sponsors.map(brand => (
                      <span 
                        key={brand}
                        className="inline-block px-2 py-0.5 text-xs bg-accent rounded-full text-muted-foreground"
                      >
                        {brand}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted-foreground/30">—</span>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums font-medium">
                {formatNumber(video.viewCount)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatNumber(video.likeCount)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatNumber(video.commentCount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-4 border-t">
          <PaginationControls />
        </div>
      )}

      {/* Video Preview Dialog */}
      <VideoPreviewDialog
        video={selectedVideo}
        open={!!selectedVideo}
        onOpenChange={(open) => !open && setSelectedVideo(null)}
      />
    </div>
  );
}
