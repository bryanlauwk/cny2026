import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const ALLOWED_ORIGINS = [
  "https://cny2026.lovable.app",
  "http://localhost:8080",
  "http://localhost:5173",
];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
  };
}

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
  // 咖啡/饮料
  "zus": "ZUS Coffee",
  "zus coffee": "ZUS Coffee",
  "亚发": "亚发白咖啡",
  "ah huat": "亚发白咖啡",
  "old town": "Old Town",
  "益昌": "益昌老街",
  
  // 食品
  "loong kee": "Loong Kee",
  "龙记": "Loong Kee",
  "mamee": "Mamee",
  "maggi": "Maggi",
  "gardenia": "Gardenia",
  
  // 零售
  "watson": "Watsons",
  "watsons": "Watsons",
  "guardian": "Guardian",
  "aeon": "AEON",
  "mr diy": "MR DIY",
  
  // 银行/金融
  "maybank": "Maybank",
  "public bank": "Public Bank",
  "cimb": "CIMB",
  "rhb": "RHB",
  
  // 电信
  "maxis": "Maxis",
  "celcom": "Celcom",
  "digi": "Digi",
  "unifi": "Unifi",
  
  // 电商
  "shopee": "Shopee",
  
  // 餐饮
  "pizza hut": "Pizza Hut",
  "pizzahut": "Pizza Hut",
  
  // 护肤/美容
  "aiken": "Aiken",
  
  // 本地艺人/品牌
  "金爷爷": "金爷爷",
  "金爺爺": "金爷爷",
  "jin ye ye": "金爷爷",
  
  // 媒体/娱乐
  "astro": "Astro",
  
  // 咖啡/饮料（补充）
  "nescafe": "Nescafe",
  "雀巢咖啡": "Nescafe",
  
  // 物流/服务
  "lalamove": "Lalamove",
  "啦啦快送": "Lalamove",
  
  // 其他
  "petronas": "Petronas",
  "yeo's": "Yeo's",
  "f&n": "F&N",
  "dutch lady": "Dutch Lady",
};

// 已知视频的精确品牌映射
const KNOWN_SPONSORS: Record<string, string[]> = {
  // 可根据实际情况添加
};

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

// Helper function to add delay between requests
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Create Supabase client for caching
function createSupabaseClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  return createClient(supabaseUrl, supabaseServiceKey);
}

// Get current rankings from database
async function getCurrentRankings(): Promise<Map<string, number>> {
  const supabase = createSupabaseClient();
  const rankMap = new Map<string, number>();

  const { data: songs, error } = await supabase
    .from("cny_songs")
    .select("id, view_count")
    .order("view_count", { ascending: false });

  if (error) {
    console.error("Error fetching current rankings:", error);
    return rankMap;
  }

  // Assign ranks based on current view count order
  (songs || []).forEach((song, index) => {
    rankMap.set(song.id, index + 1);
  });

  return rankMap;
}

// Save videos to database cache with rank tracking
async function saveToCache(videos: YouTubeVideo[], previousRanks: Map<string, number>): Promise<void> {
  const supabase = createSupabaseClient();
  
  // Transform videos for database format, including the new rank as previous_rank
  const dbVideos = videos.map((v, index) => ({
    id: v.id,
    title: v.title,
    channel_title: v.channelTitle,
    thumbnail: v.thumbnail,
    published_at: v.publishedAt,
    view_count: v.viewCount,
    like_count: v.likeCount,
    comment_count: v.commentCount,
    previous_rank: index + 1, // Store current rank for next comparison
    updated_at: new Date().toISOString(),
  }));

  // Upsert videos in batches of 100
  for (let i = 0; i < dbVideos.length; i += 100) {
    const batch = dbVideos.slice(i, i + 100);
    const { error } = await supabase
      .from("cny_songs")
      .upsert(batch, { onConflict: "id" });
    
    if (error) {
      console.error("Error saving batch to cache:", error);
    }
  }

  // Update cache metadata
  const { error: metaError } = await supabase
    .from("cache_metadata")
    .upsert({ id: "cny_songs", last_updated: new Date().toISOString() }, { onConflict: "id" });

  if (metaError) {
    console.error("Error updating cache metadata:", metaError);
  }

  console.log(`Cached ${videos.length} videos to database`);
}

