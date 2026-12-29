"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import type { Field } from "@/config/sections";
import type { Attachment, Metric } from "@/lib/types";

export function Labeled({ label, help, required, children, group }: { label: string; help?: string; required?: boolean; group?: boolean; children: (id: string, helpId?: string) => ReactNode }) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const text = <>{label}{required && <span className="ad-req"> (required)</span>}</>;
  return (
    <div className="ad-field" {...(group ? { role: "group", "aria-labelledby": `${id}-label` } : {})}>
      {group ? <span className="ad-label" id={`${id}-label`}>{text}</span> : <label className="ad-label" htmlFor={id}>{text}</label>}
      {help && <p className="ad-help" id={helpId}>{help}</p>}
      {children(id, helpId)}
    </div>
  );
}

export function TextField({ label, value, onChange, help, required, long, type = "text", placeholder, rows = 4, autoComplete }: {
  label: string; value: string; onChange: (v: string) => void; help?: string; required?: boolean; long?: boolean; type?: string; placeholder?: string; rows?: number; autoComplete?: string;
}) {
  return (
    <Labeled label={label} help={help} required={required}>
      {(id, helpId) => long
        ? <textarea id={id} aria-describedby={helpId} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} aria-describedby={helpId} type={type} value={value} placeholder={placeholder} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />}
    </Labeled>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="ad-toggle"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> <span>{label}</span></label>;
}

/** Shrinks photos in the browser. This also removes hidden data such as where a photo was taken. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.85));
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.\w+$/, "") + (blob.type === "image/webp" ? ".webp" : ".png"), { type: blob.type });
}

export async function send<T>(path: string, file: File, kind: string): Promise<({ ok: true } & T) | { ok: false; error: string }> {
  try {
    const ready = kind === "image" ? await shrink(file) : file;
    if (ready.size > 4 * 1024 * 1024) return { ok: false, error: "That file is over 4 MB. Compress it, or share it as a link instead." };
    const body = new FormData();
    body.set("file", ready);
    body.set("kind", kind);
    return await (await fetch(path, { method: "POST", body })).json();
  } catch {
    return { ok: false, error: "The upload did not work. Check your connection and that the file opens normally." };
  }
}

export function UploadButton({ kind, label, onDone, multiple }: { kind: "image" | "document"; label: string; onDone: (files: Attachment[]) => void; multiple?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <button type="button" className="ad-button" disabled={busy} data-uploading={busy || undefined} onClick={() => input.current?.click()}>{busy ? "Uploading…" : label}</button>
      <input ref={input} type="file" hidden multiple={multiple} aria-label={label} accept={kind === "image" ? "image/png,image/jpeg,image/webp,image/gif" : ".pdf,.docx,.pptx,.xlsx"} onChange={async (e) => {
        const chosen = [...(e.target.files ?? [])];
        e.target.value = "";
        setBusy(true);
        setError("");
        const done: Attachment[] = [];
        for (const file of chosen) {
          const result = await send<Attachment>("/api/upload", file, kind);
          if (result.ok) done.push({ id: result.id, name: result.name });
          else setError(result.error);
        }
        setBusy(false);
        if (done.length) onDone(done);
      }} />
      {error && <p className="ad-error" role="alert">{error}</p>}
    </div>
  );
}

export function ImageField({ label, help, value, onChange }: { label: string; help?: string; value: string | null; onChange: (id: string | null) => void }) {
  return (
    <Labeled label={label} help={help} group>
      {() => (
        <div className="ad-image">
          {value && <img src={`/files/${value}`} alt="Current image" />}
          <div className="ad-row">
            <UploadButton kind="image" label={value ? "Replace image" : "Upload image"} onDone={([f]) => onChange(f.id)} />
            {value && <button type="button" className="ad-link" onClick={() => onChange(null)}>Remove</button>}
          </div>
        </div>
      )}
    </Labeled>
  );
}

/** A list of small groups of inputs: results, jobs, schools. */
export function Rows<T extends Record<string, string>>({ label, help, value, onChange, columns, max, noun }: {
  label: string; help?: string; value: T[]; onChange: (v: T[]) => void; max: number; noun: string;
  columns: { key: keyof T & string; label: string; placeholder?: string; long?: boolean }[];
}) {
  const blank = Object.fromEntries(columns.map((c) => [c.key, ""])) as T;
  return (
    <Labeled label={label} help={help} group>
      {() => (
        <div className="ad-rows">
          {value.map((row, i) => (
            <div className="ad-rowbox" key={i}>
              {columns.map((c) => (
                <label key={c.key} className={c.long ? "ad-wide" : undefined}>
                  <span>{c.label}</span>
                  {c.long
                    ? <textarea rows={3} value={row[c.key]} onChange={(e) => onChange(value.map((r, n) => (n === i ? { ...r, [c.key]: e.target.value } : r)))} />
                    : <input value={row[c.key]} placeholder={c.placeholder} onChange={(e) => onChange(value.map((r, n) => (n === i ? { ...r, [c.key]: e.target.value } : r)))} />}
                </label>
              ))}
              <button type="button" className="ad-link" onClick={() => onChange(value.filter((_, n) => n !== i))}>Remove {noun} {i + 1}</button>
            </div>
          ))}
          {value.length < max && <button type="button" className="ad-button" onClick={() => onChange([...value, blank])}>Add {noun}</button>}
        </div>
      )}
    </Labeled>
  );
}

