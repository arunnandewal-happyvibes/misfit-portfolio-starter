import { SiteForm } from "@/components/admin/site-form";
import { requireAdmin } from "@/lib/auth";
import { getPublicItems, getSite } from "@/lib/data";

export default async function LookPage() {
  await requireAdmin();
  return <><h1>Look</h1><SiteForm part="look" initial={await getSite()} items={await getPublicItems()} /></>;
}
