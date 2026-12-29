// Reads resume text with plain rules. Nothing is sent to any outside service.
// It will not be perfect, so the student always reviews the result before it is saved.
import type { Education, Experience } from "@/lib/types";
import type { Line } from "./lines";

export type Draft = {
  name?: string;
  headline?: string;
  bio?: string;
  location?: string;
  email?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  skills?: string[];
  experience?: Experience[];
  education?: Education[];
};

type Block = "top" | "about" | "experience" | "education" | "skills" | "other";
const HEADINGS: [RegExp, Block][] = [
  [/^(professional |career |executive )?(summary|profile|objective)$|^about( me)?$/i, "about"],
  [/^(work |professional |relevant |employment )?(experience|history|employment)s?$|^internships?$|^work experience.*$/i, "experience"],
  [/^education(al)?( background| qualifications?| (and|&) .+)?$|^academics?( .+)?$|^qualifications?$/i, "education"],
  [/^(technical |key |core |top |product |relevant )*(skills?|competenc(y|ies)|expertise)( (and|&|summary|set).*)?$|^tools( (and|&) .+)?$/i, "skills"],
  [/^(academic |personal |key |selected |side )?projects?$|^certifications?.*$|^(honou?rs|awards|achievements|publications|languages|interests|hobbies|volunteer|references|contact|courses|extracurricular|positions? of responsibility|leadership).*$/i, "other"],
];

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const POINT = `(?:${MONTH}\\s*,?\\s*['’]?\\d{2,4}|\\d{1,2}[/.]\\d{4}|(?:19|20)\\d{2})`;
const RANGE = new RegExp(`\\(?${POINT}\\s*(?:-|–|—|to|until)\\s*(?:${POINT}|present|current|now|ongoing|till date|date)\\)?`, "i");
const SINGLE = new RegExp(`\\(?${POINT}\\)?\\s*$`, "i");
const BULLET = /^\s*(?:[•●▪■◦‣·∙○*➢✓]|[-–—]\s)\s*/;
const ROLE = /\b(manager|engineer|developer|designer|analyst|intern|lead|head|director|consultant|associate|founder|officer|specialist|scientist|coordinator|assistant|executive|architect|owner|researcher|teacher|trainee|president|member|volunteer|administrator|strategist|marketer|writer|editor)\b/i;
const DEGREE = /\b(b\.?\s?tech|m\.?\s?tech|b\.?\s?e\b|b\.?\s?sc|m\.?\s?sc|b\.?\s?com|m\.?\s?com|bba|mba|bca|mca|b\.?a\b|m\.?a\b|ph\.?\s?d|pgdm?|pgp|bachelor|master|diploma|class|grade|hsc|ssc|certificate|degree|minor|major)/i;
const SCHOOL = /\b(university|college|institute|school|academy|iit|iim|nit|bits|vidyalaya|polytechnic)\b/i;
const COMPANY = /\b(inc|ltd|llc|llp|pvt|gmbh|corp|technologies|labs|systems|solutions)\b\.?/i;

const tidy = (s: string) => s.replace(BULLET, "").replace(/\s+/g, " ").replace(/^[\s|,;:–—-]+|[\s|,;:–—-]+$/g, "").trim();
const bare = (s: string) => tidy(s).replace(/\s*:$/, "");

function headingOf(text: string): Block | null {
  const t = bare(text);
  if (t.length > 45 || BULLET.test(text)) return null;
  return HEADINGS.find(([pattern]) => pattern.test(t))?.[1] ?? null;
}

const contacts = (text: string): Draft => {
  const email = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0];
  const linkedin = text.match(/linkedin\.com\/in\/[\w%-]+/i)?.[0];
  const github = text.match(/github\.com\/[\w-]+/i)?.[0];
  return { email, linkedin: linkedin && `https://www.${linkedin}`, github: github && `https://${github}` };
};

