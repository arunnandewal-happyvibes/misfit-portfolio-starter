"use client";
import type { Site } from "@/lib/types";
import { ImageField, MetricRows, Rows, TextField, Toggle } from "./fields";

export function ProfileFields({ site, set }: { site: Site; set: (change: Partial<Site>) => void }) {
  return (
    <div className="ad-stack">
      <section className="ad-card">
        <h2>First impression</h2>
        <TextField label="Name" required value={site.name} onChange={(name) => set({ name })} />
        <TextField label="Headline" value={site.headline} onChange={(headline) => set({ headline })} help="What you do and for whom. Skip words like “passionate” and “data-driven”." placeholder="AI PM who turns support chaos into calm products" />
        <TextField label="About you" long value={site.bio} onChange={(bio) => set({ bio })} help="Two or three sentences." />
        <ImageField label="Photo" value={site.avatarId} onChange={(avatarId) => set({ avatarId })} />
        <ImageField label="Logo (optional)" value={site.logoId} onChange={(logoId) => set({ logoId })} help="Shown beside your name at the top of every page. A PNG with a clear background works best." />
        <MetricRows label="Results shown at the top" value={site.proof} onChange={(proof) => set({ proof })} help="Two or three numbers you can explain in an interview." />
      </section>
      <section className="ad-card">
        <h2>What you are looking for</h2>
        <div className="ad-two">
          <TextField label="Target role" value={site.targetRole} onChange={(targetRole) => set({ targetRole })} placeholder="AI Product Manager" />
          <TextField label="Available" value={site.availability} onChange={(availability) => set({ availability })} placeholder="30 days’ notice" />
          <TextField label="Location" value={site.location} onChange={(location) => set({ location })} placeholder="Pune, or remote" />
        </div>
      </section>
      <section className="ad-card">
        <h2>Contact and links</h2>
        <TextField label="Email" type="email" value={site.email} onChange={(email) => set({ email })} />
        <Toggle label="Show my email on my site" checked={site.showEmail} onChange={(showEmail) => set({ showEmail })} />
        <div className="ad-two">
          <TextField label="LinkedIn" type="url" value={site.linkedin} onChange={(linkedin) => set({ linkedin })} placeholder="https://www.linkedin.com/in/your-name" />
          <TextField label="GitHub" type="url" value={site.github} onChange={(github) => set({ github })} placeholder="https://github.com/you" />
          <TextField label="Other website" type="url" value={site.website} onChange={(website) => set({ website })} />
        </div>
        {site.resumeId && (
          <div className="ad-field">
            <span className="ad-label">Resume</span>
            <p><a href={`/files/${site.resumeId}`} target="_blank" rel="noopener">Open the uploaded file</a> <button type="button" className="ad-link" onClick={() => set({ resumeId: null, resumePublic: false })}>Remove</button></p>
            <Toggle label="Let visitors open my resume. Check it for your phone number and home address first." checked={site.resumePublic} onChange={(resumePublic) => set({ resumePublic })} />
          </div>
        )}
      </section>
      <section className="ad-card">
        <h2>Background</h2>
        <Rows label="Experience" value={site.experience} onChange={(experience) => set({ experience })} max={20} noun="job" columns={[
          { key: "title", label: "Job title" }, { key: "org", label: "Company" }, { key: "period", label: "Dates" }, { key: "summary", label: "What you did, one point per line", long: true },
        ]} />
        <Rows label="Education" value={site.education} onChange={(education) => set({ education })} max={10} noun="school" columns={[{ key: "school", label: "School" }, { key: "degree", label: "Degree" }, { key: "period", label: "Dates" }]} />
        <TextField label="Skills" long rows={3} value={site.skills.join(", ")} onChange={(v) => set({ skills: v.split(",").map((s) => s.replace(/^\s/, "")) })} help="Put a comma between each one." />
      </section>
    </div>
  );
}
