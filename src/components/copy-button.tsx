"use client";
import { useState } from "react";

export function CopyButton({ text, label = "Copy", className = "pf-button" }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState("");
  return (
    <button type="button" className={className} aria-live="polite" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setState("Copied"); } catch { setState("Select the text to copy"); }
      setTimeout(() => setState(""), 2000);
    }}>{state || label}</button>
  );
}
