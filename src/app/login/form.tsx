"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { login, resetPassword } from "@/app/actions";
import { TextField } from "@/components/admin/fields";

export function LoginForm({ keyNeeded }: { keyNeeded: boolean }) {
  const router = useRouter();
  const [forgot, setForgot] = useState(false);
  const [f, setF] = useState({ email: "", password: "", setupKey: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="ad-center">
      <h1>{forgot ? "Set a new password" : "Log in"}</h1>
      <form className="ad-stack" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const result = forgot ? await resetPassword(f) : await login(f);
          if (result.ok) router.push("/admin");
          else setError(result.error);
        } catch { setError("That did not work. Check your connection and try again."); }
        setBusy(false);
      }}>
        {forgot
          ? keyNeeded && <TextField label="Setup key" type="password" autoComplete="off" required value={f.setupKey} onChange={(setupKey) => setF({ ...f, setupKey })} help="Find SETUP_KEY in Vercel under Settings, Environment Variables." />
          : <TextField label="Email" type="email" autoComplete="username" required value={f.email} onChange={(email) => setF({ ...f, email })} />}
        <TextField key={String(forgot)} label={forgot ? "New password" : "Password"} type="password" autoComplete={forgot ? "new-password" : "current-password"} required value={f.password} onChange={(password) => setF({ ...f, password })} help={forgot ? "At least 12 characters." : undefined} />
        {error && <p className="ad-error" role="alert">{error}</p>}
        <div className="ad-row">
          <button className="ad-button ad-primary" disabled={busy}>{busy ? "Checking…" : forgot ? "Save and log in" : "Log in"}</button>
          <button type="button" className="ad-link" onClick={() => { setForgot(!forgot); setError(""); }}>{forgot ? "Back to login" : "Forgot password?"}</button>
        </div>
      </form>
    </main>
  );
}
