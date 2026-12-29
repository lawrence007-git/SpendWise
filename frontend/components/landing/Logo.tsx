import { cn } from "@/lib/utils";
import Link from "next/link";

const gold = "#C8A45C";
const serif = "Georgia, 'Times New Roman', serif";

interface LogoProps {
  className?: string;
  href?: string;
  ariaLabel?: string;
  onClick?: () => void;
  subtitle?: string;
}

export function Logo({
  className,
  href = "/",
  ariaLabel = "SpendWise home",
  onClick,
  subtitle,
}: LogoProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn("flex min-w-0 items-center gap-3", className)}
      aria-label={ariaLabel}
    >
      {/* A budget meter around an S with two peso lines */}
      <svg
        viewBox="0 0 48 48"
        className="size-10 shrink-0 group-data-[collapsible=icon]:size-8"
        fill="none"
        aria-hidden
      >
        <circle
          cx="24"
          cy="24"
          r="21.5"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.18"
        />
        <circle
          cx="24"
          cy="24"
          r="21.5"
          stroke={gold}
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="74 100"
          transform="rotate(-90 24 24)"
        />
        <text
          x="24"
          y="33.5"
          textAnchor="middle"
          fontSize="28"
          fill="currentColor"
          style={{ fontFamily: serif }}
        >
          S
        </text>
        <path d="M13 21.5h22M13 26.5h22" stroke={gold} strokeWidth="1.4" />
      </svg>

      <div className="flex min-w-0 flex-col justify-center group-data-[collapsible=icon]:hidden">
        <span
          className="truncate text-[1.35rem] leading-none tracking-[0.015em]"
          style={{ fontFamily: serif }}
        >
          SpendWise
        </span>
        {subtitle && (
          <p className="mt-1 truncate text-xs leading-none text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}
