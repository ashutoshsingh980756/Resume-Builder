import { notFound } from "next/navigation";
import { readPublication } from "@/server/publications";
import Published from "@/features/sharing/Published";

export const dynamic = "force-dynamic";
export const metadata = { title: "Portfolio" };
export default async function Portfolio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const snapshot = await readPublication({ id, kind: "portfolio" });
  if (!snapshot) notFound();
  return <Published kind="portfolio" snapshot={snapshot} />;
}
