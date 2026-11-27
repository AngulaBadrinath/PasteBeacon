"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function PasteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      aria-labelledby="paste-error-heading"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6"
    >
      <div className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--status-warning)]/30 bg-[var(--status-warning-bg)]">
          <AlertTriangle className="h-6 w-6 text-[var(--status-warning)]" />
        </div>

        <h1
          id="paste-error-heading"
          className="mb-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
        >
          Service Temporarily Unavailable
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          Unable to load this paste right now due to a temporary persistence error.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retry</span>
          </button>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
