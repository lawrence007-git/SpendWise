import { MoreVertical, Archive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { balanceMinor, KIND, openingMinor, TONE } from "@/lib/account";
import { peso } from "@/lib/account";
import type { Account } from "@/lib/types";
import { Wave } from "./AccountWave";

type Props = {
  account: Account;
  hidden: boolean;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
};

export function AccountCard({
  account: a,
  hidden,
  onArchive,
  onDelete,
}: Props) {
  const k = KIND[a.accountType];
  const tone = TONE[a.tone];
  const Icon = k.icon;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-elevated",
        tone,
        "border-transparent ring-2 ring-primary",
      )}
    >
      <Wave className="tone-wave" />

      <div className="relative flex items-center gap-4">
        <div className="tone-icon grid h-16 w-16 shrink-0 place-items-center rounded-2xl">
          <Icon className="h-8 w-8" />
        </div>

        <div className="min-w-0">
          <span className="tone-badge rounded-full px-2.5 py-0.5 text-xs font-medium">
            {k.label}
          </span>
          <h2 className="mt-1 truncate text-lg font-bold text-foreground">
            {a.name}
          </h2>
          <p className="text-2xl font-extrabold tabular-nums text-foreground">
            {hidden ? "₱ ••••" : peso(balanceMinor(a))}
          </p>
          {a.last4 && (
            <div className="mt-1 flex items-center gap-2">
              <span className="text-xs tracking-[0.2em] text-muted-foreground">
                •••• •••• ••••
              </span>
              <span className="text-sm font-semibold tracking-wider text-foreground/80">
                {a.last4}
              </span>
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto self-start"
              aria-label={`Actions for ${a.name}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onArchive(a.id)}>
              <Archive className="mr-2 h-4 w-4" /> Archive
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(a.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  );
}
