import assert from "node:assert/strict";
import { test } from "node:test";
import { pagesToLines, type TextItem } from "../src/lib/import/lines";
import { parseCsv, parseLinkedInExport, parseLinkedInPdf, parseResume } from "../src/lib/import/parse";

const lines = (text: string) => text.trim().split("\n").map((t, i) => ({ text: t.trim(), size: i === 0 ? 20 : 10 })).filter((l) => l.text);

test("reads a common one-column resume", () => {
  const d = parseResume(lines(`
    PRIYA SAMPLE
    Associate Product Manager
    Pune, India | priya@example.com | +91 98765 43210 | linkedin.com/in/priya-sample | github.com/priyasample
    SUMMARY
    Product manager who likes messy problems
    and clear writing.
    WORK EXPERIENCE
    Associate Product Manager, Example Labs   Jan 2024 - Present
    • Launched a support assistant used by 40 agents
    and cut first reply time by 22%
    • Ran 18 user interviews
    Sample Bank
    Product Intern   Jun 2023 - Dec 2023
    • Wrote the PRD for card controls
    EDUCATION
    Sample Institute of Technology   2019 - 2023
    B.Tech in Computer Science
    SKILLS
    Product: Roadmaps, User research, SQL
    Tools: Figma, Jira`));
  assert.equal(d.name, "Priya Sample");
  assert.equal(d.headline, "Associate Product Manager");
  assert.equal(d.location, "Pune, India");
  assert.equal(d.email, "priya@example.com");
  assert.equal(d.linkedin, "https://www.linkedin.com/in/priya-sample");
  assert.equal(d.github, "https://github.com/priyasample");
  assert.equal(d.bio, "Product manager who likes messy problems and clear writing.");
  assert.equal(d.experience?.length, 2);
  assert.deepEqual(d.experience?.[0], {
    title: "Associate Product Manager", org: "Example Labs", period: "Jan 2024 - Present",
    summary: "Launched a support assistant used by 40 agents and cut first reply time by 22%\nRan 18 user interviews",
  });
  assert.equal(d.experience?.[1].title, "Product Intern");
  assert.equal(d.experience?.[1].org, "Sample Bank");
  assert.deepEqual(d.education, [{ school: "Sample Institute of Technology", degree: "B.Tech in Computer Science", period: "2019 - 2023" }]);
  assert.deepEqual(d.skills, ["Roadmaps", "User research", "SQL", "Figma", "Jira"]);
});

test("never copies a phone number", () => {
  assert.doesNotMatch(JSON.stringify(parseResume(lines("Asha Test\n+91 98765 43210\nEngineer"))), /98765/);
});

test("reads LinkedIn's Save to PDF, including two jobs at one company", () => {
  const L = (text: string, size: number) => ({ text, size });
  const d = parseLinkedInPdf(
    [L("Contact", 13), L("asha@example.com", 10), L("www.linkedin.com/in/asha-", 10), L("sample (LinkedIn)", 10), L("Top Skills", 13), L("SQL", 10), L("Roadmapping", 10), L("Languages", 13), L("Hindi", 10)],
    [L("Asha Sample", 26), L("AI Product Manager", 12), L("Mumbai, Maharashtra, India", 12), L("Summary", 15.7), L("I build useful things.", 12), L("Experience", 15.7),
      L("Example Co", 12), L("3 years", 10.5), L("Senior PM", 11.5), L("January 2024 - Present (2 years)", 10.5), L("Mumbai, India", 10.5), L("Owned search.", 10.5),
      L("PM", 11.5), L("January 2023 - January 2024 (1 year)", 10.5), L("Owned billing.", 10.5),
      L("Other Co", 12), L("Analyst", 11.5), L("May 2021 - December 2022 (1 year 8 months)", 10.5), L("Education", 15.7),
      L("Sample University", 12), L("Bachelor of Commerce, Finance · (2018 - 2021)", 10.5)],
  );
  assert.equal(d.name, "Asha Sample");
  assert.equal(d.headline, "AI Product Manager");
  assert.equal(d.location, "Mumbai, Maharashtra, India");
  assert.equal(d.email, "asha@example.com");
  assert.equal(d.linkedin, "https://www.linkedin.com/in/asha-sample");
  assert.deepEqual(d.skills, ["SQL", "Roadmapping"]);
  assert.deepEqual(d.experience?.map((e) => [e.title, e.org, e.summary]), [["Senior PM", "Example Co", "Owned search."], ["PM", "Example Co", "Owned billing."], ["Analyst", "Other Co", ""]]);
  assert.deepEqual(d.education, [{ school: "Sample University", degree: "Bachelor of Commerce, Finance", period: "2018 - 2021" }]);
});

test("reads LinkedIn's data export", () => {
  assert.deepEqual(parseCsv('A,B\n"x, ""y""","two\nlines"\n'), [{ A: 'x, "y"', B: "two\nlines" }]);
  const d = parseLinkedInExport({ "Profile.csv": "First Name,Last Name,Headline\nAsha,Sample,PM", "Positions.csv": "Company Name,Title,Description,Location,Started On,Finished On\nExample,PM,,Pune,Jan 2024," });
  assert.equal(d.name, "Asha Sample");
  assert.deepEqual(d.experience, [{ title: "PM", org: "Example", period: "Jan 2024 – Present", summary: "" }]);
});

test("separates real columns but not right-aligned dates", () => {
  const row = (str: string, x: number, y: number): TextItem => ({ str, x, y, width: str.length * 5, fontSize: 10 });
  const two = Array.from({ length: 12 }, (_, i) => [row(`left side words ${i}`, 40, 700 - i * 14), row(`right column text number ${i} here`, 260, 700 - i * 14)]).flat();
  const text = pagesToLines([two]).main.map((l) => l.text);
  assert.equal(text[0], "left side words 0");
  assert.equal(text[1], "left side words 1");
  const dates = Array.from({ length: 12 }, (_, i) => [row(`Job title number ${i}`, 40, 700 - i * 14), row("Jan 2020 - Present", 460, 700 - i * 14)]).flat();
  assert.match(pagesToLines([dates]).main[0].text, /Job title number 0\s{3}Jan 2020 - Present/);
});
