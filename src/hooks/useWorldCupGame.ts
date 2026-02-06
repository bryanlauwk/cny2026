import { useState, useCallback } from "react";
import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import {
  Match,
  BracketSize,
  generateBracket,
  getTotalRounds,
  getMatchesInRound,
  getTotalMatches,
  createNextRoundMatches,
} from "@/lib/worldCupUtils";

export type GamePhase = "intro" | "battle" | "result";

interface MatchHistory {
  match: Match;
  winner: YouTubeVideo;
}

interface WorldCupState {
  phase: GamePhase;
  size: BracketSize;
  currentRound: number;
  currentMatchIndex: number;
  totalRounds: number;
  matchesInCurrentRound: number;
  currentRoundWinners: YouTubeVideo[];
  allMatches: Match[];
  currentMatch: Match | null;
  champion: YouTubeVideo | null;
  runnerUp: YouTubeVideo | null;
  semiFinalLosers: YouTubeVideo[];
  history: MatchHistory[];
  completedMatchesCount: number;
  totalMatchesCount: number;
}

const initialState: WorldCupState = {
  phase: "intro",
  size: 16,
  currentRound: 1,
  currentMatchIndex: 0,
  totalRounds: 4,
  matchesInCurrentRound: 8,
  currentRoundWinners: [],
  allMatches: [],
  currentMatch: null,
  champion: null,
  runnerUp: null,
  semiFinalLosers: [],
  history: [],
  completedMatchesCount: 0,
  totalMatchesCount: 15,
};

export function useWorldCupGame() {
  const [state, setState] = useState<WorldCupState>(initialState);

  const startGame = useCallback((videos: YouTubeVideo[], size: BracketSize) => {
    const bracket = generateBracket(videos, size);
    const totalRounds = getTotalRounds(size);
    const matchesInFirstRound = getMatchesInRound(size, 1);
    const totalMatches = getTotalMatches(size);

    setState({
      phase: "battle",
      size,
      currentRound: 1,
      currentMatchIndex: 0,
      totalRounds,
      matchesInCurrentRound: matchesInFirstRound,
      currentRoundWinners: [],
      allMatches: bracket,
      currentMatch: bracket[0],
      champion: null,
      runnerUp: null,
      semiFinalLosers: [],
      history: [],
      completedMatchesCount: 0,
      totalMatchesCount: totalMatches,
    });
  }, []);

  const selectWinner = useCallback((winner: YouTubeVideo) => {
    setState((prev) => {
      if (!prev.currentMatch) return prev;

      const loser = prev.currentMatch.song1.id === winner.id 
        ? prev.currentMatch.song2 
        : prev.currentMatch.song1;

      // Update match with winner
      const updatedMatch: Match = { ...prev.currentMatch, winner };
      const updatedHistory = [...prev.history, { match: updatedMatch, winner }];
      const updatedWinners = [...prev.currentRoundWinners, winner];
      const completedCount = prev.completedMatchesCount + 1;

      // Track semi-final losers for 4th place display
      const newSemiFinalLosers = [...prev.semiFinalLosers];
      if (prev.currentRound === prev.totalRounds - 1) {
        newSemiFinalLosers.push(loser);
      }

      // Check if this was the final match of current round
      const isRoundComplete = prev.currentMatchIndex + 1 >= prev.matchesInCurrentRound;

      if (isRoundComplete) {
        // Check if tournament is complete (final match)
        if (updatedWinners.length === 1 && prev.currentRound === prev.totalRounds) {
          return {
            ...prev,
            phase: "result",
            currentMatch: null,
            champion: winner,
            runnerUp: loser,
            semiFinalLosers: newSemiFinalLosers,
            history: updatedHistory,
            completedMatchesCount: completedCount,
          };
        }

        // Create next round
        const nextRound = prev.currentRound + 1;
        const nextRoundMatches = createNextRoundMatches(updatedWinners, prev.currentRound);
        const nextMatchesInRound = nextRoundMatches.length;

        return {
          ...prev,
          currentRound: nextRound,
          currentMatchIndex: 0,
          matchesInCurrentRound: nextMatchesInRound,
          currentRoundWinners: [],
          allMatches: [...prev.allMatches, ...nextRoundMatches],
          currentMatch: nextRoundMatches[0],
          history: updatedHistory,
          completedMatchesCount: completedCount,
          semiFinalLosers: newSemiFinalLosers,
        };
      }

      // Move to next match in current round
      const nextMatchIndex = prev.currentMatchIndex + 1;
      const nextMatch = prev.allMatches.find(
        (m) => m.round === prev.currentRound && m.matchInRound === nextMatchIndex + 1
      );

      return {
        ...prev,
        currentMatchIndex: nextMatchIndex,
        currentRoundWinners: updatedWinners,
        currentMatch: nextMatch || null,
        history: updatedHistory,
        completedMatchesCount: completedCount,
        semiFinalLosers: newSemiFinalLosers,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setState(initialState);
  }, []);

  const goToIntro = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    startGame,
    selectWinner,
    resetGame,
    goToIntro,
  };
}
