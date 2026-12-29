"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Plus, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Panel } from "./Panel";
import { Button } from "@/components/ui/button";
import { KIND, TONE, balanceMinor } from "@/lib/account";
import { formatMoney } from "@/lib/budget";
import { activeAccounts } from "@/lib/dashboard-helpers";
import { cn } from "@/lib/utils";
import type { Account } from "@/lib/types";
import { BankCard } from "./BankCard";

type Props = { accounts: Account[]; totalMinor: number; currency: string };

const MAX_ROWS = 3;

export function AccountsCard({ accounts, totalMinor, currency }: Props) {
  const { user } = useUser();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const active = useMemo(() => activeAccounts(accounts), [accounts]);

  // Pick an account to preview it on the card; pick it again to go back to the total
  const selected = active.find((a) => a.id === selectedId) ?? null;
  const subject = selected ?? active[0]; // the card number comes from this account

  return (
    <Panel
      title="My Accounts"
      icon={Wallet}
      href="/accounts"
      hrefLabel="Manage"
      delay={240}
    >
      {active.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-muted-foreground">
            Add an account to start tracking your balance.
          </p>
          <Button asChild className="mt-3">
            <Link href="/accounts">
              <Plus aria-hidden="true" /> Add Account
            </Link>
          </Button>
        </div>
      ) : (
        <div className="@container">
          <div className="grid grid-cols-1 items-center gap-4 @lg:grid-cols-2">
            <div
              key={selected?.id ?? "all"}
              className="flex min-w-0 animate-fade-up justify-center"
              style={{ animationDuration: "350ms" }}
            >
              <BankCard
                label={selected ? selected.name : "Total balance"}
                kind={
                  selected
                    ? KIND[selected.accountType].label
                    : `${active.length} account${active.length > 1 ? "s" : ""}`
                }
                balanceMinor={selected ? balanceMinor(selected) : totalMinor}
                currency={selected ? selected.currency : currency}
                last4={subject.last4}
                holder={user?.username || user?.fullName || "Card holder"}
              />
            </div>

            <div className="flex flex-col gap-2">
              {active.slice(0, MAX_ROWS).map((a) => {
                const Icon = KIND[a.accountType].icon;
                const pressed = a.id === selected?.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setSelectedId(pressed ? null : a.id)}
                    className={cn(
                      TONE[a.tone],
                      "flex w-full items-center gap-3 rounded-xl border bg-background/60 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary",
                      pressed &&
                        "border-primary bg-primary/5 ring-1 ring-primary",
                    )}
                  >
                    <span className="tone-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {a.name}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatMoney(balanceMinor(a), a.currency)}
                    </span>
                  </button>
                );
              })}
              <Button asChild variant="outline" className="border-dashed">
                <Link href="/accounts">
                  <Plus aria-hidden="true" /> Add Account
                </Link>
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                Select an account to preview it on the card.
              </p>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
