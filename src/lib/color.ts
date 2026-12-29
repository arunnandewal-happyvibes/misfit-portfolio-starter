import { PALETTES, type Palette } from "@/config/themes";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

/** Works out final colors. A custom accent is nudged until it is readable on the page. */
export function resolvePalette(id: string, customAccent = ""): Palette & { onAccent: string } {
  const base = PALETTES.find((p) => p.id === id) ?? PALETTES[0];
  let accent = isHex(customAccent) ? customAccent.toLowerCase() : base.accent;
  for (let t = 0; t <= 1 && Math.min(contrast(accent, base.bg), contrast(accent, base.surface)) < 4.5; t += 0.05) {
    accent = mix(isHex(customAccent) ? customAccent : base.accent, base.ink, t);
  }
  const onAccent = contrast(accent, "#ffffff") >= contrast(accent, "#111111") ? "#ffffff" : "#111111";
  return { ...base, accent, onAccent };
}
