"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileCode2,
  Loader2,
  Plus,
} from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import type { ApiErrorResponse, CreatePasteResponse } from "@/types/paste";

type TtlOption =
  | "never"
  | "60"
  | "300"
  | "3600"
  | "86400"
  | "604800"
  | "custom";

type MaxViewsOption = "unlimited" | "1" | "2" | "5" | "10" | "custom";

const TTL_PRESETS: Array<{ value: TtlOption; label: string }> = [
  { value: "never", label: "Never expires" },
  { value: "60", label: "1 minute" },
  { value: "300", label: "5 minutes" },
  { value: "3600", label: "1 hour" },
  { value: "86400", label: "24 hours" },
  { value: "604800", label: "7 days" },
  { value: "custom", label: "Custom seconds" },
];

const MAX_VIEWS_PRESETS: Array<{ value: MaxViewsOption; label: string }> = [
  { value: "unlimited", label: "Unlimited" },
  { value: "1", label: "1 view" },
  { value: "2", label: "2 views" },
  { value: "5", label: "5 views" },
  { value: "10", label: "10 views" },
  { value: "custom", label: "Custom" },
];

interface CreatedPasteSummary {
  id: string;
  url: string;
  ttlSeconds?: number;
  maxViews?: number;
}

function formatTtlLabel(ttlSeconds: number | undefined): string {
  if (ttlSeconds === undefined) return "Never expires";
  if (ttlSeconds === 60) return "1 minute (60s)";
  if (ttlSeconds === 300) return "5 minutes (300s)";
  if (ttlSeconds === 3600) return "1 hour (3600s)";
  if (ttlSeconds === 86400) return "24 hours (86400s)";
  if (ttlSeconds === 604800) return "7 days (604800s)";
  return `${ttlSeconds} seconds`;
}

function parsePositiveInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 1) return null;
  return num;
}

