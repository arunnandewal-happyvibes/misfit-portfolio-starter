import { PitchList } from "@/components/admin/pitches";
import { requireAdmin } from "@/lib/auth";
import { getPitches, getPublicItems } from "@/lib/data";

export default async function LinksPage() {
  await requireAdmin();
  const items = (await getPublicItems()).map(({ id, title, section }) => ({ id, title, section }));
  return (
    <>
      <h1>Tailored links</h1>
      <p className="ad-lead">Make a page for one application: a short note and only the work that fits the role. Search engines are told to skip it, but anyone with the link can open it.</p>
      <PitchList pitches={await getPitches()} items={items} />
    </>
  );
}
