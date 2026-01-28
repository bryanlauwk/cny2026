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

// Helper function to add delay between requests
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    if (!YOUTUBE_API_KEY) {
      throw new Error("YOUTUBE_API_KEY is not configured");
    }

    // Optimized search queries - focused on high-yield Malaysian CNY terms
    // Reduced to 20 queries to stay within quota while maximizing coverage
    const searchQueries = [
      // Primary Malaysian CNY queries (highest yield)
      "新年歌 2026 马来西亚",
      "贺岁歌曲 2026 大马",
      "CNY 2026 Malaysia",
      "astro 新年歌 2026",
      "988 贺岁 2026",
      "MY Astro CNY 2026",
      "马来西亚 贺岁MV 2026",
      "大马新年歌曲 2026",
      // Malaysian CNY Artists (consolidated)
      "钟盛忠 2026 新年",
      "小薇 龚柯允 2026",
      "四叶草 Joyce Chu 2026",
      "王雪晶 Crystal 2026",
      "M-Girls 巧千金 2026",
      "阿牛 黄一飞 2026",
      "八大巨星 2026 贺岁",
      "3P 2026 新年歌",
      // Malaysian Labels (consolidated)
      "Global Music Malaysia 2026 CNY",
      "南方唱片 2026 新年",
      "红人 Red People 2026 CNY",
      "melody 电台 2026 新年",
    ];

    const allVideos: Map<string, YouTubeVideo> = new Map();
    let queryErrors = 0;

    // Process queries sequentially with delay to avoid rate limiting
    for (const query of searchQueries) {
      let pageToken: string | undefined = undefined;
      let pagesSearched = 0;
      const maxPages = 2; // Fetch up to 2 pages (100 results) per query
      
      while (pagesSearched < maxPages) {
        try {
          const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
          searchUrl.searchParams.set("part", "snippet");
          searchUrl.searchParams.set("q", query);
          searchUrl.searchParams.set("type", "video");
          searchUrl.searchParams.set("maxResults", "50");
          searchUrl.searchParams.set("order", "viewCount");
          searchUrl.searchParams.set("publishedAfter", "2025-10-01T00:00:00Z"); // Include late 2025 releases
          searchUrl.searchParams.set("regionCode", "MY");
          searchUrl.searchParams.set("key", YOUTUBE_API_KEY);
          
          if (pageToken) {
            searchUrl.searchParams.set("pageToken", pageToken);
          }

          const searchResponse = await fetch(searchUrl.toString());
          
          if (!searchResponse.ok) {
            const errorBody = await searchResponse.text();
            console.error(`Search failed for query: ${query}, status: ${searchResponse.status}, error: ${errorBody}`);
            queryErrors++;
            break;
          }

          const searchData = await searchResponse.json();
          const items: YouTubeSearchItem[] = searchData.items || [];
          
          // Get next page token for pagination
          pageToken = searchData.nextPageToken;
          pagesSearched++;

          // Get video IDs for statistics lookup
          const videoIds = items.map((item) => item.id.videoId).filter(Boolean);
          
          if (videoIds.length === 0) {
            if (!pageToken) break;
            continue;
          }

          // Fetch statistics for these videos
          const statsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
          statsUrl.searchParams.set("part", "statistics");
          statsUrl.searchParams.set("id", videoIds.join(","));
          statsUrl.searchParams.set("key", YOUTUBE_API_KEY);

          const statsResponse = await fetch(statsUrl.toString());
          
          if (!statsResponse.ok) {
            console.error(`Stats fetch failed, status: ${statsResponse.status}`);
            if (!pageToken) break;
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
          
          // Stop pagination if no more pages
          if (!pageToken) break;
          
          // Small delay between pagination requests
          await delay(100);
        } catch (err) {
          console.error(`Error processing query ${query}:`, err);
          queryErrors++;
          break;
        }
      }
      
      // Delay between different queries to avoid rate limiting
      await delay(50);
    }

    console.log(`Processed ${searchQueries.length} queries with ${queryErrors} errors, found ${allVideos.size} unique videos`);

    // Filter for Malaysian CNY songs only
    const excludeKeywords = [
      "fireworks", "countdown", "parade", "BBC", "NBC", "ABC", "CBS", "news", 
      "live stream", "London", "Beijing", "Sydney", "Times Square", "New York", 
      "celebration", "documentary", "vlog", "reaction", "tutorial", "cover by",
      "karaoke version", "instrumental"
    ];
    
    const hasChinese = (text: string) => /[\u4e00-\u9fff]/.test(text);
    const includeKeywords = [
      "CNY", "新年", "賀歲", "贺岁", "春节", "恭喜", "发财", "红包",
      "Malaysia", "大马", "马来西亚", "Astro", "988", "八大巨星",
      "M-Girls", "巧千金", "四叶草", "钟盛忠", "王雪晶", "小薇", "龚柯允"
    ];
    
    const filteredVideos = Array.from(allVideos.values()).filter(video => {
      const titleLower = video.title.toLowerCase();
      const channelLower = video.channelTitle.toLowerCase();
      
      // Exclude if title contains any exclusion keyword
      if (excludeKeywords.some(kw => titleLower.includes(kw.toLowerCase()))) {
        return false;
      }
      
      // Include if has Chinese characters OR matches include keywords
      const hasChineseChars = hasChinese(video.title);
      const matchesInclude = includeKeywords.some(kw => 
        video.title.includes(kw) || video.channelTitle.includes(kw)
      );
      
      return hasChineseChars || matchesInclude;
    });

    // Sort by views descending
    const videos = filteredVideos.sort((a, b) => b.viewCount - a.viewCount);

    console.log(`Final filtered count: ${videos.length} Malaysian CNY songs`);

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
