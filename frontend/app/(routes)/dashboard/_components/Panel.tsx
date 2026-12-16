import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  icon: LucideIcon;
  href?: string; // optional "View ..." link in the corner
  hrefLabel?: string;
  action?: ReactNode; // anything else for the corner (a toggle, a button)
  delay?: number; // ms, staggers the entrance animation
  className?: string;
  children: ReactNode;
};

/** The card shell used by dashboard sections: icon + title, optional corner link or control. */
export function Panel({
  title,
  icon: Icon,
  href,
  hrefLabel = "View all",
  action,
  delay,
  className,
  children,
}: Props) {
  return (
    <section
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={cn(
        "animate-fade-up rounded-2xl border bg-card p-5 shadow-soft",
        className,
      )}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          {title}
        </h2>
        {action}
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 rounded-md text-xs font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {hrefLabel}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}
