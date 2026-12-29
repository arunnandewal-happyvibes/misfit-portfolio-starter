"use client";
import { useState } from "react";
import { getTool, PROMPTS, TOOLS } from "@/config/tools";
import { CopyButton } from "../copy-button";

export function ToolPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <fieldset>
      <legend>Which tool will you build with?</legend>
      <div className="ad-tools">
        {TOOLS.map((t) => <label key={t.id} className="ad-pick"><input type="radio" name="tool" checked={value === t.id} onChange={() => onChange(t.id)} /><strong>{t.name}</strong><span>{t.note}</span></label>)}
      </div>
    </fieldset>
  );
}

export function ToolGuide({ tool: id }: { tool: string }) {
  const tool = getTool(id);
  return (
    <div className="ad-stack">
      <section className="ad-card">
        <h2>Open your project in {tool.id === "other" ? "your tool" : tool.name}</h2>
        <details>
          <summary>I used the Deploy button and do not have the code on my computer yet</summary>
          <ol><li>Open github.com and find the repo that Vercel made for you.</li><li>Choose <b>Code</b> and copy the HTTPS link.</li><li>In a terminal, run <code>git clone</code> followed by that link.</li><li>In the new folder, run <code>npm install</code>, then <code>npm run dev</code>.</li></ol>
        </details>
        <ol>{tool.open.map((s) => <li key={s}>{s}</li>)}<li>{tool.ask}</li><li>{tool.check}</li></ol>
        <p className="ad-help">It already knows this project’s rules from {tool.reads}.</p>
      </section>
      <section className="ad-card">
        <h2>Prompts to start with</h2>
        {PROMPTS.map((p) => <PromptRow key={p.title} {...p} />)}
      </section>
      <section className="ad-card">
        <h2>Put a code change online</h2>
        <ol><li>Run <code>npm run dev</code> and check the change at localhost:3000.</li><li>Run <code>npm run typecheck</code> and <code>npm test</code>.</li><li>{tool.id === "copilot" ? <>In VS Code, open Source Control, write a short message, choose <b>Commit</b>, then <b>Sync Changes</b>.</> : <>Commit and push: ask {tool.id === "other" ? "your tool" : tool.name} to do it, or run <code>git add -A</code>, <code>git commit -m &quot;Describe the change&quot;</code> and <code>git push</code>.</>}</li><li>Vercel sees the push and updates your site in a minute or two.</li></ol>
        <p className="ad-help">New projects, posts and theme choices do not need this. Save them in this panel and they are live.</p>
      </section>
    </div>
  );
}

function PromptRow({ title, text }: { title: string; text: string }) {
  return <div className="ad-prompt"><div className="ad-row ad-between"><strong>{title}</strong><CopyButton className="ad-button" text={text} /></div><p>{text}</p></div>;
}

export function ToolPage({ initial, save }: { initial: string; save: (tool: string) => Promise<unknown> }) {
  const [tool, setTool] = useState(initial);
  return <div className="ad-stack"><ToolPicker value={tool} onChange={(t) => { setTool(t); void save(t); }} /><ToolGuide tool={tool} /></div>;
}
