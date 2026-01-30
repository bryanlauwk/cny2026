import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  rankChange?: number | null; // positive = moved up, negative = moved down, 0 = same, null = new
  sponsors?: string[]; // 赞助品牌列表
}

interface YouTubeResponse {
  videos: YouTubeVideo[];
  lastUpdated: string;
  totalVideos: number;
  fromCache: boolean;
}

export function useYouTubeVideos() {
  return useQuery<YouTubeResponse>({
    queryKey: ["youtube-cny-songs"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("youtube-cny-songs");
      
      if (error) {
        throw new Error(error.message);
      }
      
      return data;
    },
    refetchInterval: 12 * 60 * 60 * 1000, // Auto-refresh every 12 hours
    staleTime: 6 * 60 * 60 * 1000, // Consider data stale after 6 hours
  });
}
