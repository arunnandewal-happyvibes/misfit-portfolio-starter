import assert from "node:assert/strict";
import { test } from "node:test";
import { FONTS, PALETTES, THEMES } from "../src/config/themes";

test("every theme starts with a palette and font that exist, and MISFIT's look is not offered", () => {
  for (const t of THEMES) {
    assert.ok(PALETTES.some((p) => p.id === t.palette), `${t.id} palette`);
    assert.ok(FONTS.some((f) => f.id === t.font), `${t.id} font`);
  }
  const ids: string[] = [...THEMES, ...PALETTES, ...FONTS].map((x) => x.id);
  for (const reserved of ["misfit", "brick", "modern"]) assert.ok(!ids.includes(reserved), reserved);
});
