import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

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
  rankChange?: number | null;
  sponsors?: string[];
}

// 品牌关键词映射
const BRAND_KEYWORDS: Record<string, string> = {
  "zus": "ZUS Coffee",
  "zus coffee": "ZUS Coffee",
  "亚发": "亚发白咖啡",
  "ah huat": "亚发白咖啡",
  "old town": "Old Town",
  "益昌": "益昌老街",
  "loong kee": "Loong Kee",
  "龙记": "Loong Kee",
  "mamee": "Mamee",
  "maggi": "Maggi",
  "gardenia": "Gardenia",
  "watson": "Watsons",
  "watsons": "Watsons",
  "guardian": "Guardian",
  "aeon": "AEON",
  "mr diy": "MR DIY",
  "maybank": "Maybank",
  "public bank": "Public Bank",
  "cimb": "CIMB",
  "rhb": "RHB",
  "maxis": "Maxis",
  "celcom": "Celcom",
  "digi": "Digi",
  "unifi": "Unifi",
  "shopee": "Shopee",
  "pizza hut": "Pizza Hut",
  "pizzahut": "Pizza Hut",
  "aiken": "Aiken",
  "金爷爷": "金爷爷",
  "金爺爺": "金爷爷",
  "jin ye ye": "金爷爷",
  "astro": "Astro",
  "nescafe": "Nescafe",
  "雀巢咖啡": "Nescafe",
  "lalamove": "Lalamove",
  "啦啦快送": "Lalamove",
  "petronas": "Petronas",
  "yeo's": "Yeo's",
  "f&n": "F&N",
  "dutch lady": "Dutch Lady",
};

const KNOWN_SPONSORS: Record<string, string[]> = {};

function detectSponsors(videoId: string, title: string, channelTitle: string): string[] {
  if (KNOWN_SPONSORS[videoId]) {
    return KNOWN_SPONSORS[videoId];
  }
  
  const searchText = `${title} ${channelTitle}`.toLowerCase();
  const detected = new Set<string>();
  
  for (const [keyword, brand] of Object.entries(BRAND_KEYWORDS)) {
    if (searchText.includes(keyword.toLowerCase())) {
      detected.add(brand);
    }
  }
  
  return Array.from(detected);
}

interface CachedSong {
  id: string;
  title: string;
  channel_title: string;
  thumbnail: string;
  published_at: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  previous_rank: number | null;
}

function createSupabaseClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return createClient(supabaseUrl, supabaseServiceKey);
}

// Fetch cached videos from database
async function fetchFromCache(): Promise<{ videos: YouTubeVideo[]; lastUpdated: string | null }> {
  const supabase = createSupabaseClient();

  const { data: songs, error: songsError } = await supabase
    .from("cny_songs")
    .select("*")
    .order("view_count", { ascending: false });

  if (songsError) {
    console.error("Error fetching cached songs:", songsError);
    return { videos: [], lastUpdated: null };
  }

  const { data: meta, error: metaError } = await supabase
    .from("cache_metadata")
    .select("last_updated")
    .eq("id", "cny_songs")
    .maybeSingle();

  if (metaError) {
    console.error("Error fetching cache metadata:", metaError);
  }

  const videos: YouTubeVideo[] = (songs || []).map((s: CachedSong, index: number) => {
    const currentRank = index + 1;
    let rankChange: number | null = null;

    if (s.previous_rank !== null) {
      rankChange = s.previous_rank - currentRank;
    }

    return {
      id: s.id,
      title: s.title,
      channelTitle: s.channel_title,
      thumbnail: s.thumbnail,
      publishedAt: s.published_at,
      viewCount: s.view_count,
      likeCount: s.like_count,
      commentCount: s.comment_count,
      rankChange,
      sponsors: detectSponsors(s.id, s.title, s.channel_title),
    };
  });

  return {
    videos,
    lastUpdated: meta?.last_updated || null,
  };
}

// 排行榜已冻结 — 直接返回缓存数据
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const cached = await fetchFromCache();

    return new Response(
      JSON.stringify({
        videos: cached.videos,
        lastUpdated: cached.lastUpdated,
        totalVideos: cached.videos.length,
        fromCache: true,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
