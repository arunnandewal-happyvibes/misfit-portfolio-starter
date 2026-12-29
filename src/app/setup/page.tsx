import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasDatabase } from "@/db";
import { adminExists, getAdmin, setupKeyNeeded } from "@/lib/auth";
import { getAllItems, getSite } from "@/lib/data";
import { Wizard } from "./wizard";

export const metadata: Metadata = { title: "Set up your portfolio", robots: { index: false } };

export default async function SetupPage() {
  if (!hasDatabase()) {
    return (
      <main className="ad-center">
        <h1>Connect a database</h1>
        <p>Your site is online, but it has nowhere to save your work yet.</p>
        <ol><li>In Vercel, open this project and choose <b>Storage</b>.</li><li>Choose <b>Create Database</b>, then <b>Neon</b>, and pick the free plan.</li><li>Connect it to this project.</li><li>Open <b>Deployments</b>, choose the latest one, and select <b>Redeploy</b>.</li></ol>
      </main>
    );
  }
  const site = await getSite();
  const loggedIn = Boolean(await getAdmin());
  if (!loggedIn && (await adminExists())) {
    if (site.setupDone) redirect("/login");
    return <main className="ad-center"><h1>This portfolio is being set up</h1><p>Is it yours? Log in to carry on where you stopped.</p><p><a className="ad-button ad-primary" href="/login">Log in</a></p></main>;
  }
  if (site.setupDone) redirect("/admin");
  return <Wizard initial={site} items={loggedIn ? await getAllItems() : []} loggedIn={loggedIn} keyNeeded={setupKeyNeeded} />;
}
