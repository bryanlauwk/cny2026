import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";

interface TrendIndicatorProps {
  rankChange: number | null;
  compact?: boolean;
}

export function TrendIndicator({ rankChange, compact = false }: TrendIndicatorProps) {
  // null = new entry
  if (rankChange === null) {
    return (
      <div className={`flex items-center gap-1 text-amber-500 ${compact ? '' : 'min-w-[48px]'}`}>
        <Sparkles className={`${compact ? 'h-3 w-3' : 'h-4 w-4'}`} />
        {!compact && <span className="text-xs font-medium">新</span>}
      </div>
    );
  }

  // 0 = no change
  if (rankChange === 0) {
    return (
      <div className={`flex items-center gap-1 text-muted-foreground ${compact ? '' : 'min-w-[48px]'}`}>
        <Minus className={`${compact ? 'h-3 w-3' : 'h-4 w-4'}`} />
      </div>
    );
  }

  // Positive = moved up (better rank)
  if (rankChange > 0) {
    return (
      <div className={`flex items-center gap-0.5 text-emerald-500 ${compact ? '' : 'min-w-[48px]'}`}>
        <TrendingUp className={`${compact ? 'h-3 w-3' : 'h-4 w-4'}`} />
        <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-medium tabular-nums`}>
          +{rankChange}
        </span>
      </div>
    );
  }

  // Negative = moved down (worse rank)
  return (
    <div className={`flex items-center gap-0.5 text-red-500 ${compact ? '' : 'min-w-[48px]'}`}>
      <TrendingDown className={`${compact ? 'h-3 w-3' : 'h-4 w-4'}`} />
      <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-medium tabular-nums`}>
        {rankChange}
      </span>
    </div>
  );
}
