import Link from "next/link";
import { AlertCircle, Plus } from "lucide-react";

export default function PasteNotFound() {
  return (
    <section
      aria-labelledby="unavailable-heading"
      className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6"
    >
      <div className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--status-danger)]/30 bg-[var(--status-danger-bg)]">
          <AlertCircle className="h-6 w-6 text-[var(--status-danger)]" />
        </div>

        <p className="mb-1 font-mono text-xs uppercase tracking-wider text-[var(--status-danger)]">
          HTTP 404 · Unavailable
        </p>
        <h1
          id="unavailable-heading"
          className="mb-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
        >
          Paste Unavailable
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
          This paste does not exist, has expired, or has reached its maximum view limit.
        </p>

        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>Create a New Paste</span>
        </Link>
      </div>
    </section>
  );
}
