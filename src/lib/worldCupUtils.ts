import { YouTubeVideo } from "@/hooks/useYouTubeVideos";

export interface Match {
  id: string;
  round: number; // 1=16强/32强, 2=8强, 3=4强, 4=半决赛, 5=决赛
  matchInRound: number;
  song1: YouTubeVideo;
  song2: YouTubeVideo;
  winner?: YouTubeVideo;
}

export type BracketSize = 16 | 32;

// 必选频道/艺人 - 马来西亚家喻户晓的新年歌手
const MUST_INCLUDE_CHANNELS = [
  "threep", "3p", "three p",             // 3P
  "bbk", "bbk network",                   // BBK  
  "1119", "triple1nine", "triple one nine", // 1119 TRIPLE1NINE
  "班兰华小", "pandan primary",           // 柔佛新山班兰华小
  "培永", "pui yong",                     // 培永
  "astro", "my astro",                    // Astro
  "988",                                   // 988电台
  "金爷爷", "jin ye ye",                  // 金爷爷
  "钟盛忠", "nick chung",                 // Nick钟盛忠
  "王雪晶", "crystal ong",                // Crystal王雪晶
  "四叶草", "joyce chu",                  // Joyce Chu四叶草
  "庄群施", "queenzy",                    // Queenzy庄群施
];

// 必选歌曲关键词
const MUST_INCLUDE_KEYWORDS = [
  "就是你",          // 3P & BBK 2026 hit
  "新年贺不玩",      // 班兰华小 (Nonstop CNY)
  "nonstop cny",     // 班兰华小英文版
  "money happy",     // 培永
  "都拿拿",          // 培永
];

// 爆款/热门歌曲识别阈值
const VIRAL_RANK_JUMP = 10;     // 排名上升超过10位视为爆款
const MIN_VIEWS_FOR_VIRAL = 100000; // 爆款最低观看数

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * 识别爆款/热门歌曲
 * - 排名快速上升（rankChange >= 10）
 * - 观看数超过阈值
 */
function identifyViralSongs(videos: YouTubeVideo[]): YouTubeVideo[] {
  return videos.filter(video => {
    const hasHighRankJump = video.rankChange !== null && 
                            video.rankChange !== undefined && 
                            video.rankChange >= VIRAL_RANK_JUMP;
    const hasEnoughViews = video.viewCount >= MIN_VIEWS_FOR_VIRAL;
    
    return hasHighRankJump && hasEnoughViews;
  });
}

/**
 * Generate initial bracket with random song pairings
 * - Selects from top 100 songs for variety
 * - Ensures must-include songs are always selected
 * - Prioritizes viral/trending songs
 */
export function generateBracket(videos: YouTubeVideo[], size: BracketSize): Match[] {
  // 扩大候选池至前100首
  const candidatePool = videos.slice(0, 100);
  
  if (candidatePool.length < size) {
    throw new Error(`Not enough videos. Need ${size}, got ${candidatePool.length}`);
  }

  // 0. 先找出爆款歌曲（排名快速上升）
  const viralSongs = identifyViralSongs(candidatePool);
  console.log(`Found ${viralSongs.length} viral songs for World Cup`);

  // 1. 找出必选歌曲（按频道或关键词匹配）
  const mustInclude: YouTubeVideo[] = [];
  const remaining: YouTubeVideo[] = [];
  const addedIds = new Set<string>();
  
  // 先添加爆款歌曲
  for (const video of viralSongs) {
    if (mustInclude.length < size && !addedIds.has(video.id)) {
      mustInclude.push(video);
      addedIds.add(video.id);
    }
  }
  
  for (const video of candidatePool) {
    if (addedIds.has(video.id)) continue;
    
    const titleLower = video.title.toLowerCase();
    const channelLower = video.channelTitle.toLowerCase();
    
    // 检查是否为必选频道
    const isFromMustIncludeChannel = MUST_INCLUDE_CHANNELS.some(ch => 
      channelLower.includes(ch.toLowerCase())
    );
    
    // 检查是否包含必选关键词
    const hasMustIncludeKeyword = MUST_INCLUDE_KEYWORDS.some(kw => 
      titleLower.includes(kw.toLowerCase())
    );
    
    const isMustInclude = isFromMustIncludeChannel || hasMustIncludeKeyword;
    
    if (isMustInclude && mustInclude.length < size) {
      mustInclude.push(video);
      addedIds.add(video.id);
    } else if (!addedIds.has(video.id)) {
      remaining.push(video);
    }
  }

  // 2. 从剩余歌曲中随机补足
  const shuffledRemaining = shuffleArray(remaining);
  const neededCount = size - mustInclude.length;
  const randomPicks = shuffledRemaining.slice(0, neededCount);

  // 3. 合并并打乱配对顺序
  const selectedVideos = shuffleArray([...mustInclude, ...randomPicks]);

  // 创建对阵表
  const matches: Match[] = [];
  const matchesInFirstRound = size / 2;

  for (let i = 0; i < matchesInFirstRound; i++) {
    matches.push({
      id: `r1-m${i + 1}`,
      round: 1,
      matchInRound: i + 1,
      song1: selectedVideos[i * 2],
      song2: selectedVideos[i * 2 + 1],
    });
  }

  return matches;
}

/**
 * Get round name in Chinese
 */
export function getRoundName(round: number, totalRounds: number): string {
  const roundsFromEnd = totalRounds - round + 1;
  
  switch (roundsFromEnd) {
    case 1:
      return "决赛";
    case 2:
      return "半决赛";
    case 3:
      return "四强";
    case 4:
      return "八强";
    case 5:
      return "十六强";
    default:
      return `第${round}轮`;
  }
}

/**
 * Calculate total rounds needed for a bracket size
 */
export function getTotalRounds(size: BracketSize): number {
  return Math.log2(size);
}

/**
 * Calculate matches in a specific round
 */
export function getMatchesInRound(size: BracketSize, round: number): number {
  return size / Math.pow(2, round);
}

/**
 * Get total matches in the tournament
 */
export function getTotalMatches(size: BracketSize): number {
  return size - 1;
}

/**
 * Create next round matches from winners
 */
export function createNextRoundMatches(winners: YouTubeVideo[], currentRound: number): Match[] {
  const matches: Match[] = [];
  
  for (let i = 0; i < winners.length; i += 2) {
    matches.push({
      id: `r${currentRound + 1}-m${Math.floor(i / 2) + 1}`,
      round: currentRound + 1,
      matchInRound: Math.floor(i / 2) + 1,
      song1: winners[i],
      song2: winners[i + 1],
    });
  }

  return matches;
}
