"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { changePassword, saveSite } from "@/app/actions";
import { SECTIONS } from "@/config/sections";
import type { Item, Site } from "@/lib/types";
import { TextField, Toggle } from "./fields";
import { Importer } from "./importer";
import { LookPicker } from "./look-picker";
import { ProfileFields } from "./profile-fields";

type Part = "profile" | "look" | "sections";
const KEYS: Record<Part, (keyof Site)[]> = {
  look: ["theme", "palette", "font", "accent"],
  sections: ["hiddenSections"],
  profile: ["name", "headline", "bio", "targetRole", "availability", "location", "email", "showEmail", "linkedin", "github", "website", "avatarId", "logoId", "resumeId", "resumePublic", "proof", "skills", "experience", "education"],
};

export function SiteForm({ initial, part, items = [] }: { initial: Site; part: Part; items?: Item[] }) {
  const router = useRouter();
  const [site, setSite] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (change: Partial<Site>) => { setSite((s) => ({ ...s, ...change })); setNote(null); };
  return (
    <form noValidate className="ad-stack" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      const result = await saveSite(Object.fromEntries(KEYS[part].map((k) => [k, site[k]]))).catch(() => ({ ok: false as const, error: "That did not save. Try again." }));
      setBusy(false);
      setNote(result.ok ? { ok: true, text: "Saved. Your site is up to date." } : { ok: false, text: result.error });
      if (result.ok) router.refresh();
    }}>
      {part === "look" && <LookPicker site={site} items={items} value={site} onChange={set} />}
      {part === "profile" && <><details className="ad-card"><summary>Fill empty fields from a resume or LinkedIn file</summary><Importer site={site} set={set} /></details><ProfileFields site={site} set={set} /></>}
      {part === "sections" && (
        <section className="ad-card">
          <h2>Sections on your site</h2>
          <p>Hiding a section keeps your work but takes it and its files off the site. Empty sections never show.</p>
          {SECTIONS.map((s) => <Toggle key={s.id} label={s.label} checked={!site.hiddenSections.includes(s.id)} onChange={(on) => set({ hiddenSections: on ? site.hiddenSections.filter((x) => x !== s.id) : [...site.hiddenSections, s.id] })} />)}
        </section>
      )}
      <div className="ad-bar">{note && <p className={note.ok ? "ad-good" : "ad-error"} role="status">{note.text}</p>}<button className="ad-button ad-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button></div>
    </form>
  );
}

export function PasswordForm() {
  const [f, setF] = useState({ current: "", password: "" });
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="ad-card" onSubmit={async (e) => {
      e.preventDefault();
      const result = await changePassword(f).catch(() => ({ ok: false as const, error: "That did not save. Try again." }));
      setNote(result.ok ? { ok: true, text: "Password changed. Other devices were logged out." } : { ok: false, text: result.error });
      if (result.ok) setF({ current: "", password: "" });
    }}>
      <h2>Change password</h2>
      <TextField label="Current password" type="password" autoComplete="current-password" value={f.current} onChange={(current) => setF({ ...f, current })} />
      <TextField label="New password" type="password" autoComplete="new-password" value={f.password} onChange={(password) => setF({ ...f, password })} help="At least 12 characters." />
      {note && <p className={note.ok ? "ad-good" : "ad-error"} role="status">{note.text}</p>}
      <div><button className="ad-button">Change password</button></div>
    </form>
  );
}
