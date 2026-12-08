import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  icon: LucideIcon;
  href?: string; // optional "View ..." link in the corner
  hrefLabel?: string;
  className?: string;
  children: ReactNode;
};

/** Shared card shell for the report sections. */
export function ReportPanel({
  title,
  icon: Icon,
  href,
  hrefLabel,
  className,
  children,
}: Props) {
  return (
    <section
      className={cn(
        "animate-fade-up rounded-2xl border bg-card p-5 shadow-soft",
        className,
      )}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          {title}
        </h2>
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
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
