import { YouTubeVideo } from "@/hooks/useYouTubeVideos";
import { Match, getRoundName } from "@/lib/worldCupUtils";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, Trophy } from "lucide-react";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface MatchHistory {
  match: Match;
  winner: YouTubeVideo;
}

interface BracketJourneyProps {
  history: MatchHistory[];
  totalRounds: number;
  champion: YouTubeVideo;
}

export function BracketJourney({ history, totalRounds, champion }: BracketJourneyProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Group matches by round
  const roundsMap = new Map<number, MatchHistory[]>();
  history.forEach((h) => {
    const existing = roundsMap.get(h.match.round) || [];
    existing.push(h);
    roundsMap.set(h.match.round, existing);
  });

  const rounds = Array.from(roundsMap.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button
          className={cn(
            "w-full flex items-center justify-between",
            "p-4 rounded-lg bg-muted/50 hover:bg-muted/80",
            "transition-colors duration-200",
            "text-left"
          )}
        >
          <div className="flex items-center gap-3">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground">晋级路线回顾</span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="mt-4 space-y-4">
          {rounds.map(([round, matches]) => (
            <div key={round} className="relative">
              {/* Round header */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium tracking-wider uppercase text-primary">
                  {getRoundName(round, totalRounds)}
                </span>
                <span className="flex-1 h-px bg-border" />
              </div>

              {/* Matches in this round */}
              <div className="space-y-2 pl-3 border-l-2 border-border">
                {matches.map((h, idx) => {
                  const loser =
                    h.match.song1.id === h.winner.id
                      ? h.match.song2
                      : h.match.song1;

                  return (
                    <div
                      key={h.match.id}
                      className={cn(
                        "relative flex items-center gap-3 p-3 rounded-lg",
                        "bg-card border border-border",
                        "text-sm"
                      )}
                    >
                      {/* Connection dot */}
                      <div className="absolute -left-[calc(0.75rem+5px)] w-2 h-2 rounded-full bg-primary" />

                      {/* Winner */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <img
                            src={h.winner.thumbnail}
                            alt=""
                            className="w-10 h-6 rounded object-cover flex-shrink-0"
                          />
                          <span className="font-medium text-foreground truncate">
                            {h.winner.title}
                          </span>
                          <span className="text-primary text-xs flex-shrink-0">✓ 胜</span>
                        </div>
                      </div>

                      {/* VS */}
                      <span className="text-muted-foreground/50 text-xs">vs</span>

                      {/* Loser */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 opacity-50">
                          <img
                            src={loser.thumbnail}
                            alt=""
                            className="w-10 h-6 rounded object-cover flex-shrink-0 grayscale"
                          />
                          <span className="text-foreground truncate">
                            {loser.title}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Champion indicator */}
          <div className="flex items-center justify-center gap-2 pt-4 border-t border-border">
            <span className="text-xl">👑</span>
            <span className="font-medium text-foreground">{champion.title}</span>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
