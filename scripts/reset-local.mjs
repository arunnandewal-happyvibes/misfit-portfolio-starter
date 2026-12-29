// Deletes ONLY the practice database on this computer, so you can run setup again.
import { existsSync, rmSync } from "node:fs";
import { createInterface } from "node:readline/promises";

if (!existsSync(".data")) {
  console.log("Nothing to reset: there is no local database yet.");
} else {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question("Stop `npm run dev` first. This deletes everything saved in your LOCAL portfolio. Your live site is not touched.\nType reset to continue: ");
  rl.close();
  if (answer.trim() === "reset") {
    rmSync(".data", { recursive: true });
    console.log("Done. Run npm run dev to start again.");
  } else console.log("Nothing was deleted.");
}