export function MetricRows({ label, help, value, onChange }: { label: string; help?: string; value: Metric[]; onChange: (v: Metric[]) => void }) {
  return <Rows label={label} help={help} value={value} onChange={onChange} max={6} noun="result" columns={[
    { key: "value", label: "Number", placeholder: "22%" }, { key: "label", label: "What changed", placeholder: "faster first reply" }, { key: "source", label: "How you measured it", placeholder: "Helpdesk data, 6 weeks before and after" },
  ]} />;
}

export function AnyField({ field: f, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const text = typeof value === "string" ? value : "";
  const area = useRef<HTMLDivElement>(null);
  if (f.type === "image") return <ImageField label={f.label} help={f.help} value={(value as string) ?? null} onChange={onChange} />;
  if (f.type === "metrics") return <MetricRows label={f.label} help={f.help} value={(value as Metric[]) ?? []} onChange={onChange} />;
  if (f.type === "images") {
    const ids = (value as string[]) ?? [];
    return (
      <Labeled label={f.label} help={f.help ?? "Up to 12."} group>{() => (
        <div className="ad-rows">
          {ids.length > 0 && <div className="ad-thumbs">{ids.map((id, i) => <figure key={id}><img src={`/files/${id}`} alt={`Image ${i + 1}`} /><button type="button" className="ad-link" onClick={() => onChange(ids.filter((x) => x !== id))}>Remove</button></figure>)}</div>}
          {ids.length < 12 && <UploadButton kind="image" label="Add images" multiple onDone={(files) => onChange([...ids, ...files.map((x) => x.id)].slice(0, 12))} />}
        </div>
      )}</Labeled>
    );
  }
  if (f.type === "files") {
    const docs = (value as Attachment[]) ?? [];
    return (
      <Labeled label={f.label} help={f.help} group>{() => (
        <div className="ad-rows">
          {docs.length > 0 && <ul className="ad-docs">{docs.map((d) => <li key={d.id}><a href={`/files/${d.id}`} target="_blank" rel="noopener">{d.name}</a><button type="button" className="ad-link" onClick={() => onChange(docs.filter((x) => x.id !== d.id))}>Remove<span className="ad-sr"> {d.name}</span></button></li>)}</ul>}
          {docs.length < 8 && <UploadButton kind="document" label="Add documents" multiple onDone={(files) => onChange([...docs, ...files].slice(0, 8))} />}
        </div>
      )}</Labeled>
    );
  }
  if (f.type === "select") {
    return <Labeled label={f.label} help={f.help}>{(id, h) => <select id={id} aria-describedby={h} value={text} onChange={(e) => onChange(e.target.value)}><option value="">Choose one</option>{f.options!.map((x) => <option key={x}>{x}</option>)}</select>}</Labeled>;
  }
  if (f.type === "markdown") {
    return (
      <div ref={area}>
        <TextField label={f.label} required={f.required} value={text} onChange={onChange} long rows={14} help={f.help ?? "Use ## for a heading, **bold**, - for a list and [text](link) for a link."} />
        <div className="ad-under"><UploadButton kind="image" label="Insert image into text" onDone={([img]) => {
          const at = area.current?.querySelector("textarea")?.selectionStart ?? text.length;
          onChange(`${text.slice(0, at)}\n\n![Describe this image](/files/${img.id})\n\n${text.slice(at)}`);
        }} /></div>
      </div>
    );
  }
  return <TextField label={f.label} help={f.help} required={f.required} placeholder={f.placeholder} type={f.type === "url" ? "url" : "text"} long={f.type === "textarea"} value={text} onChange={onChange} />;
}
