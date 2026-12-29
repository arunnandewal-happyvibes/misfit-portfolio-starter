"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions";
import { SECTIONS } from "@/config/sections";

export function AdminNav({ hidden }: { hidden: string[] }) {
  const path = usePathname();
  const link = (href: string, label: string) => <Link key={href} href={href} aria-current={path === href || (href !== "/admin" && path.startsWith(`${href}/`)) ? "page" : undefined}>{label}</Link>;
  return (
    <header className="ad-nav">
      <nav aria-label="Admin">
        <div>{link("/admin", "Home")}</div>
        <div><p>Your work</p>{SECTIONS.map((s) => link(`/admin/${s.id}`, hidden.includes(s.id) ? `${s.label} (hidden)` : s.label))}</div>
        <div><p>Your site</p>{link("/admin/profile", "Profile")}{link("/admin/look", "Look")}{link("/admin/links", "Tailored links")}</div>
        <div><p>Setup</p>{link("/admin/build", "Build with AI")}{link("/admin/settings", "Settings")}</div>
      </nav>
      <div className="ad-nav-end"><a href="/" target="_blank" rel="noopener">View my site</a><form action={logout}><button className="ad-link">Log out</button></form></div>
    </header>
  );
}
