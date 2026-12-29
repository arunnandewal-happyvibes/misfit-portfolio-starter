"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createAdmin, saveSite } from "@/app/actions";
import { TextField } from "@/components/admin/fields";
import { Importer } from "@/components/admin/importer";
import { LookPicker } from "@/components/admin/look-picker";
import { ProfileFields } from "@/components/admin/profile-fields";
import { ToolPicker } from "@/components/admin/tool-guide";
import type { Item, Site } from "@/lib/types";

const STEPS = ["Tool", "Login", "Look", "Import", "Details"];

/** Sends only what setup can change. */
const editable = ({ id: _, setupDone: __, ...rest }: Site) => rest;

export function Wizard({ initial, items, loggedIn, keyNeeded }: { initial: Site; items: Item[]; loggedIn: boolean; keyNeeded: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState(loggedIn ? 2 : 0);
  const [site, setSite] = useState(initial);
  const [account, setAccount] = useState({ email: "", password: "", setupKey: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const set = (change: Partial<Site>) => setSite((s) => ({ ...s, ...change }));
  useEffect(() => { heading.current?.focus(); window.scrollTo(0, 0); }, [step]);

  async function next() {
    setError("");
    setBusy(true);
    try {
      let result: { ok: true } | { ok: false; error: string } = { ok: true };
      if (step === 1) {
        result = await createAdmin({ ...account, tool: site.tool });
        if (result.ok) set({ email: account.email.trim().toLowerCase() });
      } else if (step > 1) result = await saveSite(editable(site), step === 4);
      if (!result.ok) return setError(result.error);
      if (step === 4) return router.push("/admin?welcome=1");
      setStep(step + 1);
    } catch {
      setError("That did not save. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const titles = ["Let’s build your portfolio", "Create your login", "Choose your look", "Bring in your story", "Check your details"];
  return (
    <main className={step === 2 ? "ad-setup ad-setup-wide" : "ad-setup"}>
      <ol className="ad-steps" aria-label="Setup steps">{STEPS.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} data-done={i < step}>{s}</li>)}</ol>
      <h1 ref={heading} tabIndex={-1}>{titles[step]}</h1>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void next(); }}>
        {step === 0 && <><p className="ad-lead">Setup takes about ten minutes. First, pick your AI coding tool, so the instructions you get later match it.</p><ToolPicker value={site.tool} onChange={(tool) => set({ tool })} /></>}
        {step === 1 && (
          <section className="ad-card">
            <p>Use this to open your admin panel, where you add projects and posts. Only you have a login. Visitors never need one.</p>
            {keyNeeded && <TextField label="Setup key" type="password" required autoComplete="off" value={account.setupKey} onChange={(setupKey) => setAccount({ ...account, setupKey })} help="The SETUP_KEY you typed in Vercel. It proves this site is yours." />}
            <TextField label="Email" type="email" required autoComplete="username" value={account.email} onChange={(email) => setAccount({ ...account, email })} />
            <TextField label="Password" type="password" required autoComplete="new-password" value={account.password} onChange={(password) => setAccount({ ...account, password })} help="At least 12 characters. Three or four random words work well." />
          </section>
        )}
        {step === 2 && <LookPicker site={site} items={items} value={site} onChange={set} />}
        {step === 3 && <><p className="ad-lead">Upload one or both. They fill in your profile so you do not start from an empty page.</p><Importer site={site} set={set} /></>}
        {step === 4 && <><p className="ad-lead">Fix anything that was read wrongly. Only your name is required now.</p><ProfileFields site={site} set={set} /></>}
        <div className="ad-bar">
          {error && <p className="ad-error" role="alert">{error}</p>}
          <div className="ad-row">
            {(step === 1 || step > 2) && <button type="button" className="ad-button" onClick={() => setStep(step - 1)}>Back</button>}
            <button className="ad-button ad-primary" disabled={busy}>{busy ? "Saving…" : ["Continue", "Create login", "Use this look", "Continue", "Finish setup"][step]}</button>
          </div>
        </div>
      </form>
    </main>
  );
}
