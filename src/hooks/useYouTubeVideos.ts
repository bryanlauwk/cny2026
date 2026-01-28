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
}

interface YouTubeResponse {
  videos: YouTubeVideo[];
  lastUpdated: string;
  totalVideos: number;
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
    refetchInterval: 6 * 60 * 60 * 1000, // Auto-refresh every 6 hours
    staleTime: 3 * 60 * 60 * 1000, // Consider data stale after 3 hours
  });
}
