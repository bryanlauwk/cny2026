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
 * Generate initial bracket with random song pairings
 */
export function generateBracket(videos: YouTubeVideo[], size: BracketSize): Match[] {
  if (videos.length < size) {
    throw new Error(`Not enough videos. Need ${size}, got ${videos.length}`);
  }

  // Use top N songs (already sorted by view count), then shuffle for random pairings
  const topVideos = videos.slice(0, size);
  const selectedVideos = shuffleArray(topVideos);
  
  const matches: Match[] = [];
  const matchesInFirstRound = size / 2;

  // Create first round matches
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
