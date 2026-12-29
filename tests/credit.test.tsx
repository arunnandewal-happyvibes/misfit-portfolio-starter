import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { withSample, SAMPLE_ITEMS } from "../src/components/sample";
import { PortfolioHome } from "../src/components/portfolio";
import { THEMES } from "../src/config/themes";
import type { Site } from "../src/lib/types";

test("every theme shows the credit that the license requires", () => {
  const blank = { name: "", headline: "", bio: "", experience: [], education: [], skills: [], metrics: [], accent: "" } as unknown as Site;
  for (const t of THEMES) {
    const html = renderToStaticMarkup(<PortfolioHome site={{ ...withSample(blank), theme: t.id, palette: t.palette, font: t.font }} items={SAMPLE_ITEMS} />);
    assert.match(html, /Built with <a href="https:\/\/github\.com\/arunnandewal-happyvibes\/misfit-portfolio-starter"[^>]*>Misfit Portfolio Starter<\/a>/, t.id);
  }
});
