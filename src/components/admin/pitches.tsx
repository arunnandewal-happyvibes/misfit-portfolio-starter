"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { savePitch, updatePitch } from "@/app/actions";
import { getSection } from "@/config/sections";
import type { Pitch } from "@/lib/types";
import { CopyButton } from "../copy-button";
import { Labeled, TextField } from "./fields";

type Choice = { id: string; title: string; section: string };
const blank = { company: "", role: "", note: "", itemIds: [] as string[] };

export function PitchList({ pitches, items }: { pitches: Pitch[]; items: Choice[] }) {
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  const [editing, setEditing] = useState<{ id: string | null } & typeof blank | null>(null);
  const [error, setError] = useState("");
  useEffect(() => setOrigin(location.origin), []);

  if (!items.length) return <p className="ad-empty">Publish at least one piece of work first. Then you can choose what each company sees.</p>;

  if (editing) {
    const set = (c: Partial<typeof blank>) => setEditing({ ...editing, ...c });
    return (
      <form className="ad-card" onSubmit={async (e) => {
        e.preventDefault();
        const { id, ...data } = editing;
        const result = await savePitch(id, data).catch(() => ({ ok: false as const, error: "That did not save. Try again." }));
        if (!result.ok) return setError(result.error);
        setEditing(null);
        setError("");
        router.refresh();
      }}>
        <div className="ad-two"><TextField label="Company" required value={editing.company} onChange={(company) => set({ company })} /><TextField label="Role" value={editing.role} onChange={(role) => set({ role })} /></div>
        <TextField label="Note" long value={editing.note} onChange={(note) => set({ note })} help="Why this company, and what you would bring. Three sentences is plenty. Do not write anything you would mind being forwarded." />
        <Labeled label="Work to show" group help="Up to five, shown in the order you tick them.">{() => <div className="ad-rows">{items.map((i) => (
          <label key={i.id} className="ad-toggle"><input type="checkbox" checked={editing.itemIds.includes(i.id)} onChange={(e) => set({ itemIds: e.target.checked ? [...editing.itemIds, i.id] : editing.itemIds.filter((x) => x !== i.id) })} /><span>{i.title} <small>{getSection(i.section)?.singular}</small></span></label>
        ))}</div>}</Labeled>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <div className="ad-row"><button className="ad-button ad-primary">{editing.id ? "Save link" : "Create link"}</button><button type="button" className="ad-button" onClick={() => { setEditing(null); setError(""); }}>Cancel</button></div>
      </form>
    );
  }
  const act = async (id: string, change: "on" | "off" | "delete") => { await updatePitch(id, change); router.refresh(); };
  return (
    <div className="ad-stack">
      <div><button className="ad-button ad-primary" onClick={() => setEditing({ id: null, ...blank })}>New link</button></div>
      {pitches.length > 0 && <ul className="ad-items">{pitches.map((p) => (
        <li key={p.id}>
          <div className="ad-item-text"><strong>{p.company}{p.role && `, ${p.role}`}</strong><span>{p.active ? <a href={`/for/${p.slug}`} target="_blank" rel="noopener">/for/{p.slug}</a> : "Switched off"}</span></div>
          <div className="ad-item-actions">
            {p.active && <CopyButton className="ad-button" text={`${origin}/for/${p.slug}`} label="Copy link" />}
            <button className="ad-link" onClick={() => setEditing({ id: p.id, company: p.company, role: p.role, note: p.note, itemIds: p.itemIds.filter((x) => items.some((i) => i.id === x)) })}>Edit</button>
            <button className="ad-link" onClick={() => act(p.id, p.active ? "off" : "on")}>{p.active ? "Switch off" : "Switch on"}</button>
            <button className="ad-link ad-danger" onClick={() => confirm(`Delete the link for ${p.company}? It will stop working.`) && act(p.id, "delete")}>Delete</button>
          </div>
        </li>
      ))}</ul>}
    </div>
  );
}
