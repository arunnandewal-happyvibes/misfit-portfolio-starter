import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemActions } from "@/components/admin/item-actions";
import { getSection } from "@/config/sections";
import { requireAdmin } from "@/lib/auth";
import { getAllItems, getSite } from "@/lib/data";

export default async function SectionAdmin({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const section = getSection((await params).section);
  if (!section) notFound();
  const items = await getAllItems(section.id);
  const hidden = (await getSite()).hiddenSections.includes(section.id);
  return (
    <>
      <div className="ad-row ad-between"><h1>{section.label}</h1><Link className="ad-button ad-primary" href={`/admin/${section.id}/new`}>Add {section.singular}</Link></div>
      <p className="ad-lead">{section.adminHelp}</p>
      {hidden && <p className="ad-notice">This section is hidden from your site. <Link href="/admin/settings">Show it in Settings</Link>.</p>}
      {items.length === 0
        ? <p className="ad-empty">Nothing here yet. This section stays off your site until you publish something in it.</p>
        : <ul className="ad-items">{items.map((item, i) => (
            <li key={item.id}>
              {item.coverId && <img src={`/files/${item.coverId}`} alt="" />}
              <div className="ad-item-text"><strong><Link href={`/admin/${section.id}/${item.id}`}>{item.title}</Link></strong><span>{item.published ? "Published" : "Draft"}{item.featured && ", starred"}</span></div>
              <ItemActions id={item.id} title={item.title} published={item.published} featured={item.featured} first={i === 0} last={i === items.length - 1} />
            </li>
          ))}</ul>}
    </>
  );
}