export function parseResume(lines: Line[]): Draft {
  const blocks: Record<Block, Line[]> = { top: [], about: [], experience: [], education: [], skills: [], other: [] };
  let current: Block = "top";
  for (const line of lines) {
    const heading = headingOf(line.text);
    if (heading) current = heading;
    else {
      // "Skills: SQL, Figma" on one line
      const inline = line.text.match(/^([A-Za-z &]{3,30}):\s+(.+)$/);
      const inlineBlock = inline && current !== "skills" && current !== "experience" ? headingOf(inline[1]) : null;
      if (inlineBlock === "skills") blocks.skills.push({ ...line, text: inline![2] });
      else blocks[current].push(line);
    }
  }

  const all = lines.map((l) => l.text).join("\n");
  const isContact = (t: string) => /@|https?:|www\.|\.com|linkedin|github|\+?\d[\d\s()-]{7,}/i.test(t);
  const top = blocks.top.filter((l) => !isContact(l.text) && /\p{L}{2}/u.test(l.text));
  const looksLikeName = (t: string) => t.length < 45 && !/\d/.test(t) && t.split(/\s+/).length <= 5 && !/^(resume|curriculum vitae|cv)$/i.test(t);
  const nameLine = top.filter((l) => looksLikeName(l.text)).sort((a, b) => b.size - a.size)[0];
  const rest = top.filter((l) => l !== nameLine).map((l) => tidy(l.text));
  const place = all.slice(0, 600).split(/\n|\||•|·/).map(tidy).find((t) => /^[\p{L} .]+,\s*[\p{L} .]+(,\s*[\p{L} .]+)?$/u.test(t) && t.length < 45 && !ROLE.test(t));

  return {
    ...contacts(all),
    name: nameLine && titleCase(tidy(nameLine.text)),
    headline: rest.find((t) => t !== place && t.length < 140),
    location: place,
    bio: tidy(blocks.about.map((l) => l.text).join(" ")) || undefined,
    skills: parseSkills(blocks.skills),
    experience: parseExperience(blocks.experience),
    education: parseEducation(blocks.education),
  };
}

const titleCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (c) => c.toUpperCase()) : s);

function parseSkills(lines: Line[]): string[] {
  const text = lines.map((l) => l.text.replace(BULLET, "• ").replace(/^(• )?[A-Za-z][A-Za-z &/]{2,30}:\s*/, "")).join("\n");
  const seen = new Map<string, string>();
  for (const part of text.split(/[\n,;|•●▪·]|\s{3,}/)) {
    const skill = tidy(part).replace(/\.$/, "");
    if (skill.length > 1 && skill.length <= 40 && skill.split(" ").length <= 5) seen.set(skill.toLowerCase(), skill);
  }
  return [...seen.values()].slice(0, 30);
}

function splitDate(text: string, single: boolean) {
  const found = text.match(RANGE) ?? (single ? text.match(SINGLE) : null);
  if (!found) return null;
  return { period: found[0].replace(/[()]/g, "").replace(/\s+/g, " ").trim(), rest: tidy(text.replace(found[0], " ".repeat(3))) };
}

function parseExperience(lines: Line[]): Experience[] {
  const out: (Experience & { bullets: string[] })[] = [];
  let pending: string[] = []; // plain lines that may turn out to be the next job's title
  const flush = () => {
    if (out.length) out.at(-1)!.bullets.push(...pending);
    pending = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].text;
    const date = BULLET.test(raw) ? null : splitDate(raw, false);
    if (!date) {
      if (BULLET.test(raw)) {
        flush();
        out.at(-1)?.bullets.push(raw);
      } else pending.push(raw);
      continue;
    }
    const heads = date.rest ? [date.rest] : [];
    // Header lines sit just above the date, unless they read like the end of a sentence.
    while (heads.length < 2 && pending.length) {
      const previous = pending.at(-1)!;
      const endsSentence = previous.length > 90 || /[.;]$/.test(previous);
      const wrapped = out.length > 0 && /^[\p{Ll}\d]/u.test(previous); // the tail of the bullet above
      if (endsSentence || wrapped || titleAndOrg(heads).org) break;
      heads.unshift(tidy(pending.pop()!));
    }
    flush();
    const next = lines[i + 1]?.text;
    if (!titleAndOrg(heads).org && next && !BULLET.test(next) && !splitDate(next, false) && next.length < 80 && !/[.;]$/.test(next)) {
      heads.push(tidy(next));
      i++;
    }
    const { title, org } = titleAndOrg(heads);
    out.push({ title, org, period: date.period, summary: "", bullets: [] });
  }
  flush();
  return out.slice(0, 15).map(({ bullets, ...job }) => ({ ...job, summary: joinBullets(bullets) }));
}

