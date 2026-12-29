"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FONTS, PALETTES, THEMES } from "@/config/themes";
import { resolvePalette } from "@/lib/color";
import type { Item, Site } from "@/lib/types";
import { PortfolioHome } from "../portfolio";
import { SAMPLE_ITEMS, withSample } from "../sample";

export type Look = Pick<Site, "theme" | "palette" | "font" | "accent">;

/** Draws a page at its real width, then scales it to fit. */
function Scaled({ width, children, className }: { width: number; children: ReactNode; className: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)));
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, [width]);
  return <div ref={box} className={className} aria-hidden="true"><div className="ad-scale" inert style={{ width, zoom: scale } as CSSProperties}>{children}</div></div>;
}

export function LookPicker({ site, items, value, onChange }: { site: Site; items: Item[]; value: Look; onChange: (v: Look) => void }) {
  const [phone, setPhone] = useState(false);
  const page = { ...withSample(site), theme: value.theme, palette: value.palette, font: value.font, accent: value.accent };
  const list = items.length ? items : SAMPLE_ITEMS;
  const colors = resolvePalette(value.palette, value.accent);
  const adjusted = value.accent && colors.accent !== value.accent.toLowerCase();
  return (
    <div className="ad-look">
      <div className="ad-stack">
        <fieldset>
          <legend>Theme</legend>
          <p className="ad-help">Each theme starts with colors and fonts that suit it. Change them below.</p>
          <div className="ad-themes">
            {THEMES.map((t) => (
              <label key={t.id} className="ad-pick">
                <input type="radio" name="theme" checked={value.theme === t.id} onChange={() => onChange({ theme: t.id, palette: t.palette, font: t.font, accent: "" })} />
                <Scaled width={1000} className="ad-thumb"><PortfolioHome site={{ ...withSample(site), theme: t.id, palette: t.palette, font: t.font, accent: "" }} items={SAMPLE_ITEMS} /></Scaled>
                <strong>{t.name}</strong><span>{t.note}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Colors</legend>
          <div className="ad-swatches">
            {PALETTES.map((p) => (
              <label key={p.id} className="ad-pick ad-swatch">
                <input type="radio" name="palette" checked={value.palette === p.id} onChange={() => onChange({ ...value, palette: p.id, accent: "" })} />
                <span className="ad-dots" aria-hidden="true">{[p.bg, p.ink, p.accent].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
                <strong>{p.name}</strong>
              </label>
            ))}
          </div>
          <div className="ad-row ad-accent">
            <label><span>Your own accent color</span><input type="color" value={value.accent || colors.accent} onChange={(e) => onChange({ ...value, accent: e.target.value })} /></label>
            {value.accent && <button type="button" className="ad-link" onClick={() => onChange({ ...value, accent: "" })}>Use the palette color</button>}
          </div>
          {adjusted && <p className="ad-help">Your color was hard to read here, so it was adjusted slightly to {colors.accent}.</p>}
        </fieldset>
        <fieldset>
          <legend>Fonts</legend>
          <div className="ad-fonts">
            {FONTS.map((f) => (
              <label key={f.id} className="ad-pick" data-font={f.id}>
                <input type="radio" name="font" checked={value.font === f.id} onChange={() => onChange({ ...value, font: f.id })} />
                <span className="ad-sample">{page.name}</span>
                <span className="ad-sample-body">Products people come back to</span>
                <span className="ad-note">{f.name}: {f.note}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="ad-live">
        <div className="ad-row ad-between">
          <strong>Live preview</strong>
          <button type="button" className="ad-link" onClick={() => setPhone(!phone)}>{phone ? "Show on a computer" : "Show on a phone"}</button>
        </div>
        <Scaled key={String(phone)} width={phone ? 390 : 1100} className={phone ? "ad-preview ad-phone" : "ad-preview"}><PortfolioHome site={page} items={list} /></Scaled>
        {!items.length && <p className="ad-help">Empty parts are filled with sample content here. It never appears on your real site.</p>}
      </div>
    </div>
  );
}
