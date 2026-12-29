import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CopyButton } from "@/components/copy-button";
import { Markdown } from "@/components/markdown";
import { fileUrl, Footer, Frame, host, Metrics, TopBar } from "@/components/portfolio";
import { getSection } from "@/config/sections";
import { getAdmin } from "@/lib/auth";
import { getItemBySlug, getPublicItems, getSite } from "@/lib/data";

type Props = { params: Promise<{ section: string; slug: string }> };

const load = cache(async (sectionId: string, slug: string) => {
  const section = getSection(sectionId);
  if (!section) return null;
  const [site, item] = await Promise.all([getSite(), getItemBySlug(sectionId, slug)]);
  if (!item) return null;
  const isPublic = site.setupDone && item.published && !site.hiddenSections.includes(sectionId);
  if (!isPublic && !(await getAdmin())) return null; // drafts: only you can see them
  return { section, site, item, isPublic };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, slug } = await params;
  const page = await load(section, slug);
  if (!page) return {};
  const title = `${page.item.title} · ${page.site.name}`;
  return { title, description: page.item.summary, openGraph: { title, description: page.item.summary, type: "article" }, robots: page.isPublic ? undefined : { index: false } };
}

export default async function ItemPage({ params }: Props) {
  const { section: sectionId, slug } = await params;
  const page = await load(sectionId, slug);
  if (!page) notFound();
  const { section, site, item, isPublic } = page;
  const meta = (name: string) => (typeof item.meta[name] === "string" ? (item.meta[name] as string) : "");
  const metrics = Array.isArray(item.meta.metrics) ? item.meta.metrics : [];
  const special = ["prompt", "video", section.kicker];
  const facts = section.fields.filter((f) => ["text", "select"].includes(f.type) && f.name !== "title" && !special.includes(f.name) && meta(f.name));
  const parts = section.fields.filter((f) => f.heading && meta(f.name));

  return (
    <Frame look={site}>
      {!isPublic && <p className="pf-draft">Draft. Only you can see this page while you are logged in.</p>}
      <TopBar site={site} items={await getPublicItems()} current={section.id} />
      <main className="pf-article">
        <header>
          <p className="pf-kicker"><a href={`/${section.id}`}>{section.label}</a>{section.kicker && meta(section.kicker) && ` · ${meta(section.kicker)}`}</p>
          <h1>{item.title}</h1>
          {item.summary && <p className="pf-headline">{item.summary}</p>}
          {facts.length > 0 && <dl className="pf-facts">{facts.map((f) => <div key={f.name}><dt>{f.label}</dt><dd>{meta(f.name)}</dd></div>)}</dl>}
          {(item.link || meta("video")) && (
            <div className="pf-actions">
              {item.link && <a className="pf-button pf-primary" href={item.link} rel="noopener noreferrer">Open {host(item.link)}</a>}
              {meta("video") && <a className="pf-button" href={meta("video")} rel="noopener noreferrer">Watch the demo</a>}
            </div>
          )}
        </header>
        {item.coverId && <img className="pf-banner" src={fileUrl(item.coverId)} alt="" />}
        <Metrics list={metrics} />
        {meta("prompt") && (
          <section className="pf-prompt">
            <div><h2>The prompt</h2><CopyButton text={meta("prompt")} label="Copy prompt" /></div>
            <pre tabIndex={0}>{meta("prompt")}</pre>
          </section>
        )}
        {parts.map((f) => <section key={f.name} className="pf-part"><h2>{f.heading}</h2><p>{meta(f.name)}</p></section>)}
        {item.body && <Markdown>{item.body}</Markdown>}
        {item.gallery.length > 0 && <div className="pf-gallery">{item.gallery.map((id, n) => <a key={id} href={fileUrl(id)}><img src={fileUrl(id)} alt={`${item.title}, image ${n + 1}`} loading="lazy" /></a>)}</div>}
        {item.attachments.length > 0 && (
          <section className="pf-part"><h2>Documents</h2><ul className="pf-docs">{item.attachments.map((a) => <li key={a.id}><a href={fileUrl(a.id)}>{a.name}</a></li>)}</ul></section>
        )}
      </main>
      <Footer site={site} />
    </Frame>
  );
}