/** Joins wrapped lines back onto their bullet, one bullet per line. */
function joinBullets(lines: string[]) {
  const hasBullets = lines.some((l) => BULLET.test(l));
  const out: string[] = [];
  for (const line of lines) {
    if (!hasBullets || (out.length && !BULLET.test(line))) out.push((out.pop() ?? "") + " " + tidy(line));
    else out.push(tidy(line));
  }
  return out.map((l) => l.trim()).filter(Boolean).join("\n").slice(0, 2000);
}

function titleAndOrg(heads: string[]) {
  const parts = heads.flatMap((h) => h.split(/\s{3,}|\s+[|•·–—]\s+|\s+-\s+|\s+at\s+|\s*@\s*/)).map(tidy).filter(Boolean);
  if (parts.length === 1 && parts[0].includes(",")) {
    const [first, ...others] = parts[0].split(",");
    parts.splice(0, 1, tidy(first), tidy(others.join(",")));
  }
  const at = parts.findIndex((p) => ROLE.test(p) && !COMPANY.test(p));
  const title = parts[at === -1 ? 0 : at] ?? "";
  return { title, org: parts.find((p) => p !== title) ?? "" };
}

function parseEducation(lines: Line[]): Education[] {
  const out: Education[] = [];
  for (const { text } of lines) {
    const date = splitDate(text, true);
    const content = date ? date.rest : tidy(text);
    const isSchool = SCHOOL.test(content);
    const isDegree = DEGREE.test(content);
    if (!content && !date) continue;
    const last = out.at(-1);
    if (!last || (isSchool && last.school) || (isDegree && !isSchool && last.degree) || (date && last.period)) out.push({ school: "", degree: "", period: "" });
    const now = out.at(-1)!;
    if (date) now.period ||= date.period;
    if (isSchool && isDegree) {
      const pieces = content.split(/\s{3,}|\s+[|–—]\s+|\s+-\s+|,\s*/).map(tidy);
      now.school ||= pieces.find((p) => SCHOOL.test(p)) ?? content;
      now.degree ||= pieces.filter((p) => !SCHOOL.test(p)).join(", ");
    } else if (isSchool) now.school ||= content;
    else if (isDegree) now.degree ||= content;
    else if (content && content.length < 80 && !now.school && !BULLET.test(text)) now.school = content;
  }
  return out.filter((e) => e.school || e.degree).slice(0, 8);
}

/** LinkedIn's "Save to PDF" always uses the same layout: a sidebar and a main column. */
export function parseLinkedInPdf(side: Line[], main: Line[]): Draft {
  const start = main.findIndex((l) => /^(summary|experience|education)$/i.test(l.text));
  const intro = start === -1 ? main : main.slice(0, start);
  const biggest = Math.max(0, ...intro.map((l) => l.size));
  const name = intro.filter((l) => l.size === biggest).map((l) => l.text).join(" ");
  const others = intro.filter((l) => l.size !== biggest);
  const location = others.length > 1 ? others.at(-1)!.text : undefined;
  const headline = others.slice(0, others.length > 1 ? -1 : undefined).map((l) => l.text).join(" ");

  const parts: Record<string, Line[]> = { summary: [], experience: [], education: [] };
  let current = "";
  for (const line of main.slice(Math.max(0, start))) {
    const key = line.text.toLowerCase();
    if (key in parts) current = key;
    else if (current) parts[current].push(line);
  }

  const skills: string[] = [];
  let inSkills = false;
  for (const line of side) {
    if (/^(top )?skills$/i.test(line.text)) inSkills = true;
    else if (/^(contact|languages|certifications|honors-awards|publications|patents)$/i.test(line.text)) inSkills = false;
    else if (inSkills) skills.push(line.text);
  }

  return {
    ...contacts(side.map((l) => l.text).join("").replace(/\(LinkedIn\)/i, " ")),
    ...(() => {
      const email = side.map((l) => l.text).find((t) => /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(t));
      return { email };
    })(),
    name: name || undefined,
    headline: headline || undefined,
    location,
    bio: parts.summary.map((l) => l.text).join(" ").trim() || undefined,
    skills,
    experience: linkedInJobs(parts.experience),
    education: linkedInEducation(parts.education),
  };
}

