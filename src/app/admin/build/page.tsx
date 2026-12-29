import { saveSite } from "@/app/actions";
import { ToolPage } from "@/components/admin/tool-guide";
import { requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/data";

export default async function BuildPage() {
  await requireAdmin();
  const { tool } = await getSite();
  async function save(next: string) {
    "use server";
    await saveSite({ tool: next });
  }
  return <><h1>Build with AI</h1><p className="ad-lead">Change how your site works, not only what it says.</p><ToolPage initial={tool} save={save} /></>;
}
