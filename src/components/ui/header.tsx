import Link from "next/link";
import { Activity } from "lucide-react";
import { APP_NAME } from "@/config/env";
import { BeaconLogo } from "./beacon-logo";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-[var(--text-primary)]"
        >
          <BeaconLogo />
          <span>{APP_NAME}</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 sm:gap-3"
        >
          <a
            href="/api/healthz"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Activity className="h-3.5 w-3.5 text-[var(--status-success)]" />
            <span>healthz</span>
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
