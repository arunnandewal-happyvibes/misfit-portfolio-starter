import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllItems, getSite } from "@/lib/data";
import { readiness } from "@/lib/readiness";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  await requireAdmin();
  const site = await getSite();
  const checks = readiness(site, await getAllItems());
  const done = checks.filter((c) => c.done).length;
  const next = checks.find((c) => !c.done);
  const { welcome } = await searchParams;
  return (
    <>
      <h1>{welcome ? `You are set up, ${site.name.split(" ")[0]}` : "Ready for a hiring manager?"}</h1>
      <p className="ad-lead">{next ? `${done} of ${checks.length} done. These are the things people check first when they hire AI PMs.` : "Everything is done. Now send it to someone and ask what they remember."}</p>
      <ul className="ad-checks">
        {checks.map((c) => (
          <li key={c.title} data-done={c.done}>
            <span className="ad-tick" aria-hidden="true">{c.done ? "✓" : ""}</span>
            <div><strong>{c.done ? c.title : <Link href={c.href}>{c.title}</Link>}</strong><span className="ad-sr">{c.done ? " (done)" : " (to do)"}</span><p>{c.why}</p></div>
          </li>
        ))}
      </ul>
    </>
  );
}
