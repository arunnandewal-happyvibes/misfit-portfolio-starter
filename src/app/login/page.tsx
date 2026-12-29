import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasDatabase } from "@/db";
import { adminExists, getAdmin, setupKeyNeeded } from "@/lib/auth";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage() {
  if (!hasDatabase() || !(await adminExists())) redirect("/setup");
  if (await getAdmin()) redirect("/admin");
  return <LoginForm keyNeeded={setupKeyNeeded} />;
}
