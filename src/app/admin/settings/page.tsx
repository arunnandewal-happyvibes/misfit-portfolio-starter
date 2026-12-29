import { PasswordForm, SiteForm } from "@/components/admin/site-form";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/data";

export default async function SettingsPage() {
  const { email } = await requireAdmin();
  return <><h1>Settings</h1><p className="ad-lead">You log in as {email}.</p><SiteForm part="sections" initial={await getSite()} /><PasswordForm /></>;
}
