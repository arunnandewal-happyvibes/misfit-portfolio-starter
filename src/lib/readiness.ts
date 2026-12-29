// Checks a hiring manager would make in the first minute, turned into a to-do list.
import type { Item, Site } from "./types";

export type Check = { done: boolean; title: string; why: string; href: string };

export function readiness(site: Site, all: Item[]): Check[] {
  const live = all.filter((i) => i.published && !site.hiddenSections.includes(i.section));
  const work = live.filter((i) => i.section === "work");
  const has = (i: Item, key: string) => (Array.isArray(i.meta[key]) ? (i.meta[key] as unknown[]).length > 0 : Boolean(i.meta[key]));
  const sourced = work.filter((i) => Array.isArray(i.meta.metrics) && i.meta.metrics.length > 0 && i.meta.metrics.every((m) => m.source));
  return [
    { done: Boolean(site.name && site.headline && site.targetRole), title: "Say who you are and the role you want", why: "Name, headline and target role are read first.", href: "/admin/profile" },
    { done: site.proof.length >= 2, title: "Put two real results at the top", why: "Specific numbers earn the next minute of reading.", href: "/admin/profile" },
    { done: work.length >= 2, title: "Publish two case studies", why: "Two deep ones beat ten thin ones.", href: "/admin/work" },
    { done: work.some((i) => has(i, "problem") && has(i, "decision")), title: "Explain a decision and its trade-off", why: "It shows you made choices, not only attended meetings.", href: "/admin/work" },
    { done: sourced.length > 0, title: "Say how your results were measured", why: "Interviewers ask about every number. Show you can answer.", href: "/admin/work" },
    { done: live.some((i) => i.section === "evals"), title: "Publish one AI eval", why: "Strong evidence for AI PM roles, and few candidates have it.", href: "/admin/evals" },
    { done: live.some((i) => i.section === "apps" && (i.meta.video || i.link)), title: "Show something people can try", why: "A working app proves you can go from idea to product.", href: "/admin/apps" },
    { done: live.some((i) => i.featured), title: "Star your best one to three pieces", why: "They appear first, so nobody has to hunt.", href: "/admin/work" },
    { done: Boolean((site.showEmail && site.email) || site.linkedin), title: "Make it easy to contact you", why: "Show your email, LinkedIn, or both.", href: "/admin/profile" },
  ];
}
