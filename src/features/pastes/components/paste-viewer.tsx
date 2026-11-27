import Link from "next/link";
import { Clock, Eye, FileText, Plus } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";

interface PasteViewerProps {
  id: string;
  content: string;
  remainingViews: number | null;
  expiresAt: Date | null;
}

export function PasteViewer({
  id,
  content,
  remainingViews,
  expiresAt,
}: PasteViewerProps) {
  const lineCount = content.split(/\r\n|\r|\n/).length;

  return (
    <section
      aria-labelledby="paste-viewer-heading"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
            Shared Paste · Plain Text
          </p>
          <h1
            id="paste-viewer-heading"
            className="font-mono text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl"
          >
            {id}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={content} label="Copy Content" />
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Paste</span>
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{lineCount} {lineCount === 1 ? "line" : "lines"}</span>
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span>{content.length} chars</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {remainingViews !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
                <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>API views left: {remainingViews}</span>
              </span>
            )}
            {expiresAt !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Expires: {expiresAt.toISOString()}</span>
              </span>
            )}
          </div>
        </div>

        <div className="bg-[var(--bg-inset)] p-4 sm:p-5">
          <pre
            aria-label="Paste content"
            className="overflow-x-auto whitespace-pre font-mono text-sm leading-relaxed text-[var(--text-primary)]"
          >
            <code>{content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
