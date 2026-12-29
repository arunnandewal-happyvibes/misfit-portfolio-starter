import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/nav";
import { hasDatabase } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/data";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!hasDatabase()) redirect("/setup");
  await requireAdmin();
  const site = await getSite();
  if (!site.setupDone) redirect("/setup");
  return <div className="ad-shell"><AdminNav hidden={site.hiddenSections} /><main className="ad-main">{children}</main></div>;
}