export function PasteCreateForm() {
  const [content, setContent] = useState("");
  const [ttlOption, setTtlOption] = useState<TtlOption>("never");
  const [customTtl, setCustomTtl] = useState("");
  const [maxViewsOption, setMaxViewsOption] =
    useState<MaxViewsOption>("unlimited");
  const [customMaxViews, setCustomMaxViews] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdPaste, setCreatedPaste] = useState<CreatedPasteSummary | null>(
    null,
  );

  const lineCount = content.length === 0 ? 0 : content.split(/\r\n|\r|\n/).length;

  function handleReset() {
    setContent("");
    setTtlOption("never");
    setCustomTtl("");
    setMaxViewsOption("unlimited");
    setCustomMaxViews("");
    setErrorMessage(null);
    setCreatedPaste(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);

    if (content.trim().length === 0) {
      setErrorMessage("Paste content cannot be empty or whitespace-only.");
      return;
    }

    let resolvedTtl: number | undefined;
    if (ttlOption === "custom") {
      const parsed = parsePositiveInteger(customTtl);
      if (parsed === null) {
        setErrorMessage("Custom TTL must be an integer >= 1 second.");
        return;
      }
      resolvedTtl = parsed;
    } else if (ttlOption !== "never") {
      resolvedTtl = Number(ttlOption);
    }

    let resolvedMaxViews: number | undefined;
    if (maxViewsOption === "custom") {
      const parsed = parsePositiveInteger(customMaxViews);
      if (parsed === null) {
        setErrorMessage("Custom max views must be an integer >= 1.");
        return;
      }
      resolvedMaxViews = parsed;
    } else if (maxViewsOption !== "unlimited") {
      resolvedMaxViews = Number(maxViewsOption);
    }

    const payload: {
      content: string;
      ttl_seconds?: number;
      max_views?: number;
    } = { content };

    if (resolvedTtl !== undefined) {
      payload.ttl_seconds = resolvedTtl;
    }
    if (resolvedMaxViews !== undefined) {
      payload.max_views = resolvedMaxViews;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as
        | CreatePasteResponse
        | ApiErrorResponse;

      if (!response.ok) {
        const apiError = body as ApiErrorResponse;
        setErrorMessage(
          apiError.error || "Unable to create paste. Please check your input.",
        );
        return;
      }

      const success = body as CreatePasteResponse;
      setCreatedPaste({
        id: success.id,
        url: success.url,
        ttlSeconds: resolvedTtl,
        maxViews: resolvedMaxViews,
      });
    } catch {
      setErrorMessage(
        "Service unavailable. Please verify your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdPaste) {
    return (
      <section
        aria-labelledby="paste-created-heading"
        className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6"
      >
        <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--status-success)]/30 bg-[var(--status-success-bg)]">
              <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--status-success)]">
                Paste Created
              </p>
              <h1
                id="paste-created-heading"
                className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl"
              >
                Your shareable link is ready
              </h1>
            </div>
          </div>

          <div className="mb-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
            <label
              htmlFor="share-url-output"
              className="mb-2 block font-mono text-xs text-[var(--text-secondary)]"
            >
              Shareable URL
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id="share-url-output"
                type="text"
                readOnly
                value={createdPaste.url}
                onClick={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <CopyButton
                text={createdPaste.url}
                label="Copy URL"
                className="min-h-10 shrink-0 justify-center"
              />
            </div>
          </div>

          <dl className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <dt className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Paste ID
              </dt>
              <dd className="mt-1 truncate font-mono text-xs text-[var(--text-primary)]">
                {createdPaste.id}
              </dd>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <dt className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Expiration
              </dt>
              <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                {formatTtlLabel(createdPaste.ttlSeconds)}
              </dd>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <dt className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                Maximum API Views
              </dt>
              <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                {createdPaste.maxViews !== undefined
                  ? `${createdPaste.maxViews} ${createdPaste.maxViews === 1 ? "view" : "views"}`
                  : "Unlimited"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/p/${createdPaste.id}`}
              prefetch={false}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Open Paste</span>
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Create Another Paste</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="workbench-heading"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
            Workstation · Ephemeral Sharing
          </p>
          <h1
            id="workbench-heading"
            className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            New Paste
          </h1>
        </div>

        <p className="font-mono text-xs text-[var(--text-secondary)]">
          {content.length} chars · {lineCount} {lineCount === 1 ? "line" : "lines"}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <FileCode2 className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>plain-text</span>
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">
              UTF-8
            </span>
          </div>

          <span className="font-mono text-xs text-[var(--text-muted)]">
            Rendered safely with no script execution
          </span>
        </div>

        <div className="bg-[var(--bg-inset)] p-4 sm:p-5">
          <label htmlFor="paste-content-input" className="sr-only">
            Paste content
          </label>
          <textarea
            id="paste-content-input"
            name="content"
            rows={12}
            required
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Paste code, logs, or technical text here..."
            aria-describedby={errorMessage ? "paste-form-error" : "paste-input-hint"}
            className="min-h-[260px] w-full resize-y rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 font-mono text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[340px]"
          />
          <p id="paste-input-hint" className="mt-2 text-xs text-[var(--text-muted)]">
            Original whitespace, tabs, newlines, and Unicode characters are preserved verbatim.
          </p>

          {errorMessage && (
            <div
              id="paste-form-error"
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-md border border-[var(--status-danger)]/40 bg-[var(--status-danger-bg)] px-3 py-2.5 text-sm text-[var(--status-danger)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 sm:px-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="ttl-select"
                className="mb-1.5 flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--text-secondary)]"
              >
                <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Expiration (TTL)</span>
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  id="ttl-select"
                  value={ttlOption}
                  onChange={(e) => setTtlOption(e.target.value as TtlOption)}
                  className="min-h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {TTL_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                {ttlOption === "custom" && (
                  <div className="w-full sm:w-44">
                    <label htmlFor="custom-ttl-input" className="sr-only">
                      Custom TTL in seconds
                    </label>
                    <input
                      id="custom-ttl-input"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="Seconds >= 1"
                      value={customTtl}
                      onChange={(e) => setCustomTtl(e.target.value)}
                      className="min-h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="max-views-select"
                className="mb-1.5 flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--text-secondary)]"
              >
                <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Maximum API Views</span>
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  id="max-views-select"
                  value={maxViewsOption}
                  onChange={(e) =>
                    setMaxViewsOption(e.target.value as MaxViewsOption)
                  }
                  className="min-h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {MAX_VIEWS_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                {maxViewsOption === "custom" && (
                  <div className="w-full sm:w-44">
                    <label htmlFor="custom-max-views-input" className="sr-only">
                      Custom maximum views
                    </label>
                    <input
                      id="custom-max-views-input"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="Views >= 1"
                      value={customMaxViews}
                      onChange={(e) => setCustomMaxViews(e.target.value)}
                      className="min-h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-2 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? "Creating..." : "Create Paste"}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
