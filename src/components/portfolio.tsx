// The public portfolio. These components only draw what they are given, so the same
// code renders the live site and the previews in setup.
import type { CSSProperties, ReactNode } from "react";
import { Credit } from "@/components/credit";
import { SECTIONS, getSection, type Section } from "@/config/sections";
import { resolvePalette } from "@/lib/color";
import type { Item, Metric, Site } from "@/lib/types";

type Look = Pick<Site, "theme" | "palette" | "font" | "accent">;
export const fileUrl = (id: string) => `/files/${id}`;
const itemUrl = (item: Item) => `/${item.section}/${item.slug}`;
export const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

export function Frame({ look, children }: { look: Look; children: ReactNode }) {
  const c = resolvePalette(look.palette, look.accent);
  const style = { "--bg": c.bg, "--surface": c.surface, "--ink": c.ink, "--muted": c.muted, "--line": c.line, "--accent": c.accent, "--on-accent": c.onAccent } as CSSProperties;
  return (
    <div className="pf-box" style={style} data-font={look.font}>
      <div className="pf" data-theme={look.theme}>{children}</div>
    </div>
  );
}

export function TopBar({ site, items, current }: { site: Site; items: Item[]; current?: string }) {
  const used = SECTIONS.filter((s) => items.some((i) => i.section === s.id));
  return (
    <header className="pf-top">
      <a className="pf-brand" href="/">{site.logoId && <img className="pf-logo" src={fileUrl(site.logoId)} alt="" />}{site.name || "Your name"}</a>
      {used.length > 0 && (
        <nav aria-label="Sections">
          {used.map((s) => <a key={s.id} href={`/${s.id}`} aria-current={current === s.id ? "page" : undefined}>{s.label}</a>)}
        </nav>
      )}
    </header>
  );
}

export function Metrics({ list, className = "pf-metrics" }: { list: Metric[]; className?: string }) {
  if (!list.length) return null;
  return (
    <ul className={className}>
      {list.map((m, i) => (
        <li key={i}><strong>{m.value}</strong><span>{m.label}</span>{m.source && <small>{m.source}</small>}</li>
      ))}
    </ul>
  );
}

function Actions({ site }: { site: Site }) {
  const links = [
    site.showEmail && site.email && { href: `mailto:${site.email}`, label: "Email me" },
    site.resumePublic && site.resumeId && { href: fileUrl(site.resumeId), label: "Resume" },
    site.linkedin && { href: site.linkedin, label: "LinkedIn" },
    site.github && { href: site.github, label: "GitHub" },
    site.website && { href: site.website, label: "Website" },
  ].filter(Boolean) as { href: string; label: string }[];
  if (!links.length) return null;
  return (
    <div className="pf-actions">
      {links.map((l, i) => <a key={l.label} className={i === 0 ? "pf-button pf-primary" : "pf-button"} href={l.href} rel="noopener noreferrer">{l.label}</a>)}
    </div>
  );
}

