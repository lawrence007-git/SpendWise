import { ArrowDown, ArrowUp } from "lucide-react";
import { formatChange } from "@/lib/reports";
import { cn } from "@/lib/utils";
import { deltaStyle } from "@/lib/dashboard-helpers";

type Props = {
  change?: number; // % vs the comparison range; undefined = nothing to compare
  compare: string; // "last month"
  goodWhenUp?: boolean; // false for expenses: rising is bad
  onDark?: boolean;
};

export function ChangePill({
  change,
  compare,
  goodWhenUp = true,
  onDark,
}: Props) {
  if (change === undefined) {
    return (
      <span
        className={cn(
          "text-xs",
          onDark ? "opacity-70" : "text-muted-foreground",
        )}
      >
        No previous data to compare
      </span>
    );
  }

  const { up, good } = deltaStyle(change, goodWhenUp);
  const Arrow = up ? ArrowUp : ArrowDown;

  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold",
          good ? "tone-success" : "tone-destructive",
          onDark ? "tone-text bg-card" : "tone-badge",
        )}
      >
        <Arrow className="h-3 w-3" aria-hidden="true" />
        {formatChange(change)}
      </span>
      <span className={onDark ? "opacity-80" : "text-muted-foreground"}>
        vs {compare}
      </span>
    </div>
  );
}
