import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Card, Footer, Frame, TopBar } from "@/components/portfolio";
import { getSection } from "@/config/sections";
import { getPublicItems, getSite } from "@/lib/data";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getSection((await params).section);
  return section ? { title: `${section.label} · ${(await getSite()).name}`, description: section.blurb } : {};
}

export default async function SectionPage({ params }: Props) {
  const section = getSection((await params).section);
  if (!section) notFound();
  const site = await getSite();
  if (!site.setupDone) redirect("/setup");
  const all = await getPublicItems();
  const items = all.filter((i) => i.section === section.id);
  if (!items.length) notFound();
  return (
    <Frame look={site}>
      <TopBar site={site} items={all} current={section.id} />
      <main>
        <section className="pf-section" data-section={section.id}>
          <div className="pf-section-head"><h1>{section.label}</h1><p>{section.blurb}</p></div>
          <div className="pf-grid">{items.map((i) => <Card key={i.id} item={i} level={2} />)}</div>
        </section>
      </main>
      <Footer site={site} />
    </Frame>
  );
}
