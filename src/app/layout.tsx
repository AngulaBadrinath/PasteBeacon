import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { APP_NAME, APP_TAGLINE } from "@/config/env";
import { Header } from "@/components/ui/header";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description:
    "Developer workstation for sharing snippets with exact TTL expiration and atomic view limits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent-primary)] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-foreground)]"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 text-xs text-[var(--text-secondary)]">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <span>
              <strong className="font-semibold text-[var(--text-primary)]">
                {APP_NAME}
              </strong>{" "}
              · {APP_TAGLINE}
            </span>
            <span className="font-mono text-[var(--text-muted)]">
              v0.3.0 · P0 Core
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
