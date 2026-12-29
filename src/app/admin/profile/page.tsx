import { SiteForm } from "@/components/admin/site-form";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/data";

export default async function ProfilePage() {
  await requireAdmin();
  return <><h1>Profile</h1><SiteForm part="profile" initial={await getSite()} /></>;
}
