"use client";
import { useRef, useState } from "react";
import type { Draft } from "@/lib/import/parse";
import type { Site } from "@/lib/types";
import { send, TextField } from "./fields";

/** Fills only the fields that are still empty, so nothing the student typed is lost. */
function merge(site: Site, draft: Draft): { change: Partial<Site>; found: string[] } {
  const change: Partial<Site> = {};
  const found: string[] = [];
  const names: Record<string, string> = { name: "name", headline: "headline", bio: "summary", location: "location", linkedin: "LinkedIn link", github: "GitHub link", skills: "skills", experience: "jobs", education: "schools" };
  for (const [key, value] of Object.entries(draft)) {
    const mine = site[key as keyof Site];
    const empty = !mine || (Array.isArray(mine) && !mine.length);
    if (!value || (Array.isArray(value) && !value.length) || !names[key]) continue;
    if (!empty) continue;
    Object.assign(change, { [key]: value });
    found.push(Array.isArray(value) ? `${value.length} ${value.length === 1 ? names[key].replace(/s$/, "") : names[key]}` : names[key]);
  }
  return { change, found };
}

function Drop({ kind, accept, label, site, set }: { kind: "resume" | "linkedin"; accept: string; label: string; site: Site; set: (c: Partial<Site>) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const read = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setMessage(null);
    const result = await send<{ draft: Draft; resumeId?: string | null }>("/api/import", file, kind);
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    const { change, found } = merge(site, result.draft);
    set({ ...change, ...(result.resumeId ? { resumeId: result.resumeId } : {}) });
    setMessage({ ok: true, text: found.length ? `Found your ${found.join(", ")}. You can correct everything in the next step.` : "File read. It had nothing new to add to what you already have." });
  };
  return (
    <div>
      <div className="ad-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); read(e.dataTransfer.files[0]); }}>
        <button type="button" className="ad-button" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Reading…" : label}</button>
        <span>or drop the file here. Up to 4 MB.</span>
        <input ref={input} type="file" hidden accept={accept} aria-label={label} onChange={(e) => { read(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {message && <p className={message.ok ? "ad-good" : "ad-error"} role="status">{message.text}</p>}
    </div>
  );
}

export function Importer({ site, set }: { site: Site; set: (c: Partial<Site>) => void }) {
  return (
    <div className="ad-stack">
      <section className="ad-card">
        <h2>Resume</h2>
        <p>PDF or Word. It is read on your own server and stays private unless you choose to show it.</p>
        <Drop kind="resume" accept=".pdf,.docx" label="Choose resume" site={site} set={set} />
      </section>
      <section className="ad-card">
        <h2>LinkedIn</h2>
        <TextField label="Your LinkedIn profile link" type="url" value={site.linkedin} onChange={(linkedin) => set({ linkedin })} placeholder="https://www.linkedin.com/in/your-name" />
        <p>LinkedIn does not let other sites read a profile from its link. You can bring your details over in one of two ways:</p>
        <details open>
          <summary>Quick: save your profile as a PDF</summary>
          <ol><li>Open your profile on a computer, not a phone.</li><li>Choose <b>More</b> or <b>Resources</b> under your name, then <b>Save to PDF</b>.</li><li>Upload that PDF here.</li></ol>
        </details>
        <details>
          <summary>Most accurate: download your data</summary>
          <ol><li>On LinkedIn, open <b>Me</b>, <b>Settings &amp; Privacy</b>, <b>Data privacy</b>, then <b>Download your data</b>.</li><li>Pick only your profile, positions, education and skills. Leave out messages and connections.</li><li>LinkedIn emails you a link when the ZIP is ready. Upload the ZIP here.</li></ol>
        </details>
        <Drop kind="linkedin" accept=".pdf,.zip" label="Choose LinkedIn file" site={site} set={set} />
      </section>
    </div>
  );
}