function Hero({ site }: { site: Site }) {
  const facts = [["Looking for", site.targetRole], ["Available", site.availability], ["Based in", site.location]].filter(([, v]) => v);
  return (
    <section className="pf-hero">
      <div className="pf-hero-text">
        <h1>{site.name || "Your name"}</h1>
        {site.headline && <p className="pf-headline">{site.headline}</p>}
        {site.bio && <p className="pf-bio">{site.bio}</p>}
        {facts.length > 0 && <dl className="pf-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <Actions site={site} />
      </div>
      {site.avatarId && <img className="pf-avatar" src={fileUrl(site.avatarId)} alt={site.name} />}
      <Metrics list={site.proof} className="pf-metrics pf-proof" />
    </section>
  );
}

export function Card({ item, level = 3 }: { item: Item; level?: 2 | 3 }) {
  const section = getSection(item.section);
  const kicker = section?.kicker ? item.meta[section.kicker] : "";
  const metric = Array.isArray(item.meta.metrics) ? item.meta.metrics.at(item.section === "evals" ? -1 : 0) : null; // an eval lists its baseline first
  const Title = `h${level}` as "h2" | "h3";
  return (
    <article className="pf-card" data-kind={item.section}>
      {item.coverId && <img className="pf-cover" src={fileUrl(item.coverId)} alt="" loading="lazy" />}
      <div className="pf-card-text">
        {typeof kicker === "string" && kicker && <p className="pf-kicker">{kicker}</p>}
        <Title><a href={itemUrl(item)}>{item.title}</a></Title>
        {item.summary && <p>{item.summary}</p>}
        {item.section === "prompts" && typeof item.meta.prompt === "string" && <pre className="pf-snippet">{item.meta.prompt.slice(0, 180)}</pre>}
        {metric && <p className="pf-chip"><strong>{metric.value}</strong> {metric.label}</p>}
        {item.section === "apps" && item.link && <p><a className="pf-out" href={item.link} rel="noopener noreferrer">Open {host(item.link)}</a></p>}
      </div>
    </article>
  );
}

function SectionBlock({ section, items, total }: { section: Section; items: Item[]; total: number }) {
  return (
    <section className="pf-section" data-section={section.id}>
      <div className="pf-section-head"><h2>{section.label}</h2><p>{section.blurb}</p></div>
      <div className="pf-grid">{items.slice(0, 4).map((i) => <Card key={i.id} item={i} />)}</div>
      {total > Math.min(items.length, 4) && <p className="pf-more"><a href={`/${section.id}`}>See all {total} in {section.label.toLowerCase()}</a></p>}
    </section>
  );
}

function Background({ site }: { site: Site }) {
  if (!site.experience.length && !site.education.length && !site.skills.length) return null;
  return (
    <section className="pf-section pf-background">
      <div className="pf-section-head"><h2>Background</h2></div>
      {site.experience.length > 0 && (
        <ol className="pf-timeline">
          {site.experience.map((e, i) => (
            <li key={i}>
              <p className="pf-period">{e.period}</p>
              <div>
                <h3>{e.title || e.org}</h3>
                {e.title && e.org && <p className="pf-org">{e.org}</p>}
                {e.summary && (e.summary.includes("\n") ? <ul>{e.summary.split("\n").filter(Boolean).map((l, n) => <li key={n}>{l}</li>)}</ul> : <p>{e.summary}</p>)}
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="pf-extra">
        {site.education.length > 0 && <div><h3>Education</h3>{site.education.map((e, i) => <p key={i}><strong>{e.school}</strong>{e.degree && <><br />{e.degree}</>}{e.period && <><br /><span className="pf-period">{e.period}</span></>}</p>)}</div>}
        {site.skills.length > 0 && <div><h3>Skills</h3><ul className="pf-skills">{site.skills.map((s) => <li key={s}>{s}</li>)}</ul></div>}
      </div>
    </section>
  );
}

export function Footer({ site }: { site: Site }) {
  return <footer className="pf-footer"><p>{site.name}</p><Actions site={site} /><Credit /></footer>;
}

export function PortfolioHome({ site, items }: { site: Site; items: Item[] }) {
  const featured = items.filter((i) => i.featured).slice(0, 3);
  return (
    <Frame look={site}>
      <TopBar site={site} items={items} />
      <main>
        <Hero site={site} />
        {featured.length > 0 && (
          <section className="pf-section pf-featured">
            <div className="pf-section-head"><h2>Start here</h2><p>The work I would like you to see first.</p></div>
            <div className="pf-grid">{featured.map((i) => <Card key={i.id} item={i} />)}</div>
          </section>
        )}
        {SECTIONS.map((s) => {
          const all = items.filter((i) => i.section === s.id);
          const rest = all.filter((i) => !featured.includes(i));
          return rest.length > 0 && <SectionBlock key={s.id} section={s} items={rest} total={all.length} />;
        })}
        <Background site={site} />
      </main>
      <Footer site={site} />
    </Frame>
  );
}
