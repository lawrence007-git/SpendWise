"use client";

import { useUser } from "@clerk/nextjs";
import { greeting } from "@/lib/dashboard";

type Props = { hour: number | null; quote: string; subtitle: string };

/** Hero. Decorative landscape is inline SVG, so there is no image to load. */
export function GreetingBanner({ hour, quote, subtitle }: Props) {
  const { user } = useUser();
  const name = user?.firstName;

  return (
    <section className="relative animate-fade-up overflow-hidden rounded-2xl auth-visual-surface p-6 shadow-elevated sm:p-8">
      {" "}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 800 200"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <path
          d="M0 140 L90 82 L150 115 L240 52 L330 120 L410 88 L500 140 L800 140 L800 200 L0 200Z"
          fill="white"
          fillOpacity=".09"
        />
        <path
          d="M0 168 L110 112 L190 150 L300 96 L420 160 L560 104 L680 150 L800 118 L800 200 L0 200Z"
          fill="white"
          fillOpacity=".13"
        />
        <g fill="hsl(175 55% 14%)" fillOpacity=".85">
          {[600, 640, 682, 724, 766].map((x, i) => (
            <path
              key={x}
              d={`M${x} 200 l-16 0 l16 ${-(54 + (i % 2) * 14)} l16 ${54 + (i % 2) * 14}z`}
            />
          ))}
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-black/5 to-transparent" />
      <div className="relative max-w-xl">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {greeting(hour)}
          {name ? `, ${name}` : ""}! <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1.5 text-sm text-white/85 sm:text-base">{subtitle}</p>
        <p className="mt-4 text-xs italic text-white/70">“{quote}”</p>
      </div>
    </section>
  );
}
