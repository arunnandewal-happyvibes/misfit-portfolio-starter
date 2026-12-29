import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Card, Footer, Frame, Metrics, TopBar } from "@/components/portfolio";
import { getPublicItems, getPublicPitch, getSite } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
const load = cache(getPublicPitch);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load((await params).slug);
  return { title: found ? `${(await getSite()).name} for ${found.pitch.company}` : "Not found", robots: { index: false, follow: false } };
}

export default async function PitchPage({ params }: Props) {
  const found = await load((await params).slug);
  const site = await getSite();
  if (!found || !site.setupDone) notFound();
  const { pitch, items } = found;
  return (
    <Frame look={site}>
      <TopBar site={site} items={await getPublicItems()} />
      <main>
        <section className="pf-hero">
          <div className="pf-hero-text">
            <p className="pf-kicker">For {pitch.company}{pitch.role && ` · ${pitch.role}`}</p>
            <h1>{site.name}</h1>
            {site.headline && <p className="pf-headline">{site.headline}</p>}
            {pitch.note && <p className="pf-bio">{pitch.note}</p>}
          </div>
          <Metrics list={site.proof} className="pf-metrics pf-proof" />
        </section>
        <section className="pf-section pf-featured">
          <div className="pf-section-head"><h2>Most relevant work</h2></div>
          <div className="pf-grid">{items.map((i) => <Card key={i.id} item={i} />)}</div>
          <p className="pf-more"><a href="/">See the full portfolio</a></p>
        </section>
      </main>
      <Footer site={site} />
    </Frame>
  );
}
