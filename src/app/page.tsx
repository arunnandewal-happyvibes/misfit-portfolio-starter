import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortfolioHome } from "@/components/portfolio";
import { hasDatabase } from "@/db";
import { getPublicItems, getSite } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  if (!hasDatabase()) return {};
  const site = await getSite();
  if (!site.setupDone) return {};
  const title = site.headline ? `${site.name}: ${site.headline}` : site.name;
  const description = (site.bio || site.headline).slice(0, 200);
  return { title, description, openGraph: { title, description, type: "profile" } };
}

export default async function Home() {
  if (!hasDatabase()) redirect("/setup");
  const site = await getSite();
  if (!site.setupDone) redirect("/setup");
  // Tells search engines and hiring tools who this page is about.
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: site.headline || undefined,
    description: site.bio || undefined, knowsAbout: site.skills, sameAs: [site.linkedin, site.github, site.website].filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <PortfolioHome site={site} items={await getPublicItems()} />
    </>
  );
}