const DURATION = /^\d+ (years?|months?)( \d+ months?)?$/i;

function linkedInJobs(lines: Line[]): Experience[] {
  const dated = lines.flatMap((l, i) => (new RegExp(`^${RANGE.source}`, "i").test(l.text) && i > 0 ? [i] : []));
  let org = "";
  const jobs = dated.map((d) => {
    let first = d - 1; // the title line
    const above = lines[d - 2];
    if (above && DURATION.test(above.text) && lines[d - 3]) {
      org = lines[d - 3].text;
      first = d - 3;
    } else if (above && above.size > lines[d].size + 0.4) {
      org = above.text;
      first = d - 2;
    }
    return { d, first, org, title: lines[d - 1].text };
  });
  return jobs.map(({ d, org: company, title }, i) => {
    const body = lines.slice(d + 1, jobs[i + 1]?.first ?? lines.length).map((l) => l.text);
    if (body[0] && body[0].length < 60 && /,/.test(body[0]) && !/[.;]$/.test(body[0])) body.shift(); // location line
    return { title, org: company, period: lines[d].text.replace(/\s*\([^)]*\)\s*$/, "").trim(), summary: joinBullets(body) };
  });
}

function linkedInEducation(lines: Line[]): Education[] {
  const out: Education[] = [];
  const biggest = Math.max(0, ...lines.map((l) => l.size));
  for (const line of lines) {
    if (line.size >= biggest - 0.3) out.push({ school: line.text, degree: "", period: "" });
    else if (out.length) out.at(-1)!.degree = `${out.at(-1)!.degree} ${line.text}`.trim();
  }
  return out.map((e) => {
    const dates = e.degree.match(/\s*·?\s*\(([^()]*\d{4}[^()]*)\)\s*$/);
    return dates ? { ...e, degree: tidy(e.degree.replace(dates[0], "").replace(/·\s*$/, "")), period: dates[1].trim() } : e;
  });
}

/** CSV files from LinkedIn's "Download your data" archive. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[""]];
  let quoted = false;
  const source = text.replace(/^\ufeff/, "");
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    const row = rows.at(-1)!;
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (c === '"') quoted = false;
      else row[row.length - 1] += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  const [head, ...body] = rows;
  return body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

export function parseLinkedInExport(csv: Record<string, string>): Draft {
  const read = (name: string) => (csv[name] ? parseCsv(csv[name]) : []);
  const [profile] = read("Profile.csv");
  const range = (a?: string, b?: string) => (a ? `${a} – ${b || "Present"}` : b ?? "");
  return {
    name: profile && `${profile["First Name"] ?? ""} ${profile["Last Name"] ?? ""}`.trim(),
    headline: profile?.["Headline"],
    bio: profile?.["Summary"],
    location: profile?.["Geo Location"],
    skills: read("Skills.csv").map((r) => r["Name"]).filter(Boolean).slice(0, 30),
    experience: read("Positions.csv").slice(0, 15).map((r) => ({
      title: r["Title"] ?? "", org: r["Company Name"] ?? "", period: range(r["Started On"], r["Finished On"]), summary: (r["Description"] ?? "").slice(0, 2000),
    })),
    education: read("Education.csv").slice(0, 8).map((r) => ({
      school: r["School Name"] ?? "", degree: r["Degree Name"] ?? "",
      period: r["Start Date"] ? range(r["Start Date"], r["End Date"]) : r["End Date"] ?? "",
    })),
  };
}
