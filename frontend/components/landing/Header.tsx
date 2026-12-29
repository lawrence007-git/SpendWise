"use client";

import { ThemeToggle } from "@/components/custom/ThemeToggle";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#security", label: "Security" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border bg-background/80 pl-3 pr-2 backdrop-blur-md">
        <Logo />
        <ul className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/signin">Log in</Link>
          </Button>
          <Button asChild className="press hidden rounded-full sm:inline-flex">
            <Link href="/#get-started">Get started</Link>
          </Button>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="max-h-[calc(100dvh-4rem)] mx-auto mt-2 max-w-6xl space-y-1 overflow-y-auto rounded-3xl border bg-background p-3 md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="pt-2 sm:hidden">
            <Button asChild variant="ghost" className="w-full">
              <Link href="/signin" onClick={() => setOpen(false)}>
                Log in
              </Link>
            </Button>
          </li>
          <li className="sm:hidden">
            <Button asChild className="w-full">
              <Link href="/#get-started" onClick={() => setOpen(false)}>
                Get started
              </Link>
            </Button>
          </li>
        </ul>
      )}
    </header>
  );
}
