import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { getSection } from "@/config/sections";
import { requireAdmin } from "@/lib/auth";
import { getItemById } from "@/lib/data";

export default async function EditItem({ params, searchParams }: { params: Promise<{ section: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { section: sectionId, id } = await params;
  const section = getSection(sectionId);
  const item = id === "new" ? null : await getItemById(id);
  if (!section || (id !== "new" && item?.section !== sectionId)) notFound();
  return (
    <>
      <p><Link href={`/admin/${section.id}`}>Back to {section.label.toLowerCase()}</Link></p>
      <h1>{item ? `Edit ${section.singular}` : `New ${section.singular}`}</h1>
      <Editor key={id} section={section} item={item ?? null} saved={Boolean((await searchParams).saved)} />
    </>
  );
}
