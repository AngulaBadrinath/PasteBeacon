import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PasteViewer } from "@/features/pastes/components/paste-viewer";
import { resolveExpiryNow } from "@/lib/time/clock";
import { getPasteForHtmlView } from "@/services/paste";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "View Paste — PasteBeacon",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PastePage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const headerList = await headers();
  const effectiveExpiryNow = resolveExpiryNow(headerList);

  const paste = await getPasteForHtmlView(id, effectiveExpiryNow);
  if (!paste) {
    notFound();
  }

  return (
    <PasteViewer
      id={paste.id}
      content={paste.content}
      remainingViews={paste.remainingViews}
      expiresAt={paste.expiresAt}
    />
  );
}
