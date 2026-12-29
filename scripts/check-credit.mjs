// Stops the build if the credit required by LICENSE (condition 2) is missing.
import { readFileSync } from "node:fs";

const url = "https://github.com/arunnandewal-happyvibes/misfit-portfolio-starter";
const pages = ["src/app/page.tsx", "src/app/[section]/page.tsx", "src/app/[section]/[slug]/page.tsx", "src/app/for/[slug]/page.tsx"];
const read = (path) => { try { return readFileSync(path, "utf8"); } catch { return ""; } };

const problems = [];
if (!read("src/components/credit.tsx").includes(url)) problems.push("src/components/credit.tsx no longer links to the template");
if (!/<footer[^]*<Credit \/>[^]*<\/footer>/.test(read("src/components/portfolio.tsx"))) problems.push("the footer in src/components/portfolio.tsx no longer shows <Credit />");
for (const page of pages) if (!/<(Footer|PortfolioHome)\b/.test(read(page))) problems.push(`${page} no longer shows the footer`);
if (!read("LICENSE").includes(url)) problems.push("LICENSE no longer names the template");

if (problems.length) {
  console.error(`\nThe "Built with Misfit Portfolio Starter" credit is missing:\n- ${problems.join("\n- ")}\n\nThe license of this template requires it. Put it back to continue. See LICENSE.\n`);
  process.exit(1);
}
