import assert from "node:assert/strict";
import { test } from "node:test";
import { FONTS, PALETTES, THEMES } from "../src/config/themes";
import { SECTIONS } from "../src/config/sections";
import { contrast, resolvePalette } from "../src/lib/color";
import { repoFromUrl } from "../src/lib/github";
import { sniff } from "../src/lib/sniff";

const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

test("file type comes from the contents, not the name", () => {
  assert.equal(sniff(bytes("%PDF-1.7 ..."), "photo.png")?.mime, "application/pdf");
  assert.equal(sniff(bytes("<svg onload=alert(1)>"), "logo.png"), null);
  assert.equal(sniff(bytes("<html><script>"), "resume.pdf"), null);
  assert.equal(sniff(bytes("PK\x03\x04...."), "anything.exe")?.kind, "zip");
});

test("the GitHub import can only reach GitHub repos", () => {
  assert.equal(repoFromUrl("https://github.com/vercel/next.js"), "vercel/next.js");
  assert.equal(repoFromUrl("github.com/a/b.git"), "a/b");
  for (const bad of ["https://evil.com/github.com/a/b", "https://github.com.evil.com/a/b", "http://localhost/a/b", "https://github.com/a", "https://github.com/a/.."]) assert.equal(repoFromUrl(bad), null, bad);
});

test("every palette is readable, even with an awkward custom accent", () => {
  for (const { id } of PALETTES) {
    for (const accent of ["", "#ffff00", "#000000", "#ffffff", "#ff69b4"]) {
      const p = resolvePalette(id, accent);
      for (const ground of [p.bg, p.surface]) {
        assert.ok(contrast(p.ink, ground) >= 7, `${id} ink`);
        assert.ok(contrast(p.muted, ground) >= 4.5, `${id} muted ${contrast(p.muted, ground)}`);
        assert.ok(contrast(p.accent, ground) >= 4.5, `${id} accent ${accent}`);
      }
      assert.ok(contrast(p.onAccent, p.accent) >= 4.5, `${id} text on accent ${accent}`);
    }
  }
});

test("config points at things that exist", () => {
  for (const t of THEMES) {
    assert.ok(PALETTES.some((p) => p.id === t.palette), t.id);
    assert.ok(FONTS.some((f) => f.id === t.font), t.id);
  }
  assert.equal(new Set(SECTIONS.map((s) => s.id)).size, SECTIONS.length);
  for (const s of SECTIONS) assert.ok(/^[a-z0-9-]+$/.test(s.id) && !["admin", "api", "files", "for", "login", "setup"].includes(s.id), `${s.id} is already used by the app`);
  for (const s of SECTIONS) assert.ok(s.fields.some((f) => f.name === "title" && f.required), `${s.id} needs a required title`);
});
