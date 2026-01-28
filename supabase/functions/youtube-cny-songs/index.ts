import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
}

interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails: { medium: { url: string } };
    publishedAt: string;
  };
}

interface YouTubeVideoStats {
  id: string;
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    if (!YOUTUBE_API_KEY) {
      throw new Error("YOUTUBE_API_KEY is not configured");
    }

    // Search queries for Malaysian CNY 2026 songs - expanded for more coverage
    const searchQueries = [
      "CNY 2026 Malaysia song",
      "新年歌 2026 马来西亚",
      "賀歲歌曲 2026 大马",
      "2026 chinese new year song malaysia",
      "astro CNY 2026",
      "988 新年歌 2026",
      "马年新年歌 2026",
      "贺岁专辑 2026 马来西亚",
      "MY Astro 贺岁 2026",
      "大马新年歌 2026",
      "新年快乐 2026 MV 马来西亚",
      "马来西亚 贺岁MV 2026",
      "CNY MV 2026 Malaysia",
      "chinese new year 2026 MV malaysia",
    ];

    const allVideos: Map<string, YouTubeVideo> = new Map();

    // Search for videos with each query
    for (const query of searchQueries) {
      const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
      searchUrl.searchParams.set("part", "snippet");
      searchUrl.searchParams.set("q", query);
      searchUrl.searchParams.set("type", "video");
      searchUrl.searchParams.set("maxResults", "50");
      searchUrl.searchParams.set("order", "viewCount");
      searchUrl.searchParams.set("publishedAfter", "2026-01-01T00:00:00Z");
      searchUrl.searchParams.set("regionCode", "MY");
      searchUrl.searchParams.set("key", YOUTUBE_API_KEY);

      const searchResponse = await fetch(searchUrl.toString());
      if (!searchResponse.ok) {
        console.error(`Search failed for query: ${query}`);
        continue;
      }

      const searchData = await searchResponse.json();
      const items: YouTubeSearchItem[] = searchData.items || [];

      // Get video IDs for statistics lookup
      const videoIds = items.map((item) => item.id.videoId).filter(Boolean);
      
      if (videoIds.length === 0) continue;

      // Fetch statistics for these videos
      const statsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
      statsUrl.searchParams.set("part", "statistics");
      statsUrl.searchParams.set("id", videoIds.join(","));
      statsUrl.searchParams.set("key", YOUTUBE_API_KEY);

      const statsResponse = await fetch(statsUrl.toString());
      if (!statsResponse.ok) {
        console.error(`Stats fetch failed for videos`);
        continue;
      }

      const statsData = await statsResponse.json();
      const statsMap = new Map<string, YouTubeVideoStats>();
      
      for (const stat of statsData.items || []) {
        statsMap.set(stat.id, stat);
      }

      // Combine search results with statistics
      for (const item of items) {
        const videoId = item.id.videoId;
        if (!videoId || allVideos.has(videoId)) continue;

        const stats = statsMap.get(videoId);
        
        allVideos.set(videoId, {
          id: videoId,
          title: item.snippet.title,
          channelTitle: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.medium.url,
          publishedAt: item.snippet.publishedAt,
          viewCount: parseInt(stats?.statistics?.viewCount || "0", 10),
          likeCount: parseInt(stats?.statistics?.likeCount || "0", 10),
          commentCount: parseInt(stats?.statistics?.commentCount || "0", 10),
        });
      }
    }

    // Filter for Malaysian CNY songs only
    const excludeKeywords = [
      "fireworks", "countdown", "parade", "BBC", "NBC", "news", "live stream",
      "London", "Beijing", "Sydney", "Times Square", "New York", "celebration"
    ];
    
    const hasChinese = (text: string) => /[\u4e00-\u9fff]/.test(text);
    const includeKeywords = ["CNY", "新年", "賀歲", "Malaysia", "大马", "马来西亚", "Astro", "988", "贺岁", "春节"];
    
    const filteredVideos = Array.from(allVideos.values()).filter(video => {
      const title = video.title.toLowerCase();
      const channelTitle = video.channelTitle.toLowerCase();
      
      // Exclude if title contains any exclusion keyword
      if (excludeKeywords.some(kw => title.includes(kw.toLowerCase()))) {
        return false;
      }
      
      // Include if has Chinese characters OR matches include keywords
      const hasChineseChars = hasChinese(video.title);
      const matchesInclude = includeKeywords.some(kw => 
        video.title.includes(kw) || video.channelTitle.includes(kw)
      );
      
      return hasChineseChars || matchesInclude;
    });

    // Sort by views
    const videos = filteredVideos.sort(
      (a, b) => b.viewCount - a.viewCount
    );

    return new Response(
      JSON.stringify({ 
        videos, 
        lastUpdated: new Date().toISOString(),
        totalVideos: videos.length 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: unknown) {
    console.error("Error fetching YouTube data:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
