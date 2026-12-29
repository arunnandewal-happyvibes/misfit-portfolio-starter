import type { Result } from "./types";

/** Accepts only github.com/owner/repo, then calls only api.github.com, so it cannot be pointed elsewhere. */
export function repoFromUrl(url: string): string | null {
  const match = url.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w-]{1,39})\/([\w.-]{1,100}?)(?:\.git)?(?:[/?#].*)?$/i);
  return match && !/^\.+$/.test(match[2]) ? `${match[1]}/${match[2]}` : null;
}

export async function fetchRepo(url: string): Promise<Result<{ title: string; summary: string; language: string; link: string }>> {
  const repo = repoFromUrl(url);
  if (!repo) return { ok: false, error: "Paste a link like https://github.com/you/project." };
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-starter" },
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) return { ok: false, error: "No public repo was found there. Check that it is not private." };
    if (!response.ok) return { ok: false, error: "GitHub is not answering right now. Fill in the details yourself, or try later." };
    const data = await response.json();
    return { ok: true, title: String(data.name ?? "").replace(/[-_]+/g, " "), summary: data.description ?? "", language: data.language ?? "", link: `https://github.com/${repo}` };
  } catch {
    return { ok: false, error: "GitHub could not be reached. Fill in the details yourself, or try later." };
  }
}