// Fetch cached videos from database
async function fetchFromCache(): Promise<{ videos: YouTubeVideo[]; lastUpdated: string | null }> {
  const supabase = createSupabaseClient();

  // Fetch all cached songs with previous_rank
  const { data: songs, error: songsError } = await supabase
    .from("cny_songs")
    .select("*")
    .order("view_count", { ascending: false });

  if (songsError) {
    console.error("Error fetching cached songs:", songsError);
    return { videos: [], lastUpdated: null };
  }

  // Fetch cache metadata
  const { data: meta, error: metaError } = await supabase
    .from("cache_metadata")
    .select("last_updated")
    .eq("id", "cny_songs")
    .maybeSingle();

  if (metaError) {
    console.error("Error fetching cache metadata:", metaError);
  }

  // Transform database format to API format with rank change calculation
  const videos: YouTubeVideo[] = (songs || []).map((s: CachedSong, index: number) => {
    const currentRank = index + 1;
    let rankChange: number | null = null;

    if (s.previous_rank !== null) {
      rankChange = s.previous_rank - currentRank; // Positive = improved, negative = dropped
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

// Check if error is quota exceeded
function isQuotaExceeded(errorBody: string): boolean {
  return errorBody.includes("quotaExceeded") || errorBody.includes("dailyLimitExceeded");
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    if (!YOUTUBE_API_KEY) {
      throw new Error("YOUTUBE_API_KEY is not configured");
    }

    // Get current rankings before fetching new data
    const previousRanks = await getCurrentRankings();

    // Optimized search queries - expanded for ~400 Malaysian CNY songs
    const searchQueries = [
      // 核心马来西亚新年歌搜索
      "新年歌 2026 马来西亚",
      "贺岁歌曲 2026 大马",
      "CNY 2026 Malaysia",
      "马来西亚 贺岁MV 2026",
      "大马新年歌曲 2026",
      "马来西亚新年歌 2026",
      "2026 贺岁专辑 马来西亚",
      
      // 电视台/电台
      "astro 新年歌 2026",
      "988 贺岁 2026",
      "MY Astro CNY 2026",
      "melody 电台 2026 新年",
      "one fm 新年歌 2026",
      "988 新年 2026",
      "8TV 新年 2026",
      "NTV7 贺岁 2026",
      "Astro小太阳 2026",
      "AEC新年 2026",
      
      // 经典艺人
      "钟盛忠 2026 新年",
      "小薇 龚柯允 2026",
      "四叶草 Joyce Chu 2026",
      "王雪晶 Crystal 2026",
      "M-Girls 巧千金 2026",
      "阿牛 黄一飞 2026",
      "八大巨星 2026 贺岁",
      "庄群施 2026 新年",
      "queenzy 2026 cny",
      "Angeline阿妮 2026",
      "Lavender 2026 CNY",
      "韩晓嗳 2026 新年",
      "刘汉杰 2026 贺岁",
      "曾洁钰 2026 新年",
      "李佩玲 2026 贺岁",
      "郑斌彦 2026 新年",
      "陈芷晴 2026 CNY",
      "翁航中 2026 新年",
      "颜慧萍 2026 贺岁",
      "黄若熙 2026 新年",
      "Priscilla Abby 2026 CNY",
      "Z-Chen 2026 新年",
      "AmberAir 2026 CNY",
      
      // 新生代/团体
      "3P 2026 新年歌",
      "BBK 2026 贺岁",
      "BBK Network 2026",
      "1119 triple1nine 2026",
      "培永 2026 新年",
      "pui yong cny 2026",
      "金爷爷 2026 新年",
      "Jin Ye Ye 2026 CNY",
      "就是你 2026",
      
      // 唱片公司
      "Global Music Malaysia 2026 CNY",
      "南方唱片 2026 新年",
      "红人 Red People 2026 CNY",
      "J-Musics 2026 新年歌",
      "Star Planet 2026 CNY",
      "Rock Records Malaysia 2026",
      
      // 学校/机构
      "学校 新年歌 2026 马来西亚",
      "华小 贺岁 2026",
      "班兰华小 新年",
      "班兰华小 2026",
      "sjkc cny song 2026",
      "华文学校 新年歌 2026",
      "华小合唱团 2026",
      "新年贺不玩",
      "Nonstop CNY",
      
      // 地区搜索
      "柔佛 新年歌 2026",
      "Johor CNY song 2026",
      "新山 贺岁 2026",
      "JB 新年歌 2026",
      "槟城 新年歌 2026",
      "Penang CNY 2026",
      "吉隆坡 贺岁 2026",
      "KL CNY song 2026",
      "怡保 新年歌 2026",
      "马六甲 贺岁 2026",
      "砂拉越 新年歌 2026",
      "沙巴 贺岁 2026",
      "霹雳 新年歌 2026",
      "雪兰莪 贺岁 2026",
      
      // 品牌合作
      "Yeo's CNY 2026 Malaysia",
      "Petronas 新年 2026",
      "Shopee CNY 2026 Malaysia",
      "Watsons 新年 2026",
      "ZUS Coffee CNY 2026",
      "Astro贺岁MV 2026",
      
      // 蛇年专属
      "蛇年 新年歌 2026 马来西亚",
      "Year of Snake CNY song Malaysia 2026",
      "蛇年吉祥 2026",
      "金蛇献瑞 2026",
      
      // 歌曲类型
      "新年舞曲 2026 马来西亚",
      "贺岁快歌 2026",
      "新春慢歌 2026 大马",
      "儿童新年歌 2026 马来西亚",
      "新年童谣 2026",
      
      // 通用搜索
      "Malaysian Chinese New Year song 2026",
      "lagu tahun baru cina 2026 malaysia",
      "Malaysia CNY MV 2026",
      "大马贺岁MV 2026",
      "马年新年歌 2026",
      
      // 热门关键词
      "都拿拿 2026",
      "Money Happy 2026",
      "恭喜发财 2026 马来西亚",
      "财神到 2026 大马",
      "红包拿来 2026",
      "新年快乐 2026 马来西亚",
      
      // === 媒体/报章 ===
      "南洋商报 新年歌 2026",
      "马力马力Home 2026",
      "dmcGO 贺岁 2026",
      "星洲日报 新年 2026",
      "中国报 贺岁 2026",
      "TVBI 新年 2026",
      "呢个新年好紧要 2026",
      
      // === 学校 - 扩展 ===
      "育民小学 新年歌 2026",
      "SJKC Yok Bin CNY 2026",
      "务德华小 贺岁 2026",
      "坤成中学 新年 2026",
      "尊孔中学 贺岁 2026",
      "宽柔中学 新年歌 2026",
      "钟灵中学 贺岁 2026",
      "韩江中学 新年 2026",
      "培风中学 贺岁 2026",
      "循人中学 新年歌 2026",
      "独中 贺岁 2026",
      "华小合唱团 新年歌 2026",
      
      // === 特定歌曲名称 ===
      "来马过新年 2026",
      "福气马上来 2026",
      "小妹祝你发大财 2026",
      "健康过好年 2026",
      "幸福密码 2026",
      
      // === 艺人搜索 ===
      "韩晓嗳 新年 2026",
      "Bingyen 贺岁 2026",
      "郑源隆 新年歌 2026",
      "黄明志 新年 2026",
      "小凤凤 贺岁 2026",
      "谢采妘 新年 2026",
      "龙飘飘 贺岁 2026",
      "刘珺儿 新年 2026",
    ];

    const allVideos: Map<string, YouTubeVideo> = new Map();
    let queryErrors = 0;
    let quotaExceeded = false;

    // Process queries sequentially with delay to avoid rate limiting
    for (const query of searchQueries) {
      if (quotaExceeded) break;

      let pageToken: string | undefined = undefined;
      let pagesSearched = 0;
      const maxPages = 1; // 优化配额：从 3 降至 1，每日刷新消耗约 6,000 单位
      
      while (pagesSearched < maxPages) {
        try {
          const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
          searchUrl.searchParams.set("part", "snippet");
          searchUrl.searchParams.set("q", query);
          searchUrl.searchParams.set("type", "video");
          searchUrl.searchParams.set("maxResults", "50");
          searchUrl.searchParams.set("order", "viewCount");
          searchUrl.searchParams.set("publishedAfter", "2025-09-01T00:00:00Z");
          searchUrl.searchParams.set("regionCode", "MY");
          searchUrl.searchParams.set("key", YOUTUBE_API_KEY);
          
          if (pageToken) {
            searchUrl.searchParams.set("pageToken", pageToken);
          }

          const searchResponse = await fetch(searchUrl.toString());
          
          if (!searchResponse.ok) {
            const errorBody = await searchResponse.text();
            console.error(`Search failed for query: ${query}, status: ${searchResponse.status}, error: ${errorBody}`);
            
            if (isQuotaExceeded(errorBody)) {
              console.log("YouTube API quota exceeded, falling back to cache");
              quotaExceeded = true;
              break;
            }
            
            queryErrors++;
            break;
          }

          const searchData = await searchResponse.json();
          const items: YouTubeSearchItem[] = searchData.items || [];
          
          pageToken = searchData.nextPageToken;
          pagesSearched++;

          const videoIds = items.map((item) => item.id.videoId).filter(Boolean);
          
          if (videoIds.length === 0) {
            if (!pageToken) break;
            continue;
          }

          const statsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
          statsUrl.searchParams.set("part", "statistics");
          statsUrl.searchParams.set("id", videoIds.join(","));
          statsUrl.searchParams.set("key", YOUTUBE_API_KEY);

          const statsResponse = await fetch(statsUrl.toString());
          
          if (!statsResponse.ok) {
            const errorBody = await statsResponse.text();
            console.error(`Stats fetch failed, status: ${statsResponse.status}`);
            
            if (isQuotaExceeded(errorBody)) {
              quotaExceeded = true;
              break;
            }
            
            if (!pageToken) break;
            continue;
          }

          const statsData = await statsResponse.json();
          const statsMap = new Map<string, YouTubeVideoStats>();
          
          for (const stat of statsData.items || []) {
            statsMap.set(stat.id, stat);
          }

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
          
          if (!pageToken) break;
          await delay(100);
        } catch (err) {
          console.error(`Error processing query ${query}:`, err);
          queryErrors++;
          break;
        }
      }
      
      await delay(50);
    }

    // If quota exceeded and no videos fetched, return cached data
    if (quotaExceeded && allVideos.size === 0) {
      console.log("Returning cached data due to quota exceeded");
      const cached = await fetchFromCache();
      
      return new Response(
        JSON.stringify({
          videos: cached.videos,
          lastUpdated: cached.lastUpdated || new Date().toISOString(),
          totalVideos: cached.videos.length,
          fromCache: true,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log(`Processed ${searchQueries.length} queries with ${queryErrors} errors, found ${allVideos.size} unique videos`);

    // === FILTERING CONFIGURATION ===
    
    // Expanded exclude keywords for better filtering
    const excludeKeywords = [
      // 跨年晚会
      "跨年", "晚会", "演唱会", "春晚", "春节联欢", "联欢晚会",
      "卫视", "湖南卫视", "浙江卫视", "江苏卫视", "东方卫视", "北京卫视",
      "cctv", "央视", "直播", "live concert", "countdown concert", 
      "new year eve", "gala", "countdown party",
      "新年城",  // 台北新年城等活动
      
      // 非马来西亚地区（繁简体）
      "台湾", "臺灣", "台北", "臺北", "taipei",
      "香港", "singapore countdown", "hong kong", "taiwan",
      "中国春晚", "北京", "上海", "广州", "深圳",
      
      // 东南亚其他国家
      "indonesia", "jakarta", "印尼", "雅加达",
      "thailand", "bangkok", "泰国", "曼谷", "ไทย",
      "vietnam", "hanoi", "越南", "河内", "việt nam",
      "philippines", "manila", "菲律宾", "马尼拉",
      "浙江", "江苏", "湖南", "四川", "山东",  // 中国省份
      
      // 原有国际
      "fireworks", "parade", "bbc", "nbc", "abc", "cbs", "news",
      "london", "beijing", "sydney", "times square", "new york",
      
      // 品牌广告（保留 shopee 和 pizza hut 赞助的新年歌曲）
      "mcdonald", "kfc", "lazada", 
      "广告", "advertisement", "commercial", "promo",
      
      // 低质量内容
      "翻唱", "cover by", "合辑", "compilation", "medley", 
      "remix dj", "抖音", "tiktok", "shorts", "预告", "teaser",
      "behind the scenes", "幕后", "reaction", "tutorial",
      "karaoke", "instrumental", "伴奏", "ktv",
      
      // 其他
      "documentary", "vlog", "celebration", "live stream"
    ];
    
    // Malaysian channels whitelist (labels, artists, media, brands)
    const malaysiaChannels = [
      // === 主流媒体 ===
      "astro", "my astro", "988", "melody", "one fm", "era fm", "hitz fm",
      "8tv", "ntv7", "tv2", "tv3", "rtm", "bernama",
      
      // === 报章媒体 ===
      "南洋商报", "nanyang siang pau", "nanyang",
      "星洲日报", "sin chew", "sinchew",
      "中国报", "china press", "chinapress",
      "东方日报", "oriental daily",
      "光明日报", "guang ming",
      "光华日报", "kwong wah",
      
      // === 网络媒体 ===
      "dmcgo", "dmc go", "tvbi", "tvbi malaysia",
      "gempak", "says", "r.age", "world of buzz", "rojak daily",
      
      // === 唱片公司 ===
      "global music malaysia", "南方唱片", "红人", "red people",
      "bbk", "bbk network", "j-musics", "j musics",
      "star planet", "rock records malaysia", "种子音乐",
      "jvr music", "海蝶音乐", "hummingbirds",
      "universal malaysia", "warner malaysia", "sony malaysia",
      
      // === 经典贺岁艺人 ===
      "m-girls", "巧千金", "钟盛忠", "nick钟盛忠", "nick chung", "stella chung",
      "四叶草", "joyce chu", "王雪晶", "crystal ong", "crystal王雪晶",
      "小薇", "龚柯允", "阿牛", "黄一飞", "八大巨星", "3p", "threep",
      "小凤凤", "谢采妘", "龙飘飘", "龙鸾凤", "凌凤", "陈雪芬", "罗宾",
      "刘珺儿", "马伟豪", "邓智彰", "陈慧恬", "颜培珊", "黄美诗",
      
      // === 新生代艺人 ===
      "angeline阿妮", "lavender", "pinkypeng", "queenzy庄群施", "庄群施",
      "1119", "triple1nine", "金爷爷", "jin ye ye",
      "amberair", "priscilla abby", "z-chen", "李佩玲", "曾洁钰",
      "陈芷晴", "翁航中", "颜慧萍", "黄若熙", "刘汉杰",
      "培永", "pui yong",
      
      // === 用户指定艺人 ===
      "韩晓嗳", "han xiao ai", "hanxiaoai",
      "bingyen", "bingyen郑斌彦", "郑斌彦",
      "郑源隆", "zheng yuan long",
      "rax王郑浚仁", "rax wong", "xair彭诩越", "xair peng",
      
      // === 网红/创作者 ===
      "黄明志", "namewee", "阿fai", "jinnyboy", "jinnyboyTV",
      "dankhoo", "dankhooproductions", "麦可思", "mikeychenkl",
      "omsofficial", "cody hong", "林大咏", "吴天瑜", "张棋惠",
      "朱浩仁", "林德荣", "杨宝贝", "邓壹龄", "温慧茵", "juztin lan",
      
      // === 童星/儿童组合 ===
      "q-genz", "qgenz", "小天使", "little angels", "小天王", "小天后",
      "童歌会", "儿童合唱团", "kids choir",
      "mskuan", "jestinna kuan",
      
      // === 学校 - 雪隆区 ===
      "坤成", "kuen cheng", "坤成中学",
      "尊孔", "confucian", "尊孔中学",
      "循人", "tsun jin", "循人中学",
      "班兰华小", "sjkc pandan", "pandan jaya",
      "吉隆坡中华", "chung hwa kl",
      "滨华", "pin hwa",
      
      // === 学校 - 柔佛区 ===
      "宽柔", "foon yew", "宽柔中学",
      "新山华小", "jb chinese school",
      "古来华小", "kulai",
      "笨珍培群", "peiqun",
      "昔加末", "segamat",
      "居銮中华", "kluang",
      "峇株华仁", "batu pahat",
      
      // === 学校 - 槟城区 ===
      "槟华", "penang chinese girls",
      "钟灵", "chung ling",
      "韩江", "han chiang",
      "菩提", "phor tay",
      
      // === 学校 - 霹雳区 ===
      "培南", "poi lam",
      "深斋", "shen jai",
      "育才", "yuk choy",
      "霹雳女中", "anderson",
      
      // === 学校 - 马六甲 ===
      "育民小学", "yok bin", "sjkc yok bin",
      "培风", "pay fong", "培风中学",
      "甲华", "chia hwa",
      "育华", "yu hua",
      
      // === 学校 - 其他州属 ===
      "务德华小", "wu teck", "sjkc wu teck",
      "兴华", "hin hua", "兴华中学",
      "光华", "kong hwa",
      "培民", "pei min",
      "中华华小", "chung hua", "chung hwa",
      "崇正", "tshung tsin",
      "砂拉越中华", "sarawak",
      
      // === 通用学校关键词 ===
      "华小", "华中", "独中", "华文学校", "sjkc", "smjk",
      "primary school", "secondary school", "合唱团",
      
      // === 品牌/赞助商 ===
      "astro小太阳", "sunbest", "yeo's", "f&n", "petronas",
      "媒体娱乐", "ringgit", "astria",
      
      // === 地区标识 ===
      "malaysia", "malaysian", "大马", "马来西亚",
      "新山", "johor bahru", "jb", "柔佛",
      "槟城", "penang", "怡保", "ipoh",
      "马六甲", "melaka", "malacca",
      "沙巴", "sabah", "砂拉越", "sarawak",
      "雪兰莪", "selangor", "吉隆坡", "kuala lumpur", "kl"
    ];
    
    // CNY-related keywords
    const cnyKeywords = [
      "新年", "贺岁", "cny", "恭喜", "发财", "春节", "红包", "拜年",
      "财神", "团圆", "过年", "年歌", "新春"
    ];
    
    // Title normalization for deduplication
    const normalizeTitle = (title: string): string => {
      return title
        .toLowerCase()
        .replace(/[【】[\]()（）《》\-–—「」『』]/g, " ")
        .replace(/20\d{2}/g, "")
        .replace(/official\s*(mv|video|music video)/gi, "")
        .replace(/mv|m\/v/gi, "")
        .replace(/\s+/g, " ")
        .trim();
    };
    
    // Deduplication function - keeps highest view count version
    const deduplicateVideos = (videos: YouTubeVideo[]): YouTubeVideo[] => {
      const seen = new Map<string, YouTubeVideo>();
      
      for (const video of videos) {
        const normalized = normalizeTitle(video.title);
        const existing = seen.get(normalized);
        
        if (!existing || video.viewCount > existing.viewCount) {
          seen.set(normalized, video);
        }
      }
      
      return Array.from(seen.values());
    };
    
    // === FILTERING LOGIC ===
    const filteredVideos = Array.from(allVideos.values()).filter(video => {
      const titleLower = video.title.toLowerCase();
      const channelLower = video.channelTitle.toLowerCase();
      
      // 1. Exclude blacklisted keywords
      if (excludeKeywords.some(kw => titleLower.includes(kw))) {
        return false;
      }
      
      // 2. Must be from Malaysian source
      const isFromMalaysia = 
        malaysiaChannels.some(ch => channelLower.includes(ch)) ||
        titleLower.includes("malaysia") ||
        titleLower.includes("马来西亚") ||
        titleLower.includes("大马");
      
      // 3. Must be CNY-related
      const isCNYSong = cnyKeywords.some(kw => titleLower.includes(kw));
      
      return isFromMalaysia && isCNYSong;
    });
    
    // 4. Deduplicate videos (keep highest view count)
    const uniqueVideos = deduplicateVideos(filteredVideos);

    // Sort by views descending
    const sortedVideos = uniqueVideos.sort((a, b) => b.viewCount - a.viewCount);

    // Calculate rank changes and add sponsors
    const videos: YouTubeVideo[] = sortedVideos.map((video, index) => {
      const currentRank = index + 1;
      const previousRank = previousRanks.get(video.id);
      
      let rankChange: number | null = null;
      if (previousRank !== undefined) {
        rankChange = previousRank - currentRank;
      }

      return {
        ...video,
        rankChange,
        sponsors: detectSponsors(video.id, video.title, video.channelTitle),
      };
    });

    console.log(`Final filtered count: ${videos.length} Malaysian CNY songs`);

    // Save to cache in background (don't await to avoid slowing response)
    if (videos.length > 0) {
      saveToCache(videos, previousRanks).catch(err => console.error("Background cache save failed:", err));
    }

    return new Response(
      JSON.stringify({ 
        videos, 
        lastUpdated: new Date().toISOString(),
        totalVideos: videos.length,
        fromCache: false,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: unknown) {
    console.error("Error fetching YouTube data:", error);
    
    // Try to return cached data on any error
    try {
      const cached = await fetchFromCache();
      if (cached.videos.length > 0) {
        console.log("Returning cached data due to error");
        return new Response(
          JSON.stringify({
            videos: cached.videos,
            lastUpdated: cached.lastUpdated || new Date().toISOString(),
            totalVideos: cached.videos.length,
            fromCache: true,
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    } catch (cacheError) {
      console.error("Failed to fetch from cache:", cacheError);
    }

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
