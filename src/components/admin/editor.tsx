"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { importRepo, saveItem } from "@/app/actions";
import type { Section } from "@/config/sections";
import type { Item } from "@/lib/types";
import { AnyField } from "./fields";

export function Editor({ section, item, saved }: { section: Section; item: Item | null; saved?: boolean }) {
  const router = useRouter();
  const [data, setData] = useState<Record<string, unknown>>(() => (item ? { ...item.meta, title: item.title, summary: item.summary, body: item.body, link: item.link, cover: item.coverId, gallery: item.gallery, attachments: item.attachments } : {}));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(saved && item ? { ok: true, text: item.published ? "Saved. It is on your site." : "Saved as a draft." } : null);
  const change = (values: Record<string, unknown>) => { setData((d) => ({ ...d, ...values })); setDirty(true); setNote(null); };

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(published: boolean) {
    if (document.querySelector("[data-uploading]")) return setNote({ ok: false, text: "A file is still uploading. Save again in a moment." });
    setBusy(true);
    try {
      const fields = Object.fromEntries(section.fields.filter((f) => data[f.name] !== undefined).map((f) => [f.name, data[f.name]]));
      // Required text that was never touched is sent as empty, so the message names the field.
      for (const f of section.fields) if (f.required) fields[f.name] ??= "";
      const result = await saveItem(section.id, item?.id ?? null, fields, published);
      if (!result.ok) return setNote({ ok: false, text: result.error });
      setDirty(false);
      setNote({ ok: true, text: published ? "Saved. It is on your site." : "Saved as a draft." });
      if (item) router.refresh();
      else router.replace(`/admin/${section.id}/${result.id}?saved=1`);
    } catch {
      setNote({ ok: false, text: "That did not save. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  async function fetchDetails() {
    setBusy(true);
    const result = await importRepo(String(data.link ?? "")).catch(() => ({ ok: false as const, error: "GitHub could not be reached." }));
    setBusy(false);
    if (!result.ok) return setNote({ ok: false, text: result.error });
    change({ link: result.link, title: data.title || result.title, summary: data.summary || result.summary, language: result.language });
    setNote({ ok: true, text: "Details added. Check them, then add what you did." });
  }

  return (
    <form noValidate className="ad-stack" onSubmit={(e) => { e.preventDefault(); void save(true); }}>
      <section className="ad-card">
        {section.fields.map((f) => (
          <div key={f.name}>
            <AnyField field={f} value={data[f.name]} onChange={(v) => change({ [f.name]: v })} />
            {section.id === "repos" && f.name === "link" && <div className="ad-under"><button type="button" className="ad-button" disabled={busy || !data.link} onClick={fetchDetails}>Get details from GitHub</button></div>}
          </div>
        ))}
      </section>
      <div className="ad-bar">
        {note && <p className={note.ok ? "ad-good" : "ad-error"} role="status">{note.text}</p>}
        <div className="ad-row">
          <button className="ad-button ad-primary" disabled={busy}>{busy ? "Working…" : item?.published ? "Save changes" : "Publish"}</button>
          <button type="button" className="ad-button" disabled={busy} onClick={() => save(false)}>{item?.published ? "Save and unpublish" : "Save draft"}</button>
          {item && <a href={`/${section.id}/${item.slug}`} target="_blank" rel="noopener">{item.published ? "View page" : "Preview saved draft"}</a>}
        </div>
      </div>
    </form>
  );
}
